import argparse
import shutil
import statistics
import subprocess
import sys
import time
from pathlib import Path


def parse_args():
    parser = argparse.ArgumentParser(
        description="Run a command repeatedly and count failures, keeping the output of the first failure."
    )
    parser.add_argument("--runs", type=int, default=20, help="number of runs")
    parser.add_argument("--timeout", type=float, default=300, help="seconds before a run counts as hung")
    parser.add_argument("--until-fail", action="store_true", help="stop at the first failing run")
    parser.add_argument("--log", type=Path, default=Path("first-failure.log"), help="file for the first failing output")
    parser.add_argument("command", nargs="+", help="command to run, given after --")
    return parser.parse_args()


def resolve(command):
    if len(command) == 1:
        return command[0], True
    executable = shutil.which(command[0]) or command[0]
    return [executable, *command[1:]], False


def run_once(command, use_shell, timeout):
    started = time.perf_counter()
    try:
        result = subprocess.run(
            command,
            shell=use_shell,
            capture_output=True,
            text=True,
            errors="replace",
            timeout=timeout,
        )
        outcome = "pass" if result.returncode == 0 else f"fail (exit {result.returncode})"
        output = result.stdout + result.stderr
    except subprocess.TimeoutExpired as expired:
        outcome = f"timeout after {timeout:g}s"
        output = "".join(
            part.decode(errors="replace") if isinstance(part, bytes) else part
            for part in (expired.stdout, expired.stderr)
            if part
        )
    return outcome, output, time.perf_counter() - started


def main():
    args = parse_args()
    command, use_shell = resolve(args.command)
    failures = 0
    timeouts = 0
    durations = []
    first_failure = None

    for run in range(1, args.runs + 1):
        outcome, output, elapsed = run_once(command, use_shell, args.timeout)
        durations.append(elapsed)
        print(f"run {run}: {outcome} in {elapsed:.2f}s", flush=True)
        if outcome == "pass":
            continue
        failures += 1
        timeouts += outcome.startswith("timeout")
        if first_failure is None:
            first_failure = run
            args.log.write_text(f"run {run}: {outcome}\n\n{output}", encoding="utf-8")
        if args.until_fail:
            break

    completed = len(durations)
    rate = 100 * failures / completed
    summary = (
        f"summary: {failures} of {completed} runs failed ({rate:.1f}%), {timeouts} timed out, "
        f"median {statistics.median(durations):.2f}s, max {max(durations):.2f}s"
    )
    if first_failure is not None:
        summary += f", first failure in run {first_failure} saved to {args.log.resolve()}"
    print(summary)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())

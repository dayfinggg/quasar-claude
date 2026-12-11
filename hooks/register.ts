import type { Register } from 'claude-code'

type Block = { id: string; file: string; before: string; models?: readonly string[] }

type Layout = {
  remove: readonly string[]
  blocks: readonly Block[]
  subagent: { intro: string; blocks: readonly string[]; task: string; skip: readonly string[] }
  tools: {
    defer: readonly string[]
    describe: Readonly<Record<string, string>>
  }
}

type Files = { fs: { read(path: string): Promise<string> }; plugin: { root: string } }

const read = ($: Files, file: string) => $.fs.read(`${$.plugin.root}/prompt/${file}`)

const layoutOf = async ($: Files): Promise<Layout> => JSON.parse(await read($, 'layout.json'))

const isFor = (block: Block, model: string) => !block.models || block.models.some(name => model.includes(name))

export const register: Register = on => {
  on('prompt.compose', async ($, e, next) => {
    const layout = await layoutOf($)
    const own = await Promise.all(
      layout.blocks
        .filter(block => isFor(block, e.model))
        .map(async block => ({
          before: block.before,
          section: {
            id: `${$.plugin.name}:${block.id}`,
            text: await read($, block.file),
            scope: 'session' as const,
          },
        })),
    )
    const { sections } = await next(e)
    const present = new Set(sections.map(section => section.id))

    if (!own.every(block => present.has(block.before))) return { sections }

    return {
      sections: sections.flatMap(section => [
        ...own.filter(block => block.before === section.id).map(block => block.section),
        ...(layout.remove.includes(section.id) ? [] : [section]),
      ]),
    }
  })

  on('agent.spawn', async ($, e, next) => {
    const { blocks, subagent } = await layoutOf($)
    const inheritsRules = e.resume || e.fork || e.isTeammate || e.workflow

    if (inheritsRules || subagent.skip.includes(e.subagentType)) return next(e)

    const files = [
      subagent.intro,
      ...blocks.filter(block => subagent.blocks.includes(block.id)).map(block => block.file),
      subagent.task,
    ]
    const texts = await Promise.all(files.map(file => read($, file)))

    return next({ ...e, prompt: [...texts, e.prompt].join('\n') })
  })

  on('tool.describe', async ($, e, next) => {
    const { tools } = await layoutOf($)
    const answer = await next(e)
    const file = tools.describe[e.tool]

    return {
      ...answer,
      ...(file ? { description: await read($, file) } : {}),
      ...(tools.defer.includes(e.tool) ? { isDeferred: true } : {}),
    }
  })
}

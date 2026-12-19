# Source of truth, Figma, and design tokens

## Auditing sibling pages and existing UI

Before creating a screen or component in an existing product, inventory the nearest shipped page so every structural choice inherits the product's real implementation instead of a lookalike rewrite. Extract six concrete facts from the codebase first.

| Audit item | What to capture verbatim | Mistake prevented |
| --- | --- | --- |
| Layout shell | Page wrapper, grid and container classes, max-width, header and toolbar layout | Mismatched page margins or header height |
| Primitives | Table, form, input, button, badge, modal, drawer, and tooltip component imports | Writing ad-hoc table CSS or replacing product tooltips with HTML `title` |
| Iconography | Icon package, wrapper component, standard sizes, and stroke or weight conventions | Inlining raw `<svg>` paths that drift in stroke width, alignment, and dark-mode color |
| Design tokens | CSS custom properties, Tailwind v4 `@theme` blocks or theme keys, Sass variables, or `.tokens` / `.tokens.json` / `.resolver.json` names | Hardcoding hex values, arbitrary pixel spacing, or inconsistent radii |
| Typography | Font stack, semantic text classes or roles, `tabular-nums` usage, casing style | Mixing sentence and title case, or breaking numeric column alignment |
| Copy and data | Real microcopy tone, empty-state structure, error format, and actual schema fields | Inventing fake KPI cards, marketing fluff, or non-existent columns |

When an existing codebase lacks a primitive, token, icon, or copy string needed by the task, name the missing item explicitly to the user and ask how to proceed rather than fabricating a parallel design language.

Before finishing, run a changed-file reuse audit over your diff to catch hardcoded hex, rgb, or oklch literals, arbitrary utility brackets (`p-[13px]`, `text-[#...]`), duplicate CSS wrappers that bypass shared primitives, inline raw `<svg>` icons, native `title=` attributes, `transition: all`, and unlayered CSS rules overriding design-system `@layer` definitions.

## Figma Dev Mode and MCP server

Figma Dev Mode (`Shift + D`) exposes inspectable specs, variable bindings, component variant properties, version diffs (`Compare changes` and `Compare with main component`), and `Ready for development` sections. When a Figma MCP server is connected, read structured design data directly instead of eyeballing screenshots.

| Connection | Endpoint | Key traits |
| --- | --- | --- |
| Remote server (recommended) | `https://mcp.figma.com/mcp` | No desktop app required; pass frame or layer URLs; supports read tools, asset downloads, comments, design-system search, and canvas writes; set `clientFrameworks` (such as `React` or `SwiftUI`) for Code Connect |
| Desktop server | `http://127.0.0.1:3845/mcp` | Requires Figma desktop app in Dev Mode (`Enable desktop MCP server`) and a Dev or Full seat on Professional, Education, Organization, Government, or Enterprise plans; reads active selection; no canvas writes |

Call MCP read tools in a funnel so large frames do not overflow context.

| Tool | Use it for |
| --- | --- |
| `get_metadata` | Fetch a lightweight XML outline (node IDs, names, types, positions, sizes) on large frames before pulling details; omitting a node ID lists top-level pages |
| `get_design_context` | Extract layout, typography, spacing, components, and Code Connect mappings for a node; defaults to React and Tailwind as an intermediate representation that you translate into the project's real stack and components |
| `get_variable_defs` | List exact variable and style bindings applied in the selection |
| `get_code_connect_map` | Map Figma component instances directly to existing repository components |
| `get_screenshot` | Pull a visual reference render of the node for eye-checking and pixel diffing |
| `download_assets` | Export node renders (PNG, JPG, SVG, PDF; `defaultScale` `0.01x` to `4x`, ~4,096 px cap at 1x without export settings) and raw source fill images (up to 20 per call) |
| `get_motion_context` | Read keyframe animation data for animated frames |
| `get_comments` | Read unresolved review threads on a file or layer (remote server only) |
| `search_design_system` | Locate published components, variables, and styles in subscribed libraries (remote server only) |
| `get_libraries` | List available published design-system libraries in the workspace |
| `get_code_connect_suggestions` / `get_context_for_code_connect` | Discover or prepare Code Connect component mappings (remote) |
| `get_figjam` / `export_video` | Read FigJam diagrams or export motion clips from remote files |
| `create_design_system_rules` | Generate repository design-system rules from connected Figma libraries |

Remote Figma MCP also provides canvas and plugin write tools (`use_figma`, `generate_figma_design`, `get_shader`, `get_generative_plugin`) when authoring design artifacts rather than reading specs.

Never paste `get_design_context` output verbatim when the codebase uses another framework, token naming scheme, or component library; translate every node onto the repository's real primitives and tokens.

## Translating Figma layout primitives to code

Figma separates layout containers, resize rules, visual guides, and token modes. Map each primitive to its exact CSS or native equivalent so responsive behavior matches design intent.

| Figma feature | Behavior in Figma | Exact code mapping and trap |
| --- | --- | --- |
| Auto Layout Horizontal / Vertical | Single-axis flow with padding and fixed or `Auto` gap (`Between`, `Around`, `Evenly`) | `display: flex` with `gap`, `padding`, and `justify-content` (`space-between`, `space-around`, `space-evenly`) |
| Auto Layout Wrap | Horizontal wraps to new rows; Vertical fills fixed height then wraps to new columns | `flex-wrap: wrap`; vertical wrap is ordered column-fill, not masonry |
| Auto Layout Grid | Two-dimensional rows and columns where items can span tracks without wrapping | `display: grid` with explicit track templates and `grid-column` or `grid-row` spans |
| Hug / Fill / Fixed / Min-Max | `Hug contents` applies to auto-layout frames; `Fill container` applies to children; `Fixed` and min/max apply to both | `width: fit-content` (Hug), `flex: 1` or `width: 100%` (Fill), fixed lengths, plus `min-*` and `max-*` bounds |
| Constraints | Applies inside non-auto-layout frames (`Top` and `Left` default): edge pins, opposing-edge stretch, `Center`, `Scale` | Anchored `inset-*` offsets, opposing insets for stretch, percentage dimensions for `Scale` |
| Layout Guides (renamed from Layout Grids) | Visual alignment aids only (Uniform square grid, Column, Row; `Stretch` has `Margin` and `Gutter`; Fixed edges have `Width`/`Height` and `Offset`) | Derive page grid tracks, margins, and gutters from guides; never confuse visual Layout Guides with Auto Layout Grid flow |
| Variables and Modes | Color, Number, String, and Boolean tokens grouped in collections with modes (light/dark, breakpoints, locales, density) | Bind semantic CSS custom properties or platform theme tokens per mode rather than baking in one mode's raw hex or pixel value |

## W3C Design Tokens Format Module 2025.10

When storing or consuming vendor-neutral token files, follow the Design Tokens Community Group `2025.10` specification (recommended extensions `.tokens` or `.tokens.json`, plus `.resolver.json` for the DTCG Resolver Module `2025.10` that composes multi-theme, multi-brand, and contextual token overrides deterministically). Every token object requires `$value`, while `$type` must be set on the token, inherited from the closest ancestor group, or resolved through an alias because compliant tools never infer types from values. Reserved `$`-prefixed properties include `$value`, `$type`, `$description`, `$deprecated` (`true`, `false`, or an explanation string), `$extensions` (keyed by reverse domain name and preserved across tools), and `$extends` on groups (deep-merge inheritance equivalent to JSON Schema 2020-12 `$ref` with complete local token replacement and no cycles).

Token and group names must not begin with `$` and must not contain `.`, `{`, or `}`, and should avoid case-only collisions that break Sass or CSS exports. Reference another token via `{group.token}` aliases. Under the `2025.10` Color Module, `$type: "color"` uses structured values containing `colorSpace` (`srgb`, `srgb-linear`, `oklab`, `oklch`, `display-p3`, `lab`, `lch`, `hsl`, `hwb`, `xyz-d50`, `xyz-d65`), a numeric `components` array (accepting `"none"` for missing channels), optional `alpha` (0 to 1, default 1), and optional 6-digit `hex` fallback.

```json
{
  "surface": {
    "$type": "color",
    "canvas": {
      "$value": {
        "colorSpace": "oklch",
        "components": [0.98, 0.005, 250],
        "hex": "#f8f9fb"
      }
    },
    "card": {
      "$value": "{surface.canvas}"
    }
  }
}
```

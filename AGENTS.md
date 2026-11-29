# svindows

A Svelte 5 component library that recreates the **Windows 11 Fluent (WinUI 3)** controls, so apps built
with **Tauri** or **Electron** look and behave like native Windows 11 apps.

The project has two goals, and both shape how you work here:

1. **Learning.** The owner is using this project to get better at Svelte. When you make a non-obvious
   Svelte choice (runes, snippets, attachments, context, `bind:` patterns, and so on), explain the
   concept and why it fits in a sentence or two. Prefer idiomatic, modern Svelte 5 over clever tricks.
2. **A usable library.** Other developers should be able to install it and build desktop apps.
   Public APIs, accessibility and docs matter as much as looks.

The package is called **`svindows`** (Svelte + Windows). It isn't published to npm yet. Source:
https://github.com/bynickrich/svindows

## Project configuration

- **Language**: TypeScript
- **Package manager**: pnpm (never npm or yarn)
- **Framework**: SvelteKit in library mode (`@sveltejs/package`); runes mode is forced for project files
- **Add-ons**: ai-tools, devtools, storybook (with the Vitest and a11y add-ons)

| Command | What it does |
| --- | --- |
| `pnpm dev` | SvelteKit showcase app (`src/routes`) |
| `pnpm storybook` | Storybook on port 6006, the main place to develop components |
| `pnpm check` | `svelte-check` type checking |
| `pnpm vitest run` | Runs story-based tests in headless Chromium (Playwright) |
| `pnpm build` | Builds the showcase app, then packages the library and runs `publint` |

**Browser support:** the main targets are Chromium-based (Electron, and WebView2 for Tauri on Windows),
plus current Storybook browsers. Baseline "newly available" features (such as `light-dark()`) are fine
without fallbacks. Anything newer needs feature detection and graceful degradation.

## Where things live

- `src/lib/`: the published library. Everything exported from `src/lib/index.ts` is public API.
- `src/lib/components/<Name>/`: one folder per control: `<Name>.svelte`, `<Name>.stories.svelte`
  and any helper `.svelte.ts` modules.
- `src/lib/styles/`: design tokens (colors, typography, radii, elevation, motion) as CSS custom properties.
  - `tokens.css` is the entry point and only `@import`s the group files. These follow Microsoft's
    design topics: `colors.css`, `type.css`, `geometry.css` (radii, strokes, focus visuals),
    `elevation.css` (shadows, gradient elevation borders), `materials.css` (Acrylic, Mica fallbacks),
    `motion.css`, `spacing.css`. Each file's header names its source. Add a new group as its own
    file and import it there.
  - Use tokens in components rather than raw values. If a value you need isn't a token, check WinUI
    first; add a token if it's shared, or keep it local if only one control uses it.
  - `colors.css` was generated once from WinUI's `Common_themeresources_any.xaml` (the script was
    thrown away; edit the file by hand now). Token names are the WinUI resource name without
    `Color`/`Brush`, in kebab-case, prefixed with `--svw-` (`TextFillColorPrimaryBrush` →
    `--svw-text-fill-primary`), so you can look any token up in WinUI's control templates. WinUI's own
    spelling is kept, including `quarternary`.
  - All tokens are prefixed `--svw-` to avoid clashing with app or Tailwind variables.
- `src/routes/`: showcase/demo app. Not published.

## Design source of truth

Match **Windows 11 / WinUI 3**, not Fluent 2 for the web (`@fluentui/react` and Fluent UI Web
Components look different). When the sources disagree, use this order:

1. **WinUI source**, the `microsoft/microsoft-ui-xaml` repo on GitHub. It's what actually ships, so
   it's the most up-to-date source. The control's `*_themeresources.xaml` (under
   `controls/dev/CommonStyles/` or the control's own folder) holds the exact state brushes (rest,
   pointer-over, pressed, disabled, and the HighContrast dictionary), padding, min sizes, corner radius
   and animation timing. When it disagrees with Figma (a border colour, a min width), follow the XAML.
2. **Windows design downloads**: https://learn.microsoft.com/en-us/windows/apps/design/downloads/
   - **Windows UI Kit for Figma** (https://aka.ms/WinUI/3.0-figma-toolkit): layouts the XAML doesn't
     spell out, such as icon placement, spacing between parts and density variants.
3. **WinUI control guidance**: https://learn.microsoft.com/en-us/windows/apps/design/controls/
   (behavior, keyboard interaction, when to use each control).
4. **WinUI 3 Gallery** (Microsoft Store app): how controls look and animate when running.

When you build a control, note in its story which reference you used for it.

### Fonts and icons (licensing matters)

- **Segoe UI Variable** and **Segoe Fluent Icons** are Microsoft fonts. Microsoft allows downloading them
  for design and development but **not shipping them to other platforms**. **Never bundle, embed or
  commit these font files.** Reference them with `local()` / system font stacks, and provide fallbacks
  (`"Segoe UI Variable", "Segoe UI", system-ui, sans-serif`).
- For icons in the library, prefer **Fluent UI System Icons** (`microsoft/fluentui-system-icons`, MIT),
  which may be bundled. Segoe Fluent Icons glyphs are fine as an opt-in for consumers running on Windows.
- Don't use Microsoft logos or trademarks in this project's branding. The README states the project
  isn't affiliated with Microsoft.

## Component conventions

- **Svelte 5 only**: `$props`, `$state`, `$derived`, `$effect` (sparingly), snippets for slots,
  `{@attach}` where it fits. No legacy `export let`, `$:`, `<slot>` or `createEventDispatcher`.
- **Typed props**: export a `Props` interface per component. Pass through `...rest` onto the root element
  so consumers can set `class`, `id`, `aria-*` and event handlers.
- **Two-way binding** only where WinUI has a matching two-way property (`value`, `checked`, `open`,
  `selected`), using `$bindable()`.
- **Theming through CSS custom properties**, never hard-coded colors in components. Support:
  - light and dark (`prefers-color-scheme`, plus an explicit theme attribute override)
  - **high contrast** (`@media (forced-colors: active)` using CSS system colors)
  - an **accent color** set by the app (Electron's `systemPreferences.getAccentColor()`, or Tauri
    plugins, can supply the user's Windows accent)
  - `prefers-reduced-motion`, which turns off non-essential animation
- **Cascade layer**: wrap every component's `<style>` in `@layer svindows { … }` so unlayered app
  CSS can override anything without specificity tricks. Consumers who use an unlayered CSS reset must
  move it into a layer declared before ours (`@layer reset, svindows;`), or it will override us.
- **Variant hooks**: expose visual props (variant, size, layout) to CSS as `data-*` attributes, not
  classes, so values like `"standard"` can't collide across props. Keep `class` for consumers and merge
  it with the component's own class (`class={["btn", rest.class]}`).
- **Materials (Mica / Acrylic)**: a browser can't produce real Mica. The host window provides it
  (Electron `backgroundMaterial`, Tauri window effects). Components that sit on the window background
  must support a transparent surface so that material shows through. In plain browsers, fall back to
  the solid Mica fallback colors.
- **Accessibility is part of "done"**: correct roles/ARIA, keyboard behavior matching WinUI (and the
  WAI-ARIA Authoring Practices where WinUI is silent), visible focus following Fluent's focus visuals,
  and no Storybook a11y add-on violations.
- Use modern platform features (`<dialog>`, popover API, anchor positioning, `:focus-visible`,
  container queries) before reaching for JavaScript.
- Keep runtime dependencies at zero unless there's a strong reason.

## Workflow and verification

- Every component gets stories covering: default, every visual state (rest, hover, pressed, disabled,
  focused), light/dark, and high contrast.
- Before calling a component done: `pnpm check` passes, `pnpm vitest run` passes, and you've looked at
  it in Storybook. Use the **Chrome DevTools MCP** (`emulate` for color scheme, `forced-colors` and
  reduced motion; `get_css_styles`; Lighthouse/a11y audits) instead of the claude-in-chrome extension.
- Use the **modern-web-guidance** skill before writing HTML/CSS/client-side JS patterns.

## Svelte MCP tools

You can use the Svelte MCP server, which has the full Svelte 5 and SvelteKit documentation:

1. **list-sections**: use this FIRST for any Svelte/SvelteKit question to find the relevant
   documentation sections (check their `use_cases`).
2. **get-documentation**: fetch ALL sections relevant to the task.
3. **svelte-autofixer**: you MUST run this on any Svelte code you write before handing it over, and
   keep running it until no issues or suggestions remain.
4. **playground-link**: only after the user confirms they want one, and NEVER for code written to files
   in the project.

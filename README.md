# fluent-svelte (working name)

Windows 11 Fluent (WinUI 3) controls for **Svelte 5**, for building **Tauri** and **Electron** desktop
apps that look and feel at home on Windows 11.

> Early work in progress. Not yet published to npm, and `fluent-svelte` is a placeholder name.

This is an independent project and isn't affiliated with or endorsed by Microsoft. Designs follow
Microsoft's public [Windows design resources](https://learn.microsoft.com/en-us/windows/apps/design/downloads/).
Microsoft fonts (Segoe UI Variable, Segoe Fluent Icons) aren't bundled. On Windows 11 they come from the system.

## Developing

Requires Node.js LTS and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm storybook      # develop components in Storybook (http://localhost:6006)
pnpm dev            # showcase app
pnpm check          # type check
pnpm vitest run     # run story tests in headless Chromium
pnpm build          # package the library into dist/
```

Library code lives in `src/lib`. Everything in `src/routes` is the showcase app and isn't published.

## License

[MIT](./LICENSE)

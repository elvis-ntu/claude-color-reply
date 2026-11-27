# color-reply

**English** | [繁體中文](README.zh-TW.md)

A Claude Code mod that colorizes replies in the **terminal**. Out of the box, bold text is plain white and numbered lists have no color. This mod makes them easier to scan.

| Element | Color |
|---------|-------|
| **Bold** | pink `#ff6b9d` (still bold) |
| `Inline code` | green `#7ee787` |
| Numbers in a numbered list (`1.`) | blue `#5b9cf5` |
| `#` headings | blue, bold |

| Before (built-in) | After (color-reply) |
|---|---|
| ![before](docs/before.svg) | ![after](docs/after.svg) |

> The images are illustrations drawn from the color table above, not real screenshots.

## Install

In a Claude Code terminal session:

```
/plugin install color-reply --marketplace elvis-ntu/claude-color-reply
```

Press `y` to add the marketplace, then pick a scope. From a shell:

```
claude plugin install color-reply --marketplace elvis-ntu/claude-color-reply
```

Start a new reply (or a new session) and the colors apply to later replies. Replies produced before the mod loaded stay uncolored.

## What it does not touch

- A reply that contains a **table** or a **fenced code block** is drawn by Claude Code's built-in renderer, so layout never breaks. Those replies get no pink bold.
- Bullet markers (`-`) are not colored.
- It is made for the **terminal** (including VS Code's integrated terminal). It does not change the desktop app or mobile app; those use themes instead.

## Known limits

- Tested only in the VS Code integrated terminal. Other terminals and Claude Code versions are untested.
- Because the mod redraws the reply text itself, line wrapping, scrolling or copying may differ slightly from the built-in look.
- It parses a small subset of Markdown (`**bold**`, `` `code` ``, `1.` lists, `#` headings). Anything else is shown as plain text.

## Change the colors

Edit the three constants at the top of `hooks/register.tsx`:

```ts
const PINK = '#ff6b9d'
const GREEN = '#7ee787'
const BLUE = '#5b9cf5'
```

## Files

| Path | Purpose |
|------|---------|
| `.claude-plugin/plugin.json` | Mod manifest |
| `.claude-plugin/marketplace.json` | Lets `/plugin install` find this repo |
| `hooks/hooks.json`, `hooks/register.tsx` | The hook that redraws assistant messages |
| `docs/` | Illustrations and the script that makes them (`node docs/make-images.mjs`) |

## License

[MIT](LICENSE)

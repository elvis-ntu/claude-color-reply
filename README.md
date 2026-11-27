# color-reply

**English** | [繁體中文](README.zh-TW.md)

A Claude Code mod that colorizes replies in the **terminal**. Out of the box, bold text is plain white and lists have no color. This mod makes them easier to scan, and lets you switch between palettes.

| Element | Color (default palette `candy`) |
|---------|-------|
| Plain text | soft gray `#cccccc` |
| **Bold** | pink `#ff6b9d` (still bold) |
| `Inline code` | green `#7ee787` |
| List markers (`-`, `1.`) | blue `#5b9cf5` |
| `#` headings | blue, bold |

| Before (built-in) | After (color-reply) |
|---|---|
| ![before](docs/before.svg) | ![after](docs/after.svg) |

> The images are illustrations drawn from the color tables, not real screenshots.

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

## What it colors and what it leaves alone

- Plain text, bold, inline code (also inside bold), list markers, numbers and `#` headings are colored by this mod.
- **Tables** and **fenced code blocks** are handed to Claude Code's built-in Markdown renderer, so their layout never breaks. Text inside them keeps the built-in colors.
- List items wrap with a hanging indent, so wrapped lines line up with the text.
- It is made for the **terminal** (including VS Code's integrated terminal). It does not change the desktop app or mobile app; those use themes instead.

## Known limits

- Tested only in the VS Code integrated terminal. Other terminals and Claude Code versions are untested.
- Because the mod redraws the reply text itself, line wrapping, scrolling or copying may differ slightly from the built-in look.
- It parses a small subset of Markdown (`**bold**`, `` `code` ``, `-` / `*` / `1.` lists, `#` headings, tables and fenced blocks). Anything else is shown as plain text.
- The picker pane needs a wide terminal (about 110 columns or more).

## Palettes and switching

Six palettes are built in. `candy` (pink / green / blue) is the default.

![palettes](docs/palettes.svg)

| Name | Mood | Text | Bold | Code | Numbers |
|------|------|------|------|------|---------|
| `candy` | pink, green, blue | `#cccccc` | `#ff6b9d` | `#7ee787` | `#5b9cf5` |
| `sakura` | soft cherry-blossom night | `#cbc0c8` | `#f7a8c4` | `#a8e6cf` | `#9db4ff` |
| `ocean` | mint and sky | `#e0f0ef` | `#5eead4` | `#7dd3fc` | `#fde68a` |
| `sunset` | warm orange and gold | `#f5e8db` | `#ff9e64` | `#f9d56e` | `#7dd3a8` |
| `forest` | lantern gold and moss | `#e8e5d2` | `#e6c07b` | `#8fd694` | `#6fb7a8` |
| `neon` | high-saturation lime, cyan and yellow | `#e4e9f3` | `#c6ff3d` | `#3ec9ff` | `#ffe14d` |

Switch inside Claude Code:

```
/color-reply list      # show the palettes and the current one
/color-reply sakura    # switch to a palette
/color-reply next      # cycle to the next palette (prev goes back)
/color-reply pane      # open a picker pane (needs a wide window)
/color-reply off       # turn coloring off
```

In the picker pane, click a palette or press its number key (`1`–`6`; `0` turns coloring off). The pane closes after you choose; `Esc` also closes it.

The choice is saved between sessions and applies to new replies. All hex values are original to this project; the names only describe a mood and do not copy any existing theme.

## Add your own palette

Add one line to `PALETTES` at the top of `hooks/register.tsx`:

```ts
mine: { label: 'My palette', text: '#cccccc', bold: '#ff6b9d', code: '#7ee787', num: '#5b9cf5' },
```

## Files

| Path | Purpose |
|------|---------|
| `.claude-plugin/plugin.json` | Mod manifest |
| `.claude-plugin/marketplace.json` | Lets `/plugin install` find this repo |
| `hooks/hooks.json`, `hooks/register.tsx` | The hooks: redraw assistant messages, `/color-reply` command, picker pane |
| `docs/` | Illustrations and the scripts that make them (`node docs/make-images.mjs`, `node docs/make-palettes.mjs`) |

## License

[MIT](LICENSE)

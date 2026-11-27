// 產生 README 用的示意圖（非真實截圖）。用法：node docs/make-images.mjs
import { writeFileSync } from 'node:fs'

const W = '#d4d4d4', PINK = '#ff6b9d', GREEN = '#7ee787', BLUE = '#5b9cf5', LAV = '#b4b4ff'
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

// 每行是片段陣列：[文字, 顏色, 是否粗體]
const content = {
  en: {
    note: 'Illustration, not a real screenshot',
    lines: [
      ['Fixed it. ', ['The root cause was a stale cache', 'b'], ', now cleared.'],
      [],
      [['1. ', 'n'], 'Open ', ['settings.json', 'c'], '.'],
      [['2. ', 'n'], 'Add the ', ['workbench.colorCustomizations', 'c'], ' block.'],
      [['3. ', 'n'], 'Save, then ', ['reload the window', 'b'], '.'],
    ],
  },
  'zh-TW': {
    note: '示意圖，非真實截圖',
    lines: [
      ['已修正。', ['根本原因是快取過期', 'b'], '，現已清除。'],
      [],
      [['1. ', 'n'], '開啟 ', ['settings.json', 'c'], '。'],
      [['2. ', 'n'], '加入 ', ['workbench.colorCustomizations', 'c'], ' 區塊。'],
      [['3. ', 'n'], '存檔後', ['重新載入視窗', 'b'], '。'],
    ],
  },
}

function svg(lang, colored) {
  const { lines, note } = content[lang]
  const rows = lines.map((segs, i) => {
    const y = 56 + i * 30
    const tspans = segs.map(seg => {
      if (typeof seg === 'string') return `<tspan fill="${W}">${esc(seg)}</tspan>`
      const [text, kind] = seg
      if (kind === 'b') return `<tspan fill="${colored ? PINK : W}" font-weight="bold">${esc(text)}</tspan>`
      if (kind === 'c') return `<tspan fill="${colored ? GREEN : LAV}">${esc(text)}</tspan>`
      return `<tspan fill="${colored ? BLUE : W}">${esc(text)}</tspan>`
    }).join('')
    return `<text x="24" y="${y}" xml:space="preserve">${tspans}</text>`
  }).join('\n  ')
  const title = colored ? 'After (color-reply)' : 'Before (built-in)'
  const titleZh = colored ? '之後（color-reply）' : '之前（內建）'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="230" viewBox="0 0 640 230" font-family="Consolas, 'Cascadia Mono', 'Noto Sans Mono CJK TC', 'Microsoft JhengHei', monospace" font-size="17">
  <rect width="640" height="230" rx="10" fill="#181818"/>
  <text x="24" y="28" fill="#8a8a8a" font-size="13">${lang === 'en' ? title : titleZh}</text>
  ${rows}
  <text x="24" y="214" fill="#6a6a6a" font-size="12">${note}</text>
</svg>
`
}

for (const lang of Object.keys(content)) {
  const suffix = lang === 'en' ? '' : `.${lang}`
  writeFileSync(new URL(`./before${suffix}.svg`, import.meta.url), svg(lang, false))
  writeFileSync(new URL(`./after${suffix}.svg`, import.meta.url), svg(lang, true))
}

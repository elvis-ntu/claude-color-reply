// 產生配色總覽示意圖（非真實截圖）。用法：node docs/make-palettes.mjs
import { writeFileSync } from 'node:fs'

const P = [
  ['candy', '#ff6b9d', '#7ee787', '#5b9cf5'],
  ['sakura', '#f7a8c4', '#a8e6cf', '#9db4ff'],
  ['ocean', '#5eead4', '#7dd3fc', '#c4b5fd'],
  ['sunset', '#ff9e64', '#f9d56e', '#ff7a93'],
  ['forest', '#e6c07b', '#8fd694', '#6fb7a8'],
  ['neon', '#ff4fd8', '#39ff88', '#3ec9ff'],
]

const rows = P.map(([n, b, c, k], i) => {
  const y = 52 + i * 34
  return `<text x="24" y="${y}" fill="#8a8a8a">${n}</text>
  <text x="120" y="${y}" fill="${k}">1. </text><text x="152" y="${y}" fill="${b}" font-weight="bold">bold</text>
  <text x="212" y="${y}" fill="${c}">inline code</text>`
}).join('\n  ')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="${52 + P.length * 34}" viewBox="0 0 420 ${52 + P.length * 34}" font-family="Consolas, 'Cascadia Mono', monospace" font-size="16">
  <rect width="420" height="${52 + P.length * 34}" rx="10" fill="#181818"/>
  <text x="24" y="26" fill="#6a6a6a" font-size="12">Palettes (illustration) · /color-reply &lt;name&gt;</text>
  ${rows}
</svg>
`
writeFileSync(new URL('./palettes.svg', import.meta.url), svg)

import type { Register } from 'claude-code'

// 配色組：bold = 粗體、code = 行內程式碼、num = 編號與標題。
// 色碼皆為本專案原創；名稱只是情境描述，不對應任何既有主題的色值。
type Palette = { label: string; bold: string; code: string; num: string }

const PALETTES: Record<string, Palette> = {
  candy: { label: '粉紅綠藍 Candy', bold: '#ff6b9d', code: '#7ee787', num: '#5b9cf5' },
  sakura: { label: '櫻花夜 Sakura', bold: '#f7a8c4', code: '#a8e6cf', num: '#9db4ff' },
  ocean: { label: '海洋薄荷 Ocean', bold: '#5eead4', code: '#7dd3fc', num: '#c4b5fd' },
  sunset: { label: '夕陽 Sunset', bold: '#ff9e64', code: '#f9d56e', num: '#ff7a93' },
  forest: { label: '森林燈籠 Forest', bold: '#e6c07b', code: '#8fd694', num: '#6fb7a8' },
  neon: { label: '霓虹 Neon', bold: '#ff4fd8', code: '#39ff88', num: '#3ec9ff' },
}

const DEFAULT_NAME = 'candy'
const STORE_KEY = 'palette' // 存在 $.store，跨 session 保留；'off' 表示關閉上色

type Part = { kind: 'plain' | 'bold' | 'code'; text: string }

// 把一行文字切成「一般字／粗體／行內程式碼」三種片段
function splitInline(line: string): Part[] {
  const parts: Part[] = []
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g
  let last = 0
  let m: RegExpExecArray | null

  while ((m = re.exec(line)) !== null) {
    if (m.index > last) {
      parts.push({ kind: 'plain', text: line.slice(last, m.index) })
    }
    const tok = m[0]
    parts.push(tok.startsWith('**') ? { kind: 'bold', text: tok.slice(2, -2) } : { kind: 'code', text: tok.slice(1, -1) })
    last = m.index + tok.length
  }

  if (last < line.length) {
    parts.push({ kind: 'plain', text: line.slice(last) })
  }

  return parts
}

function listText(current: string): string {
  const rows = Object.entries(PALETTES).map(
    ([name, p]) => `${name === current ? '▶' : ' '} ${name.padEnd(7)} ${p.label}  ${p.bold} ${p.code} ${p.num}`,
  )
  const off = `${current === 'off' ? '▶' : ' '} off     關閉上色`

  return ['color-reply 可用配色（用 /color-reply <名稱> 切換）：', ...rows, off].join('\n')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'color-reply',
      description: 'Switch the reply color palette (list, off, or a palette name)',
    })

    return next(e)
  })

  // /color-reply [名稱|list|off]
  on('command.run', { command: 'color-reply' }, async ($, e) => {
    const stored = await $.store.get(STORE_KEY)
    const current = typeof stored === 'string' ? stored : DEFAULT_NAME
    const arg = e.args.trim().toLowerCase()

    if (arg === '' || arg === 'list') {
      return { text: listText(current) }
    }

    if (arg !== 'off' && !(arg in PALETTES)) {
      return { text: `找不到配色「${arg}」。\n${listText(current)}` }
    }

    await $.store.set(STORE_KEY, arg)
    $.ui.invalidate('ui.render') // 讓之後的畫面重新詢問 hook

    return { text: arg === 'off' ? '已關閉上色。' : `已切換為 ${PALETTES[arg]?.label ?? arg}。新的回答會套用。` }
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const text: string = e.props.text
    const stored = await $.store.get(STORE_KEY)
    const name = typeof stored === 'string' ? stored : DEFAULT_NAME
    const palette = PALETTES[name]

    // 關閉、未知名稱、含表格或程式碼區塊、摘要：交回內建畫法，避免排版壞掉
    if (palette === undefined || /^\s*\|.*\|\s*$/m.test(text) || text.includes('```') || e.props.isSummary) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    const lines = text.split('\n').map((line, i) => {
      const heading = /^(#{1,6})\s+(.*)$/.exec(line)
      const numbered = /^(\s*\d+\.\s)(.*)$/.exec(line)
      const prefix = e.props.isFirstOfReply && i === 0 ? '● ' : ''

      if (heading) {
        return <Text key={String(i)} color={palette.num} weight="bold">{prefix}{heading[2] ?? ''}</Text>
      }
      const body = numbered ? (numbered[2] ?? '') : line

      return (
        <Text key={String(i)}>
          {prefix}
          {numbered ? <Text color={palette.num}>{numbered[1]}</Text> : null}
          {splitInline(body).map((p, j) =>
            p.kind === 'bold' ? <Text key={String(j)} color={palette.bold} weight="bold">{p.text}</Text>
            : p.kind === 'code' ? <Text key={String(j)} color={palette.code}>{p.text}</Text>
            : <Text key={String(j)}>{p.text}</Text>
          )}
        </Text>
      )
    })

    return <Box flexDirection="column">{lines}</Box>
  })
}

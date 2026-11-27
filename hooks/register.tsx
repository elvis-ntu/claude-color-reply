import type { Register } from 'claude-code'

// 顏色：粗體粉紅、行內程式碼綠、編號與標題藍
const PINK = '#ff6b9d'
const GREEN = '#7ee787'
const BLUE = '#5b9cf5'

// 把一行文字切成「一般字／粗體／行內程式碼」三種片段
function splitInline(line: string): { kind: 'plain' | 'bold' | 'code'; text: string }[] {
  const parts: { kind: 'plain' | 'bold' | 'code'; text: string }[] = []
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

export const register: Register = on => {
  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    const text: string = e.props.text

    // 有表格或程式碼區塊時，交回內建畫法，避免排版壞掉
    if (/^\s*\|.*\|\s*$/m.test(text) || text.includes('```') || e.props.isSummary) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)

    const lines = text.split('\n').map((line, i) => {
      const heading = /^(#{1,6})\s+(.*)$/.exec(line)
      const numbered = /^(\s*\d+\.\s)(.*)$/.exec(line)
      const prefix = e.props.isFirstOfReply && i === 0 ? '● ' : ''

      if (heading) {
        return <Text key={String(i)} color={BLUE} weight="bold">{prefix}{heading[2] ?? ""}</Text>
      }
      const body = numbered ? (numbered[2] ?? "") : line

      return (
        <Text key={String(i)}>
          {prefix}
          {numbered ? <Text color={BLUE}>{numbered[1]}</Text> : null}
          {splitInline(body).map((p, j) =>
            p.kind === 'bold' ? <Text key={String(j)} color={PINK} weight="bold">{p.text}</Text>
            : p.kind === 'code' ? <Text key={String(j)} color={GREEN}>{p.text}</Text>
            : <Text key={String(j)}>{p.text}</Text>
          )}
        </Text>
      )
    })

    return <Box flexDirection="column">{lines}</Box>
  })
}

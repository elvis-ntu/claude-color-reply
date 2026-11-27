import type { Register } from 'claude-code'

// 配色組：bold = 粗體、code = 行內程式碼、num = 編號與標題。
// 色碼皆為本專案原創；名稱只是情境描述，不對應任何既有主題的色值。
// text = 一般文字（正常色）：帶一點該配色色調的柔和淺色，在深色底上好讀
type Palette = { label: string; text: string; bold: string; code: string; num: string }

const PALETTES: Record<string, Palette> = {
  candy: { label: '粉紅綠藍 Candy', text: '#cccccc', bold: '#ff6b9d', code: '#7ee787', num: '#5b9cf5' },
  sakura: { label: '櫻花夜 Sakura', text: '#cbc0c8', bold: '#f7a8c4', code: '#a8e6cf', num: '#9db4ff' },
  ocean: { label: '海洋薄荷 Ocean', text: '#e0f0ef', bold: '#5eead4', code: '#7dd3fc', num: '#fde68a' },
  sunset: { label: '夕陽 Sunset', text: '#f5e8db', bold: '#ff9e64', code: '#f9d56e', num: '#7dd3a8' },
  forest: { label: '森林燈籠 Forest', text: '#e8e5d2', bold: '#e6c07b', code: '#8fd694', num: '#6fb7a8' },
  neon: { label: '霓虹 Neon', text: '#e4e9f3', bold: '#c6ff3d', code: '#3ec9ff', num: '#ffe14d' },
}

const DEFAULT_NAME = 'candy'
const STORE_KEY = 'palette' // 存在 $.store，跨 session 保留；'off' 表示關閉上色
const PANE = 'color-reply-picker' // 配色選單面板的 id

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

// 粗體裡面可能還有行內程式碼（例如 **請看 `sakura` 配色**），要再切一次
function splitCode(text: string): Part[] {
  return text
    .split(/(`[^`]+`)/g)
    .filter(s => s !== '')
    .map(s => (s.startsWith('`') && s.endsWith('`') && s.length > 2 ? { kind: 'code', text: s.slice(1, -1) } : { kind: 'plain', text: s }))
}

function listText(current: string): string {
  const rows = Object.entries(PALETTES).map(
    ([name, p]) => `${name === current ? '▶' : ' '} ${name.padEnd(7)} ${p.label}  ${p.bold} ${p.code} ${p.num}`,
  )
  const off = `${current === 'off' ? '▶' : ' '} off     關閉上色`

  return ['color-reply 可用配色（/color-reply <名稱> 切換；next／prev 循環；off 關閉）：', ...rows, off].join('\n')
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
    let arg = e.args.trim().toLowerCase()

    if (arg === '' || arg === 'list') {
      return { text: listText(current) }
    }

    // pane：開啟配色選單面板（可點選，或在面板上按數字鍵 1–6、0）
    if (arg === 'pane') {
      // focus：開啟就取得焦點，數字鍵馬上可用；closeOnEscape：按 Esc 可關閉
      const opened = await $.ui.open({ id: PANE, title: 'color-reply', focus: true, closeOnEscape: true })

      return {
        text: opened.isPlaced
          ? '已開啟配色面板：點選配色，或在面板上按數字鍵（1–6 選配色、0 關閉）。'
          : '目前畫面放不下面板（終端機寬度約需 110 欄以上）。請放寬視窗後再試，或改用 /color-reply next。',
      }
    }

    // next / prev：照 PALETTES 的順序循環切換（目前是 off 或未知時，從頭或從尾開始）
    if (arg === 'next' || arg === 'prev') {
      const names = Object.keys(PALETTES)
      const at = names.indexOf(current)
      const step = arg === 'next' ? 1 : -1
      const to = at === -1 ? (arg === 'next' ? 0 : names.length - 1) : (at + step + names.length) % names.length
      arg = names[to] ?? DEFAULT_NAME
    }

    if (arg !== 'off' && !(arg in PALETTES)) {
      return { text: `找不到配色「${arg}」。\n${listText(current)}` }
    }

    await $.store.set(STORE_KEY, arg)
    $.ui.invalidate('ui.render') // 讓之後的畫面重新詢問 hook

    return { text: arg === 'off' ? '已關閉上色。' : `已切換為 ${PALETTES[arg]?.label ?? arg}。新的回答會套用。` }
  })

  // 配色面板：每組配色一個按鈕，附預覽；按鈕的數字鍵在面板取得焦點時可用
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const stored = await $.store.get(STORE_KEY)
    const current = typeof stored === 'string' ? stored : DEFAULT_NAME

    const choose = async (name: string) => {
      await $.store.set(STORE_KEY, name)
      $.ui.invalidate('ui.render') // 之後的回答重畫
      await $.ui.close({ id: PANE }) // 選完就收起面板
    }

    return (
      <Box flexDirection="column">
        <Text dimColor>點選，或按數字鍵切換配色（新的回答套用）</Text>
        {Object.entries(PALETTES).map(([name, p], idx) => (
          <Box key={name} flexDirection="row">
            <Text>{name === current ? '▶ ' : '  '}</Text>
            <Button key={name} label={`${name} ${p.label}`} hotkey={String(idx + 1)} onPress={() => choose(name)} />
            <Text> </Text>
            <Text color={p.num}>1.</Text>
            <Text color={p.bold} weight="bold"> 粗體 </Text>
            <Text color={p.code}>code</Text>
          </Box>
        ))}
        <Box flexDirection="row">
          <Text>{current === 'off' ? '▶ ' : '  '}</Text>
          <Button key="off" label="off 關閉上色" hotkey="0" onPress={() => choose('off')} />
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const text: string = e.props.text
    const stored = await $.store.get(STORE_KEY)
    const name = typeof stored === 'string' ? stored : DEFAULT_NAME
    const palette = PALETTES[name]

    // 關閉、未知名稱、摘要：交回內建畫法
    if (palette === undefined || e.props.isSummary) {
      return next(e)
    }

    const { Box, Text, Markdown } = $.ui.resolve(e)

    // 把回答切成「一般行」與「原樣區塊（表格、程式碼區塊）」；
    // 原樣區塊交給內建的 Markdown 畫，排版不會壞，其餘行才由本 mod 上色。
    const rows = text.split('\n')
    const items: { i: number; line?: string; raw?: string }[] = []
    for (let n = 0; n < rows.length; n++) {
      const row = rows[n] ?? ''
      if (/^\s*```/.test(row)) {
        let end = n + 1
        while (end < rows.length && !/^\s*```/.test(rows[end] ?? '')) end++
        items.push({ i: n, raw: rows.slice(n, end + 1).join('\n') })
        n = end
      } else if (/^\s*\|.*\|\s*$/.test(row)) {
        let end = n
        while (end + 1 < rows.length && /^\s*\|.*\|\s*$/.test(rows[end + 1] ?? '')) end++
        items.push({ i: n, raw: rows.slice(n, end + 1).join('\n') })
        n = end
      } else {
        items.push({ i: n, line: row })
      }
    }

    const lines = items.map(({ i, line: ln, raw }) => {
      if (raw !== undefined) {
        return <Markdown key={String(i)} text={raw} />
      }
      const line = ln ?? ''
      const heading = /^(#{1,6})\s+(.*)$/.exec(line)
      const numbered = /^(\s*\d+\.\s)(.*)$/.exec(line)
      const prefix = e.props.isFirstOfReply && i === 0 ? '● ' : ''

      // 空行要保留高度，否則段落之間會黏在一起
      if (line.trim() === '') {
        return <Text key={String(i)}> </Text>
      }

      if (heading) {
        return <Text key={String(i)} color={palette.num} weight="bold">{prefix}{heading[2] ?? ''}</Text>
      }
      // 條列（- 或 *）與編號：符號上色，內文放右側，換行時對齊內文（懸掛縮排）
      const bullet = /^(\s*)([-*])\s+(.*)$/.exec(line)
      const marker = numbered ? (numbered[1] ?? '') : bullet ? `${bullet[1] ?? ''}${bullet[2] ?? '-'} ` : ''
      const body = numbered ? (numbered[2] ?? '') : bullet ? (bullet[3] ?? '') : line

      // 一行內文：一般字／粗體（粗體內的程式碼再上色）／行內程式碼
      const inline = splitInline(body).map((p, j) =>
        p.kind === 'bold' ? (
          <Text key={String(j)} color={palette.bold} weight="bold">
            {splitCode(p.text).map((q, k) =>
              q.kind === 'code' ? <Text key={String(k)} color={palette.code} weight="bold">{q.text}</Text> : <Text key={String(k)}>{q.text}</Text>
            )}
          </Text>
        )
        : p.kind === 'code' ? <Text key={String(j)} color={palette.code}>{p.text}</Text>
        : <Text key={String(j)} color={palette.text}>{p.text}</Text>
      )

      if (marker !== '') {
        return (
          <Box key={String(i)} flexDirection="row">
            <Text color={palette.num}>{prefix}{marker}</Text>
            <Box flexShrink={1}>
              <Text color={palette.text}>{inline}</Text>
            </Box>
          </Box>
        )
      }

      return (
        <Text key={String(i)} color={palette.text}>
          {prefix}
          {inline}
        </Text>
      )
    })

    return <Box flexDirection="column">{lines}</Box>
  })
}

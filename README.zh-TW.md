# color-reply

[English](README.md) | **繁體中文**

這是一個 Claude Code 的 mod，替**終端機**裡的回答上色。內建畫法中，粗體只是白色加粗，清單也沒有顏色。這個 mod 讓重點更容易一眼看到，還能切換多組配色。

| 元素 | 顏色（預設配色 `candy`） |
|------|------|
| 一般文字 | 柔和灰 `#cccccc` |
| **粗體** | 粉紅 `#ff6b9d`（仍維持粗體） |
| `行內程式碼` | 綠 `#7ee787` |
| 清單符號（`-`、`1.`） | 藍 `#5b9cf5` |
| `#` 標題 | 藍色粗體 |

| 之前（內建） | 之後（color-reply） |
|---|---|
| ![before](docs/before.zh-TW.svg) | ![after](docs/after.zh-TW.svg) |

> 圖片是依顏色表畫的示意圖，不是真實截圖。

## 安裝

在 Claude Code 終端機的對話裡輸入：

```
/plugin install color-reply --marketplace elvis-ntu/claude-color-reply
```

按 `y` 加入 marketplace，再選擇安裝範圍。如果要在一般命令列執行：

```
claude plugin install color-reply --marketplace elvis-ntu/claude-color-reply
```

之後的新回答就會上色。mod 載入之前產生的回答不會被補上顏色。

## 會上色與不會處理的地方

- 一般文字、粗體、行內程式碼（包含粗體裡面的）、清單符號、編號、`#` 標題，由這個 mod 上色。
- **表格**與**程式碼區塊**交給 Claude Code 內建的 Markdown 畫法，排版不會壞，裡面的文字維持內建顏色。
- 清單項目換行時會懸掛縮排，換行後的文字會對齊內文。
- 它是為**終端機**（包含 VS Code 的整合終端機）設計的，不會改變桌面版或手機版 App；那兩者要用主題（theme）。

## 已知限制

- 只在 VS Code 整合終端機測試過。其他終端機與其他 Claude Code 版本尚未測試。
- 因為 mod 自己重畫回答文字，自動換行、捲動或複製的行為，可能和內建畫法略有不同。
- 只解析少數 Markdown 語法（`**粗體**`、`` `程式碼` ``、`-`／`*`／`1.` 清單、`#` 標題、表格與程式碼區塊），其他語法會當成一般文字顯示。
- 配色面板需要較寬的終端機（約 110 欄以上）。

## 配色與切換

內建六組配色，預設是 `candy`（粉紅、綠、藍）。

![palettes](docs/palettes.svg)

| 名稱 | 氛圍 | 一般文字 | 粗體 | 程式碼 | 編號 |
|------|------|----------|------|--------|------|
| `candy` | 粉紅、綠、藍 | `#cccccc` | `#ff6b9d` | `#7ee787` | `#5b9cf5` |
| `sakura` | 柔和的櫻花夜 | `#cbc0c8` | `#f7a8c4` | `#a8e6cf` | `#9db4ff` |
| `ocean` | 薄荷與天空藍 | `#e0f0ef` | `#5eead4` | `#7dd3fc` | `#fde68a` |
| `sunset` | 溫暖橘與金 | `#f5e8db` | `#ff9e64` | `#f9d56e` | `#7dd3a8` |
| `forest` | 燈籠金與苔綠 | `#e8e5d2` | `#e6c07b` | `#8fd694` | `#6fb7a8` |
| `neon` | 高飽和萊姆、青與黃 | `#e4e9f3` | `#c6ff3d` | `#3ec9ff` | `#ffe14d` |

在 Claude Code 裡切換：

```
/color-reply list      # 列出配色與目前使用的
/color-reply sakura    # 切換配色
/color-reply next      # 循環切到下一組（prev 往回）
/color-reply pane      # 開啟配色面板（需要較寬的視窗）
/color-reply off       # 關閉上色
```

在配色面板裡，可以用滑鼠點選配色，或按數字鍵（`1`–`6` 選配色，`0` 關閉上色）。選完面板會自動關閉，按 `Esc` 也可以關閉。

選擇會跨 session 保留，套用在之後的新回答。所有色碼都是本專案原創，名稱只描述氛圍，沒有抄襲任何既有主題。

## 新增自己的配色

在 `hooks/register.tsx` 最上方的 `PALETTES` 加一行：

```ts
mine: { label: '我的配色', text: '#cccccc', bold: '#ff6b9d', code: '#7ee787', num: '#5b9cf5' },
```

## 檔案說明

| 路徑 | 用途 |
|------|------|
| `.claude-plugin/plugin.json` | mod 設定檔 |
| `.claude-plugin/marketplace.json` | 讓 `/plugin install` 找得到這個倉庫 |
| `hooks/hooks.json`、`hooks/register.tsx` | hook：重畫助理回答、`/color-reply` 指令、配色面板 |
| `docs/` | 示意圖與產生圖片的腳本（`node docs/make-images.mjs`、`node docs/make-palettes.mjs`） |

## 授權

[MIT](LICENSE)

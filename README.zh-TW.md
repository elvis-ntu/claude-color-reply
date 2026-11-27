# color-reply

[English](README.md) | **繁體中文**

這是一個 Claude Code 的 mod，替**終端機**裡的回答上色。內建畫法中，粗體只是白色加粗，編號清單也沒有顏色。這個 mod 讓重點更容易一眼看到。

| 元素 | 顏色 |
|------|------|
| **粗體** | 粉紅 `#ff6b9d`（仍維持粗體） |
| `行內程式碼` | 綠 `#7ee787` |
| 編號清單的數字（`1.`） | 藍 `#5b9cf5` |
| `#` 標題 | 藍色粗體 |

| 之前（內建） | 之後（color-reply） |
|---|---|
| ![before](docs/before.zh-TW.svg) | ![after](docs/after.zh-TW.svg) |

> 圖片是依上表顏色畫的示意圖，不是真實截圖。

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

## 它不會處理的地方

- 含有**表格**或**程式碼區塊**的回答，會交回 Claude Code 內建畫法，避免排版壞掉，所以這類回答沒有粉紅粗體。
- 條列符號（`-`）不上色。
- 它是為**終端機**（包含 VS Code 的整合終端機）設計的，不會改變桌面版或手機版 App；那兩者要用主題（theme）。

## 已知限制

- 只在 VS Code 整合終端機測試過。其他終端機與其他 Claude Code 版本尚未測試。
- 因為 mod 自己重畫回答文字，自動換行、捲動或複製的行為，可能和內建畫法略有不同。
- 只解析少數 Markdown 語法（`**粗體**`、`` `程式碼` ``、`1.` 清單、`#` 標題），其他語法會當成一般文字顯示。

## 配色與切換

內建六組配色，預設是 `candy`（粉紅、綠、藍）。

![palettes](docs/palettes.svg)

| 名稱 | 氛圍 | 粗體 | 程式碼 | 編號 |
|------|------|------|--------|------|
| `candy` | 粉紅、綠、藍 | `#ff6b9d` | `#7ee787` | `#5b9cf5` |
| `sakura` | 柔和的櫻花夜 | `#f7a8c4` | `#a8e6cf` | `#9db4ff` |
| `ocean` | 薄荷與天空藍 | `#5eead4` | `#7dd3fc` | `#c4b5fd` |
| `sunset` | 溫暖橘與金 | `#ff9e64` | `#f9d56e` | `#ff7a93` |
| `forest` | 燈籠金與苔綠 | `#e6c07b` | `#8fd694` | `#6fb7a8` |
| `neon` | 高飽和霓虹 | `#ff4fd8` | `#39ff88` | `#3ec9ff` |

在 Claude Code 裡切換：

```
/color-reply list      # 列出配色與目前使用的
/color-reply sakura    # 切換配色
/color-reply off       # 關閉上色
```

選擇會跨 session 保留，套用在之後的新回答。所有色碼都是本專案原創，名稱只描述氛圍，沒有抄襲任何既有主題。

## 新增自己的配色

在 `hooks/register.tsx` 最上方的 `PALETTES` 加一行：

```ts
mine: { label: '我的配色', bold: '#ff6b9d', code: '#7ee787', num: '#5b9cf5' },
```

## 檔案說明

| 路徑 | 用途 |
|------|------|
| `.claude-plugin/plugin.json` | mod 設定檔 |
| `.claude-plugin/marketplace.json` | 讓 `/plugin install` 找得到這個倉庫 |
| `hooks/hooks.json`、`hooks/register.tsx` | 重畫助理回答的 hook |
| `docs/` | 示意圖與產生圖片的腳本（`node docs/make-images.mjs`） |

## 授權

[MIT](LICENSE)

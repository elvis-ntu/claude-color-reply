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

## 修改顏色

編輯 `hooks/register.tsx` 最上方的三個常數：

```ts
const PINK = '#ff6b9d'
const GREEN = '#7ee787'
const BLUE = '#5b9cf5'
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

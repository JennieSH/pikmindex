---
name: update-decor
description: 更新或查詢 Pikmin Bloom 飾品資料 public/data/decor.json。用於從 wiki 同步新飾品、補中文名稱 (mandarinDisplayName)、手動增修類別／variant／顏色，或查詢有哪些飾品與可用顏色。
---

# 更新 decor.json

型別定義在 `src/types.ts`。檔案很大（多為圖片 URL），查詢時用 Python 或 jq 取需要的欄位。只是查詢的話，查完回答即可，不必走下面的流程。

## ID 是存檔的 key

使用者的收藏進度以 `{categoryId}__{variantId}__{color}` 存在瀏覽器 localStorage（`src/utils/collection.ts`），沒有遷移機制。既有的 category id 與 variant id 一律保留原樣，即使 wiki 改了名稱或 id 看起來不一致（例如 `Game Pak`）。要改名就改 `displayName`。使用者明確要求改 id 時，先告知該項目的收藏進度會遺失。

## 從 wiki 同步

1. **預覽**：`npm run scrape`，列出新類別、新 variant、新顏色。沒有新項目就回報並結束。
2. **套用**：`npm run scrape:apply`。先用 `git status` 看 decor.json 有無未提交的修改；有的話保留它們，並在回報時分開說明。
3. **去重**：wiki 改類別名稱時，同一類別會以新 id 再出現一次。在 `scripts/scrape_wiki.py` 的 `CATEGORY_ID_ALIASES` 加上「新 slug → 既有 id」，刪掉新增的那份，再重跑預覽與套用，讓多出的顏色或 variant 併入既有類別。預覽不再列出該類別才算完成。
4. **補中文名**：依下方規則填滿所有空的 `mandarinDisplayName`。
5. **檢查**：`python3 .claude/skills/update-decor/scripts/check_decor.py`，直到沒有 ERROR；每個 WARN 都要看過，修正或說明理由。
6. **回報**：列出新增與變更的項目，並以「英文 → 中文」列出這次填的每個譯名，請使用者對照遊戲內名稱確認。

## 中文命名

使用台灣繁體中文，以遊戲內的官方譯名為準；查不到時自行翻譯，並在回報中標明是暫譯。先找檔案裡相同或相近的英文詞，沿用既有譯法。

| 情況 | 格式 | 例子 |
| --- | --- | --- |
| 稀有版 | 一般版名稱 + ` (稀有)` | `牙刷 (稀有)` |
| 有編號的樣式 | 名稱 + 空格 + 數字 | `葉子帽 1` |
| 同系列的子款 | 名稱 + ` (子款)` | `運勢 (大吉)` |
| 週年 | 中文數字 | `四週年紀念零食` |
| 年份 | 阿拉伯數字，後接空格 | `2026 巧克力` |

`special` 類別若只有一個 variant，類別與 variant 通常用同一個名稱。

## 手動增修

- variant id 用英文名稱的 kebab-case；稀有版以 `-rare` 結尾。畫面靠 id 是否含有 `rare` 分出稀有區塊，所以一般版的 id 要避開這四個字母。
- 顏色只在同時出現於 `availablePikminColors` 和該 variant 的 `imageUrls` 時才會顯示。新增顏色時兩邊都要加，順序為 red, yellow, blue, white, purple, rock, winged, ice。
- 新的 `regular` 類別放在最後一個 regular 之後，`special` 加在檔案最後。
- 圖片用 `https://pikmin.wiki.gallery/images/thumb/...` 的縮圖網址，從 wiki 頁面取得（路徑含雜湊，無法推測）。

改完同樣執行檢查腳本。

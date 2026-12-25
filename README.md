# Pikmin Decor Dex

Pikmin Bloom 飾品皮克敏的收藏圖鑑。用中文或英文找飾品，記錄每種顏色是否已收集。

**線上版**：https://jenniesh.github.io/pikmindex/

![收藏圖鑑畫面，已收集的飾品以彩色顯示](docs/screenshot.png)

## 功能

- 依地點與特殊活動瀏覽飾品，稀有款分開顯示
- 中英文搜尋、依皮克敏顏色篩選
- 標記已收集與菁英（★），顯示各類別與總進度
- 匯出、匯入收藏紀錄，方便備份或換裝置

收藏紀錄只存在瀏覽器的 localStorage，不會上傳。清除瀏覽器資料前請先匯出備份；匯入會取代目前的紀錄。

## 技術

React 19、TypeScript、Vite、Tailwind CSS 4，以 GitHub Actions 部署到 GitHub Pages。沒有後端，飾品資料是一份靜態 JSON。

## 本機開發

```bash
npm install
npm run dev      # http://localhost:5173/
npm run build
npm run preview  # http://localhost:4173/pikmindex/
```

## 資料更新流程

資料在 `public/data/decor.json`，由 Python 腳本從 Pikipedia 擷取，只使用標準函式庫。

```bash
npm run scrape        # 預覽 wiki 上的新類別、新款式與新顏色
npm run scrape:apply  # 寫入 decor.json
python3 .claude/skills/update-decor/scripts/check_decor.py
```

- **只增不改**：腳本只加入新項目，保留人工校對過的內容。中文名稱由人工填寫，並對照官方公告與遊戲內名稱。
- **ID 固定**：類別與款式的 ID 是收藏紀錄的 key。wiki 改名時用別名對照到既有 ID，使用者的進度不會遺失。
- **資料檢查**：檢查腳本會找出缺漏的中文名、重複類別、顏色不一致，以及被移除的 ID。

整個流程也寫成了 Claude Code skill：[`update-decor`](.claude/skills/update-decor/SKILL.md)。

## 聲明

這是非官方、非商業的粉絲作品，與 Nintendo、Niantic、Scopely 無關。遊戲圖片與名稱的權利屬於各權利人。

飾品資料與圖片來自 [Pikipedia](https://www.pikminwiki.com/Decor_Pikmin)，其文字內容採 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant) 授權，本專案經過整理與翻譯。

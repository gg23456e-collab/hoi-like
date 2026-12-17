# 史實模擬測試(tests/sim)

用 AI 對 AI 的整局模擬,以 20 項史實里程碑計分。驗收標準與種子規則寫在設計文件的「歷史驗收標準」。

## 檔案

| 檔案 | 用途 |
|---|---|
| `h.js` | 用 Playwright 開遊戲,不需要伺服器;把 `Math.random` 換成固定種子 |
| `rec.js` | 跑一局到 1944/1/1,記錄開戰、城市淪陷、投降、政變、各國每年累計被殲滅師數等,輸出一行 JSON |
| `run.sh` | 一次跑一批種子,預設同時 4 局 |
| `ms.js` | 里程碑計分:`node tests/sim/ms.js <輸出資料夾>` |
| `ch.js` | 中日戰爭結局分類:`node tests/sim/ch.js <輸出資料夾>` |

## 用法

    bash tests/sim/run.sh /tmp/out 1 24
    node tests/sim/ms.js /tmp/out
    node tests/sim/ch.js /tmp/out

- 測別的版本:`APP=/路徑/app bash tests/sim/run.sh …`
- 指定種子清單:`SEEDS="17 4031 8822" bash tests/sim/run.sh /tmp/out - -`
- 上線前驗證用分散抽樣:`SEEDS=rand24 bash tests/sim/run.sh /tmp/out - -`(從 25~10000 抽 24 個,清單存在 `/tmp/out/seeds.txt`;新舊版本要用同一份清單:第二次跑時 `SEEDS="$(cat /tmp/out/seeds.txt)"`)
- 測試開關:`CAPT=nosal bash tests/sim/run.sh …`
- 同一個種子在同一版本下結果完全相同,新舊版本用同一組種子逐局對照。
- 4 核心大約 5 分鐘跑完 4 局,24 局約 30 分鐘。

## 計分規則(2026-12-17)

- 國家投降(包含投降後在和會復國成為附庸)算戰敗。紀錄器掛在 `capitulate` 上,不會漏掉同一天復國的情況。
- 有時間窗的城市淪陷項目(華沙、巴黎、上海、南京、武漢、廣州):如果所屬國家在城市被攻下之前就投降,以投降日期計算。
- 「始終未淪陷」照字面判定;國家投降另有一項,不重複扣分。
- 舊格式的結果(沒有 `capit` 欄位)照舊規則計分。

## 執行規定

- 長時間測試一律用 Claude Code 的背景任務(`run_in_background`),單次上限 2 小時,超過就拆批。
- 跑測試期間不要修改被測的 `app/`,改動先放在暫存副本。
- 這個資料夾只放測試工具;執行測試的工作階段不修改遊戲程式,也不推 main。

## 戰鬥量測與固定戰鬥測試
- `BSTAT=1 bash run.sh <資料夾> 1 3`:跑整局時另外記錄每場陸戰(地形、天數、勝負、開打戰力比、守方/攻方倍率)、每月新開戰場數、前線投入比例、前線沒有戰鬥的連續天數、殲滅原因。只記錄,不改遊戲計算。
- `node bstat.js <資料夾> [對照資料夾]`:彙整成表。
- `node fb.js`:固定戰鬥測試(同一對相鄰省份、兩邊同樣數值,直接呼叫 battles());`node fb.js sweep`:各地形 × 要塞等級需要幾個師才打得下。

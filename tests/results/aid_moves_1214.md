# 援助與來回調兵檢測(2026-12-14,原版 v0.40.4 規則,種子 1-3,到 1942)

跑法: `cp -r app /tmp/app_diag && python3 tests/mark_ai.py /tmp/app_diag && APP=/tmp/app_diag DIAG=1 node tests/hist.js <out> 1 3 1942 3`

檢測本身不影響結果:城市失守日期與 out_t_base 完全相同(種子 3 的蘇聯師數 283 vs 288,其餘相同)。

## 來回移動(20 天內回到剛離開的省份),依「出去的命令→回來的命令」

### FRA: 移動 12988 次,來回 5508 次
- 移動來源: army:shift 4467, aiDecongest 2944, army:rearToFront 2484, retreat 2155, retakeHome 256, army:pocket 214, advance 119, aiHomeGuard 105
- 來回: army:shift→army:shift 1161, aiDecongest→aiDecongest 750, aiDecongest→army:shift 659, army:shift→aiDecongest 507, retreat→army:rearToFront 498, army:rearToFront→army:rearToFront 450, retreat→army:shift 300, army:shift→retreat 278

### CHI: 移動 19002 次,來回 2789 次
- 移動來源: army:shift 5134, army:rearToFront 3824, retreat 2077, aiDecongest 2031, retakeHome 1610, aiPeacetime 1449, army:pocket 966, advance 837
- 來回: aiDecongest→aiDecongest 572, army:shift→army:shift 369, retreat→army:rearToFront 159, aiDecongest→army:shift 142, army:rearToFront→retreat 137, army:pocket→army:pocket 120, advance→army:shift 112, army:shift→aiDecongest 87

### GER: 移動 41079 次,來回 2425 次
- 移動來源: army:shift 17488, army:rearToFront 14839, advance 3010, aiDecongest 2192, army:pocket 903, aiPeacetime 844, army:attack 663, aiHomeGuard 447
- 來回: army:shift→army:shift 482, aiDecongest→army:shift 337, aiDecongest→aiDecongest 221, army:rearToFront→army:rearToFront 166, advance→army:shift 159, army:shift→aiDecongest 155, advance→army:rearToFront 114, army:shift→army:rearToFront 95

### JAP: 移動 14168 次,來回 1670 次
- 移動來源: army:shift 4688, advance 2793, army:rearToFront 2348, aiPeacetime 1710, aiDecongest 839, none 378, army:attack 376, occGuardAssign 352
- 來回: army:shift→army:shift 415, advance→army:shift 316, aiDecongest→aiDecongest 280, advance→army:pocket 70, aiDecongest→army:shift 64, army:rearToFront→army:rearToFront 59, army:shift→aiDecongest 58, advance→army:rearToFront 52

### SOV: 移動 32877 次,來回 706 次
- 移動來源: army:rearToFront 13722, aiPeacetime 12763, army:shift 2601, aiHomeGuard 818, retreat 686, retakeHome 526, army:pocket 497, advance 477
- 來回: army:rearToFront→aiPeacetime 76, army:rearToFront→army:rearToFront 72, army:rearToFront→retreat 69, aiPeacetime→army:rearToFront 64, retreat→army:rearToFront 55, army:shift→army:shift 49, army:shift→retreat 28, advance→army:shift 23

### MAN: 移動 2040 次,來回 455 次
- 移動來源: army:shift 661, army:rearToFront 592, aiPeacetime 361, aiDecongest 321, advance 51, retreat 36, army:attack 18
- 來回: army:shift→army:shift 173, aiDecongest→aiDecongest 82, aiDecongest→army:shift 76, army:shift→aiDecongest 63, retreat→army:rearToFront 9, army:rearToFront→army:rearToFront 8, army:rearToFront→retreat 7, army:shift→army:attack 6

## 中國收到的援助

- 種子 1 裝備援助(工廠日): 1937 YUN 166, GXC 218, SHX 202; 1938 GXC 156, SHX 22, YUN 56; 1939 YUN 22
  - 1938/1: 外援工廠 9(N.lend 6 + 人物/國策 3),自有軍工 7,生產線 {'inf': 6, 'art': 2, 'ftr': 5, 'tank': 2, 'mot': 1}
  - 1939/1: 外援工廠 10(N.lend 6 + 人物/國策 4),自有軍工 10,生產線 {'inf': 14, 'art': 2, 'ftr': 2, 'tank': 1, 'mot': 1}
  - 1940/1: 外援工廠 14(N.lend 7 + 人物/國策 7),自有軍工 3,生產線 {'inf': 11, 'art': 2, 'ftr': 2, 'mot': 1, 'tank': 1}
  - 1941/1: 外援工廠 13(N.lend 3 + 人物/國策 10),自有軍工 6,生產線 {'art': 3, 'ftr': 3, 'mot': 1, 'inf': 7, 'tank': 3, 'bmb': 1, 'cas': 1}
- 種子 2 裝備援助(工廠日): 1937 YUN 136, GXC 183, SHX 160; 1938 GXC 153, YUN 82; 1939 YUN 292; 1940 YUN 27
  - 1938/1: 外援工廠 9(N.lend 6 + 人物/國策 3),自有軍工 10,生產線 {'inf': 10, 'art': 2, 'ftr': 4, 'tank': 2, 'mot': 1}
  - 1939/1: 外援工廠 10(N.lend 6 + 人物/國策 4),自有軍工 11,生產線 {'inf': 16, 'art': 2, 'ftr': 2, 'mot': 1}
  - 1940/1: 外援工廠 14(N.lend 7 + 人物/國策 7),自有軍工 12,生產線 {'inf': 9, 'art': 3, 'ftr': 8, 'mot': 1, 'tank': 3, 'bmb': 1, 'cas': 1}
  - 1941/1: 外援工廠 20(N.lend 10 + 人物/國策 10),自有軍工 3,生產線 {'inf': 11, 'art': 3, 'ftr': 8, 'mot': 1, 'tank': 3, 'cas': 1, 'bmb': 1}
- 種子 3 裝備援助(工廠日): 1937 SHX 226, YUN 115, GXC 175; 1938 GXC 182
  - 1938/1: 外援工廠 9(N.lend 6 + 人物/國策 3),自有軍工 10,生產線 {'inf': 7, 'art': 3, 'ftr': 6, 'tank': 2, 'mot': 1}
  - 1939/1: 外援工廠 10(N.lend 6 + 人物/國策 4),自有軍工 13,生產線 {'inf': 15, 'art': 2, 'ftr': 3, 'tank': 2, 'mot': 1}
  - 1940/1: 外援工廠 8(N.lend 1 + 人物/國策 7),自有軍工 4,生產線 {'inf': 10, 'art': 1, 'mot': 1}
  - 1941/1: 外援工廠 11(N.lend 1 + 人物/國策 10),自有軍工 5,生產線 {'art': 3, 'mot': 1, 'inf': 6, 'tank': 2, 'ftr': 3, 'cas': 1}

結論:
- 外國(蘇聯、美、英)電腦從未送裝備給中國;只有中國各派系互送。原因:aiAid 開頭 `if(!D.war.length)return`,沒參戰的電腦國家不會執行援助,victimAid(援助被侵略方)只有玩家用得到。
- 中國的外援工廠 9~20 座,跟自有軍工廠(3~13)差不多;生產線步兵裝備約佔一半。
- 來回移動最大來源:aiDecongest 自己來回、前線過剩調整(army:shift)自己來回、以及兩者互相拉扯。

## 疏散改法 CAPT=decong(種子 1-3,到 1942)
aiDecongest 算空位時扣掉正在開往該省的己方與盟軍,算擁擠時不算正要離開的部隊(所有國家相同)。
- 來回移動:法國 5508→2639、中國 2789→1251、日本 1670→644、德國 2425→1170、英國 2806→1259、滿洲 455→53、蘇聯 706→690
- 戰鬥天數 1937-41:德>法 1752→1431、日>中 2104→1547、德>蘇 221→319、德>波 222→161
- 城市:重慶 3 局都沒失守(原版 3 局都失守);南京 1938/9、1938/5、未失守(原版 1938/4、1938/10、1938/12)
- 中日和談:2/3 局(1939/3、1940/11),原版 3/3
- 巴黎:種子 1 1941/1 失守(原版沒失守),種子 2、3 相同
- 判斷:來回移動減半,結果有好有壞、沒有明顯變壞;3 局差異大

## 四組比較(種子 1 到 3,跑到 1942,2026-12-14)

開關:decong = 調兵依目的地算人數;aidpeace = 和平時期電腦援助被侵略的國家(不影響自己、每 30 天每個受援國上限約 2 個步兵師的裝備)。

| | 原版 | 只開 decong | 兩個都開 | 只開 aidpeace |
|---|---|---|---|---|
| 中日和談 | 1940/5、1941/1、1939/12 | 1939/3、1940/11、無 | 1939/3、1941/8、1939/8 | 1939/4、1940/1、1940/6 |
| 南京失守 | 1938/4、10、12 | 1938/9、5、守住 | 1938/5、11、12 | 1938/4、8、1939/6 |
| 重慶失守 | 1939/5、1940/3、1938/7 | 守住 ×3 | 守住、1938/12、1939/8 | 守住、1939/8、1940/2 |
| 巴黎失守 | 守住、1941/1、1941/2 | 1941/1、1941/1、1941/2 | 守住、1941/1、1941/1 | 1941/7、1941/4、1941/6 |
| 中國師數 1942 | 86/106/103 | 88/116/171 | 110/96/94 | 96/152/81 |
| 來回移動 FRA/CHI/JAP/GER | 5508/2789/1670/2425 | 2639/1251/644/1170 | 2248/1051/873/850 | 4687/3031/1492/2763 |
| 中國收到的援助(3 局合計 IC) | 2572 | 7204 | 10578 | 9567 |

結論:重慶守住、來回移動減半都來自 decong;aidpeace 讓中國多收到 3 到 4 倍援助,但和談月份、城市失守和原版差不多,看不出幫助。援助主要來自小國(愛爾蘭、比利時、西藏、新疆),蘇聯因為先留自己的需求一次都沒送。

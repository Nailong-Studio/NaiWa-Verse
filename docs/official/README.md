# 奶蛙官网与游戏素材库（v1.5.0）

本目录收集 2026-12-27 从奶蛙官网（https://milkyfrog.com/ ）与官网收录的奶蛙小游戏拉回来的展示素材，供 `family.html` 的「官网狂笑展厅」使用。版权归奶蛙官网、各游戏作者与原权利人所有；本站仅作非商业展示、注明来源，如权利人异议可提 Issue 下架。

| 文件 | 说明 | 来源 |
| --- | --- | --- |
| `mf-stream.mp4` | 官网首页「狂笑」循环原片，720×1122 / 24fps / 17.5s / H.264+AAC / 790 KB | https://static.milkyfrog.com/assets/mf-stream-90303387e2.mp4 |
| `mf-poster.jpg` | 官网狂笑原片首帧 Poster，720×1122 | https://static.milkyfrog.com/assets/mf-poster-a73129b5.jpg |
| `mf-logo.webp` | 官网 Logo，128×128 | https://static.milkyfrog.com/assets/mf-logo-fa90fe23.webp |
| `site-home.webp` | 奶蛙官网首页实拍（1440×1000），作为「官网背景」参考 | https://milkyfrog.com/ |
| `cand-laugh-hd.mp4` | 馆藏 NW-12-005《奶蛙-大笑》转 H.264 版本，720×982 / 15.4s | 本站 `videos/奶蛙-大笑.mp4`（奶蛙艺术圣殿，HEVC 1080×1474） |
| `cand-laugh-hd.jpg` / `cand-fan.jpg` | 选片台候选项封面帧 | 由上两段视频抽帧 |
| `bgm-cosmic-giggle.m4a` | 原创背景音乐《星海狂笑》，150s 无缝循环 / AAC 128k / 2.4 MB | 本站用 text_to_music 原创生成；首尾 2s 交叉淡化做无缝循环，不含第三方采样 |
| `media.json` | 选片台与 BGM 元数据 | 本站整理 |
| `games.json` | 官网游戏收录页 84 张卡片去重后 76 款游戏（slug / 名称 / 作者 / 链接 / 封面），含 6 款实拍信息 | https://milkyfrog.com/games |
| `games/covers/*.webp` | 76 张 256×256 游戏封面；从官网单张雪碧图 `sprite-f65b6dff.webp`（1152×2496，6×13 格）按卡片 background-position 裁切 | https://static.milkyfrog.com/assets/games/ · 各游戏封面 `assets/games/<slug>-*.webp` |
| `games/shots/*.webp` | 6 款游戏实拍（1280×800 缩到 960×600）：奶蛙农场 / 奶蛙矿工 / 合成大奶蛙 / 奶蛙神跑 / 奶蛙放屁 / 奶娃 Jump | 2026-12-27 用真实浏览器打开对应游戏页面截取 |

## 选片结论

首屏默认循环 **官网原片 `mf-stream.mp4`**：动画最完整（站立→大笑→捂肚→扶头→笑倒在地）、只有 790 KB、H.264+AAC 通用编码、与官网当前使用版本一致；馆藏高清版与社区短片作为备选放在 `media.json`，可在 `family.html#loop-picker` 一键换片。

## 备注

- 官网原片与馆藏 NW-12-005 是同一套狂笑动画（官网版 17.5s、馆藏版 15.4s），因此只作展示素材放在 `official/`，不重复计入 `assets.json` 的 2189 件编号馆藏。
- 游戏封面只用于展示与跳转，不包含任何游戏代码或音频；游戏本体请前往各作者页面游玩。
- v1.4.0 的自建 3D 展位（`family-3d.js`、`vendor/three.module.min.js`、`family/tex/`）已在 v1.5.0 移除。

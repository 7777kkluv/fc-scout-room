# FC 球探室

FC 足球世界中国版球员卡资料站。页面使用原生 ES 模块与 CSS，访问者可以按中文名、英文名、别名、活动、场上区域、主位置和总评筛选。详情页展示已核实属性，支持查阅同一球员的其他版本。对比页仅匹配主位置、基础总评同时相同的不同卡片，差值以右侧减去左侧计算。

## 本地预览

使用 Node.js 22 或更高版本，在仓库根目录运行：

```powershell
node scripts/build-data.mjs
node scripts/serve.mjs
```

在浏览器打开 http://localhost:4173/ 。指定其他端口可运行 `node scripts/serve.mjs 4174`。预览服务仅监听本机。修改源数据后重新运行构建脚本，然后刷新页面。

## 数据维护

- 在 `data/players.json` 中维护球员身份。已有球员沿用现有 ID，补充常用中英文名和别名。
- 在 `data/cards/` 的 JSON 文件中按资料批次维护卡片。每批填写国服资料原文链接和核对日期，每张卡包含独立 ID、球员 ID、活动、主位置、基础总评、卡面路径和已核实的属性。若不同卡片来自不同原文，分为不同批次。
- 卡面放在 `site/assets/cards/`。当前卡面摘自同批来源的官方公开配图，详情页可回溯原图。活动未注明的对照卡保留“国服专题对照卡”标签。
- 属性键由 `data/attributes.json` 定义，门将和外场球员使用各自字典。尚无数据的属性省略或使用 null。六项齐全才计算总和；两侧都具备数值才计算差值。
- 运行构建脚本会检查重复身份、卡片 ID、属性字典、数值类型、主位置和卡面路径，然后生成 `site/data/catalog.json` 和按卡片拆分的详情 JSON。首页只加载索引，详情与对比按需读取数据。移除旧卡时，重新部署从干净检出生成的站点即可移除旧产物。
- 当前数据为国服公开资料选录。官方原文中的总评和分项只在对应卡片上使用。活动名单列出的总评可单独收录。

## 页面和模块

`site/index.html`、`site/player.html`、`site/compare.html` 分别是搜索、详情和对比入口。`site/js/pages/` 负责页面交互，共用的数据读取、搜索和对比规则分别放在 `site/js/data.js`、`site/js/search.js`、`site/js/compare.js`。`site/css/` 负责宽屏及手机布局。所有链接使用相对路径，支持 GitHub Pages 的仓库子路径。

## GitHub Pages

把本项目放到 GitHub 仓库的默认分支，在 Settings → Pages → Source 选择 GitHub Actions。`.github/workflows/pages.yml` 默认监听 main，分支名称不同时调整 branches。推送后工作流校验数据，打包 site 目录并部署。也可在 Actions 中手动运行 Publish player database。

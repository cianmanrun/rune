# Etchy 公开前端本地版

双击 Start-Etchy.cmd，打开 http://127.0.0.1:18643/ 。需要 Python 3.10 或更高版本，启动只用标准库。关闭服务窗口后需要重新启动。也可运行 python server.py 18643。

site 包含从 etchy.fun 获取的浏览器发布版、路由、图表、Worker、字体和图片。data 目录保存于 2026-12-10 采集的公共接口响应，coins.json 是当次 Rune 目录。routes.json 列出页面及动态模板，checked-pages.json 记录浏览器检查，image-coverage.json 和 pair-coverage.json 记录图片覆盖情况。

页面优先显示快照中的价格、活动和统计。部分历史图表、持有人列表及储备明细在首次访问时向 Etchy 公开只读接口加载，成功后缓存。完全离线时可在 PowerShell 设置 $env:ETCHY_OFFLINE='1' 后启动；未缓存的查询会显示不可用。区块浏览器和社交链接通往外站。

本包包含已编译的公开前端。原始开发仓库、后台、私人账户数据、实时事件流及交易服务不在包中。服务只监听本机，钱包签名、发币、跨链和真实交易未接入。页面中的历史数据不代表当前链上状态。

原站 https://etchy.fun/ ，公共数据来源 https://api.etchy.fun/ 。

## GitHub Pages

公开只读站点位于 https://cianmanrun.github.io/rune/ 。静态版使用仓库里的页面、图片和数据快照。在线版不会提交发币、交易或钱包请求。部分逐笔历史及未归档的查询仅在本地服务联网时可用。

每次推送到 main 后，GitHub Actions 运行 python pages/build.py 并部署生成的 _pages 目录。本地 Python 服务仍然从 site 与 data 运行。

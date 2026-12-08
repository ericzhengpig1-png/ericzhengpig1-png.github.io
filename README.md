# AI 报告与投资资讯

公开网站：<https://ericzhengpig1-png.github.io/>

两个并列入口：

- **AI 报告**：<https://ericzhengpig1-png.github.io/>（仓库根目录 `index.html`）
- **投资资讯**：<https://ericzhengpig1-png.github.io/invest/>（`invest/index.html`）

页眉和页脚都有「AI 报告 | 投资资讯」。定期报告、专题报告和写作模板页也能切过去。

投资资讯的帖文和博主名单在 `invest/data/feed.json`。页面打开时读取这份文件，不需要构建。更新名单或资讯时改 JSON 再提交即可。

GitHub Pages 从 `main` 分支的 `/` 发布。根目录的 `.nojekyll` 用来避免 Jekyll 隐藏或改写这些文件。

本地预览：在仓库根目录运行 `python3 -m http.server`，然后打开 <http://127.0.0.1:8000/> 和 <http://127.0.0.1:8000/invest/>。直接双击 HTML 时，投资页读不到 JSON。

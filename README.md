# siona01.github.io

[Crystalline — Human × Snowflake](https://siona01.github.io/)

点击首页雪花，依次查看六种形态。按提示向下滑动，进入六重观察。每章完成选择后，点击底部按钮继续。完成六章后，网站会显示对应的雪花和解读。进度保存在当前浏览器的本地存储中。

## 项目结构

- `src/` 包含首页、观察画廊、结果页的 React 源码和技术章节模板。
- `branches/` 包含六个互动章节、导航和答题逻辑。第五章由 `src/technology.html` 生成。
- `global.css` 沿用原项目编译好的全局样式。原始全局样式和布局保存在 `src/` 供参考。
- `observations/` 和 `snowflakes/` 存放画廊、首页和结果页使用的图像。
- `assets/` 包含构建后的脚本、模块样式、Inter 字体及许可文件。

## 构建

使用 Node.js 22 或更高版本，在仓库根目录运行 `npm ci` 和 `npm run build`。构建脚本会更新静态入口、浏览器脚本、模块样式和第五章。GitHub Pages 从 main 分支根目录发布。站内路径以域名根目录为起点。


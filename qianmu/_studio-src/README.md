# 千幕设计工作站 3.0

线上路径为 `/Munu/qianmu/#studio`。首页保持原生脚本，仅在进入设计总监时加载 React 画布，首次进入立体打样时加载 Three.js。工具和版本留在同一浏览器，普通编辑无远程模型调用。工作站的「AI 快设计」沿用原有平台，用户点击生成才会发送文字。

## 使用与边界

1. 选择门头、文化墙、海报、ISO B5 或方形。自定义尺寸单位为毫米，画幅宽高比在 0.3 到 10 之间。可以调整字号、字体、平移文字组和替换图形。建议功能在本机匹配文案关键词，并给出一个可选的行业配色和版式。
2. 品牌页可设置十六进制颜色、导入 Logo、读取 DESIGN.md 常用颜色与字体字段。不会执行文档中的指令。导入后核对色值。品牌参考色源自第三方研究，不能代表品牌官方规范。
3. 三案对比保留当前方案的移动位置，切换到其他方案会回到该方案的基准位置。存一版保存本机快照，最多 12 版，实际容量受浏览器限制。清理网站数据前先导出。
4. SVG 保留文字、形状和毫米尺寸。Logo 经过本机栅格化，长边最多 800 像素。PNG 长边 3072 像素。导出采用屏幕色彩，印前需核字、转曲、校色、检查出血。版面检查为启发式估算，不能替代人工审稿。3D 使用画面纹理与板材几何体，厚度为相对比例，不能用作施工图。
5. 三案 ZIP 包含三份 SVG、对比网页、设计说明和品牌规范。解压后打开 index.html 进行比稿，或将 design-systems/qianmu-brand 文件夹放进本地 Open Design 的 design-systems 目录。没有自动启动、连接或同步 Open Design。

## 项目来源与整合方式

| 上游 | 此版本使用范围 |
| --- | --- |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 从 colors.csv 中提取 24 组行业配色。presets.js 保留行号。参考焦点、触摸和减少动态效果指南。 |
| [Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) | 选取 Apple、Linear、Notion、Stripe、Supabase、Vercel 研究文档中的 canvas、ink 和 primary 色值。支持本地规范导入与导出。 |
| [Impeccable](https://github.com/pbakaus/impeccable) | 参考先找问题再修正的评审流程，自行编写对比度、层级、留白及碰撞检查。 |
| [Hallmark](https://github.com/Nutlope/hallmark) | 将避免通用渐变、堆砌卡片及虚构信息等原则用于模板和 AI 说明。加上重复标题和示例文案提醒。 |
| [Open Design](https://github.com/nexu-io/open-design) | 本地多案与版本工作流，导出 od-design-system-project/v1 结构的品牌包。 |
| [React Bits](https://github.com/DavidHDev/react-bits) | 三案预览使用 TiltedCard。构建从固定提交加载组件，页面运行不访问上游。仅将组件作为应用的一部分使用。 |
| [Motion](https://github.com/motiondivision/motion) | 使用 motion/mini 实现布局与视图过渡，尊重减少动态效果设置。 |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | Canvas 与 Three.js 实现可旋转板材、灯箱、厚度与灯光预览。 |
| [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) | 开发阶段的独立浏览器验收脚本，不给访客电脑开启调试。 |

许可证在 ../studio/NOTICE.txt。未打包外部智能体或第三方完整工作台。

## 开发与检查

在本目录运行 Node.js 24、npm ci 和 npm run build，构建结果输出到 ../studio。首次构建需要访问 npm 及 GitHub。保留与构建一致的文件名，如有更新也应更新 index.html 的版本参数。从仓库根目录启动 python -m http.server 8732，然后在此目录运行 npm run check。可用环境变量 CHROME 指定浏览器程序，QA_DIR 指定系统临时目录以保留验收截图。默认检查 390 与 1440 像素视窗。使用 npm run check -- https://18109508337-hub.github.io/Munu/qianmu/ 可检查发布版本。

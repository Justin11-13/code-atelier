# Code Atelier · 码间

个人编程学习工作台。使用 React、TypeScript、Vite 与 CSS Modules；浅色采用冰蓝与白色，暗色采用黑色与石墨灰，冰蓝用于操作与重点提示。支持键盘操作和减少动态效果偏好。既可在浏览器使用，也可打包成自带运行时的 Windows 独立 App。学习记录存于当前浏览器或 App。可选的课内 AI 助教通过本机服务连接 Codex CLI / Claude Code CLI，沿用 CLI 登录，无需网站账号或数据库服务。

## 启动

需要 Node.js 24 LTS 与 pnpm 12。

```powershell
pnpm install
pnpm dev --port 5174
```

打开终端显示的本机地址。固定使用同一地址与端口，避免把不同浏览器存储空间误认为记录丢失。

Windows 独立桌面 App：在项目目录构建并安装快捷方式。构建时下载锁定的 Electron 运行时；最终 App 不依赖系统 Chrome、全局 Node 或 pnpm。安装命令只创建或更新本项目的 `Code Atelier.lnk`，不会添加开机启动项或更改系统认证、网络与环境变量。

```powershell
pnpm desktop:build
.\scripts\install-desktop-shortcut.ps1
```

双击快捷方式会直接运行带自己图标的 `Code Atelier.exe`：独立窗口、原生最小化/最大化/关闭、无地址栏和浏览器标签、无 PowerShell 窗口。多次双击唤回同一窗口，记住窗口大小与最大化状态。关闭 App 会结束它自己的本机服务和未完成的 AI 请求。只有主动点击外部 HTTPS 教材链接时才调用系统浏览器。

产物位于忽略的 `desktop-dist/<构建时间>/Code Atelier-win32-x64/`，必须保留整个文件夹；`.cache/desktop/latest.json` 指向最近构建。更新后重新运行 `pnpm desktop:build` 和安装脚本；旧构建不自动删除。`pnpm desktop` 也可打开最近构建，`node scripts/launch-app.mjs --check` 仅检查运行中的 App 服务。该个人本地构建没有代码签名、自动更新或对外发布流程。

App 在自身进程内使用固定的 `http://127.0.0.1:5186` 提供打包静态资源及 CLI 助教，和开发网页的 5174 端口相互独立。端口被占用会显示错误，不终止其他程序。界面采用隔离上下文与 renderer sandbox，不能访问 Node；外部窗口、webview、非 HTTPS 外部导航和额外权限默认关闭。打包依据 [Electron application distribution](https://www.electronjs.org/docs/latest/tutorial/application-distribution) 与 [security](https://www.electronjs.org/docs/latest/tutorial/security)。

学习记录、主题和窗口偏好保存在 `%APPDATA%/Code Atelier/`，日志为其中的 `desktop.log`。App、Chrome 与 Codex 侧边浏览器各有自己的学习记录。转移时从设置页导出 JSON，再到 App 导入；不会自动读取其他浏览器的用户目录。实验室草稿需另外下载源码备份。

项目 `.npmrc` 将 pnpm store/state 缓存放在 `.cache/` 并采用复制模式，避免受限 Windows 环境的全局缓存与硬链接问题；也可显式指定：

```powershell
pnpm install --store-dir .cache/pnpm-store --state-dir .cache/pnpm-state --config.package-import-method=copy
```

```powershell
pnpm build
pnpm preview --port 5174
```

`dev` 与 `build` 会从锁定的 npm Pyodide 包复制浏览器运行时到忽略的 `public/runtime/pyodide/`。Monaco、Three.js 及其 Worker 由 Vite 打包，运行不依赖外部 CDN。构建产物位于 `dist/`；静态服务器需要将页面路由回退至 `index.html`。项目不包含自动发布配置。

## 学习与运行

- 12 条路线，每条 24 节课程、120 道理解题、两个完整参考项目。Python、PHP、JavaScript、C#、Three.js 为推荐入口；其余路线为 C、C++、Java、Visual Basic .NET、R、SQL、Rust。
- 语言热度固定采用 [TIOBE 2026-10 前十](https://www.tiobe.com/tiobe-index/)，另加入 PHP 与 Three.js 专题；Three.js 是 JavaScript 3D 库。每条路线链接到相应官方资料。
- Python 使用 Pyodide 的标准库环境。执行位于 module Worker，支持预置 stdin。浏览器可使用顶层 `await`，本地异步示例按课程说明改用 `asyncio.run`。本机文件系统与 Pyodide 的内存文件系统独立。
- JavaScript 控制台练习在 Worker 中执行，支持 `stdin` 和逐行 `readline()`；DOM 练习在不允许同源权限的 sandbox iframe 中预览，禁止网络请求。代码题只对实际标准输出判题；不会把自评标记显示为自动通过。
- Python 与 JavaScript 控制台每次执行上限为 5 秒，初始化另有 60 秒限制，输出上限为 10,000 字符。停止会终止 Worker；旧任务的消息不会覆盖新结果。
- Three.js 使用 WebGL 2、OffscreenCanvas 与独立 Worker。工作台代码获得 `THREE`、`canvas`、`width`、`height`、`pointer`、`onFrame(callback)`、`report(value)`；`time` 单位为秒。尺寸和指针通过消息传递，预览可停止、重跑，并检测失去响应。原生项目使用普通浏览器 Three.js API，不依赖工作台辅助函数。
- PHP、C# 等本地练习提供工具链说明、完整代码、预期结果和自评。SQL 以 SQLite 为方言；R 使用 base R。练习中的写文件、建表、更新及删除语句仅应在独立教学目录或内存数据库执行。
- 示例与练习分别保存草稿，项目文件有独立草稿。笔记、收藏、选择题、自动通过、自评完成和项目状态保存在 IndexedDB，主题偏好保存在 localStorage。
- 路线页按基础、进阶和项目展示学习地图，区分自动通过与自评完成；课程全部完成后，首页会推荐项目。工作台支持记忆专注模式、从讲解直接进入练习，以及练习通过后继续下一课。
- 阅读区提供「讲解 / 练习 / 检查 / 笔记」章节跳转和 14–20px 字号，字号会在本机记忆。五题进度分别显示未作答、已掌握和需要巩固，答题数量与正确数量分开统计。
- 课程示例、参考实现、项目文件、对照页与助教代码采用按需加载的本地 Highlight.js 语言语法，区分关键字、函数、字符串、类型、数字与注释。Monaco 使用对应配色。未知语言或超过 50,000 字符的代码保留原文显示，小屏幕轻量编辑器保留原生纯文本输入。
- 编程练习输出不匹配时展示首处差异的行、列与实际/预期片段，可显示空格和制表符。比较与判题使用相同的末尾空白和 CRLF 归一化规则。修改代码或输入后，旧结果明确标注为上次运行，重新运行后才显示本次判题反馈。
- `Ctrl+Enter` / `⌘+Enter` 在代码工作区内运行代码。标准输入可折叠，有预置输入的课程会默认展开；折叠不会清空输入。恢复起始代码后，可在继续编辑前撤销；自评完成也可撤销，自动判题通过记录保留。
- 保存提示以 IndexedDB 事务完成为依据，存储失败时显示未保存与导出入口。课程筛选保存在 URL 中，返回和刷新后可恢复；逐字输入搜索使用替换历史，避免返回键逐字回退。
- 课程筛选可单独清除；跨语言对照可交换左右语言，概念与语言选择保存在 URL。收藏与笔记支持搜索和分类，按最近修改排序。
- 设置页可导入、导出 JSON。导入前检查版本与字段、显示预览；冲突保留本机整条记录。清除站点数据、隐私窗口或更换设备前需要自行备份。读取损坏记录时会提示，避免用空记录覆盖原数据。

## Degree / Intern 题库与 theory

`/practice` 提供 12 条路线共 36 道深度训练：每条路线一题理论解释、一题调试与测试、一题工程任务，另有 4 个理论要点，共 48 项。内容覆盖可变对象、异步并发、事务原子性、内存与资源生命周期、数值与文本边界、稳定报表、测试和复杂度。按语言、题型、Degree / Intern 层级及关键词筛选，条件保存在 URL；每题链接到相关课程和技术资料。

每题包含原创任务、前置课程、验收场景、参考解析和四项共 10 分的评分标准；24 道代码题提供起始代码与完整参考实现。Python / JavaScript 在浏览器 Worker 中真实运行自测，使用课程相同的超时、停止和输出限制。成功退出不代替验收或自动评分，其余语言在本地运行并自评。Three.js 调试题在课程场景工作台运行，工程题提供普通 Vite 组件的挂载、缩放、动画与释放实现。

题目中的作答、代码和自评单独保存，修改作答或代码后重新自评；它们不会增加课程的自动通过数。已有 v1 JSON 格式新增可选 `practice` 字段，原备份仍可导入，IndexedDB 数据库及对象仓库版本不变。导入校验题目标识、内容大小和评分项，冲突保留本机整条记录。进阶题可以直接调用现有 CLI 助教，会附带当前题、theory、作答与勾选的代码/输出；发送前可预览。

这部分按本科实习常见工程能力组织，评分标准用于自测与展示证据；不同岗位仍需结合其实际技术栈、团队流程和项目要求补充训练。

## Three.js / WebGL 实时渲染

侧栏「实时 3D 实验室」打开 `/lab/graphics`；可切换 Three.js 场景与原生 WebGL 2 / GLSL。提供完整冰蓝模型与渐变三角形示例、编辑器、输出、源码下载、可撤销恢复、AI 代码求助，以及渲染管线、坐标和资源生命周期的 theory。两个引擎的草稿分别保存在当前 App 的 localStorage，刷新会恢复；实验室草稿不纳入学习记录 JSON，使用下载备份。

点击「运行场景」手动渲染，或打开「实时预览」：修改代码后停顿 800ms 自动重跑。新 Worker 首帧成功后才替换旧场景，语法、GLSL 编译或初始化错误时保留上个正常场景。停止会同时关闭自动更新、取消等待并释放 Worker；离开页面也会释放。预览支持指针、窗口缩放与全屏。所有 Three.js 课程工作台共用同一实时画布。

渲染器使用 OffscreenCanvas 与 WebGL 2，在 App 内连续绘制，不打开浏览器页面。工作台注入 `THREE`、`canvas`、初始 `width` / `height`、归一化 `pointer`、`onFrame(time)` 与 `report(value)`；WebGL 可直接从 `canvas` 创建上下文。`time` 以秒计，原生 WebGL 缩放后在帧回调中读取 `canvas.width/height` 更新 viewport。不能在 Worker 中使用 `document` 或直接粘贴含 npm import 的完整网页；工程项目提供普通 Vite 版本。设备缺少必要图形能力时显示说明，保留教程和下载。

代码执行为个人教学用途。Worker 和 iframe 用于隔离界面生命周期，不能作为运行来自陌生人的恶意程序的完整安全边界。首版没有服务器执行服务、云端同步、账户、支付或课程管理后台。

## 课内 AI 助教

使用 `pnpm dev` 或 `pnpm preview` 启动后，在课程页点击「问 AI」、题目旁的「这题问 AI」或运行区的「问 AI 看代码」。助教抽屉采用冰蓝浅色与黑灰暗色主题，支持手机、键盘焦点循环、Escape、取消与失败重试。

桌面宽度至少 1280px 时，可在助教右上角切换「并排学习」；此时课程和编辑器仍可操作，偏好保存在本机，窄屏自动使用浮层。回答支持标题、列表、表格和代码块，可复制代码或完整回答。回看旧回答时不会被新结果强制拉到底部，可点「回到最新回答」。等待时仍可写下一问题，重试不会清空这个草稿；输入框随内容增高。上下文预览使用课程、代码、输入与运行状态标签，并可刷新。

1. 本机需安装并登录 Codex CLI 或 Claude Code CLI，服务会从 `PATH` 检测。已验证 Codex `0.153.2` 和 Claude Code `2.1.296`。首次登录由你在终端执行 `codex login` 或 `claude auth login`；网页不读取或保存 token，也不修改 CLI 的认证和全局配置。
2. 在助教右上角连接设置选择 CLI；模型 ID 可留空。默认选择已安装的 Codex，否则选择 Claude。安装检测不代表登录与额度有效；请求失败会显示登录、额度或连接提示。选择仅保存在服务进程内，重启后恢复默认。
3. 发送时会附带本课讲解、练习要求与选中的理解题。代码、stdin、运行输出和错误可分别勾选，发送前可展开上下文查看。如果运行后又修改代码或输入，会标明结果来自上次运行；执行中或尚无完整结果也会注明。不会自动附带笔记、其他课程、截图或个人文件；附带内容会交给所选 CLI 的模型服务，使用其账号额度。
4. 网页对话仅保存在当前课程内存中，刷新或换课后清空。每次提供最近最多 12 条、合计 24,000 字符的对话；代码最多 16,000 字符，输入、输出、错误和题目各最多 6,000 字符。回答最多展示 16,000 字符，超出时提示继续提问。

本机接口由 `server/assistant.ts` 通过 Vite dev / preview 中间件提供，限制 loopback Host 与同源 JSON 请求，不提供任意命令接口。`server/cli.ts` 使用 `spawn` 的独立参数数组和 stdin，不经过 shell；Windows 优先定位 native CLI，npm wrapper 回退至 Node 入口，进程窗口保持隐藏。每次只运行一个回答，超时 120 秒，输出有上限，取消会终止该次子进程树。AI 返回的代码仅展示与复制，不自动运行或写入编辑器。

Codex 使用临时、只读、无用户配置的 exec 会话，禁用 shell、浏览器、插件、hooks 等功能；复用其登录，模型 ID 留空时采用 CLI 内置默认模型。Claude 使用 print、safe mode、空工具集、空 MCP 配置和不持久化会话模式。两者工作目录为忽略的 `.cache/assistant-workspace/`，不复用或干预已有 CLI 会话。仅将 `dist/` 放到普通静态服务器时，课程仍可使用，CLI 助教需要上述本机 Node 服务。

官方接口依据：[Codex non-interactive mode](https://developers.openai.com/codex/noninteractive)、[Claude Code CLI reference](https://code.claude.com/docs/en/cli-reference)。每种 CLI 使用自身的登录、模型可用性和用量规则。

## 内容维护

`src/content/catalog.ts` 定义路线信息；`src/content/tracks/` 各文件独立编写 24 个知识点。`builder.ts` 补齐一致的元数据、练习呈现与理解题结构。每课固定 5 题，保留原 q1/q2 ID 以兼容旧备份；`quizzes.ts` 根据本课术语、代码与任务生成补充题，Python 的三道补充应用题独立编写在 `python-checks.ts`。全部选项含解释，答题可重选。完整项目在 `projects.ts` 和 `native-projects.ts`，跨语言对照在 `comparisons.ts`。内容通过动态 import 按路线加载。

`LearningTrack`、`Lesson`、`Exercise`、`Project` 的契约位于 `src/content/types.ts`。新增内容应保留稳定 ID，并包含原理、误区、可运行代码、期望输出、练习、答案和解释；不要仅替换语言名称复用教材。项目必须包含全部参考文件、运行步骤和验收要求。

`src/content/practice/` 独立维护进阶题、theory 与评分标准；`types.ts` 定义 `PracticeQuestion` / `PracticeTrack`，仅共享标识和评分权重，不套用跨语言讲解。新增题目需要同步更新允许的记录 ID、内容总数与校验，并实际执行可用工具链和浏览器参考代码。

`src/runners/` 定义 `RunnerAdapter` 与 Worker 消息协议；`src/store/` 管理数据校验和持久化；`src/pages/` 组织页面，`src/components/` 提供编辑器、运行区等复用模块。路线、课程阅读、运行面板、编辑器分别使用 `Track.module.css`、`Lesson.module.css`、`Playground.module.css`、`Editor.module.css`；Monaco 使用配套的冰蓝明暗语法主题。窄屏「讲解 / 代码 / 结果」保留已挂载的编辑器和草稿，支持方向键切换。`useDialogFocus.ts` 统一处理导航与目录的键盘循环、Escape、背景滚动锁和焦点恢复。交互动效集中于 `motion.css` 和 CSS Modules，遵循 `prefers-reduced-motion`。

## 验证

```powershell
pnpm lint
pnpm typecheck
pnpm test --run
pnpm check:content
pnpm check:samples
pnpm check:projects
pnpm check:practice
pnpm build
pnpm check:build
pnpm exec playwright test
pnpm desktop:build
pnpm check:desktop
```

- Vitest 检查备份结构、冲突处理、输出比较、5 题完整性、CLI 结果解析、进程取消、同源限制、上下文边界和超时恢复。网关异常测试使用受控 CLI 夹具，不消耗真实模型额度。测试变换缓存位于项目 `.cache/`。
- 新增阅读与助教 HCI 检查：并排操作、阅读字号记忆、五题状态跳转、完整可见对话、复制、保持阅读位置、下一问题草稿、失败重试和 390×480 短屏输入。多色语法验证全部 12 条路线的原文保真、HTML 惰性显示及复制结果；静态语法依据 [Highlight.js Core API](https://highlightjs.readthedocs.io/en/latest/api.html)。
- 内容校验检查 12 条路线、288 课、1440 道理解题、24 个项目及 72 个对照条目，以及稳定 ID、关联、答案和链接格式。外部资料链接不进行持续监控。
- 样例检查检测本机工具链，执行可用语言的示例及参考答案。完全相同的代码与输入复用已验证结果，缺少工具链明确输出 `UNVERIFIED`。可用 `pnpm check:samples --track sql` 复测单条路线。SQLite 夹具使用与命令行相同的自动提交模式。
- 项目检查在 `.cache/project-checks/` 下的独立目录执行 Python、PHP、C#、VB、SQL 参考实现，包含非法输入；不会触碰真实数据库。
- `check:practice` 在 `.cache/practice-checks/` 下执行进阶代码参考实现，比较实际输出；缺少工具链明确报告 `UNVERIFIED`。Python / JavaScript 另有浏览器真实运行检查，Three.js 检查实际动画、窗口缩放、减少动态效果和幂等资源释放。题库还检查 36 个详情入口、作答与自评保存、备份合并、AI 上下文和 320/768/1440px 明暗布局。
- `check:desktop` 在独立 QA 用户目录启动真正打包的 EXE，验证原生窗口、单实例、隔离设置、Python / Three.js、CLI 安装检测、进阶题和关闭重开后的草稿、笔记与主题；结束时关闭 QA App。浏览器测试另验证 Three.js / WebGL 自动更新、错误保留旧场景、GLSL 错误、缩放、停止恢复及分引擎草稿，不调用真实模型生成回答。
- Playwright 使用已安装的 Chrome，覆盖导航、草稿、答题、错误、超时、停止、stdin、DOM、Three.js、备份、项目、PHP HTTP 表单、动效偏好与键盘，以及 1440×900、768×1024、390×844 和 320px 窄屏的溢出与卡片对齐。额外检查专注模式、快捷运行、复制输出、恢复撤销、真实保存失败反馈、搜索返回状态、导入文件竞争、触控尺寸及主要文字对比度。结果截图位于忽略的 `test-results/`。受限沙箱可能阻止 Chrome 将下载写入磁盘，应在有正常文件权限的本机终端运行下载测试。
- `check:build` 临时在本机 5185 端口打开生产预览，验证首页、Monaco、Python WASM 与 Three.js Worker，并检查没有外部资源请求；检查结束会关闭服务。
- C、C++、Java、R、Rust 的本地执行需要对应 GCC/Clang、JDK、R、Rust 工具链；未安装时不能声称已验证。

按需运行 `pnpm check:assistant`（两种 CLI）或 `pnpm check:assistant codex` / `pnpm check:assistant claude`，用实际已登录的 CLI 回答一个无个人数据的 Python 问题。该命令会调用真实模型并使用对应账号额度；未登录、无额度或未安装时明确报告失败或未验证，不作为普通单元测试执行。

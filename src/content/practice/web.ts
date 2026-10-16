import { practiceTrack } from "./types";
export const javascriptPractice = practiceTrack(
  "javascript",
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
  [
    {
      term: "Event loop / 事件循环",
      explanation:
        "同步栈执行完后处理 microtask，之后才有机会处理下一个 task。Promise 不会把 CPU 密集代码自动放到另一个线程；长任务仍会阻塞交互。",
    },
    {
      term: "Closure / 词法闭包",
      explanation:
        "闭包读取其词法环境中的绑定。var 的循环计数器由各回调共享，let 的 for 循环为每次迭代创建绑定；异步回调执行时读取的值由绑定语义决定。",
    },
    {
      term: "Concurrency / 并发限制",
      explanation:
        "Promise.all 对已经创建的 Promise 不做限流，返回结果保持输入顺序。限制并发要控制任务的启动时机；拒绝后已经运行的工作不会自动取消。",
    },
    {
      term: "DOM safety / 数据与 HTML",
      explanation:
        "展示用户文本使用 textContent，必须生成 HTML 时采用受控模板和合适的清洗规则。不能把字符串插入 DOM 当作普通输出；语法着色也必须先转义源文本。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 20,
      title: "推演同步代码、Promise 与定时器",
      prerequisites: [9, 16, 17],
      prompt:
        "依次执行 console.log('A'); setTimeout(() => console.log('B'), 0); Promise.resolve().then(() => console.log('C')); console.log('D')。写出正常浏览器事件循环下的输出顺序。解释 0ms 的含义，以及把耗时循环放进 async 函数为什么仍可能卡住页面。",
      answer: [
        "顺序为 A、D、C、B：同步栈先结束，Promise 回调作为 microtask 先于定时器 task 执行。",
        "0ms 是可以调度的最早延迟，不保证精确立即执行；其他任务、页面状态和浏览器规则都会影响实际时间。",
        "async 函数在遇到 await 前仍同步执行，await 后的 CPU 循环也在同一线程运行。长计算可拆片或交给 Worker，界面状态更新还需要考虑渲染时机。",
      ],
      checks: [
        "不要把 Promise 回调说成另一个线程。",
        "说明 Promise.all 的结果顺序与完成时间不同。",
        "提出用户重复点击时的忙碌状态与取消策略。",
      ],
      criteria: [
        "准确推演四行顺序",
        "解释 microtask 与 task 的边界",
        "解释 async 不等于多线程",
        "给出避免阻塞交互的办法",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 25,
      title: "修复异步循环读取同一计数器",
      prerequisites: [6, 9, 14, 17],
      prompt:
        "开发者希望 tasks 的三个异步函数分别返回 0、1、2，实际却都返回 3。修复词法绑定，并解释为什么 Promise.all 不能修复这个变量问题。不要添加任意等待时间。",
      starter:
        "const tasks = [];\nfor (var i = 0; i < 3; i++) {\n  tasks.push(async () => i);\n}\nconsole.log((await Promise.all(tasks.map(task => task()))).join(' '));",
      solution:
        "const tasks = [];\nfor (let i = 0; i < 3; i++) {\n  tasks.push(async () => i);\n}\nconst result = await Promise.all(tasks.map(task => task()));\nif (JSON.stringify(result) !== '[0,1,2]') throw new Error('wrong bindings');\nconsole.log(result.join(' '));",
      expected: "0 1 2",
      answer: [
        "var i 属于共享的外层绑定；循环结束后 i 为 3，三个函数读取的是同一个绑定。",
        "let 在 for 循环的每次迭代建立独立绑定。也可用工厂函数显式捕获参数值，但不能靠 setTimeout 碰运气。",
        "Promise.all 聚合结果并保留输入顺序，不会复制闭包环境，也不会替回调保存历史变量值。",
      ],
      checks: [
        "输出为 0 1 2。",
        "改成 0 次循环仍得到空数组。",
        "把任务按反序完成，最终结果顺序仍与输入一致。",
      ],
      criteria: [
        "定位共享 var 绑定",
        "修复为独立词法环境",
        "验证结果与空输入",
        "说明聚合与闭包的不同职责",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 55,
      title: "实现保序的异步任务池",
      prerequisites: [9, 14, 16, 17, 24],
      prompt:
        "实现 pool(tasks, limit)：tasks 是无参异步函数数组，limit 为正整数。最多同时启动 limit 个任务，结果按输入顺序返回。空数组返回 []；发生拒绝后停止派发新任务并向调用方传播异常。说明已启动任务与取消的限制。",
      starter:
        "async function pool(tasks, limit) {\n  return Promise.all(tasks.map(task => task()));\n}\nconsole.log(await pool([async () => 'A', async () => 'B'], 1));",
      solution:
        "async function pool(tasks, limit) {\n  if (!Array.isArray(tasks) || tasks.some(task => typeof task !== 'function')) throw new TypeError('tasks must be functions');\n  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit must be a positive integer');\n  const result = new Array(tasks.length);\n  let next = 0;\n  let failed = false;\n  async function worker() {\n    while (!failed) {\n      const index = next++;\n      if (index >= tasks.length) return;\n      try { result[index] = await tasks[index](); }\n      catch (error) { failed = true; throw error; }\n    }\n  }\n  await Promise.all(Array.from({length: Math.min(limit, tasks.length)}, worker));\n  return result;\n}\nlet active = 0, peak = 0;\nconst tasks = [12, 2, 5].map((delay, index) => async () => {\n  active++; peak = Math.max(peak, active);\n  await new Promise(resolve => setTimeout(resolve, delay));\n  active--; return index;\n});\nconst result = await pool(tasks, 2);\nif (peak > 2 || JSON.stringify(result) !== '[0,1,2]') throw new Error('pool contract failed');\nif ((await pool([], 2)).length !== 0) throw new Error('empty failed');\ntry { await pool([async () => {throw new Error('failure');}], 1); throw new Error('not rejected'); }\ncatch (error) { if (error.message !== 'failure') throw error; }\nconsole.log('pool checks passed');",
      expected: "pool checks passed",
      answer: [
        "把函数作为惰性任务传入，worker 取得索引后才启动它；提前调用所有函数再 Promise.all 无法限流。",
        "结果按索引写入而非 push，因此慢任务不会改变结果顺序。共享 next 的读写之间没有 await，在此单线程实现中不会有两个 worker 取得同一索引。",
        "失败标记阻止后续派发，但已启动工作继续执行；需要真正取消时，应让任务接收并遵守 AbortSignal，不能只忽略结果。",
      ],
      checks: [
        "记录 active/peak，证明并发不超过 1、2 或任务数量。",
        "不同延迟、空输入、非法 limit、任务同步抛错与异步拒绝。",
        "失败后检查未开始的任务没有产生副作用。",
      ],
      criteria: [
        "正确控制启动数量并保序",
        "验证输入并传播失败",
        "覆盖并发计数与边界测试",
        "解释已启动任务的取消限制",
      ],
    },
  ],
);
export const phpPractice = practiceTrack(
  "php",
  "https://www.php.net/manual/en/book.pdo.php",
  [
    {
      term: "Array keys / 数组键与序列化",
      explanation:
        "PHP array 同时用于映射和列表。array_filter 保留原键；键不再是从 0 连续递增时，json_encode 可能输出对象，需要在列表契约下用 array_values 重排。",
    },
    {
      term: "Input boundary / 输入边界",
      explanation:
        "HTTP 表单字段通常是字符串，isset 与空字符串检查含义不同。应分别验证字段存在、类型、范围和业务约束，错误信息不应泄露 SQL 或凭证。",
    },
    {
      term: "Prepared statement / 参数化查询",
      explanation:
        "占位符用于数据值，不用于表名或排序关键字。动态标识符应从允许列表选择；字符串拼接与手动转义不能替代清晰的查询边界。",
    },
    {
      term: "Transaction / 原子性",
      explanation:
        "多个业务写入要么一起提交，要么回滚。库存检查与扣减必须避免先读再无条件写的竞态；原子 UPDATE 条件和事务承担不同责任。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 20,
      title: "为什么校验、转义和参数绑定不能互相替代",
      prerequisites: [12, 13, 16, 20],
      prompt:
        "一个接收商品名称与购买数量的 PHP 表单，为什么同时需要输入校验、数据库参数绑定和 HTML 输出转义？分别说明它们保护的边界，并解释为什么允许名称包含单引号不代表输入无效。",
      answer: [
        "校验确认业务允许的数据，例如名称非空、数量为范围内整数；它不负责让字符串在 SQL 或 HTML 中安全。",
        "参数绑定把名称当作值交给数据库，不能把数据解释成 SQL 结构。合法名称 O'Reilly 应可保存，不应以删除引号破坏数据。",
        "HTML 文本输出需使用 htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') 等适合上下文的编码；放进 JavaScript、URL 或 CSS 时又是不同上下文。",
      ],
      checks: [
        "列出缺字段、0、负数和非整数数量的处理。",
        "说明占位符不能绑定任意表名。",
        "把用户数据重新显示在表单时仍要编码。",
      ],
      criteria: [
        "区分三个边界及其目的",
        "保留合法数据并使用参数绑定",
        "说明 HTML 编码与上下文",
        "列出具体业务校验规则",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 25,
      title: "修复过滤后 JSON 列表变对象",
      prerequisites: [5, 7, 10, 15],
      prompt:
        "接口约定 active 用户是 JSON 数组。下面过滤后保留 1、2 等旧键，导致返回对象。修复列表结构并覆盖空列表，保留用户原始记录；不要把所有键都强制转换为字符串。",
      starter:
        "<?php\n$users = [['id'=>1,'active'=>false], ['id'=>2,'active'=>true]];\n$active = array_filter($users, fn($user) => $user['active']);\necho json_encode($active, JSON_THROW_ON_ERROR), PHP_EOL;",
      solution:
        "<?php\ndeclare(strict_types=1);\nfunction activeUsers(array $users): array {\n    return array_values(array_filter($users, fn(array $user): bool => $user['active'] === true));\n}\n$users = [['id'=>1,'active'=>false], ['id'=>2,'active'=>true]];\n$active = activeUsers($users);\nif (array_keys($active) !== [0] || $active[0]['id'] !== 2) throw new RuntimeException('list contract failed');\nif (json_encode(activeUsers([]), JSON_THROW_ON_ERROR) !== '[]') throw new RuntimeException('empty failed');\necho json_encode($active, JSON_THROW_ON_ERROR), PHP_EOL;",
      expected: '[{"id":2,"active":true}]',
      answer: [
        "array_filter 只选择元素，不重新编号键。JSON 对数组结构的判断与 PHP 的列表键形态有关。",
        "array_values 适合这个明确要求列表的接口；如果旧键是业务标识符，重排会丢失含义，不能机械套用。",
        "使用 JSON_THROW_ON_ERROR 让编码异常可见；生产接口应在边界捕获并返回适当错误响应。",
      ],
      checks: [
        "首项被过滤、多项保留、全部过滤与空输入。",
        "确认用户字段未被修改。",
        "讨论缺少 active 字段时应该拒绝还是采用默认值。",
      ],
      criteria: [
        "定位保留原键的原因",
        "修复列表并保留数据",
        "验证空列表与 JSON 结构",
        "明确输入契约和异常边界",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 50,
      title: "原子扣库存与订单写入",
      prerequisites: [14, 16, 20, 21, 24],
      prompt:
        "在 SQLite 内存数据库实现 reserve：数量必须为正整数，库存足够才扣减，同时插入订单。任一步失败都回滚。使用参数绑定与 UPDATE 的库存条件，验证插单失败后库存恢复。重复 requestId 本题作为失败处理，并说明生产环境应如何支持幂等重放。",
      starter:
        "<?php\n$db = new PDO('sqlite::memory:');\n$db->exec('CREATE TABLE stock (sku TEXT PRIMARY KEY, units INTEGER NOT NULL)');\n$db->exec(\"INSERT INTO stock VALUES ('pen', 5)\");\n$db->exec(\"UPDATE stock SET units = units - 2 WHERE sku = 'pen'\");\necho $db->query('SELECT units FROM stock')->fetchColumn(), PHP_EOL;",
      solution:
        "<?php\ndeclare(strict_types=1);\n$db = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);\n$db->exec('CREATE TABLE stock (sku TEXT PRIMARY KEY, units INTEGER NOT NULL CHECK(units >= 0))');\n$db->exec('CREATE TABLE orders (request_id TEXT PRIMARY KEY, sku TEXT NOT NULL, units INTEGER NOT NULL)');\n$db->exec(\"INSERT INTO stock VALUES ('pen', 5)\");\nfunction reserve(PDO $db, string $id, string $sku, int $units): void {\n    if ($units < 1 || trim($id) === '') throw new InvalidArgumentException('invalid order');\n    $db->beginTransaction();\n    try {\n        $update = $db->prepare('UPDATE stock SET units = units - :n WHERE sku = :sku AND units >= :minimum');\n        $update->execute(['n'=>$units, 'sku'=>$sku, 'minimum'=>$units]);\n        if ($update->rowCount() !== 1) throw new DomainException('insufficient stock');\n        $insert = $db->prepare('INSERT INTO orders VALUES (:id,:sku,:n)');\n        $insert->execute(['id'=>$id,'sku'=>$sku,'n'=>$units]);\n        $db->commit();\n    } catch (Throwable $error) {\n        if ($db->inTransaction()) $db->rollBack();\n        throw $error;\n    }\n}\nreserve($db, 'r1', 'pen', 2);\ntry { reserve($db, 'r2', 'pen', 4); } catch (DomainException) {}\ntry { reserve($db, 'r1', 'pen', 1); } catch (PDOException) {}\nif ((int)$db->query('SELECT units FROM stock')->fetchColumn() !== 3) throw new RuntimeException('rollback failed');\nif ((int)$db->query('SELECT COUNT(*) FROM orders')->fetchColumn() !== 1) throw new RuntimeException('orders failed');\necho 'transaction checks passed', PHP_EOL;",
      expected: "transaction checks passed",
      answer: [
        "条件 UPDATE 同时判断库存并扣减，避免在应用层先读旧库存后无条件更新；事务把扣减与插单组合为一个业务操作。",
        "捕获 Throwable 后回滚，再向上抛出。回滚测试必须覆盖扣减已发生但后续 INSERT 失败的情况。",
        "生产幂等接口可按 requestId 查重并比较请求内容，重复同内容返回已有订单；还要定义锁冲突重试、错误响应和唯一约束行为，本题没有完整实现这些服务策略。",
      ],
      checks: [
        "成功扣减、库存不足、未知 SKU 与数量为 0。",
        "重复订单导致 INSERT 失败后库存不变。",
        "两条 SQL 均为参数化，数据库不保留半完成订单。",
      ],
      criteria: [
        "正确执行条件扣减与事务",
        "完整回滚并处理非法输入",
        "验证插入失败的原子性",
        "解释幂等与并发的剩余责任",
      ],
    },
  ],
);
export const threePractice = practiceTrack(
  "three",
  "https://threejs.org/docs/pages/WebGLRenderer.html",
  [
    {
      term: "Coordinate spaces / 坐标空间",
      explanation:
        "模型、世界、观察和裁剪空间承担不同转换。Raycaster 的 setFromCamera 接收 NDC 坐标，横纵通常映射到 -1 到 1，屏幕 Y 方向需要反转。",
    },
    {
      term: "Frame independence / 时间步长",
      explanation:
        "每帧固定增加角度会让动画速度依赖刷新率。以 delta 秒乘角速度可近似保持速度；页面恢复后的巨大 delta 应限制，物理模拟常需要固定步长累积。",
    },
    {
      term: "GPU ownership / 资源所有权",
      explanation:
        "从 Scene 中移除 Mesh 不会自动释放 geometry、material 和 texture 的 GPU 资源。共享资源要由其拥有者统一 dispose，不能在每个引用者卸载时重复处置。",
    },
    {
      term: "Accessible interaction / 可访问交互",
      explanation:
        "3D 画面不应成为唯一信息入口。需要文本说明、键盘操作与减少动画选项；低性能设备要限制像素比、资源数量和不必要的重绘。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 25,
      title: "拾取为何偏移：像素坐标与 NDC",
      prerequisites: [4, 5, 14, 15],
      prompt:
        "画布位于页面中部，点击时直接用 event.clientX / window.innerWidth 传入 setFromCamera，为什么会选错物体？写出正确坐标公式，并解释 CSS 尺寸、drawing buffer 尺寸及 devicePixelRatio 的区别。",
      answer: [
        "先取 canvas.getBoundingClientRect()，x = (clientX - rect.left) / rect.width * 2 - 1；y = -(clientY - rect.top) / rect.height * 2 + 1。坐标必须相对实际画布，不是整个窗口。",
        "CSS 尺寸决定页面中占用的区域与指针坐标映射，drawing buffer 是渲染像素数。像素比可让缓冲区更大，但不改变 clientX 所在的 CSS 像素单位。",
        "相机 aspect 和 projection matrix 需要在布局改变时更新。仅调整 canvas.width 而不更新投影，会使显示变形并干扰交互判断。",
      ],
      checks: [
        "画布四个角分别映射到预期的 NDC 角点。",
        "页面滚动、侧栏改变宽度与高 DPI 下仍能拾取。",
        "说明 rect.width 为 0 时应跳过拾取。",
      ],
      criteria: [
        "给出含画布偏移的公式",
        "正确反转 Y 并解释 NDC",
        "区分 CSS 像素和渲染缓冲",
        "覆盖尺寸变化与零宽边界",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 30,
      title: "修复逐帧创建材质与刷新率相关动画",
      prerequisites: [6, 8, 9, 22],
      prompt:
        "下面每次 onFrame 都创建新 Mesh，运行越久越慢；旋转还与帧率有关。改成初始化一次、按时间计算角度。使用课程 Worker 的 THREE、width、height、canvas 与 onFrame 环境，在 Three.js 第 9 课工作台验证。",
      starter:
        "const scene = new THREE.Scene();\nconst camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);\ncamera.position.z = 4;\nconst renderer = new THREE.WebGLRenderer({canvas});\nrenderer.setSize(width, height, false);\nonFrame(() => {\n  const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());\n  scene.add(mesh);\n  mesh.rotation.y += 0.01;\n  renderer.render(scene, camera);\n});",
      solution:
        "const scene = new THREE.Scene();\nconst camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);\ncamera.position.z = 4;\nconst renderer = new THREE.WebGLRenderer({canvas});\nrenderer.setSize(width, height, false);\nconst geometry = new THREE.BoxGeometry();\nconst material = new THREE.MeshNormalMaterial();\nconst mesh = new THREE.Mesh(geometry, material);\nscene.add(mesh);\nonFrame((time) => {\n  mesh.rotation.y = time * 0.6;\n  const w = canvas.width, h = canvas.height;\n  if (h > 0 && camera.aspect !== w / h) {\n    camera.aspect = w / h;\n    camera.updateProjectionMatrix();\n  }\n  renderer.render(scene, camera);\n});\nreport('one mesh; 0.6 radians per second');",
      expected: "画面保持一个旋转立方体，约 0.6 rad/s；重跑不累计 Mesh。",
      answer: [
        "几何体、材质和 Mesh 在初始化阶段创建，动画帧仅更新必要状态和渲染。",
        "基于课程提供的 time 秒计算角度，帧率变化时依然对应同一时间位置；真实物理模拟需另外设计时间步长。",
        "本课程停止会终止整个 Worker 释放其上下文；普通网页组件需要在卸载时停止 RAF、移除监听并 dispose 自己拥有的资源。",
      ],
      checks: [
        "观察低刷新率下的转速与高刷新率一致。",
        "运行一分钟时 scene.children 数量保持 1。",
        "调整窗口、停止与重跑，画面比例和资源数量正常。",
      ],
      criteria: [
        "消除逐帧资源创建",
        "使用时间定义动画速度",
        "处理相机比例变化",
        "区分 Worker 终止与普通网页清理",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 60,
      title: "实现可卸载的 3D 产品预览组件",
      prerequisites: [4, 6, 8, 9, 22, 24],
      prompt:
        "为已有 canvas 编写 createViewer(canvas)，返回 dispose。要求：尺寸跟随容器、像素比最多 2、动画尊重减少动态效果偏好、释放自有 GPU 资源。使用普通 Vite + Three.js 页面运行，解释重复挂载、共享资源和无 WebGL 支持时的产品处理。",
      starter:
        "import * as THREE from 'three';\nexport function createViewer(canvas) {\n  const renderer = new THREE.WebGLRenderer({canvas});\n  renderer.setSize(640, 360, false);\n  return {renderer};\n}",
      solution:
        "import * as THREE from 'three';\nexport function createViewer(canvas) {\n  const renderer = new THREE.WebGLRenderer({canvas, antialias:true});\n  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));\n  const scene = new THREE.Scene();\n  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);\n  camera.position.z = 4;\n  const geometry = new THREE.BoxGeometry();\n  const material = new THREE.MeshNormalMaterial();\n  const mesh = new THREE.Mesh(geometry, material);\n  scene.add(mesh);\n  const reduce = matchMedia('(prefers-reduced-motion: reduce)');\n  let frame = 0, disposed = false, lastTime = 0;\n  function resize() {\n    const {width,height} = canvas.getBoundingClientRect();\n    if (!width || !height) return;\n    renderer.setSize(width,height,false);\n    camera.aspect = width / height; camera.updateProjectionMatrix();\n    renderer.render(scene,camera);\n  }\n  function render(time) {\n    if (disposed) return;\n    const dt = lastTime ? Math.min((time-lastTime)/1000, 0.1) : 0;\n    lastTime = time;\n    if (!reduce.matches) mesh.rotation.y += dt * 0.6;\n    renderer.render(scene,camera);\n    frame = requestAnimationFrame(render);\n  }\n  const observer = new ResizeObserver(resize);\n  observer.observe(canvas); resize(); frame = requestAnimationFrame(render);\n  return {dispose() {\n    if (disposed) return; disposed = true;\n    cancelAnimationFrame(frame); observer.disconnect();\n    scene.remove(mesh); geometry.dispose(); material.dispose(); renderer.dispose();\n  }};\n}",
      expected:
        "容器缩放时不变形；减少动态效果时不旋转；dispose 可重复调用且停止后续帧。",
      answer: [
        "返回幂等 dispose 形成明确生命周期，调用方在组件卸载时负责调用；共享纹理不能由任意一个视图擅自释放。",
        "限制 DPR 控制像素成本；参考实现仍每帧绘制静止场景，可进一步在减少动画时改为按需绘制。",
        "WebGLRenderer 创建可能失败，产品应在调用边界捕获并展示图片/文字与下载入口；尺寸为零时跳过 resize，重新可见后再更新。",
      ],
      checks: [
        "连续挂载/卸载 20 次，旧 RAF 不再运行。",
        "窄屏、容器隐藏后恢复、DPR > 2 与减少动画偏好。",
        "模拟 renderer 初始化失败，仍可阅读商品文字并使用键盘选择。",
      ],
      criteria: [
        "封装初始化与幂等清理",
        "正确响应尺寸及控制 DPR",
        "尊重动画偏好并处理时间差",
        "说明共享资源与可访问降级",
      ],
    },
  ],
);

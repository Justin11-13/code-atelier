import type { TopicGuide } from '../types';

const guides: TopicGuide[] = [
  {
    overview: 'console.log 把实参交给控制台输出，用于观察值和追踪流程；字符串需要成对引号，语句末尾可用分号明确结束。函数调用产生的返回值，与函数主动输出的文本是两个不同通道。',
    solutionWalkthrough: [{"from":1,"to":1,"explanation":"双引号中的新字符串是精确目标 Hello, Code Atelier!；调用 console.log 将它输出为一行。函数返回的 undefined 未被额外打印，分号结束语句。"}],
    terms: [{"term":"console.log(...values) / standard output","explanation":"log 可接收零个或多个实参，按调用顺序输出；返回 undefined。工作台把调用捕获为标准输出，多个实参通常用空格分开，没有 Python 的 sep/end 命名参数。"},{"term":"undefined / return value","explanation":"undefined 是一个基本值，常表示未提供值或没有显式 return；typeof undefined 得到字符串 \"undefined\"。输出副作用不等于返回值。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: '双引号创建字符串 "Hello, JavaScript!"，console.log 接收并输出它。log 返回 undefined，但工作台只记录实际输出，不会像部分浏览器交互控制台那样再展示调用表达式的求值结果。' },
    ],
    variations: [{ title: '主动打印 log 的返回值', code: 'const result = console.log("ready");\nconsole.log(typeof result);', explanation: '第一条语句先输出 ready，然后把返回值 undefined 保存到 result；第二条语句明确打印其类型名，才出现 undefined 这一行。', expected: 'ready\nundefined' , walkthrough: [{"from":1,"to":1,"explanation":"先调用 console.log(\"ready\") 输出 ready，调用返回 undefined；const 用这个返回值初始化 result。= 保存值，不会再次打印，也不会把输出文字 ready 保存进去。"},{"from":2,"to":2,"explanation":"typeof 是一元运算符，检查 result 的类型并返回字符串 \"undefined\"；外层 log 明确打印这个字符串。因此本次 undefined 来自第二条输出语句。"}] }],
    trace: ['先求值字符串，再调用 log；引号不属于输出内容。', '调用完成得到 undefined，没有其他 log，所以标准输出只有问候一行。'],
    theory: ['调试输出是副作用，不应代替函数返回业务结果；结果需继续组合计算时应使用 return。', '控制台对对象的展示形式与输出捕获器有关；需要稳定交换格式时使用 JSON.stringify，不能把开发工具的对象预览当作序列化协议。'],
  },
  {
    overview: 'const 声明不可重新绑定的块级变量，let 声明可重新绑定的块级变量。数组和对象是否可变是对象自身的事；修改内容、替换引用和冻结对象应分开理解。',
    terms: [{"term":"binding / const / let","explanation":"绑定把名称连到值；const 初始化后禁止重新赋值，let 允许重新赋值，两者都是块级作用域。它们不会自动冻结引用的对象。"},{"term":"Array.push(...items) / length","explanation":"push 在数组末尾追加所有实参，原地修改并返回新长度；length 读取当前元素槽位范围。保存 length 得到数字快照，不是自动更新的观察器。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: 'list 固定引用最初的数组 [1]。push(2) 在同一个数组末尾追加元素，使它变成 [1,2]；没有执行 list = 新数组，因此不违反 const。push 的返回值是新长度 2，本例没有保存它。' },
      { from: 3, to: 4, explanation: '读取 list.length 得到 2 并赋给 total，再输出 total。total 是数字快照，不会随着数组后续变动自动更新；本例选择 let 允许将来重新赋值。' },
    ],
    variations: [{ title: '引用内容变化与数字快照', code: 'const list = [1];\nlet total = list.length;\nlist.push(2, 3);\nconsole.log(total, list.length);\ntotal = list.length;\nconsole.log(total);', explanation: '数组变长不会自动重算先前保存的 total；必须再次赋值才能同步。const 管的是 list 绑定，而不是所有从数组读取的值。', expected: '1 3\n3' , walkthrough: [{"from":1,"to":2,"explanation":"创建数组 [1]，list 固定引用它；读取当时 length=1 初始化可重新赋值的 total。此后 total 不会自动订阅数组变化。"},{"from":3,"to":4,"explanation":"push(2,3) 一次追加两个元素，数组成为 [1,2,3] 并返回 3（这里忽略返回值）。log 接收两个实参：旧 total=1、当前 length=3，输出 1 3。"},{"from":5,"to":6,"explanation":"重新读取 length 并用赋值将 total 从 1 改为 3，随后输出 3。list 没有重新绑定，所以不违反 const。"}] }],
    trace: ['声明后 list → [1]，push 后同一对象变成 [1,2]。', '读取 length=2，total=2，最后只输出 2。'],
    theory: ['let/const 具有块级作用域和暂时性死区，声明前访问会抛 ReferenceError；不能套用 var 的初始化为 undefined 规则。', 'Object.freeze 也只是浅冻结；嵌套对象的保护、不可变更新和类型系统里的 readonly 需要分别设计。'],
  },
  {
    overview: 'typeof 检查基本类型，=== 比较值且不做跨类型转换；Array.isArray 检查数组，Number.isNaN 识别 NaN。外部输入常是字符串，应先明确转换与校验策略，再比较业务值。',
    terms: [{"term":"strict equality / ===","explanation":"严格相等不做跨类型强制转换，5 与 \"5\" 不相等；同类型对象按身份比较。它也有 NaN 不等于自身、正负零相等的边界。"},{"term":"Number / NaN / Number.isNaN","explanation":"Number(text) 显式转换为数值，不能解析时得到 NaN；Number.isNaN 只检测输入本身是不是数值 NaN，不会先强制转换。"},{"term":"Array.isArray / typeof null","explanation":"typeof 数组和 null 都可能得到 \"object\"，无法据此判断数组；Array.isArray(value) 才是专门的数组检查。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: '42 是 Number 数值，typeof 42 求得字符串 "number"，log 将这个字符串输出；JavaScript 的普通整数和小数均属于 number。' },
      { from: 2, to: 2, explanation: '左侧 5 是 number，右侧 "5" 是 string，严格相等先发现类型不同，直接得到 false；它不会调用 Number("5") 或把 5 转成字符串。' },
    ],
    variations: [{ title: '识别数组、空值与特殊数值', code: 'console.log(typeof null);\nconsole.log(Array.isArray([]));\nconsole.log(Number.isNaN(Number("oops")));\nconsole.log(Number("5") === 5);', explanation: 'typeof null 的历史结果是 object，数组也不能仅靠 typeof 区分。将文本显式转数值后再比较，但必须拒绝转换失败产生的 NaN。', expected: 'object\ntrue\ntrue\ntrue' , walkthrough: [{"from":1,"to":2,"explanation":"typeof null 依历史规则返回 \"object\"，并不代表 null 能访问属性；Array.isArray([]) 检查新空数组，返回 true。两个结果分别输出。"},{"from":3,"to":3,"explanation":"先求内层 Number(\"oops\")，非数值文本得到 NaN；Number.isNaN(NaN) 才返回 true，外层 log 打印该布尔值。"},{"from":4,"to":4,"explanation":"Number(\"5\") 得到 number 5，与右侧 number 5 严格相等，输出 true。显式转换改变了参与比较的值，=== 自己仍不转换。"}] }],
    trace: ['第一条表达式产生类型名 number，第一行输出该名称。', '第二条两个操作数类型不同，比较结果 false 被打印。'],
    theory: ['NaN === NaN 为 false，而 +0 === -0 为 true；Object.is 对这两类边界采用不同规则，测试工具应选择符合契约的比较方式。', 'typeof 返回粗粒度标签，不能验证对象字段结构；number 还包含 NaN、Infinity 和超过安全整数范围的值。'],
  },
  {
    overview: '反引号模板字符串支持 ${表达式} 插值与多行文本；表达式先求值，再转成文本拼接。单引号和双引号字符串不执行插值，输出到 HTML 时也不会自动转义。',
    terms: [{"term":"template literal / ${expression}","explanation":"反引号创建模板字符串，${} 内可写表达式；先求值，再转换成文本插入。普通单/双引号中的相同字符只是文字。"},{"term":"String.toUpperCase()","explanation":"返回大写形式的新字符串，不修改原字符串；无参数。大小写转换不是通用的语言本地化比较规则，复杂文本应明确 locale 策略。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: 'name 绑定字符串 Ada，使用 const 是因为后续无需重新赋值。字符串本身不可变。' },
      { from: 2, to: 2, explanation: '求值 ${name.toUpperCase()} 时先调用 toUpperCase，得到新字符串 ADA；模板把它接在 Hi, 后面，产生 Hi, ADA 给 console.log。原 name 仍为 Ada。' },
    ],
    variations: [{ title: '插入计算结果与普通字符串对照', code: 'const price = 12;\nconst quantity = 3;\nconsole.log(`total=${price * quantity}`);\nconsole.log("total=${price * quantity}");', explanation: '模板字符串中的乘法实际求值得到 36；普通双引号保留 ${...} 原文。模板不会替你执行未放在插值区域的代码。', expected: 'total=36\ntotal=${price * quantity}' , walkthrough: [{"from":1,"to":2,"explanation":"const 建立两个数值绑定 price=12、quantity=3，它们将用于插值中的乘法，不含货币单位转换。"},{"from":3,"to":3,"explanation":"反引号允许插值：先计算 price*quantity=36，再拼成字符串 total=36，交给 log。* 是乘法运算符。"},{"from":4,"to":4,"explanation":"双引号不启用插值，${price * quantity} 整段保留原字符，因此输出 total=${price * quantity}。"}] }],
    trace: ['name 读取值 Ada，toUpperCase 返回 ADA。', '模板插入 ADA 并输出完整问候，调用后 name 没有改变。'],
    theory: ['插值对普通对象通常使用字符串转换，可能得到 [object Object]；需要结构化内容应显式选择 JSON 或格式化函数。', '模板字符串只拼文本，不提供 HTML/SQL 安全保证；写 DOM 用 textContent，数据库查询用参数化接口。'],
  },
  {
    overview: '?? 为 null/undefined 提供缺省值，|| 为所有 falsy 值提供替代，?. 在空引用处安全停止访问。选择哪个运算符取决于 0、空串和 false 是否是合法数据。',
    terms: [{"term":"nullish coalescing / ??","explanation":"只在左值为 null 或 undefined 时求值并返回右值；保留 0、false、空字符串等合法业务值。"},{"term":"logical OR / || / falsy","explanation":"|| 在左值转布尔为 false 时采用右值；0、NaN、空串、null、undefined、false 都是常见 falsy 值，因此它比 ?? 更宽。"},{"term":"optional chaining / ?.","explanation":"obj?.field 在 obj 为 null/undefined 时返回 undefined，其他情况正常访问；它不校验字段类型，也不能保护未声明的变量。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: '0 是合法 number，既不是 null 也不是 undefined，因此 0 ?? 10 保留 0；右侧缺省表达式不需要被求值。' },
      { from: 2, to: 2, explanation: 'null 表示明确空值，null ?? 10 才选择右侧 10。两行对照说明 ?? 不依据真假性筛掉零。' },
    ],
    variations: [{ title: '配置中的零值与缺失字段', code: 'const config = { retries: 0, label: "" };\nconsole.log(config.retries ?? 3);\nconsole.log(config.retries || 3);\nconsole.log(config.label ?? "default");\nconsole.log(config.timeout ?? 1000);', explanation: 'retries=0 表示不重试，应由 ?? 保留；|| 会错误改为 3。空 label 也保留，所以第三次输出为空行；不存在的 timeout 为 undefined，使用 1000。', expected: '0\n3\n\n1000' , walkthrough: [{"from":1,"to":2,"explanation":"对象字面量提供 retries=0 和 label 空串；读取 retries ?? 3 保留零，表示明确设置为不重试。属性名后的冒号将键映射到值。"},{"from":3,"to":3,"explanation":"同一 retries 使用 || 时，0 的布尔转换为 false，表达式改取 3，展示错误默认策略可能覆盖合法零值。"},{"from":4,"to":5,"explanation":"label 是空串但不是空值，?? 保留它，log 产生空行。未声明的对象属性 timeout 读取为 undefined，?? 才选择 1000。"}] }],
    trace: ['第一行左值为 0，不满足空值条件，直接输出 0。', '第二行左值为 null，转而求值 10 并输出。'],
    theory: ['?? 和 || 都短路求值，右侧有函数调用时只在需要缺省值时执行，副作用次数也因此不同。', '?? 不能在没有括号时直接与 && 或 || 混用；用括号明确分组，也让缺省规则更易读。'],
  },
  {
    overview: 'for 的初始化只执行一次，每轮先判断条件，执行循环体后更新计数。累加器保留跨轮状态，let 将计数变量限定在循环块；遍历集合元素时可用 for...of。',
    terms: [{"term":"for / initialization; condition; update","explanation":"初始化执行一次；每轮先检查条件，再执行循环体，最后执行更新。n++ 将数字增加 1，本例 <= 明确包含上界 3。"},{"term":"for...of / continue","explanation":"for...of 从可迭代对象取得元素值；continue 跳过本轮剩余循环体，进入下一项，不会退出整个循环。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: 'total 初始化为 0；n 从 1 开始，每轮 n <= 3 成立才执行 total += n，再由 n++ 加 1。依次累计 1、3、6；单条循环体可省略花括号，但多条语句必须加上。' },
      { from: 3, to: 3, explanation: 'n 更新为 4 后条件失败，循环结束。console.log 位于循环后，只输出一次 total=6；n 的块级绑定在循环外不可直接使用。' },
    ],
    variations: [{ title: 'for...of 只累计符合条件的元素', code: 'let total = 0;\nfor (const value of [2, -1, 4]) {\n  if (value < 0) continue;\n  total += value;\n}\nconsole.log(total);', explanation: 'for...of 直接取得元素，不必管理索引；continue 跳过负值，因此只累加 2 与 4。', expected: '6' , walkthrough: [{"from":1,"to":2,"explanation":"total 从加法单位元 0 开始。for...of 逐项取得数组 2、-1、4，const value 是每轮绑定，不是数组索引。花括号开始多语句循环体。"},{"from":3,"to":4,"explanation":"value<0 时 continue 跳过加法，因此 -1 不加入总数；2 与 4 分别让 total 由 0 变 2、再变 6。+= 读取旧值后相加并赋回。"},{"from":5,"to":6,"explanation":"右花括号关闭循环体；所有元素处理完后 log 才执行一次，输出最终的 6。"}] }],
    trace: ['n=1 后 total=1；n++ 使 n=2，第二轮后 total=3。', 'n=3 后 total=6，n=4 检查失败，输出 6。'],
    theory: ['循环边界 <= 与 < 需依是否包含终点确定；数组索引常用 i < array.length，避免访问不存在的最后一项。', '数值累加受 Number 精度限制；累加超过 Number.MAX_SAFE_INTEGER 的整数需明确使用 BigInt 或调整数据模型。'],
  },
  {
    overview: 'map 为每个现有元素调用转换函数并返回新数组；filter 筛选、forEach 执行副作用，职责各不相同。回调可接收值、索引和原数组，返回值决定新数组对应位置。',
    terms: [{"term":"Array.map(callback) / arrow function","explanation":"map 调用回调并收集每项返回值为新数组。箭头表达式体 n => n*2 隐式返回；块体要显式 return。回调参数依次可接收元素、索引、源数组。"},{"term":"Array.join(separator)","explanation":"将数组元素转为文本并以 separator 连接，返回字符串；未传分隔符默认逗号。空数组得到空串，原数组不改变。"},{"term":"JSON.stringify(value)","explanation":"将受支持数据编码成 JSON 字符串，使对象数组输出稳定可见；不是对象通用打印或无损复制工具。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: 'values 为 [1,2,3]。箭头回调 n => n * 2 隐式返回翻倍值，map 生成 [2,4,6]；join(",") 把它连接成字符串 2,4,6 输出。' },
      { from: 3, to: 3, explanation: '再对原 values 调用 join，结果仍为 1,2,3。本回调只对数字做计算，没有修改原数组；这不表示任何含副作用的 map 回调都天然不可变。' },
    ],
    variations: [{ title: '返回对象时使用括号', code: 'const names = ["Ada", "Lin"];\nconst users = names.map((name, index) => ({ id: index + 1, name }));\nconsole.log(JSON.stringify(users));\nconsole.log(names.join(","));', explanation: '箭头后用括号包住对象字面量，避免被解释为函数体；索引从零开始，因此 id 使用 index+1。原字符串数组保持不变。', expected: '[{"id":1,"name":"Ada"},{"id":2,"name":"Lin"}]\nAda,Lin' , walkthrough: [{"from":1,"to":2,"explanation":"names 保存两个姓名。map 回调收到 name 与从 0 开始的 index；({id:index+1,name}) 用括号强制返回对象字面量，name 是 name:name 的属性简写，产生 id=1/2 的两个对象。"},{"from":3,"to":3,"explanation":"JSON.stringify 将 users 对象数组编码为 JSON 文本，再由 log 输出。它保留数字 id 与字符串 name 的类型表示。"},{"from":4,"to":4,"explanation":"names.join(\",\") 读取原数组并用逗号连接，仍为 Ada,Lin；map 创建新结果，没有在这个回调中修改源数组。"}] }],
    trace: ['回调对 1 返回 2，对 2 返回 4，对 3 返回 6，新数组长度仍为 3。', '第一个 join 输出变换结果，第二个 join 输出原始结果。'],
    theory: ['map 的新数组不保证深复制：回调若返回原对象，内层对象仍共享引用；修改对象属性可能影响源数据。', '使用 n => { n * 2; } 会返回 undefined，因为块体没有 return；表达式体和块体的返回规则不同。'],
  },
  {
    overview: 'filter 根据谓词保留元素，reduce 用累加器把序列折叠成一个值。初始值定义空输入结果与累加器类型；可用于求和、分组、索引和统计，复杂归约也可写普通循环。',
    terms: [{"term":"Array.filter(predicate)","explanation":"谓词回调结果转布尔后为真时保留原元素，返回新数组；不会把谓词返回值当成新元素，空结果合法。"},{"term":"Array.reduce(callback, initialValue)","explanation":"从 initialValue 开始按顺序折叠，回调接收累计值与当前项，返回下一累计值。提供初值可定义空数组结果并稳定累计类型。"},{"term":"remainder / %","explanation":"% 求余数；n%2===0 检查整数是否可被2整除，包含零和负偶数。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: 'filter 对 [1,2,3,4] 逐项检查余数是否严格等于 0，留下 [2,4]。reduce 从显式初始值 0 开始，先计算 0+2=2，再算 2+4=6，最后把 6 绑定给 total。' },
      { from: 2, to: 2, explanation: 'console.log 输出最终总和 6；中间的筛选数组和累加器不会被自动输出。即使筛选结果为空，初始值也保证 reduce 返回 0。' },
    ],
    variations: [{ title: '没有命中元素时仍得到零', code: 'function evenSum(values) {\n  return values.filter(n => n % 2 === 0).reduce((sum, n) => sum + n, 0);\n}\nconsole.log(evenSum([1, 3]));\nconsole.log(evenSum([]));\nconsole.log(evenSum([0, -2, 4]));', explanation: '前两次均没有待累加项，reduce 直接保留初始 0；第三次保留零与负偶数，结果为 2。筛选规则不是仅接收正数。', expected: '0\n0\n2' , walkthrough: [{"from":1,"to":3,"explanation":"定义 evenSum；参数 values 是输入数组。filter 留下余数为零的项，reduce 以数字 0 为初值累计，return 将最终数值交回调用者；定义函数本身不运行筛选。"},{"from":4,"to":5,"explanation":"对 [1,3] 的筛选结果是空数组，对 [] 也为空；两次 reduce 都保留初值 0，因此分别输出 0，而不是抛出空归约错误。"},{"from":6,"to":6,"explanation":"0、-2、4 都通过偶数条件，累计 0+0-2+4=2，输出 2；筛选逻辑没有要求数值为正。"}] }],
    trace: ['原列表筛选后为 [2,4]，原数组自身未被 filter 改写。', '累加器 sum=0 → 2 → 6，返回值赋给 total 后输出。'],
    theory: ['空数组 reduce 若没有初始值会抛 TypeError；非空时省略初值则拿首元素当累加器，回调起点也会改变。', 'filter 再 reduce 需要中间数组；对很大数据可用一次循环避免中间分配，但应在性能证据表明必要时再优化。'],
  },
  {
    overview: '函数声明把参数化计算命名，调用时实参绑定参数，return 立即结束本次调用并交付结果。普通函数没有 return 时返回 undefined；箭头表达式体有隐式返回，块体则需要显式 return。',
    terms: [{"term":"parameter / argument / default parameter","explanation":"参数是定义中的名字，实参是调用时传入的值；b=0 在 b 缺失或为 undefined 时使用默认值，显式 null 不触发默认。"},{"term":"return / undefined","explanation":"return expression 结束当前函数并交回表达式结果；普通函数走到末尾返回 undefined。log 的输出不自动成为函数返回值。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: 'add 接受 a、b；return a + b 将两者相加并把结果交回调用点。这里只定义函数，尚未执行加法或产生输出。' },
      { from: 2, to: 2, explanation: 'add(2,3) 让 a=2、b=3，返回 5；外层 console.log 再输出 5。若仅在函数中写 a+b 而没有 return，外层将得到 undefined。' },
    ],
    variations: [{ title: '默认参数与缺失返回对照', code: 'function add(a, b = 0) { return a + b; }\nfunction onlyLog(value) { console.log(value); }\nconsole.log(add(4));\nconst result = onlyLog(5);\nconsole.log(result);', explanation: '缺少第二个参数时使用 0。onlyLog 先输出 5，但没有 return，因此调用者保存的 result 是 undefined，最后才把它打印。', expected: '4\n5\nundefined' , walkthrough: [{"from":1,"to":2,"explanation":"add 的 b 默认是 0，并显式返回 a+b；onlyLog 只调用 console.log，没有 return，走到末尾返回 undefined。两个定义此时都不输出。"},{"from":3,"to":3,"explanation":"add(4) 没有第二个实参，采用 b=0，计算 4+0 返回 4，外层 log 输出。"},{"from":4,"to":5,"explanation":"onlyLog(5) 先输出 5，返回 undefined 给 const result；最后一行再主动打印 result，所以出现第三行 undefined。"}] }],
    trace: ['函数定义完成，不会输出任何东西；直到 add(2,3) 才进入函数体。', 'return 5 交回外层，log 接收该数值并输出。'],
    theory: ['+ 还支持字符串连接；add("2",3) 得到 "23"，若业务只接受数值必须先验证参数。', 'return 后紧接换行可能触发自动分号插入而提前返回 undefined；复杂返回表达式宜与 return 放在同一行或明确括号。'],
  },
  {
    overview: '对象字面量按属性名组织数据，解构提取属性、重命名、设置缺省值；展开语法创建浅副本。默认值仅对 undefined 生效，需要同时处理 null 时可结合 ??。',
    terms: [{"term":"object destructuring / default value","explanation":"const {name,score=10}=user 按键提取属性为局部绑定；仅在取到 undefined 时求默认表达式，0、false、null 均保留。"},{"term":"renaming / name: displayName","explanation":"解构中的 name:displayName 表示从 name 属性取值并保存到名为 displayName 的局部变量，不会给 user 改属性名。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: 'user 中 name 为 Ada、score 为 0。解构按同名键读取；score 已存在且为 0，因此 score=10 的默认表达式不会生效，不能把零当缺失。' },
      { from: 3, to: 3, explanation: '模板字符串把提取后的局部 name 与 score 用冒号拼起来，输出 Ada:0。这两个局部变量不是自动与对象属性保持同步的双向绑定。' },
    ],
    variations: [{ title: '重命名与 null 的默认策略', code: 'const user = { name: "Lin", score: null };\nconst { name: displayName, score = 10, role = "reader" } = user;\nconsole.log(`${displayName}:${score}:${role}`);\nconsole.log(score ?? 10);', explanation: 'name: displayName 给局部变量改名。score 为 null，解构默认值保留 null；缺少 role 才使用 reader。?? 进一步将 null 转为 10。', expected: 'Lin:null:reader\n10' , walkthrough: [{"from":1,"to":2,"explanation":"user 有 name=\"Lin\"、score=null，没有 role。解构把 name 重命名为 displayName；score 的 null 不触发默认 10，role 缺失得到 undefined，采用默认 reader。"},{"from":3,"to":3,"explanation":"模板将 displayName、score、role 文本化并以冒号连接；null 转为文本 null，因此输出 Lin:null:reader。"},{"from":4,"to":4,"explanation":"此处改用 ??，null 属于空值，得到数字 10 并输出。它不修改前面 score 的局部绑定或 user 的属性。"}] }],
    trace: ['创建 user，解构得到 name=Ada、score=0；没有计算默认 10。', '将这两个局部值格式化为 Ada:0 并输出，user 本身未修改。'],
    theory: ['对 null 或 undefined 本身进行对象解构会抛 TypeError；接收可选输入时先校验根对象或明确提供缺省对象。', '解构只复制属性值；如果属性值是对象，拿到的仍是同一引用，不是深复制。'],
  },
  {
    overview: 'DOM 把 HTML 文档表示为对象树，可用 querySelector 查询、createElement 创建、append 添加、textContent 写普通文字。只在明确可信的固定结构上使用 innerHTML，用户输入应作为文本处理。',
    terms: [{"term":"DOM / document / querySelector","explanation":"DOM 是文档节点对象树；document 表示当前文档。querySelector(CSS选择器) 返回首个匹配元素，查不到时返回 null，使用前应按场景检查。"},{"term":"textContent / innerHTML","explanation":"textContent 把内容作为普通文本，设置时替换所有子内容；innerHTML 解析 HTML 标记，仅适合受信任结构。两者都不会替你保留原有子节点。"},{"term":"createElement / append","explanation":"createElement(tag) 创建尚未挂载的元素，append(node) 将节点加到父节点末尾。挂载后它才进入文档显示树。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: '把固定 HTML 片段交给 innerHTML 解析，替换 body 内容，创建一个 id 为 message 的空 p。此行的字符串是教材内固定结构，不含用户输入。' },
      { from: 2, to: 3, explanation: 'querySelector("#message") 找到刚创建的段落，将 textContent 设为 Hello, DOM!；浏览器按普通文本显示。再次查询并读取同一属性，console.log 输出相同文字。' },
    ],
    variations: [{ title: '含标签的输入仍作为文字', code: 'const message = document.createElement("p");\nmessage.id = "message";\ndocument.body.append(message);\nmessage.textContent = "<strong>Ada</strong>";\nconsole.log(message.textContent);\nconsole.log(message.querySelector("strong") === null);', explanation: 'createElement/append 显式建立节点，textContent 不解析 strong 标签；页面显示尖括号文本，内部不会出现 strong 元素。请在本课 DOM 工作台运行。', expected: '<strong>Ada</strong>\ntrue' , walkthrough: [{"from":1,"to":3,"explanation":"createElement(\"p\") 创建未挂载的段落对象，设置 id=\"message\" 方便定位；document.body.append(message) 把同一个节点加入当前页面。const 只固定节点引用，不禁止修改属性。"},{"from":4,"to":4,"explanation":"设置 textContent 时 <strong>Ada</strong> 整段作为普通文本节点，不会执行 HTML 解析，因此可安全显示尖括号。"},{"from":5,"to":6,"explanation":"读取 textContent 得到原文本。message.querySelector(\"strong\") 在该段落内查元素，因没有真实 strong 节点而返回 null，严格比较输出 true。"}] }],
    trace: ['第一行创建空段落；第二行找到节点并放入一个文本内容。', '第三行读取 textContent 得到 Hello, DOM!，其内容与屏幕文字一致。'],
    theory: ['querySelector 查无节点返回 null，实际异步挂载或可选元素场景需检查后再访问属性。', 'innerHTML 会解析元素与属性，非可信文本可形成注入风险；textContent 同时也会替换目标节点所有现有子节点，更新范围要明确。'],
  },
  {
    overview: 'classList 的 add/remove/toggle/contains 管理状态类，CSS 规则负责表现；样式状态与业务状态应有明确对应。类名本身不携带颜色或布局，必须有匹配的样式规则。',
    terms: [{"term":"classList / token list","explanation":"classList 表示元素 class 属性的空格分隔标记集合；add/remove 修改标记，contains 返回是否存在。增加类不会自动生成 CSS。"},{"term":"toggle(token, force)","explanation":"不传 force 时反转存在性；传 true 强制添加、false 强制移除，返回操作后是否存在。用显式布尔状态可避免重复调用造成反转错误。"},{"term":"CSS cascade / computed style","explanation":"CSS 级联综合来源、优先级和规则顺序决定最终样式；类存在只证明状态标记存在，不能单独证明实际视觉颜色。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: '固定 HTML 同时创建 .active{color:green} 样式与 ready 段落。查询 status 得到元素对象；此时它还没有 active 类，因此样式选择器尚未命中。' },
      { from: 3, to: 4, explanation: 'classList.add 添加 active 标记，使 CSS 规则命中、文字变绿。contains 只检查类是否存在并输出 true，不会检测最终颜色或其他规则是否覆盖它。' },
    ],
    variations: [{ title: '显式根据布尔状态切换类', code: 'document.body.innerHTML = "<style>.active{font-weight:bold}</style><p id=status>ready</p>";\nconst element = document.querySelector("#status");\nelement.classList.toggle("active", true);\nconsole.log(element.classList.contains("active"));\nelement.classList.toggle("active", false);\nconsole.log(element.classList.contains("active"));', explanation: 'toggle 的第二参数强制设置是否存在，比盲目反转更适合用业务状态驱动 UI；重复设置同一状态也保持稳定。', expected: 'true\nfalse' , walkthrough: [{"from":1,"to":2,"explanation":"固定 HTML 创建 .active 字重规则和状态段落，querySelector 找到该段落保存为 element。最初它没有 active 类。"},{"from":3,"to":4,"explanation":"toggle(\"active\",true) 无论此前如何都确保类存在，contains 返回 true；匹配到样式后文字加粗。返回值被忽略，输出来自单独的 log。"},{"from":5,"to":6,"explanation":"toggle(\"active\",false) 确保类不存在，样式不再由此选择器命中；contains 再次检查输出 false。"}] }],
    trace: ['创建元素后 classList 为空；add 后包含 active。', 'contains 返回 true 并输出；视觉颜色取决于样式级联，此例固定规则使其为绿色。'],
    theory: ['有 class 不代表视觉生效，选择器优先级、继承及后续规则都可能影响 computed style；UI 验证需同时检查状态和表现。', '状态也应传达给辅助技术：例如按钮展开时同步 aria-expanded；不能只靠颜色表达关键结果。'],
  },
  {
    overview: 'addEventListener 注册回调，事件发生后浏览器才调用它并传入事件对象。处理器可具名以便移除，可用 once 只执行一次；冒泡让父节点也能统一处理子节点事件。',
    terms: [{"term":"event listener / addEventListener","explanation":"addEventListener(type,callback,options) 注册函数，事件派发时才调用并传入 Event；不要把 callback() 的执行结果当监听器。"},{"term":"Event.currentTarget / target","explanation":"currentTarget 是当前监听器绑定的节点，target 是原始事件目标；事件冒泡时二者可能不同，currentTarget 仅在监听回调执行期间有意义。"},{"term":"once / click()","explanation":"once:true 让监听器首次调用后移除。element.click() 程序触发点击流程，可测回调，但事件不是由真实物理用户输入产生。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: '创建按钮并保存查询结果到 button。此时按钮存在但还没有自定义点击行为；button 是 DOM 元素引用。' },
      { from: 3, to: 4, explanation: '第二参数是函数 () => console.log("clicked")，注册时没有执行它。button.click() 才程序触发 click，监听器同步输出 clicked；本例只有一个监听器，所以只输出一次。' },
    ],
    variations: [{ title: '一次性监听与事件对象', code: 'document.body.innerHTML = "<button id=button>Save</button>";\nconst button = document.querySelector("#button");\nbutton.addEventListener("click", event => {\n  console.log(event.currentTarget.id);\n}, { once: true });\nbutton.click();\nbutton.click();', explanation: '处理器从 currentTarget 读取绑定监听的元素；once 让首次触发后自动移除，因此第二次 click 不再输出。', expected: 'button' , walkthrough: [{"from":1,"to":2,"explanation":"创建 id=button 的按钮并查询它。DOM 已存在后再注册监听，避免在 null 上调用方法。"},{"from":3,"to":5,"explanation":"箭头函数接收 event；执行时 event.currentTarget 是注册监听的 button，所以其 id 为 button。第三参数对象 {once:true} 设置首次触发后自动移除；右花括号和括号关闭回调与注册调用。"},{"from":6,"to":7,"explanation":"第一次 click() 执行回调并输出 button，然后监听被移除；第二次 click() 仍触发事件，但没有该监听器，不再输出。"}] }],
    trace: ['注册回调后 stdout 仍为空，因为没有点击。', '调用 button.click 触发事件，执行箭头函数，stdout 写入 clicked。'],
    theory: ['removeEventListener 需要相同的函数引用和匹配的捕获选项；临时再写一个相同箭头函数不是同一个引用。', '程序触发 click 不等于真实用户输入，某些受用户激活限制的能力不会被授予；测试应区分事件处理与真实交互路径。'],
  },
  {
    overview: '闭包将函数与其词法环境连接，适合封装私有状态、配置回调及工厂。每次工厂调用创建独立环境；同一个环境返回的多个函数则可有意共享状态。',
    terms: [{"term":"closure / lexical environment","explanation":"闭包是函数与定义时可访问的词法环境之间的联系；即使外层调用已经结束，函数仍可读取或修改被引用的局部绑定。"},{"term":"factory / prefix increment","explanation":"工厂每次调用创建新的状态；++value 先递增后返回，value++ 先返回旧值再递增。共享状态取决于是否来自同一次工厂调用。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: 'counter 每次调用创建局部 let value=0，再返回箭头函数。箭头函数的 ++value 先把捕获的值加 1，再把新值作为返回值；外层函数并未立即递增。' },
      { from: 2, to: 4, explanation: 'next 保存一个保留 value 的闭包。第一次 next() 把 0 改为 1 并返回，第二次在同一绑定上把 1 改为 2，因此两行输出是 1、2。' },
    ],
    variations: [{ title: '独立工厂与共享访问函数', code: 'function counter() {\n  let value = 0;\n  return { next: () => ++value, read: () => value };\n}\nconst a = counter();\nconst b = counter();\nconsole.log(a.next(), a.read());\nconsole.log(b.read());', explanation: 'a.next 与 a.read 来自同次调用，共享 a 的 value；b 来自另一次调用，仍为 0。状态不需要挂到全局变量。', expected: '1 1\n0' , walkthrough: [{"from":1,"to":4,"explanation":"每次 counter() 创建新的 value=0，并返回对象，next/read 属性分别保存两个箭头函数。next 先递增再返回，read 只读取；二者引用同一次调用的 value。"},{"from":5,"to":6,"explanation":"a 与 b 分别调用工厂，产生两份独立词法环境；a.value 不暴露为对象属性，不能用 a.value 直接读私有计数。"},{"from":7,"to":7,"explanation":"函数实参按从左到右求值，a.next() 先把 a 的计数改为 1，再调用 a.read() 也读到 1，log 输出 1 1。"},{"from":8,"to":8,"explanation":"b 的独立 value 仍为 0，b.read() 不递增，输出 0。"}] }],
    trace: ['counter() 返回时 value 没有失效，next 继续引用该词法环境。', 'next 第一次递增到 1，第二次递增到 2，两次调用使用同一绑定。'],
    theory: ['捕获的是变量绑定，稍后读取会看到最新值；循环回调里 var 的单一绑定与 let 的每轮绑定表现不同。', '长期存活的监听器与定时回调可通过闭包保留大对象；卸载时清理监听与引用是生命周期管理的一部分。'],
  },
  {
    overview: 'try/catch 将可预期失败转为明确的恢复或错误报告，finally 管理收尾。Error 对象提供消息和调用栈；应区分语法错误、业务校验失败与程序缺陷，避免把失败静默当成功。',
    terms: [{"term":"try / catch / throw","explanation":"try 运行正常路径，throw 中断当前路径并把错误传播到匹配 catch；catch(error) 把错误绑定为局部变量，可处理、包装或继续抛出。"},{"term":"SyntaxError / TypeError / instanceof","explanation":"SyntaxError 常表示解析语法失败，TypeError 表示类型使用不合契约；instanceof 检查对象的原型链是否包含指定类原型，并非检查消息文字。"},{"term":"Error.message","explanation":"message 是给定错误的说明文本，stack 可辅助定位调用链；JavaScript 允许抛任意值，因此在通用边界不能假定捕获值一定是 Error。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: 'JSON.parse("invalid") 看到的文本既不是合法对象、数组也不是 JSON 字面量，抛出 SyntaxError。控制流跳入 catch，error instanceof SyntaxError 为 true；打印的是类型判断，而不是错误消息。' },
    ],
    variations: [{ title: '区分解析失败与数量无效', code: 'function readCount(raw) {\n  try {\n    const data = JSON.parse(raw);\n    if (data === null || typeof data !== "object" || !Number.isInteger(data.count)) {\n      throw new TypeError("invalid count");\n    }\n    return data.count;\n  } catch (error) {\n    if (error instanceof SyntaxError) return "invalid JSON";\n    if (error instanceof TypeError) return error.message;\n    throw error;\n  }\n}\nconsole.log(readCount("oops"));\nconsole.log(readCount(\'{"count":"3"}\'));', explanation: '只恢复已识别的两类输入失败，其他异常继续抛出。合法 JSON 里的错误字段类型归类为 invalid count，而不是语法问题。', expected: 'invalid JSON\ninvalid count' , walkthrough: [{"from":1,"to":3,"explanation":"定义 readCount(raw)，进入 try 后 JSON.parse 只检查 JSON 语法；解析成功得到 data，语法错误会直接跳到 catch，后面的结构检查不会执行。"},{"from":4,"to":7,"explanation":"用短路 || 依次拒绝 null、非对象及非整数 count；通过前面检查才访问 data.count。throw new TypeError 创建业务输入类型错误；合法时 return 数值。"},{"from":8,"to":11,"explanation":"catch 按错误类区分：SyntaxError 转成 invalid JSON，TypeError 转成 message；无法识别的错误重新 throw，避免把程序缺陷当输入失败。"},{"from":12,"to":13,"explanation":"关闭 catch 和函数定义；所有返回路径都结束当前调用，尚未发生测试输出。"},{"from":14,"to":15,"explanation":"输入 oops 语法不合法，输出 invalid JSON；输入 {\"count\":\"3\"} 语法合法但字段为字符串，输出 invalid count。"}] }],
    trace: ['执行 parse 时立即抛错，try 不会返回正常解析结果。', 'catch 接收 SyntaxError 实例，instanceof 判断得到 true 并输出。'],
    theory: ['JavaScript 允许 throw 任意值，catch 到的内容不保证有 message；团队代码通常统一抛 Error 子类并在边界规范化。', 'try/catch 只捕获当前执行链中的异常；异步 Promise 的失败需 await 后捕获或接 .catch，不能只把创建 Promise 包在同步 try 中。'],
  },
  {
    overview: 'Promise 的 then 回调通过微任务在当前同步栈结束后执行；await 暂停当前异步流程，并在 Promise 完成后恢复。安排回调、回调完成与读取结果是三个不同时间点。',
    terms: [{"term":"Promise.then / microtask","explanation":"then 注册完成回调并立即返回新 Promise；即使原 Promise 已完成，回调也排入微任务，在当前同步代码之后执行。"},{"term":"await / Promise chain","explanation":"await 暂停当前异步流程直到指定 Promise 完成；等待链尾可覆盖前面所有 then。回调的返回值或抛错决定下一环节的完成状态。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: 'events 初始化为空数组。Promise.resolve() 已完成，但 then 回调仍排入微任务；done 是 then 返回的新 Promise，用来代表回调执行完成，不是 push 的即时结果。' },
      { from: 3, to: 5, explanation: '同步 push 先写入 sync。await done 让出当前执行流程，then 才追加 async；done 完成后继续 join，输出 sync,async。若删去 await，读取时可能只看到 sync。' },
    ],
    variations: [{ title: '两级 then 的排队顺序', code: 'const events = [];\nconst done = Promise.resolve()\n  .then(() => { events.push("first"); })\n  .then(() => { events.push("second"); });\nevents.push("sync");\nawait done;\nconsole.log(events.join(","));', explanation: '第一层 then 完成后第二层才具备运行条件，两层都排在同步 push 之后；await 链尾才能等待整条链完成。', expected: 'sync,first,second' , walkthrough: [{"from":1,"to":2,"explanation":"events 创建空数组；Promise.resolve() 创建已完成 Promise，后续链式 then 将异步安排回调。done 保存最终链尾 Promise，不是数组。"},{"from":3,"to":4,"explanation":"第一层回调追加 first，并返回 undefined；下一层在其完成后追加 second。花括号块体没有显式 return，但 then 仍会用 undefined 完成下一 Promise。"},{"from":5,"to":5,"explanation":"同步代码先追加 sync，此时两个 then 回调尚未执行，因此 events 当前只有 sync。"},{"from":6,"to":7,"explanation":"await done 让出当前流程，先后运行 first/second 回调，链尾完成后恢复；join 把数组连接成 sync,first,second 输出。"}] }],
    trace: ['注册 then 后 events=[]，同步 push 后 events=[sync]。', 'await 时回调运行追加 async；恢复后 events=[sync,async]，join 输出。'],
    theory: ['微任务在同步任务完成后批量处理，持续递归安排微任务可能阻止界面获得绘制机会；异步不自动代表公平调度。', 'then 的返回值决定下一个 Promise 的状态；回调抛错会拒绝新 Promise，未处理的拒绝需要在应用边界报告。'],
  },
  {
    overview: 'async 函数总返回 Promise，await 取其完成值；Promise.all 等待全部任务并保持输入顺序，allSettled 收集每项成功与失败。并发适合独立等待，不自动产生线程或撤销副作用。',
    terms: [{"term":"async function / Promise.resolve","explanation":"async 函数总返回 Promise，普通返回值会包装为完成值；Promise.resolve(value) 获得采用该值状态的 Promise，不创建后台线程。"},{"term":"Promise.all(iterable)","explanation":"按输入位置返回全部完成值的数组，任一成员拒绝就拒绝整体；不会因整体拒绝自动取消其他任务。空输入完成值为空数组。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: 'double 的函数体没有 await，因此调用时直接计算 n*2，但 async 会把返回值包装为已完成 Promise，而不是返回裸数字。' },
      { from: 2, to: 3, explanation: '先调用 double(2)、double(3) 得到两个 Promise，再交给 Promise.all；await 后得到数组 [4,6]，顺序跟传入位置一致，最后 join 输出 4,6。' },
    ],
    variations: [{ title: '让第一项较晚完成，结果仍保序', code: 'const events = [];\nconst slow = Promise.resolve().then(() => {\n  events.push("slow");\n  return 4;\n});\nconst fast = Promise.resolve(6);\nfast.then(() => events.push("fast observed"));\nconst values = await Promise.all([slow, fast]);\nconsole.log(values.join(","));\nconsole.log(events.join(","));', explanation: 'fast 在创建时就已完成，slow 要等微任务。all 的结果仍按 [slow,fast] 的输入位置排列；events 展示回调观察顺序，不应与结果排列混为一谈。', expected: '4,6\nslow,fast observed' , walkthrough: [{"from":1,"to":2,"explanation":"events存观察记录；slow是then返回的Promise，回调仍在微任务队列，尚未执行。名称slow只表示此时未完成，不表示设置了定时器。"},{"from":3,"to":5,"explanation":"slow回调执行时追加slow再return 4；then采用这个返回值完成slow。});结束回调注册，它的运行仍排在同步代码之后。"},{"from":6,"to":7,"explanation":"fast创建时就完成为6；给它注册的观察then排在先前slow回调后。因此fast完成更早，但观察记录顺序仍可为slow在前。"},{"from":8,"to":10,"explanation":"Promise.all按[slow,fast]位置得到[4,6]；await等待两者，随后join输出4,6和观察记录slow,fast observed。结果数组顺序不是由完成时间排序。"}] }],
    trace: ['double(2) 得到完成值 4 的 Promise，double(3) 得到完成值 6 的 Promise。', 'all 汇总为 [4,6]，await 取出数组，join 输出两个数。'],
    theory: ['Promise.all 在任一成员拒绝时拒绝整体，但不会自动取消其他已经启动的任务；取消需要任务共同响应 AbortSignal。', '同时启动无上限任务可能耗尽连接或内存；批处理需按资源限制设置并发数，而不是一律将所有工作放进 all。'],
  },
  {
    overview: '模块用 export 暴露成员，以静态 import 或动态 import() 获取；动态导入返回模块命名空间的 Promise。Blob URL 可在本地构造演示模块，但工程中通常由构建工具管理文件依赖与分包。',
    terms: [{"term":"dynamic import / module namespace","explanation":"import(url) 异步加载模块，返回 Promise；完成值是模块命名空间，通过属性读取命名导出，默认导出位于 default。模块有独立作用域。"},{"term":"Blob / object URL / revokeObjectURL","explanation":"Blob 保存内存字节及 MIME 类型；createObjectURL 生成临时 blob 地址供加载；revokeObjectURL 解除地址注册，不会撤销已执行的模块代码。"},{"term":"finally / resource cleanup","explanation":"finally 在 try/catch 完成或抛错后执行，适合释放地址等资源；它本身若抛错可能覆盖先前结果，因此收尾应尽量可靠。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: 'Blob 保存模块源码 export const total = 2 + 3;，MIME 指定 JavaScript。createObjectURL 为这份内存源码生成本地 blob URL；此时只是准备地址，还未执行模块。' },
      { from: 2, to: 2, explanation: 'await import(url) 加载并执行模块，得到命名空间对象，其中 total=5。打印 module.total 后，finally 无论导入成功与否都 revokeObjectURL，释放这个临时地址的注册。' },
    ],
    variations: [{ title: '同时读取命名导出与默认导出', code: 'const source = "export const rate = 2; export default function double(n) { return n * rate; }";\nconst url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));\ntry {\n  const module = await import(url);\n  console.log(module.rate);\n  console.log(module.default(4));\n} finally {\n  URL.revokeObjectURL(url);\n}', explanation: '命名导出通过 module.rate 读取，默认导出位于 module.default。模块内部 double 可访问同模块的 rate；调用导出函数不需要将 rate 放到全局。', expected: '2\n8' , walkthrough: [{"from":1,"to":2,"explanation":"source 是将被当作模块解析的字符串：命名导出 rate=2，默认导出函数 double；函数通过词法作用域读取 rate。Blob 的 type 指定 JavaScript，createObjectURL 返回本地加载地址。"},{"from":3,"to":4,"explanation":"try 开始受保护的资源使用范围；await import(url) 加载并执行源码，返回包含 rate 和 default 的模块命名空间。"},{"from":5,"to":6,"explanation":"module.rate 读取数字 2；module.default 是导出的函数，传入 4 后计算 4*rate=8，分别输出 2 和 8。"},{"from":7,"to":9,"explanation":"finally 在成功或失败时均撤销临时 URL；右花括号结束清理块。模块已载入的函数仍可由现有引用持有，不因撤销 URL 自动消失。"}] }],
    trace: ['先建立源码 Blob 和 URL，尚无控制台输出。', '导入执行 2+3 并导出 total=5，读取输出 5，再释放 URL。'],
    theory: ['模块命名空间暴露的是只读的实时绑定视图，导入方不能直接给导出的 const 重新赋值。', 'revokeObjectURL 释放 URL 注册，不代表撤销已执行模块或抹掉命名空间；动态导入的缓存和副作用仍需按模块生命周期理解。'],
  },
  {
    overview: 'class 组织实例状态和方法，new 构造对象；方法通过调用时的 this 访问实例。直接 obj.method() 保留接收者，提取函数后调用可能丢失 this，可用 bind 或箭头包装。',
    terms: [{"term":"class / instance field / prototype method","explanation":"new Counter() 创建实例，value=0 是每个实例独立初始化的字段，add 是共享在原型上的方法；方法体以 this 访问本次接收对象。"},{"term":"this / Function.bind","explanation":"obj.method() 将 this 设为 obj；bind(obj) 返回固定 this 的新函数。提取原方法不会自动绑定，类方法直接脱离接收者调用时 this 通常为 undefined。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: '类字段 value=0 为每个新实例初始化独立数值。new Counter() 创建 counter；add 是原型方法，通过 this.value++ 改变本次调用的接收对象。' },
      { from: 3, to: 4, explanation: 'counter.add() 的成员调用把 this 设为 counter，value 从 0 变为 1。方法本身没有 return，最后打印的是 counter.value，所以输出 1。' },
    ],
    variations: [{ title: '提取方法时显式绑定实例', code: 'class Counter {\n  value = 0;\n  add() { return ++this.value; }\n}\nconst counter = new Counter();\nconst next = counter.add.bind(counter);\nconsole.log(next());\nconsole.log(counter.value);', explanation: 'bind 返回固定 this 的新函数，传递给其他代码后仍能更新 counter。类方法不会在提取时自动绑定原实例。', expected: '1\n1' , walkthrough: [{"from":1,"to":4,"explanation":"定义 Counter：每个实例字段 value 初始化为 0；add 使用 ++this.value 先更新接收对象属性，再显式返回新数字。类定义本身还未创建计数器。"},{"from":5,"to":6,"explanation":"new 构造 counter；counter.add.bind(counter) 返回固定 this 的新函数 next，但此时不执行 add，因此 value 仍为 0。"},{"from":7,"to":8,"explanation":"next() 虽以普通函数形式调用，this 仍是 counter，递增并返回 1；第一行 log 输出返回值，第二行读取同一对象属性也为 1。"}] }],
    trace: ['new 后 counter.value=0；成员调用让 add 的 this 指向 counter。', '递增后属性为 1，再读取并打印 1。'],
    theory: ['类方法以严格模式执行，脱离对象直接调用时 this 为 undefined，访问 this.value 会抛错而非自动回到原实例。', '实例字段、原型方法、static 成员分别属于实例、共享原型和类构造器；共享可变状态前应明确其生命周期。'],
  },
  {
    overview: 'Set 存唯一成员，使用 add/has/delete；Map 存键值，使用 set/get/has。两者保留插入顺序，size 统计条目数；对象作为键或成员按引用身份判断。',
    terms: [{"term":"Map / get / set / has","explanation":"Map 的键可为任意类型；set(key,value) 插入或更新并返回 Map，get 读值、缺失返回 undefined，has 区分不存在与已存 undefined。size 统计条目数。"},{"term":"Set / unique values / iteration order","explanation":"Set 按值唯一性保存成员，add/has/delete 管理集合；迭代保留插入顺序，重复加入不会新增成员。对象以引用身份区分。"},{"term":"spread iterable / [...set]","explanation":"数组展开将可迭代对象产生的值逐项复制到新数组；这是浅复制，元素对象仍可能共享。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: 'Set([1,1,2]) 去掉重复数字 1，只剩两个成员。Map 接受键值对数组 [["pen",3]]，建立 pen 到 3 的映射，而不是两个独立元素。' },
      { from: 3, to: 4, explanation: 'unique.size 为 2。counts.get("pen") 取回 3；与普通对象不同，Map 不是通过 counts.pen 读取条目。两次 log 依次输出 2 与 3。' },
    ],
    variations: [{ title: '用 Map 统计词频', code: 'const counts = new Map();\nfor (const word of ["pen", "book", "pen"]) {\n  counts.set(word, (counts.get(word) ?? 0) + 1);\n}\nconsole.log(counts.get("pen"));\nconsole.log([...new Set(["pen", "book", "pen"])].join(","));', explanation: 'get 缺失返回 undefined，?? 用 0 初始化后递增。Set 去重并保留首个出现的位置，展开为数组再 join。', expected: '2\npen,book' , walkthrough: [{"from":1,"to":2,"explanation":"新 Map 初始无条目；for...of 按 pen、book、pen 遍历文本数组，word 是当前字符串而非索引。"},{"from":3,"to":4,"explanation":"counts.get(word) 缺失时是 undefined，?? 选择 0，再加 1 并 set 回去；pen 两次分别保存 1/2，book 保存 1，右花括号结束循环。"},{"from":5,"to":5,"explanation":"get(\"pen\") 取得最终次数 2 并输出；不会移除条目或重置计数。"},{"from":6,"to":6,"explanation":"Set 去掉第二次 pen，顺序为 pen、book；[...set] 展开为数组，join(\",\") 输出 pen,book。"}] }],
    trace: ['创建 Set 时第二个 1 已存在，不增加 size；2 增加到 size=2。', 'Map 中 pen 已绑定 3，因此 get 返回该数字，输出第二行 3。'],
    theory: ['两个内容相同的独立对象在 Set 中仍是两个成员；业务去重应提取 id 等稳定键，不能只把对象放进 Set。', 'Map.get 缺失与已存 undefined 都返回 undefined，要区分时用 has；原型链问题不会像普通对象键查找那样混入 Map 条目。'],
  },
  {
    overview: 'JSON.parse 校验 JSON 语法并构造数据，JSON.stringify 进行反向编码。解析成功后仍需验证根节点、字段存在性、类型、范围与未知字段政策，才能把数据用于业务运算。',
    terms: [{"term":"JSON.parse / syntax versus schema","explanation":"parse(text) 只保证文本符合 JSON 语法，合法根可以是 null、数字、数组或对象；业务字段结构需要额外校验，语法错误会抛 SyntaxError。"},{"term":"Number.isInteger / Number.isSafeInteger","explanation":"isInteger 要求有限整数 Number，isSafeInteger 还要求在 ±(2^53-1) 内可精确表示；两者都不把字符串转换为数值。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: 'JSON 文本 {"count":3} 解析为普通对象，count 是 number 3；字符串外层的单引号只用于 JavaScript 源码，JSON 属性名仍由双引号包围。' },
      { from: 2, to: 3, explanation: 'Number.isInteger(data.count) 为 true，因此不会 throw。加 1 得到 4 并输出；若 count 是字符串 "3"，检查为 false，会在相加前拒绝它，避免拼接成 "31"。' },
    ],
    variations: [{ title: '限定非负安全整数', code: 'function readCount(raw) {\n  const data = JSON.parse(raw);\n  if (data === null || Array.isArray(data) || typeof data !== "object" ||\n      !Number.isSafeInteger(data.count) || data.count < 0) {\n    throw new Error("invalid count");\n  }\n  return data.count;\n}\nfor (const raw of [\'{"count":0}\', \'{"count":-1}\']) {\n  try { console.log(readCount(raw)); }\n  catch (error) { console.log(error.message); }\n}', explanation: '先验证根结构，再验证精度与范围；合法零值保留，负数被拒绝。安全整数要求比单纯 isInteger 更符合计数需求。', expected: '0\ninvalid count' , walkthrough: [{"from":1,"to":3,"explanation":"readCount 先 parse，再以 || 短路拒绝 null、数组和非对象。typeof 数组也是 object，所以 Array.isArray 是独立的必要检查。"},{"from":4,"to":6,"explanation":"字段还必须是安全整数且非负；条件失败时 new Error(\"invalid count\") 被 throw，终止当前正常路径。检查顺序让访问 count 时根节点已经可用。"},{"from":7,"to":8,"explanation":"只有全部校验通过才 return data.count；右花括号结束函数。返回值是数值，没有在函数内做字符串拼接。"},{"from":9,"to":12,"explanation":"循环分别输入 count=0 和 -1。try 输出合法的 0；负数触发 catch，error.message 输出 invalid count，然后进入下一个循环或结束。"}] }],
    trace: ['parse 返回 {count:3}，字段检查通过。', '执行数值加法 3+1=4，stdout 得到 4。'],
    theory: ['JSON 可以合法地解析为 null、数组或数字；只有语法成功不能证明根节点可访问某个业务属性。', 'JSON 无法直接表达 BigInt、循环引用等结构；超过安全整数范围的 JSON 数字可能在解析时已丢精度，应按协议用字符串承载。'],
  },
  {
    overview: '展开语法创建浅副本；不可变更新需从变更叶子向上逐层复制容器。这样可保留原数据用于撤销、比较和 UI 状态更新；深复制是否合适则取决于数据类型与身份语义。',
    terms: [{"term":"spread / shallow copy","explanation":"{...object} 复制自有可枚举属性到新对象，[...array] 复制可迭代元素到新数组；元素或属性若为对象，仍复制同一引用。"},{"term":"structural sharing / immutable update","explanation":"不可变更新沿变更路径新建容器，未变分支保留引用；这样可用浅比较识别改变，并保留旧版本供撤销，前提是不原地修改共享节点。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: 'original.scores 引用 [1]。外层 {...original} 只浅复制属性，但这里显式以 [...original.scores,2] 创建新数组并覆盖 scores，因此 updated 的数组不再与原数组共享。' },
      { from: 3, to: 4, explanation: '原数组仍只有 1，length 输出 1；新数组为 [1,2]，length 输出 2。两个对象的 name 值相同，但 scores 引用不同。' },
    ],
    variations: [{ title: '逐层复制嵌套对象', code: 'const original = { profile: { name: "Ada", scores: [1] } };\nconst updated = {\n  ...original,\n  profile: { ...original.profile, scores: [...original.profile.scores, 2] }\n};\nconsole.log(original.profile === updated.profile);\nconsole.log(original.profile.scores.join(","));\nconsole.log(updated.profile.scores.join(","));', explanation: '新增一层 profile 后也必须复制它；只复制最外层再改 profile.scores 会共享中间对象。未修改的原始值仍可保留引用。', expected: 'false\n1\n1,2' , walkthrough: [{"from":1,"to":1,"explanation":"original 包含嵌套 profile，对应姓名和一项 scores 数组；这些容器是三个独立层次。"},{"from":2,"to":4,"explanation":"先展开 original，再用新 profile 覆盖旧引用；新 profile 展开旧字段，再用新数组 [...scores,2] 覆盖 scores。每层修改路径都复制，保留原版本。"},{"from":5,"to":5,"explanation":"右花括号与分号结束对象构造；此时 original.profile 与 updated.profile 已是两个对象，不是等到输出时才复制。"},{"from":6,"to":8,"explanation":"=== 比较 profile 身份得到 false；原 scores 仍为 [1]，新 scores 为 [1,2]，两个 join 输出 1 和 1,2。"}] }],
    trace: ['original 创建对象与一项数组；updated 另建对象和两项数组。', '读两个 length 分别得到 1、2，没有对原 scores 调用 push。'],
    theory: ['结构共享让未修改的子树保留引用，便于浅比较与减少复制成本；它依赖团队遵守不原地修改共享对象的约定。', 'JSON.parse(JSON.stringify(...)) 不是通用深复制：会丢失某些类型、拒绝循环引用，并改变 undefined 等值的表示；应按数据契约选择方法。'],
  },
  {
    overview: 'AbortController 发出一次取消信号，任务通过 signal.aborted、abort 事件或 throwIfAborted 主动响应。支持该协议的 API 可中断等待；同步死循环仍需 Worker 终止等独立生命周期手段。',
    terms: [{"term":"AbortController / AbortSignal","explanation":"controller 管理一次取消，signal 向任务传递状态；abort(reason) 立即将 aborted 设为 true 并派发 abort，reason 可自定义。已取消信号不能复位。"},{"term":"throwIfAborted / cooperative cancellation","explanation":"signal.throwIfAborted() 在已取消时抛 reason，否则返回 undefined。任务必须主动检查或把信号交给支持取消的 API，不会自动抢占任意同步代码。"}],
    walkthrough: [
      { from: 1, to: 2, explanation: '创建 controller 后 signal.aborted 初始为 false；注册 abort 回调，此时没有输出。回调属于该信号的事件监听。' },
      { from: 3, to: 4, explanation: 'abort() 先把信号标记为已取消并派发 abort，监听器输出 cancelled。调用返回后读 signal.aborted 为 true，所以第二行输出 true；事件不需要等待微任务。' },
    ],
    variations: [{ title: '任务启动前检查已取消信号', code: 'function calculate(values, signal) {\n  signal.throwIfAborted();\n  return values.reduce((sum, value) => sum + value, 0);\n}\nconst controller = new AbortController();\ncontroller.abort(new Error("user stopped"));\ntry {\n  console.log(calculate([1, 2], controller.signal));\n} catch (error) {\n  console.log(error.message);\n}', explanation: '任务显式检查信号，发现已取消就抛出 reason，因此不会开始归约。这里演示启动前取消；持续同步运算不会因主线程无法执行的后续 abort 自动停下。', expected: 'user stopped' , walkthrough: [{"from":1,"to":4,"explanation":"calculate 接收数值数组与信号；先 throwIfAborted，只有未取消才执行 reduce 求和。初值 0 定义空数组结果，return 将总和交回调用者。"},{"from":5,"to":6,"explanation":"创建 controller 后立即 abort(new Error(\"user stopped\"))，取消原因是带 message 的 Error；信号状态从此永久为已取消。"},{"from":7,"to":8,"explanation":"try 中调用 calculate([1,2],signal)，第一条检查就抛出已保存的 Error，归约与外层 log 的正常输出都不会完成。"},{"from":9,"to":11,"explanation":"catch 得到同一个 reason 错误，读取 message 输出 user stopped；右花括号结束异常处理。"}] }],
    trace: ['监听注册时状态仍为 false；abort 调用立即触发 cancelled 输出。', 'abort 返回后状态保持 true，再次读取输出 true。'],
    theory: ['AbortSignal 通常一次使用，取消后不能复位；每个新的独立任务应新建 controller。', '取消外部请求不等于事务回滚，服务端可能已完成副作用；任务结果还需用请求身份防止旧结果覆盖新界面。'],
  },
  {
    overview: '测试将函数结果与契约比较，边界输入验证空集合、单值及负值等不同路径。成功输出应在所有断言之后；只要调用没抛错并不能证明计算结果正确。',
    terms: [{"term":"assertion / boundary case","explanation":"断言比较实际与明确期望，不符时使测试失败；边界用例包括空集合、单项、零和正负抵消，用于覆盖普通例子看不到的路径。"},{"term":"table-driven test / diagnostic message","explanation":"表驱动测试把输入与期望放进用例数组，用同一断言逻辑逐个执行；失败消息应包含该输入、实际值和期望值以便定位。"}],
    walkthrough: [
      { from: 1, to: 1, explanation: 'sum 使用 reduce 初始值 0，空数组直接返回 0，正常数组逐项相加。函数只返回数字，不会自行输出。' },
      { from: 2, to: 3, explanation: '先验证 sum([]) 是否不等于 0，再按 || 短路规则决定是否检查 sum([2,3])；两项结果分别为 0 和 5，条件整体 false，不抛错。最后输出 2 tests passed。' },
    ],
    variations: [{ title: '表驱动测试报告失败用例', code: 'function sum(values) { return values.reduce((a, b) => a + b, 0); }\nconst cases = [\n  { values: [], expected: 0 },\n  { values: [7], expected: 7 },\n  { values: [-2, 2], expected: 0 },\n  { values: [2, 3], expected: 5 }\n];\nfor (const test of cases) {\n  const actual = sum(test.values);\n  if (actual !== test.expected) {\n    throw new Error(`sum(${JSON.stringify(test.values)}): ${actual} !== ${test.expected}`);\n  }\n}\nconsole.log(`${cases.length} tests passed`);', explanation: '每个用例都有输入与明确期望，失败消息带上该输入和结果。单值、抵消负值与空集合分别检验不同边界。', expected: '4 tests passed' , walkthrough: [{"from":1,"to":1,"explanation":"sum使用reduce初值0累计，空数组直接返回0；普通数字数组逐项相加，函数本身不打印。"},{"from":2,"to":4,"explanation":"cases开始一个对象数组，前三行给出空集合期望0与单值[7]期望7；values和expected分别表示用例输入与契约结果。"},{"from":5,"to":7,"explanation":"另外两项检查[-2,2]抵消为0及[2,3]求和为5；];结束四项测试表。期望是人工指定的契约，不调用被测函数来生成。"},{"from":8,"to":10,"explanation":"for...of逐个取test，调用sum保存actual；!==比较实际与期望，不相等时才进入if分支。"},{"from":11,"to":13,"explanation":"失败分支用模板字符串附带JSON输入、实际值和期望值并throw Error；随后闭合if和循环。四个用例均匹配，因此不会抛错。"},{"from":14,"to":14,"explanation":"循环全部结束后cases.length为4，最后才输出4 tests passed；把成功消息放到断言之后才有证据意义。"}] }],
    trace: ['空数组不执行 reduce 回调，返回初值 0；第一项失败条件为 false。', '正常数组累计 0→2→5，第二项失败条件也为 false，运行到成功输出。'],
    theory: ['短路式联合断言可能在首个失败后不执行其他用例；测试框架的独立用例可提供更完整的失败报告。', '浮点求和不宜一律用 === 与手算小数比较，应依据数值精度设置合理容差；整数案例通过不能证明所有数值场景可靠。'],
  },
];

export default guides;

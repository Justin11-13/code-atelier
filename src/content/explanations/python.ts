import type { ProjectGuide, PracticeGuide } from "./types";
import type { CodeStep } from "../types";

export const pythonComparisonGuides: Record<string, Record<string, CodeStep[]>> = {
  python: {
    类型: [
      { from: 1, to: 2, explanation: "count=3将名称绑定到整数对象，type(count)取得int类型对象，再读.__name__得到字符串int交给print。对象有运行时类型，而名称没有第一次赋值后永久固定的类型。" },
      { from: 3, to: 3, explanation: "引号使three成为字符串字面量，重新赋值后count引用str对象。这不会把原整数3改造成字符串，也不会自动打印新内容；字符串和整数混加仍会抛TypeError。" },
    ],
    集合: [
      { from: 1, to: 2, explanation: "values是有序列表[1,2,3]；推导式for n in values逐项读取，每项计算n*n并收集到新列表squares=[1,4,9]。原values不变，结果也不会自动显示，需要print(squares)。" },
      { from: 3, to: 3, explanation: "大括号里的\"pen\":3是键值对，因此stock是dict而非set。键唯一，用stock[\"pen\"]得到3，缺键下标会报KeyError；容错读取可用stock.get(key,default)。" },
    ],
    函数: [
      { from: 1, to: 2, explanation: "def add(a,b=0)定义两个参数，a必填、b默认0。缩进体return计算和并返回，定义时不计算。默认0不可变，避免共享可变默认列表的问题；函数本身不负责输出。" },
      { from: 4, to: 4, explanation: "add(2,3)按位置把a/b绑定为2/3，得到5交给外层print输出。只调用add(2)则使用默认b=0返回2；省略必填a会抛TypeError，而不是自动当0。" },
    ],
    错误处理: [
      { from: 1, to: 2, explanation: "int(\"bad\")无法把文本解析为十进制整数，抛ValueError并中断try。赋值没有完成，所以不能把value当作一个成功解析的整数继续使用。" },
      { from: 3, to: 4, explanation: "except ValueError只处理对应类型，as error绑定异常对象；str(error)把原因转成文字交给print。其他错误不会被此分支吞掉，这比捕获全部异常后静默返回0保留更多诊断信息。" },
    ],
    对象: [
      { from: 1, to: 5, explanation: "导入dataclass后，用@装饰器处理Item。name:str和price:int声明两个字段，自动生成接收字段的初始化及按字段比较的方法；注解不自动执行业务校验。Item(\"pen\",3)可创建实例，本片段只定义类型，尚无输出。" },
    ],
    异步: [
      { from: 1, to: 4, explanation: "asyncio提供事件循环工具，async def定义协程函数；await sleep(0)在执行时让出一次调度，恢复后return 3。直接main()只创建协程对象，需要await或事件循环入口驱动，不会自动执行整个函数。" },
      { from: 6, to: 6, explanation: "#开头是注释，不会运行。本地脚本可执行asyncio.run(main())创建并管理事件循环，返回3但不自动print；工作台已支持顶层await，使用print(await main())可观察结果，不能嵌套创建运行中的事件循环。" },
    ],
  },
};

export const pythonProjectGuides: Record<string, ProjectGuide> = {
  "python-guided": {
    overview: "这个程序把命令行输入转成经校验的记录，再保存在当前目录的 JSON 文件中。先理解 load 的数据契约，再顺着 main 的参数解析、读取、校验、写入和展示路径追踪；add 会写文件，list 只读。起始文件仅打印工作区就绪，不包含这些业务功能，下面行号均对应完整参考实现。",
    terms: [
      { term: "argparse / positional argument / option", explanation: "ArgumentParser 创建命令行解析器；command 是必填位置参数，choices 限制 add/list；nargs=\"?\" 允许 name/amount 缺省为 None，业务分支再检查；--file 是命名选项，默认 ledger.json。parse_args() 读取当前进程参数，错误参数由 argparse 报错退出。" },
      { term: "Decimal / is_finite / money", explanation: "Decimal 从十进制字符串构造精确小数，避免先经 float 引入误差。is_finite() 排除 NaN 和 Infinity，amount>0 再排除零与负数。序列化时转 str 保存十进制表示，读取时还原；:.2f 只控制显示两位小数，并不决定业务舍入或禁止超过两位的小数。" },
      { term: "JSON persistence / encoding / exit code", explanation: "ensure_ascii=False 保留中文字符，indent=2 让文件按两格缩进，utf-8 指明字节编码。parser.exit(1,message) 用状态1报告失败，脚本正常结束通常为0；stdout用于正常报表，错误消息交给错误输出。相对路径以启动目录为基准，而非固定为脚本目录。" },
    ],
    files: {
      "ledger.py": [
        { from: 1, to: 3, explanation: "导入 argparse、json、Decimal 与路径工具。InvalidOperation 是十进制转换失败等操作的异常类型；Path 把路径处理封装为对象，导入阶段不读取或创建账本。" },
        { from: 5, to: 8, explanation: "load 接收 Path。文件不存在时返回空列表，允许第一次记账；存在时按utf-8读取并解析JSON，根必须是list，不能把单个对象或字符串当记录集合。读文件失败或JSON损坏会向 main 的错误处理传播。" },
        { from: 9, to: 13, explanation: "逐条要求记录是dict且name为str，再从amount字段构造Decimal并验证有限正数；缺键会抛KeyError、非法金额可能抛InvalidOperation。所有条目通过才返回原rows，避免只验证新记录却接受损坏的旧记录。此处并未严格限制已有name非空或金额的小数位，属于可扩展契约。" },
        { from: 15, to: 17, explanation: "main创建解析器并注册必填command，choices把有效命令限制为add/list；--help由argparse提供。定义main不会自动执行，文件末尾的入口判断才调用它。" },
        { from: 18, to: 21, explanation: "name和amount的位置顺序固定，但nargs=\"?\"使list无需提供它们。--file可在命令中指定账本路径，缺省ledger.json；parse_args()返回Namespace，通过args.command/args.file读字段。" },
        { from: 22, to: 26, explanation: "try包住文件与业务操作。把args.file转成Path后调用load读取已有记录；仅add进入写入分支。not args.name先排除None/空串，再strip拒绝纯空白；amount is None检查缺参，不能用假值判断混淆数值零。" },
        { from: 27, to: 30, explanation: "先解析并验证金额，再追加name去空白、amount转字符串的记录。json.dumps将整个列表编码，write_text覆盖写回文件且自行关闭句柄；失败由外层捕获。只有验证完成才写，但这一步不是原子文件替换，崩溃和并发写入仍需进一步设计。" },
        { from: 31, to: 32, explanation: "无论add还是list，先逐条展示名称和两位金额；f-string内的:.2f是格式说明。sum使用Decimal(0)作初值，因此空账本也得到Decimal零；生成器逐条转换金额求和，最后输出Total。" },
        { from: 33, to: 34, explanation: "except元组列出可解释的文件、数据和金额异常，用as error取得错误对象。parser.exit(1,...)输出Error消息并让进程以失败状态结束；没有静默吞掉问题，也不把错误伪装成空账本。" },
        { from: 36, to: 36, explanation: "直接执行脚本时__name__是\"__main__\"，于是调用main；被其他测试模块import时不自动处理命令或写文件。这把可复用的load与命令行入口分开。" },
      ],
    },
    commandWalkthrough: [
      { from: 1, to: 1, explanation: "在保存ledger.py的独立目录执行：python调用解释器，add选择写入命令，book是名称，7.50是金额文本；缺省写到当前目录ledger.json。重复执行会再追加一条，不具幂等性；使用--file another.json可另选教学账本。" },
      { from: 2, to: 2, explanation: "list命令不需要name/amount，读取同一启动目录的ledger.json并显示记录及总额。第一次add后应有book: 7.50和Total: 7.50；重新启动仍存在说明持久化有效，不只是进程内列表。" },
    ],
    trace: ["首次add时文件不存在，load返回[]；校验book与Decimal('7.50')后写入一条JSON记录，输出单条和总额。", "第二次启动list重新从磁盘读JSON，金额从字符串恢复为Decimal；它不执行append或write_text。", "输入NaN时is_finite失败，先抛ValueError再由parser.exit以状态1结束，本次不会把新记录写回。"],
    theory: ["职责分离使load可用临时目录独立测试：输入一个路径，检查正常数据、缺失文件、错误JSON和损坏行。命令行层负责把异常转换成退出码，不应在底层遇错直接返回空列表丢失证据。", "持久化可靠性不仅是成功write：真实工具应考虑临时文件写入后原子替换、备份恢复、文件锁以及多进程竞争。本例为单用户教学账本，没有事务或并发写入保障，扩展时先定义一致性要求。", "Decimal避免二进制表示误差，但不自动决定币种、允许的小数位和舍入规则。若业务只允许分，可验证小数精度或使用整数最小货币单位；显示成两位不意味着数据已满足该契约。"],
  },
  "python-independent": {
    overview: "分析器把CSV作为有表头的文本协议读取，逐行验证分类和金额，在字典中按分类求和，最后稳定排序展示。analyze函数返回数据而不打印，命令行入口决定展示与错误退出；sales.csv是输入文件，不是Python代码。起始脚本只打印工作区提示，参考实现才包含完整分析流程。",
    terms: [
      { term: "defaultdict(Decimal) / factory", explanation: "defaultdict接收可调用的默认工厂；Decimal不带参数时得到0。首次访问缺失分类会创建Decimal零，再由+=累计金额，避免每次手写get；不同分类不共享可变容器。返回对象仍可像普通dict读取。" },
      { term: "enumerate(reader, 2) / exception chaining", explanation: "enumerate默认从0编号，本例传2把表头之后第一条记录标为第2行。raise ValueError(...) from error在改写业务错误时保留原异常原因，既给用户记录位置又保留调试线索。含换行引用字段时该编号是记录计数，不一定等于物理文件行号，复杂CSV需另处理。" },
      { term: "newline=\"\" / DictReader / set subset", explanation: "打开CSV时newline=\"\"让csv模块处理换行与引用规则。reader.fieldnames读取表头；{\"category\",\"amount\"} <= set(...)表示必需列都是现有列的子集，允许额外列；这不是按字母顺序比较字符串。" },
    ],
    files: {
      "analyze.py": [
        { from: 1, to: 3, explanation: "导入参数解析、CSV读取、默认字典和十进制金额工具；InvalidOperation用于转换失败，csv而非split负责字段内逗号与引用。它们全部来自标准库，不需额外pip安装。" },
        { from: 5, to: 7, explanation: "analyze创建每类总额表，默认工厂Decimal产生精确零；with以utf-8和newline=\"\"打开文件，正常或异常退出都关闭句柄。路径来自函数参数，函数没有固定文件名。" },
        { from: 8, to: 10, explanation: "DictReader使用首行作键；空表头或缺少category/amount立即拒绝。enumerate(reader,2)边读边给记录编号，起点2用于把表头算作第一行；不把所有记录先读入list。" },
        { from: 11, to: 15, explanation: "每条记录先strip规范化分类，再Decimal转换金额。空分类、NaN/Infinity或负金额拒绝，金额0允许；只有本条验证成功后才加到分类总额，重复book会在同一个槽累加。" },
        { from: 16, to: 17, explanation: "转换或缺失值造成的预期错误包装成带记录编号的ValueError，并用from保留原因。全部记录完成后return totals；若中途失败，函数不返回一份看似完整的部分报表。" },
        { from: 19, to: 22, explanation: "入口判断避免import时自动执行；命令行只注册一个必填file位置参数。parse_args读取文件路径，缺参时由argparse给用法与错误码，分析函数可由测试直接调用。" },
        { from: 23, to: 25, explanation: "调用analyze后取items键值对，sorted默认按分类排序，使报表顺序稳定；f-string的:.2f显示两位金额。OSError/ValueError在CLI边界转成Error信息和失败退出码，成功时只输出报表。" },
      ],
      "sales.csv": [
        { from: 1, to: 1, explanation: "表头定义category和amount两个字段名，后续DictReader用这些精确字符串作键。CSV本身没有声明金额类型，因此数值转换与业务校验在analyze中完成。" },
        { from: 2, to: 4, explanation: "两条book记录分别7和3，总额10；pen记录为2。每个逗号分隔两列，若分类含逗号要把整个字段用双引号引用；本文件保存为UTF-8并和analyze.py放在同一目录供示例命令使用。" },
      ],
    },
    commandWalkthrough: [{ from: 1, to: 1, explanation: "python运行analyze.py，sales.csv作为file参数传入。必须保持两个文件名并在正确目录执行；程序应输出book: 10.00和pen: 2.00。可替换参数为另一教学CSV路径，空文件或错误字段会清楚报错而非展示零总额。" }],
    trace: ["表头通过检查，book第一条7创建初值0并累计为7；下一条book为3，将同一分类更新到10。", "pen从0累计到2；读完关闭文件，返回两分类数据，入口排序得到book再pen，按两位小数打印。", "若第二条金额为oops，Decimal转换失败，包装带记录位置的错误；CLI失败退出，不输出一份缺后半段数据的成功报表。"],
    theory: ["流式读取把内存主要限制在分类数k，扫描n条记录平均O(n)，最终排序O(k log k)。它并不保证总内存永远固定，因为分类数量仍可能接近记录数；大文件还要规定输入大小与执行时间。", "解析、校验、聚合、展示各有责任：CSV引号规则交给解析器，业务字段由analyze验证，排序与文本格式由CLI负责。成功解析只说明结构可读，不意味着金额符合业务要求。", "本例允许额外列并将分类首尾空白规范化，但不合并大小写或Unicode不同规范形式。实际报表应先定义分类身份规则，避免无意把不同业务分类合在一起或把同一分类拆成多个键。"],
  },
};

export const pythonPracticeGuides: Record<string, PracticeGuide> = {
  "python-debug": {
    starterWalkthrough: [
      { from: 1, to: 3, explanation: "items=[]在def执行时创建一次，未提供items的每次调用会复用同一个列表；append原地更新它，再return同一对象。这是跨调用共享状态，不是append或print出错。" },
      { from: 5, to: 6, explanation: "第一次collect(1)输出[1]；第二次省略items仍访问同一列表，追加2后输出[1,2]。两次请求按契约应独立，所以这个可运行结果就是缺陷证据。" },
    ],
    solutionWalkthrough: [
      { from: 1, to: 3, explanation: "默认值改为None，用is None精确识别未提供列表的情况，再在每次调用内部创建[]。显式传入空列表时不是None，因此也会保留调用方对象，不能替换成if not items。" },
      { from: 4, to: 5, explanation: "append在当前选中的列表上追加，return把该对象交回。显式列表允许副作用，省略列表保持每次独立，这两个行为共同构成本题契约。" },
      { from: 7, to: 8, explanation: "两条assert分别要求collect(1)==[1]和collect(2)==[2]，检查跨调用隔离。只测第一条发现不了共享默认值，因为缺陷从第二次使用才可见。" },
      { from: 9, to: 11, explanation: "创建existing=[7]后传入它，用is检查返回对象就是existing，再用==核对其内容已变成[7,8]。身份与内容的两条测试分别证明保留对象与正确追加，不能互相替代。" },
      { from: 12, to: 12, explanation: "四条断言都没有抛AssertionError才输出4 checks passed。这是可重复的自测证据；python -O可移除assert，故实际业务输入验证应使用显式条件与异常。" },
    ],
    trace: ["第一次省略items，新建列表A并返回[1]；第二次新建列表B并返回[2]，A/B身份不同。", "传入existing后不进入None分支，直接在该列表追加8；返回身份相同且内容为[7,8]。", "还应手动补充显式空列表的身份测试和并发调用分析；移除默认共享状态不等于让任意共享列表的并发修改自动安全。"],
  },
  "python-intern": {
    starterWalkthrough: [
      { from: 1, to: 3, explanation: "函数为本次调用创建空字典result并逐行遍历rows，这部分状态是独立的，但还没有检查行是否字典、键是否存在或字段类型是否符合契约。" },
      { from: 4, to: 5, explanation: "result[category]=cents每次覆盖旧值，没有累加；同一food的100先写入又被20替换。直接下标还会让缺字段抛KeyError，而不是题目要求的ValueError，分类也没strip。" },
      { from: 7, to: 7, explanation: "两个food记录运行后仅得到{\"food\":20}，正确总额应为120。只看函数顺利退出不能判对，必须断言具体总额、输入不被修改以及无效金额的失败方式。" },
    ],
    solutionWalkthrough: [
      { from: 1, to: 5, explanation: "result每次新建，for读取输入而不改它；先isinstance(row,dict)，不符合即raise ValueError。这样不会先对未知类型调用get，错误也符合明确的业务异常约定。" },
      { from: 6, to: 9, explanation: "get缺键返回None；先检查category为str，再用strip移除两端空白，or短路确保非字符串不调用strip。空串或纯空白同样拒绝，不偷偷归到一个空分类。" },
      { from: 10, to: 11, explanation: "type(cents) is int故意要求精确int，排除bool（它虽是int子类，却不是合法业务金额）。or先拒绝其他类型再判断cents<0，避免无意义比较；负整数抛ValueError，零允许。" },
      { from: 12, to: 14, explanation: "key为规范化分类；get(key,0)读取已累计金额，首次缺键从0起，加当前cents再写回新result。最后return返回聚合字典；没有给row赋值，因此保留输入记录原始分类。" },
      { from: 16, to: 19, explanation: "两条分类在strip后都成为food，总额120；另断言原rows首条仍带空格，证明没有原地清洗输入。空列表返回空字典，属于契约的合法边界而不是错误。" },
      { from: 20, to: 24, explanation: "循环枚举布尔、负数、浮点、None四个无效金额；try调用函数，预期捕获ValueError后pass继续下一项。pass仅用于测试已确认的预期错误，并非生产代码静默忽略坏数据。" },
      { from: 25, to: 27, explanation: "try的else只在没有异常时执行，此时抛AssertionError说明错误输入被错误接受；若全部用例按预期通过才输出aggregation checks passed。若抛其他异常类型，它也不会被误当测试通过。" },
    ],
    trace: ["首行分类food，result从{}变为{food:100}；下一行读取同键100再加20，变为{food:120}。", "原输入的' food '只被读取，strip产生新字符串用于键；原记录没有赋值，验证后仍保持原内容。", "bad=True在精确类型检查失败，抛ValueError被测试接住；bad=-1在范围判断失败，其余非法类型同样在参与金额加法前拒绝。"],
  },
};

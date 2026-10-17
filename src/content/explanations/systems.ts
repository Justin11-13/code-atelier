import type { CodeStep } from '../types';
import type { ProjectGuide, PracticeGuide } from './types';

const step = (from: number, to: number, explanation: string): CodeStep => ({ from, to, explanation });

export const systemProjectGuides: Record<string, ProjectGuide> = {
  'c-guided': {
    overview: '通讯录以命令行参数接收 add NAME PHONE 或 list，用受限 TSV 保存记录。add 先校验两个字段，再追加一行；两种成功命令最终都重新打开文件并列出全部内容。它演示容量、分隔符、标准错误和文件资源契约，适合在独立教学目录运行。',
    terms: [
      { term: 'argc / argv', explanation: 'argc 包含程序名，argv[1] 才是首个业务命令；必须先检查数量再读取对应下标，argv 项为零终止字符串。' },
      { term: 'strpbrk / delimiter validation', explanation: 'strpbrk(s,"\\t\\r\\n") 返回首个禁用分隔字符的地址，无命中返回 NULL；拒绝这些字符可避免一字段伪造多列或多行。' },
      { term: 'append mode / TSV', explanation: 'fopen(...,"a") 在末尾写入，不重写既有记录；TSV 用制表符分列、换行分行，当前格式没有引用或转义机制。' },
      { term: 'ferror / perror / exit status', explanation: 'perror 把 errno 对应诊断写入 stderr，ferror 检查流是否读取出错；return 1 是进程失败状态，与是否打印错误文字分开。' },
    ],
    files: {
      'contacts.c': [
        step(1, 2, 'stdio 声明文件流、输入输出及 perror，string 声明 strlen、strcmp、strpbrk；引入声明后才能按其签名调用。'),
        step(3, 3, 'static 把 valid 限定在本源文件。*s 要求首字节非零，strlen<=64 限制文本字节数，!strpbrk 拒绝 tab/CR/LF；&& 短路，返回 int 真/假。本函数依赖 s 是非 NULL 的有效 argv 字符串。'),
        step(4, 5, 'main 接收命令行；argc<2 时不存在命令，向 stderr 输出用法并返回 1，保证后续访问 argv[1] 安全。'),
        step(6, 7, 'strcmp 返回 0 表示内容相等，add 命令还必须恰好有四个总参数。|| 短路使数量不符时不读取 argv[2/3]；任一字段无效则失败，不修改文件。'),
        step(8, 8, '以追加模式打开 contacts.tsv，可能创建文件；NULL 代表打开失败，perror 给出系统原因并停止。该流 f 仅属于 add 块。'),
        step(9, 9, 'fprintf 按 NAME、tab、PHONE、换行追加；负返回值记为 failed。|= 会继续执行 fclose 并把关闭失败并入状态，避免写入失败时漏关文件；任一失败返回 1。'),
        step(10, 10, '非 add 命令只允许恰好两个参数且命令为 list；否则输出 Unknown command 并返回 1。add 成功与 list 成功都继续进入统一列出阶段。'),
        step(11, 11, '重新以 r 打开文件，检查 NULL；首次直接 list 若文件不存在会明确失败并提示先新增记录。这里新声明的 f 与 add 块内 f 作用域不同。'),
        step(12, 12, 'line 容量 140，fgets 每次最多写 139 字节并补零；读到一段就原样 fputs 到 stdout。循环结束后检查 ferror 区分 EOF/读错误，再关闭文件，按 failed 返回 1 或 0；此行未检查标准输出与关闭读流的错误。'),
        step(13, 13, '闭合 main；各返回分支均已说明成功或失败状态，没有把堆内存所有权交给调用者。'),
      ],
    },
    commandWalkthrough: [
      step(1, 1, 'gcc 编译 contacts.c 为 contacts 可执行文件，-std=c17 选择 C17，-Wall -Wextra 开启常用警告，-o 指定产物名；编译失败时应先解决诊断，不继续运行旧产物。'),
      step(2, 2, './contacts 从当前目录运行，argc=4，add、Ada、12345 分别进入 argv[1..3]；向当前目录 contacts.tsv 追加记录，随后立即列出。重复执行会追加重复记录。'),
      step(3, 3, '单独运行 list，argc=2，只读现有文件并输出记录；Windows PowerShell 也可用 .\\contacts.exe，对应相同程序参数。'),
    ],
    trace: ['空教学目录执行 add Ada 12345：valid 两次通过，追加 Ada\\t12345\\n，关闭成功，再读回输出该记录。', '随后执行 list：不进入追加块，直接读同一文件；若再执行同一 add，文件会含两条相同记录，本实现没有去重。'],
    theory: ['输入协议通过拒绝制表符和换行保证一条参数只占一个字段；64 是字节限制而非 Unicode 字符限制，手机号也只验证此受限文本条件，没有验证真实号码格式。', '追加再读取让持久化状态可观察；它不提供多进程锁或事务，写入途中失败可能留下部分记录，读取也没有重新解析校验 TSV。', 'fclose 可报告延迟写入错误，因此写入路径同时检查 fprintf 与 fclose；输出和读取关闭仍有未检查返回值，不能据此宣称处理了所有 I/O 故障。'],
  },
  'c-independent': {
    overview: '文本统计器从命令行指定的文件逐字节读取，以常量额外内存统计字节、空白分隔词与行。它把未以 LF 结束的最后一段也计作一行，适合学习流式状态机与 EOF，而不是通用 Unicode 分词。',
    terms: [
      { term: 'fgetc / EOF / int', explanation: 'fgetc 返回 unsigned char 范围字节提升成的 int 或 EOF，必须用 int 接收才能可靠区分所有字节与结束标记。' },
      { term: 'isspace / finite state', explanation: 'isspace 在当前 C locale 下判断空白；inside 记录是否已经处于词内，只在非空白且 inside 为假时新增词。' },
      { term: 'binary mode / final partial line', explanation: 'rb 在 Windows 避免文本换行转换以统计实际字节；last 记录最后一个字节，用来识别无 LF 的最终半行。' },
    ],
    files: {
      'stats.c': [
        step(1, 2, 'stdio 提供文件与输出，ctype 提供 isspace；后者的参数必须是 EOF 或 unsigned char 可表示值。'),
        step(3, 4, 'main 要求一个业务文件参数，因此 argc 必须是 2；数量不符时向 stderr 打印用法并失败返回。'),
        step(5, 5, 'argv[1] 是文件路径，fopen 使用 rb 二进制读模式，失败 perror 后返回 1；文件相对路径以运行目录为基准。'),
        step(6, 6, '三个 unsigned long long 计数器都从 0 起步；ch 保存读值，last 先设 LF 让空输入不会伪造半行，inside=0 表示尚未进入词。'),
        step(7, 7, '每次读字节先加 bytes，遇 LF 加 lines；空白把 inside 清零，非空白且尚未在词中时 words++ 并置 inside=1。最后把本字节记入 last；每次只保留有限状态，不保存全文。'),
        step(8, 8, '循环退出不一定只是 EOF，先 ferror 保存读错误状态，再 fclose。读错时输出 Read failed 并失败；本行未检查 fclose 的返回值。'),
        step(9, 9, 'bytes 非零且 last 不是 LF，说明存在一条没有末尾换行的最终行，补加一次；空文件和已有末尾 LF 都不补。'),
        step(10, 11, '%llu 与无符号 long long 计数类型匹配，按字节、词、行的固定顺序输出并正常返回 0；闭合函数。'),
      ],
      'sample.txt': [step(1, 1, '第一行 learn code 包含两个空白分隔词，10 个可见字节，加 LF 为 11 字节。'), step(2, 2, '第二行 practice daily 包含两个词，14 个可见字节，加 LF 为 15 字节；文件末尾确实带 LF，所以总计 26 字节、4 词、2 行。')],
    },
    commandWalkthrough: [step(1, 1, 'gcc 选择 C17 并开启常见警告，将 stats.c 编译成 stats；这些警告辅助发现类型等问题，不代替边界测试。'), step(2, 2, './stats sample.txt 把夹带文件名传给 argv[1]，在项目目录读取所提供的 sample.txt；运行输出应为 26 bytes, 4 words, 2 lines。')],
    trace: ['第一字节 l 使 bytes=1、words=1、inside=1；learn 后的空格使 inside=0，c 再开启第二词；首个 LF 使 lines=1。', '处理完 sample.txt 后 bytes=26、words=4、lines=2、last=LF，所以不补半行；若输入只有 abc，则末尾补一行得到 3 字节、1 词、1 行。'],
    theory: ['有限状态机只在词外到词内的边沿计数，避免把每个非空白字节都当一个词；扫描 n 字节时间 O(n)，额外状态 O(1)。', '字节计数不等于 Unicode 码点或字形数；多字节汉字贡献多个 bytes，当前分词也不实现中文自然语言切词。', 'unsigned 计数器可以环绕，本项目未加极大文件溢出检查；进阶练习演示更严格的 SIZE_MAX 防护，不能把项目样例视为无限输入保证。'],
  },
  'cpp-guided': {
    overview: '库存管理器先把 TSV 数量读入按名称排序的 map，再执行 add NAME COUNT 或 list。新增时验证完整数值与非负范围，在加法前检查溢出，成功后重写全部库存；它展示有序值模型、受检更新与文件持久化边界。',
    terms: [
      { term: 'std::stoi / parse position', explanation: 'stoi 返回 int 并通过 pos 回报消费位置，格式或范围失败抛异常；检查 pos==text.size 才能拒绝合法前缀后带垃圾的数量。' },
      { term: 'map / structured binding', explanation: 'map 按键顺序存储唯一商品，stock[name] 对缺失键值初始化为 0；const auto&[key,value] 只读拆出每对键值。' },
      { term: 'numeric_limits / checked addition', explanation: '对非负 n，先比较 stock>INT_MAX-n 可在加法前拒绝溢出，避免有符号溢出的未定义行为。' },
    ],
    files: { 'inventory.cpp': [
      step(1, 4, '引入标准输出、文件流、有序映射与字符串声明；这些类型负责各自的内存或文件生命周期。'),
      step(5, 6, 'limits 提供 int 最大值，stdexcept 提供 runtime_error，用来表达数量和文件契约失败。'),
      step(7, 7, 'number 只读借用文本，stoi 把结果和消费位置分开；pos 不到末尾或 value<0 则抛 invalid count，否则返回 int。stoi 自身也可能抛 invalid_argument/out_of_range。'),
      step(8, 9, 'main 在 try 中构造空 map 与读取 inventory.tsv 的 ifstream，以及复用的 name/count 字符串。当前代码未显式检查 input 打开失败，首次缺失文件会被视为空库存，其他打开失败也未区分。'),
      step(10, 10, 'getline 先以 tab 读名称，再以默认 LF 读数量；数量缺失或空名称抛 invalid data，number 严格转换数量后写 stock[name]。重复键在文件里会覆盖前值，不是累加；输入流底层错误未另作检查。'),
      step(11, 12, 'add 必须有四个总参数；名称不能空或含 tab/CR/LF，number 解析非负 n。map 下标为缺失键建立 0，再用 max-n 检查加法范围，合法后原地累加。'),
      step(13, 13, 'ofstream 默认创建/截断 inventory.tsv，先检查打开；按 map 键顺序写 key、tab、value、LF，循环后检查流状态。析构关闭，但这里没有显式 close 后的检查，也没有原子替换备份。'),
      step(14, 15, '非 add 路径只允许 list 且 argc=2，否则抛用法异常；合法路径都按键序把库存输出为 key:value，每项一行。'),
      step(16, 16, 'catch 按 const std::exception& 读取多态 what 消息到 cerr，并返回失败码 1；成功走到 main 末尾隐式返回 0，流与 map 自动析构。'),
    ] },
    commandWalkthrough: [step(1, 1, 'g++ 用 C++20 编译 inventory.cpp，-Wall -Wextra 提示常见问题，-o inventory 命名可执行文件。'), step(2, 2, 'add pen 3 将 pen、3 作为两个业务参数，当前库存缺省 0 时保存 pen→3 并输出；重复运行会继续累加，并非幂等操作。'), step(3, 3, 'list 仅重新读取库存并显示，按 map 键序输出；当前目录必须与先前 add 的数据目录一致。')],
    trace: ['首次空目录 add pen 3：未读到旧库存，stock[pen] 置 0，检查通过后变 3，写 pen\\t3\\n，再输出 pen:3。', '再次 add pen 2：读回 3，n=2，小于最大允许增量，更新为 5；如果数量是 12units，pos 不到末尾，在写文件前抛错。'],
    theory: ['按值模型与有序 map 使报表输出稳定，k 个商品的查找/更新为 O(log k)；这不提供多进程并发写入协调。', '完整消费与数值范围是两项验证，stoi 默认仍允许前导空白与正号；业务若要求纯 ASCII 数字应进一步收紧格式。', '当前持久化直接截断重写，写失败不保证保留旧文件；输入打开和后续读错误也未完整区分，不能宣称强事务保证或全面损坏检测。'],
  },
  'cpp-independent': {
    overview: '文件检索器遍历指定根目录，只匹配普通文件的文件名子串，再排序相对路径输出。它分开文件类型查询、名称匹配和呈现顺序，适合本地检索；权限跳过、路径编码与遍历期间变化仍有明确边界。',
    terms: [
      { term: 'std::filesystem / recursive_directory_iterator', explanation: 'filesystem 提供类型化路径与递归目录迭代；skip_permission_denied 跳过部分无权限目录，默认不要求跟随目录符号链接。' },
      { term: 'error_code overload / exceptions', explanation: 'entry.is_regular_file(error) 使用错误码重载避免该次类型查询直接抛错，其他路径和迭代 API 仍可能抛 filesystem_error。' },
      { term: 'relative / generic_string / deterministic output', explanation: 'relative 将结果转为相对 root 的路径，generic_string 使用通用分隔格式；先收集再排序可避免依赖文件系统遍历顺序。' },
    ],
    files: { 'find.cpp': [
      step(1, 4, 'filesystem 声明路径与迭代器，iostream 输出，vector 存结果，algorithm 提供 sort。'),
      step(5, 6, 'string 提供查找与字符串转换；namespace fs=std::filesystem 建立命名空间别名，缩短后续类型与函数名。'),
      step(7, 8, 'main 在 try 中要求 ROOT 和 KEYWORD 两个业务参数且关键词非空；|| 短路防止参数不足时读取 argv[2]，无效时抛用法异常。'),
      step(9, 10, 'root 从 argv[1] 构造路径，is_directory 验证确实为目录；results 初始为空，只保存匹配到的字符串路径。'),
      step(11, 11, 'recursive_directory_iterator 逐项递归遍历，选项 skip_permission_denied 允许部分权限拒绝被跳过；entry 以 const 引用接收，不复制每项。'),
      step(12, 12, '每项创建 error_code，只有普通文件且类型查询无错时才匹配 filename().string() 的子串。find 返回 npos 表示未匹配；命中后算相对 root 的路径并转 generic_string 存到 results。'),
      step(13, 14, '结束遍历后 sort 整个结果向量，按字符串顺序逐行输出，结果顺序与目录迭代先后无关；无匹配时不输出且成功。'),
      step(15, 15, 'catch 接住 std::exception 派生异常，输出 what 并返回 1；main 正常走到末尾则为 0。当前源文件使用 runtime_error 但未直接 include <stdexcept>，可移植构建应补该头。'),
    ] },
    commandWalkthrough: [step(1, 1, 'g++ 使用 C++20 编译 find.cpp，包含 filesystem 的标准支持；警告开启，产物命名 find。若编译器不通过未直接引入的 runtime_error，应补标准头再编译。'), step(2, 2, './find . cpp 以当前目录为根，关键词为区分大小写的 cpp；匹配文件名中含 cpp 的普通文件，不要求扩展名恰为 .cpp。')],
    trace: ['若根目录内有 src/a.cpp、src/cpp-notes.txt 和 cpp-folder 目录，前两者命中文件名且为普通文件，目录项不会被输出。', '收集后按路径字符串排序为 src/a.cpp、src/cpp-notes.txt；目录不存在时在遍历前失败，无匹配则输出为空并成功。'],
    theory: ['目录遍历顺序未承诺稳定，因此结果先收集再排序；n 个访问项扫描 O(n)，m 个匹配排序 O(m log m)，额外保存 O(m) 路径。', '文件类型和相对路径查询之间可能发生文件系统变化，权限跳过也意味着结果可能不完整；catch 报告异常不等于覆盖所有路径都成功扫描。', 'string() 与大小写匹配采用当前平台的路径文本规则，不是通用 Unicode 折叠或安全目录沙箱；外部根目录应另设访问政策。'],
  },
  'java-guided': {
    overview: '成绩管理器读取受限 TSV，每条非空记录包含姓名与 0–100 整数成绩。验证全部数据后才输出平均、最高与及格人数，空数据有独立反馈；以固定 Locale 格式化数值，使教学验收不受系统区域设置影响。',
    terms: [
      { term: 'split(regex,-1) / trailing empty fields', explanation: 'String.split 的第二参数 -1 保留末尾空字段，所以 Ada 加 tab 不会被悄悄当成只有一列；当前格式只支持受限 TSV。' },
      { term: 'OptionalDouble / average / orElse', explanation: 'IntStream.average 返回可缺失的 OptionalDouble，空流没有平均值；orElse(0) 提供默认，但代码在此之前已单独拒绝空成绩列表。' },
      { term: 'Locale.ROOT / printf', explanation: '显式 ROOT 让小数点等机器验收格式稳定，%.2f 显示两位小数，%n 输出平台行结束符。' },
    ],
    files: {
      'Main.java': [
        step(1, 3, '引入 Files/Path 与集合工具，公开 Main 类对应 Main.java 文件；源文件启动模式会编译并运行它。'),
        step(4, 5, 'main 包住 try，要求一个成绩文件参数；缺失或多余时抛 IllegalArgumentException，交统一 catch 反馈。'),
        step(6, 6, 'Files.readAllLines 按 UTF-8 一次读全部文本行，scores 是可变整数列表，line 从 0 开始保存原始文件行号。'),
        step(7, 7, '每读一行先 line++，空白行 continue 但仍占行号。split(tab,-1) 保留末尾空字段，要求两列且姓名非空白；parseInt 后再检验 0–100，合法才加入 scores。非数字 parseInt 异常直接传播，当前消息不额外补该行号。'),
        step(8, 8, '没有任何合法记录时输出 No records 并 return，避免随后对空集合求最大值。'),
        step(9, 9, '把 Integer 拆箱为 IntStream，average 得到 OptionalDouble；非空时提取平均值，%.2f 显示两位小数，Locale.ROOT 稳定小数格式。'),
        step(10, 10, 'Collections.max 取非空分数列表最大值；另一条 Stream 只保留 >=60 后 count 返回 long，输出 Passed；两条 println 各添加换行。'),
        step(11, 12, 'catch 将失败消息写 stderr 并 System.exit(1) 明确失败；右括号关闭入口和公开类，成功则自然结束。'),
      ],
      'grades.tsv': [step(1, 1, 'Ada 与 90 之间是真实 tab，解析成姓名 Ada 和整数 90，在允许范围且及格。'), step(2, 2, 'Lin 与 60 形成第二条合法记录，60 恰好满足 >=60；两人成绩总和 150，均值 75，最高 90。')],
    },
    commandWalkthrough: [step(1, 1, 'java Main.java grades.tsv 使用源文件启动模式（需支持该模式的 JDK），将 grades.tsv 作为 args[0]；应在这些文件所在目录运行，源文件名不是业务参数的一部分。')],
    trace: ['第一行产生 score=90、scores=[90]；第二行产生 60、scores=[90,60]，空白跳过规则不改变这两个值。', 'average=75.0 格式为 75.00，max=90，通过条件对 90 和 60 都为真，输出 Passed: 2；空文件只输出 No records。'],
    theory: ['先完成输入验证再出汇总，避免前半份数据生成看似成功的报表；这一全文件设计用 O(n) 内存，流式统计可降低内存但需重新设计需要保存的数据。', '数值解析和范围验证分离：文本能表示 int 仍可能超出 0–100；当前格式不支持带 tab 的姓名或引号转义。', 'ROOT 与明确保留两位小数使展示可重复，但显示舍入不改变底层 double；非数字行目前只显示 parseInt 的默认消息，并未统一补齐行号诊断。'],
  },
  'java-independent': {
    overview: '日志分析器逐行读取 LEVEL message，将 INFO、WARN、ERROR 及不合格式的行分别累计。LinkedHashMap 固定报告顺序，BufferedReader 控制全文内存占用；未知等级与缺消息都进入 INVALID，而文件错误使用失败退出。',
    terms: [
      { term: 'LinkedHashMap / insertion order', explanation: '此映射保持插入顺序，先插 INFO、WARN、ERROR、INVALID，使最终遍历顺序固定，而非依赖 HashMap。' },
      { term: 'BufferedReader / try-with-resources', explanation: 'newBufferedReader 默认 UTF-8，readLine 返回去除行结束符的一行或 EOF 的 null；资源块自动关闭句柄。' },
      { term: 'indexOf / substring / format boundary', explanation: 'indexOf 首个普通空格决定等级与消息边界，substring 取前缀；制表符不等价于空格，末尾空格没有消息时归 INVALID。' },
    ],
    files: {
      'Main.java': [
        step(1, 3, '引入路径与集合类型，定义对应 Main.java 的公开类 Main。'),
        step(4, 5, '入口 try 要求恰好一个日志路径；不满足抛参数错误，统一交 catch 输出。'),
        step(6, 6, 'Map<String,Long> 以 LinkedHashMap 实现，按 INFO、WARN、ERROR、INVALID 顺序写入 0L；0L 是 long 字面量，之后同一键更新不改变顺序。'),
        step(7, 7, '资源块打开读取器；while 先赋 line 再判非 null。space 定位首空格，space>0 才取等级前缀，否则 INVALID；未知等级或空格恰为末字节也归 INVALID，最后以旧 Long 值加一再 put。单条记录只增加一个类别。'),
        step(8, 8, 'forEach 使用键值 Lambda，按插入顺序逐行输出 key: value；全部等级即使为零也会出现。'),
        step(9, 10, '任何捕获的 Exception 将消息写 stderr 并以状态 1 退出；正常流程关闭资源并结束类。'),
      ],
      'app.log': [step(1, 1, 'INFO started 的首空格将 INFO 分离，消息 started 非空，INFO 计数加一。'), step(2, 2, 'WARN low cache 按第一个空格只取 WARN，后面消息可以包含更多空格，WARN 加一。'), step(3, 3, 'ERROR bad input 同样属于合法 ERROR，ERROR 加一；三行没有未知等级，所以 INVALID 保持零。')],
    },
    commandWalkthrough: [step(1, 1, 'java Main.java app.log 由 JDK 源文件启动器运行 Main，把 app.log 放到 args[0]；启动目录决定相对路径位置，输出按四个预设等级顺序出现。')],
    trace: ['计数先全为 0，读 INFO started 后 INFO=1，读 WARN 后 WARN=1，最后 ERROR=1。', '输出依次为 INFO: 1、WARN: 1、ERROR: 1、INVALID: 0；若追加 DEBUG message 则只使 INVALID 增为 1。'],
    theory: ['逐行消费 O(n) 时间，除一行文本外只保留四个计数；readLine 仍可能遇到极长单行，受控输入需要另设最大行长。', '当前协议等级区分大小写，消息只要求首空格之后至少有字符，因此空白消息与多重空格规则未进一步收紧；格式政策应在任务中明确。', '自动 close 管理句柄，不替代读取错误传播；Long 加法本实现未做溢出检查，工程中极大日志可用 Math.addExact 或设上限。'],
  },
  'rust-guided': {
    overview: '待办工具将 TSV 读为 Vec<(bool,String)>，以 match 分派 add、done、list。标题与编号先验证，修改仅发生在内存通过校验之后；Result 和 ? 把文件及解析错误交给主入口统一报告，成功则输出一基编号与状态。',
    terms: [
      { term: 'Result<(),Box<dyn Error>> / ?', explanation: 'run 成功返回单元值，失败用可装箱的不同错误统一表示；? 提取成功或提前传播，into 将字符串错误转为约定类型。' },
      { term: 'match guard / Option<&str>', explanation: 'args.first 避免空数组下标，map(String::as_str) 借用命令文本；模式加 if args.len()==2 同时验证命令和参数数量。' },
      { term: 'checked_sub / get_mut', explanation: '用户 ID 从 1 起，checked_sub(1) 拒绝 0 的无符号下溢，get_mut 检查转换后的索引并返回独占元素借用。' },
    ],
    files: { 'tasks.rs': [
      step(1, 2, 'use 引入命令行、文件、I/O 和路径模块；run 的成功类型为 ()，错误为 Box<dyn Error>，支持传播文件或解析失败。'),
      step(3, 3, 'env::args 跳过程序名并 collect 到拥有型 String 向量；path 是 tasks.tsv 路径，tasks 初始化为空 Vec<(bool,String)>，bool 表示完成状态。'),
      step(4, 4, '文件存在时 UTF-8 读入，逐行 split_once(tab)，缺分隔返回错误；状态只允许 0/1 且标题不空，然后复制标题进 Vec。? 任一步失败提前返回，不进入写入阶段；此处标题残余制表符未全面验证。'),
      step(5, 5, 'first 返回 Option<&String>，map 转 Option<&str>；match 可安全处理完全没有命令的输入。'),
      step(6, 6, 'add 且长度 2 时 trim 标题，拒绝空与 tab/CR/LF，复制成拥有 String 后追加 (false,title)；没有把 argv 借用长期塞进任务存储。'),
      step(7, 7, 'done 解析 usize，checked_sub 将一基 ID 转零基，ok_or 把缺失变错误，get_mut 继续验证真实长度；合法后 task.0=true 改 tuple 的状态字段。'),
      step(8, 9, 'list 只允许单命令参数，分支为空表示不修改；其他情况统一返回用法错误，闭合 match。成功抵达后 args[0] 存在已由这些分支保证。'),
      step(10, 10, '非 list 才写盘：iter 借用任务，map 将 bool 格式为 1/0 与 tab、标题、LF，collect::<String> 拼成全部文本，write 创建或截断文件并用 ? 传播错误。'),
      step(11, 12, 'enumerate 给零基索引，输出 i+1 为用户 ID，完成用 x、未完成用空格；最后 Ok(()) 报告 run 成功并关闭函数体。'),
      step(13, 13, 'main 调用 run，Err 时 eprintln 写标准错误并 process::exit(1)，成功返回 io::Result 的 Ok(())；exit 直接结束进程，不应依赖它自动运行所有当前栈析构。'),
    ] },
    commandWalkthrough: [step(1, 1, 'rustc --edition 2021 以 Rust 2021 语法编译 tasks.rs，-o tasks 指定产物；没有外部 crate 或 Cargo 依赖。'), step(2, 2, 'add learn 传两个业务参数，追加未完成任务并保存 tasks.tsv；已有文件时在尾部继续加任务。'), step(3, 3, 'done 1 选择当前第一条任务，checked_sub 转索引 0，标为完成并重写文件；若任务不存在会失败。'), step(4, 4, 'list 只读显示所有任务，不重写；应与前两步在同一独立目录运行，以免读取另一份 tasks.tsv。')],
    trace: ['空目录 add learn 后 tasks=[(false,"learn")]，保存 0\\tlearn\\n，输出 1 [ ] learn。', 'done 1 将状态改 true，保存 1\\tlearn\\n，输出 1 [x] learn；done 0 在 checked_sub 失败，写盘前返回错误。'],
    theory: ['所有任务先在本地 Vec 中校验，非法编号与已检查的损坏记录在写入前失败；这保证这些验证错误不触碰文件，不保证磁盘写入失败时原文件完整。', '文件以直接 write 截断重建，未提供原子替换或并发锁；exists 与 read 之间还有文件系统竞争条件，不是事务系统。', '运行时位置编号会随任务顺序变化，适合此不支持删除的教学工具；增加删除/同步功能时应区分稳定业务 ID 与 Vec 索引。'],
  },
  'rust-independent': {
    overview: '检索器用 BufReader 按行读 UTF-8 文件，输出包含区分大小写关键词的文本及一基行号。无匹配视为正常成功，文件或解码错误传播为失败；适合观察资源借用、Result 与流式搜索的边界。',
    terms: [
      { term: 'BufRead::lines / iterator of Result', explanation: 'lines 每次产生 io::Result<String> 而非直接 String，逐行结果也要用 ? 检查，不能只验证 File::open。' },
      { term: 'enumerate / contains', explanation: 'enumerate 提供零基行索引，加一转用户行号；String.contains(&str) 做精确子串判断，不做正则或大小写折叠。' },
      { term: 'BufReader / owned line', explanation: 'BufReader 拥有打开的 File，分块缓冲读取；每条 lines 结果拥有独立 String，离开本轮自动释放。' },
    ],
    files: {
      'search.rs': [
        step(1, 2, '导入 File、BufReader 和 BufRead Trait，后者让 .lines 方法可用；run 返回可统一文件与参数失败的 Result<(),Box<dyn Error>>。'),
        step(3, 3, '跳过程序名收集参数，要求正好 KEYWORD 与 FILE 两项，|| 短路在数量不符时不读 args[0]；空关键词拒绝，避免它匹配所有行。'),
        step(4, 4, 'File::open 失败由 ? 传播；BufReader.lines().enumerate() 逐行给索引和 Result。line? 验证读取及 UTF-8，contains 命中时输出 index+1 与原行，行分隔符由 println 补回；无命中仍返回 Ok(())。'),
        step(5, 6, '闭合 run；main 捕获错误写标准错误并 exit(1)，成功正常结束。读到中途出错前可能已有部分匹配输出，调用方应以退出状态判断完整成功。'),
      ],
      'sample.txt': [step(1, 1, '第 1 行 learn code 包含小写关键词 code，应输出 1:learn code。'), step(2, 2, '第 2 行 practice daily 不含 code，跳过输出，但行索引仍推进。'), step(3, 3, '第 3 行 code again 再次命中，输出 3:code again，不能按第几个匹配重编号。')],
    },
    commandWalkthrough: [step(1, 1, 'rustc 以 2021 edition 编译 search.rs，产物名 search，所有功能来自标准库。'), step(2, 2, './search code sample.txt 把关键词置 args[0]、文件置 args[1]，在夹带样例上输出第 1 和第 3 行；Linux/macOS 用 ./search，Windows 也可 .\\search.exe。')],
    trace: ['读第 1 行时 index=0，contains 为真，输出 1:learn code；第 2 行 index=1 不命中。', '第 3 行 index=2 命中，输出 3:code again；若关键词改为 missing，遍历完整结束后无输出但状态仍成功。'],
    theory: ['逐行读取时间约与文本总量有关，额外内存受缓冲和最长行约束，不需将全部文件载入；一个超长行仍可能消耗大量内存。', '搜索基于 UTF-8 文本与精确子串，不解释正则、Unicode 规范等价或忽略大小写；输入不是有效 UTF-8 时会产生读取错误。', '边扫描边输出可减少延迟，但晚期失败会留下部分输出；需要全有或全无报告时必须另设缓冲或临时输出策略。'],
  },
};

export const systemPracticeGuides: Record<string, PracticeGuide> = {
  'c-debug': {
    starterWalkthrough: [
      step(1, 2, '引入 printf/snprintf/puts 与字符串函数声明；头文件无法让一个 char * 自动携带调用方数组的真实容量。'),
      step(3, 3, 'dst 是指针参数，sizeof(dst) 只得到指针本身的字节数，不是目标 label[16] 的容量；snprintf 可能截断且返回值未检查，接口也没有约定长度、失败保持原值或重叠行为。'),
      step(4, 4, 'main 创建 16 字节 label 并请求复制 programming，但函数没有拿到这个 16；puts 只显示结果，未验证是否完整，输出偶然未崩溃不能证明安全。'),
    ],
    solutionWalkthrough: [
      step(1, 4, 'stdio 提供输出，string 提供 memmove 与 strcmp，stdbool 提供 bool，assert 提供断言；本题断言需要保持启用，否则其中有副作用的复制调用也被移除。'),
      step(5, 6, '新接口显式接收 capacity 与 length，先拒绝 NULL 目标、零容量、length>=capacity 和非空复制的 NULL 源。直接比较避免 length+1 溢出，且所有失败在任何写入前返回 false。'),
      step(7, 8, '仅 length>0 才 memmove，允许源与目标重叠，也避免零长时传 NULL 给复制函数；随后在 dst[length] 写零字节。容量检查已证明这个索引可容纳。'),
      step(9, 10, '返回 true 表示完整复制与终止成功；闭合函数。仍要求调用方的源至少可读 length、目标实际容量不少于 capacity。'),
      step(11, 12, '进入测试入口，label 容量 16，内容预设 keep 以便观察失败是否保持原值。'),
      step(13, 14, '四字符 long 加终止符需要 5 字节，但声明容量只给 4，函数应返回 false；strcmp 断言整个 label 仍是 keep，验证失败无写入。'),
      step(15, 16, '调用方仍看得见数组，因此 sizeof label 是真实容量 16；复制三个 Ada 字节成功，并以 strcmp 返回 0 验证完整文本。'),
      step(17, 18, '源 label+1 指向当前 Ada 的 d，复制两个字节到同一数组起点，区域重叠；memmove 安全得到 da，再断言。'),
      step(19, 20, '长度 0 允许源 NULL，跳过 memmove，只将 label[0] 设零；断言验证结果为空字符串。'),
      step(21, 23, '只有所有启用的断言通过才显示 buffer checks passed 并 return 0；右括号结束入口。若使用 NDEBUG，成功消息不再代表这些检查已运行。'),
    ],
    trace: ['初值 keep 在容量不足复制后不变；随后成功复制 Ada，重叠复制 label+1 的 da 回起点，状态依次 keep→Ada→da。', '最后空复制把 label[0] 清零，获得空字符串；全部断言启用且通过时打印 buffer checks passed。'],
  },
  'c-intern': {
    starterWalkthrough: [
      step(1, 3, 'stdio 声明 getchar 与 EOF；main 却用 char c 接返回值并用 int lines，只准备了换行计数，缺少字节和词状态。'),
      step(4, 4, 'getchar 返回 int，但先缩窄写入 char 再和 EOF 比较，会因 char 有符号性混淆合法字节与终止；循环也只数 LF，没有读取错误或最终半行处理。'),
      step(5, 7, '只输出单个 int 行数后 return 0；对于 one two\\nthree 会少计末行，并且完全未给词数和字节数。'),
    ],
    solutionWalkthrough: [
      step(1, 4, '引入文件流、isspace、bool 与 SIZE_MAX；使用这些 API 的类型要求而非假定 char 能保存 EOF。'),
      step(5, 8, '入口建立 size_t 的 bytes/lines/words 初值 0，in_word=false，int c 接字节或 EOF，last 先为 LF 以正确处理空输入。'),
      step(9, 10, 'fgetc(stdin) 返回 int，只有非 EOF 才进入；每次 bytes++ 前检查 SIZE_MAX，避免字节计数溢出，错误时向 stderr 报告并失败退出。'),
      step(11, 12, '安全递增 bytes 并记录 last；只有真实 LF 才加 lines，CR 仍作为普通读入字节参与字节数与空白判断。'),
      step(13, 14, 'isspace 接收 unsigned char 范围值，空白结束当前词；非空白且原来不在词中时 words++ 并置 true，后续同词字节不重复计数。'),
      step(15, 16, '结束读取循环后用 ferror 区分正常 EOF 与读错；读错时不把部分计数作为成功输出。'),
      step(17, 17, '非空且最后不是 LF，补最终半行。lines、words 始终不超过已读 bytes，此不变量与 bytes 的上限检查共同约束计数。'),
      step(18, 20, '%zu 按行、词、字节顺序输出 size_t 三个值，再返回 0。此程序统计 C locale 空白分隔词，不是 Unicode 自然语言切词。'),
    ],
    trace: ['one 首字节开启第一词，空格结束它，two 开启第二词，LF 使 lines=1；three 开启第三词。', 'EOF 时共读 13 字节、3 词，last=e 不是 LF，补最终行得到 2，最终输出 2 3 13；空输入三项都为 0。'],
  },
  'cpp-debug': {
    starterWalkthrough: [
      step(1, 3, 'iostream 与 string 提供输出和文本，greeting 的返回类型却是 const std::string&，只承诺借用而不转移资源。'),
      step(4, 6, 'result 是函数内自动局部 String，return result 返回它的引用；函数体退出后 result 析构，引用悬空，const 不会延长生命。'),
      step(7, 7, 'main 立即把悬空引用交给 cout，也已经不合法；偶然显示 Hi, Ada 不能证明程序正确。'),
    ],
    solutionWalkthrough: [
      step(1, 3, '引入标准输出、String 与 assert；本例测试依赖 assert 启用，NDEBUG 会关闭对应检查。'),
      step(4, 6, '返回类型改成 std::string，表达式 "Hi, "+name 构造拥有结果；按值返回通过复制消除或移动把合法结果交给调用方，不依赖局部对象引用。'),
      step(7, 9, 'main 先获取独立拥有值 first=Hi, Ada，再获取 second=Hi, Bob；第二次调用不会重写第一份文本。'),
      step(10, 12, '分别断言两次结果正确，再检查空姓名得到 Hi, 后跟空格；空输入仍是合法格式化结果，不使用共享 static 缓冲区。'),
      step(13, 14, '两份有效 String 按顺序输出并换行，main 结束时各自析构，所有权清晰且没有 string_view 指向已销毁文本。'),
    ],
    trace: ['第一次返回的 String 归 first，第二次返回归 second，值分别 Hi, Ada 与 Hi, Bob。', '连续调用后 first 仍匹配 Hi, Ada，空姓名检查也通过，最后输出两行姓名问候。'],
  },
  'cpp-intern': {
    starterWalkthrough: [
      step(1, 2, '引入输出与字符串数字转换接口；没有数据结构、范围检查或错误策略。'),
      step(3, 3, 'stoll("12units") 默认可只解析合法前缀 12，未传位置参数且未检查完整消费，因此输出 12 而非拒绝非法数量；单条程序也没有重复 SKU 聚合。'),
    ],
    solutionWalkthrough: [
      step(1, 4, 'charconv 提供无 locale 数值转换，iostream 输出，limits 提供最大 long long，map 提供有序聚合结果。'),
      step(5, 8, 'stdexcept 定义参数/溢出异常，string 与 vector 保存行，cassert 验证结果；断言需保持启用。'),
      step(9, 11, 'Rows 是 vector<pair<string,string>> 的类型别名；aggregate 只读借用输入并创建局部 map<string,long long>，任何失败不修改原 rows。'),
      step(12, 14, 'const auto&[sku,text] 借用每条记录两个字段，不复制；SKU 空则抛参数错误，解析目标 value 先初始化为 0。'),
      step(15, 16, 'from_chars 解析 [data,data+size) 并返回结束指针与错误码；必须无错误、恰好到末尾且值非负，才接受输入，12units 会因末尾未到拒绝。'),
      step(17, 19, 'result[sku] 在首次出现时创建 0，total 引用该值；先比较 value>LLONG_MAX-total，合法后才加，非负不变量使减法安全。'),
      step(20, 22, '处理全部记录后按值返回局部 map，成功才把所有权交给调用方；异常时局部对象自动销毁，输入仍只读。'),
      step(23, 25, '测试输入含 pen=12、pen=3、book=0；aggregate 得到有序结果 book→0、pen→15。'),
      step(26, 27, 'at 验证实际两个键值，空 rows 验证结果为空；检查值而非仅观察没有崩溃。'),
      step(28, 30, 'rejected 初始 false，尝试非法 12units，预期 invalid_argument 使其变 true，再断言明确验证错误路径。'),
      step(31, 32, 'map 按 SKU 键序用结构化绑定读结果，输出 book:0 再 pen:15，关闭入口。'),
    ],
    trace: ['pen 首次值为 0，加 12 后为 12，再加 3 为 15；book 以 0 建立且保留在结果。', '12units 解析虽得到前缀 12，但 end 未到输入尾，抛参数异常；输入行未被修改，正常结果仍按 book、pen 顺序输出。'],
  },
  'java-debug': {
    starterWalkthrough: [
      step(1, 4, '导入集合，声明 Main 入口，scores 用可变 ArrayList 保存 10、20、60、80；List<Integer> 让元素自动装箱。'),
      step(5, 5, '增强 for 用迭代器遍历 scores，但 scores.remove(Integer.valueOf(score)) 从列表本身删除元素，改变结构版本；原迭代器后续访问可抛 ConcurrentModificationException。valueOf 指定删除对象而非索引，仍不能解决失效。'),
      step(6, 8, '原意是显示过滤后的列表，实际可能在循环中异常退出而到不了 println；闭合入口与类并不能恢复迭代器。'),
    ],
    solutionWalkthrough: [
      step(1, 4, '保留原集合与输入，问题通过改变删除方法解决，而非捕获后忽略异常或换成任意顺序容器。'),
      step(5, 6, 'removeIf 让集合以支持的批量删除方式应用 score<60，10、20 被删；随后 equals(List.of(60,80)) 检查保留值与顺序，错误就抛 AssertionError。'),
      step(7, 9, '创建空的 ArrayList，removeIf 在空集不做操作；isEmpty 验证仍空，显式失败检查不依赖 Java assert 开关。'),
      step(10, 12, '所有检查通过后输出 [60, 80]，闭合 main 与类；没有把 ConcurrentModificationException 当可忽略的正常分支。'),
    ],
    trace: ['谓词对 10、20 为 true，被删；对 60、80 为 false，原顺序保留。', '正常列表与空列表验证都通过后，输出 [60, 80]；若只删除了 10 却漏 20，equals 检查会明确失败。'],
  },
  'java-intern': {
    starterWalkthrough: [
      step(1, 4, '导入集合并建立 HashMap<String,Integer>，它适合聚合但不承诺报告遍历顺序。'),
      step(5, 5, '按单空格 split，只处理这份小写样例；merge 在首次键存 1，已有键用 Integer::sum 增加，没有规范大小写、统一分词、溢出检查或排名。'),
      step(6, 8, '直接输出 HashMap 文本，未按频次和次级字典序排序，也没有 top K 限制，不能把当前偶然顺序当输出契约。'),
    ],
    solutionWalkthrough: [
      step(1, 3, '导入集合，topK 接收 String 与 int k，返回格式化排名列表 List<String>，将核心计算从 main 分离。'),
      step(4, 6, 'requireNonNull 拒绝缺失文本，k<0 抛参数错误；本地 HashMap 只负责累积，不承担最终输出顺序。'),
      step(7, 9, 'Locale.ROOT 统一大小写，正则 [^a-z]+ 按非 ASCII 字母序列分词；跳过空词，merge 首次记 1，后续 Math::addExact 受检相加，溢出抛异常。'),
      step(10, 11, '从 entrySet 建流，comparingInt 以频次排序，reversed 只反转这项为降序，再 thenComparing 按 key 升序处理并列；显式泛型说明 Map.Entry<String,Integer>。'),
      step(12, 13, 'limit(k) 截最多 k 项，map 格式化为 word:count，toList 消费并返回不可修改结果；k=0 或没有词都得到空列表。'),
      step(14, 16, '样例含大小写 BANANA，归一后 banana=2、pear=2、apple=1；结果必须依次 banana:2、pear:2、apple:1，否则显式抛 AssertionError。'),
      step(17, 17, '分别验证空文本与 k=0 都为空，|| 任一失败即抛；逻辑短路不会把输入边界悄悄当正常非空结果。'),
      step(18, 20, 'String.join 用逗号连接列表，不加额外列表括号，println 输出排名；关闭 main 和类。'),
    ],
    trace: ['Pear 和 pear 归一为 pear，banana 和 BANANA 归一为 banana，计数分别为 2、2，apple 为 1。', '频次降序先取两个 2，并列按字典序 banana 在 pear 前，最后 apple:1，输出 banana:2,pear:2,apple:1。'],
  },
  'rust-debug': {
    starterWalkthrough: [
      step(1, 1, 'prefix 返回借用 &str，却用字节范围 ..n 切片；这要求 n 不超长度且恰为 UTF-8 边界，与“前 n 个 Unicode 标量”契约不符。'),
      step(2, 2, '你好Rust 的首汉字占 3 个 UTF-8 字节，n=1 落在其编码中间，求前缀时就 panic，println! 不会获得合法结果。'),
    ],
    solutionWalkthrough: [
      step(1, 3, '返回改为拥有型 String；chars 按标量解码，take(n) 最多消费 n 项，collect 由返回类型确定收集为 String，短文本不足 n 时自然结束而不越界。'),
      step(4, 6, 'main 分别测试中文前两个标量得到你好，emoji 前一个标量得到😀；不再按字节截断编码。'),
      step(7, 8, '空文本即使 n=10 也得空，ab 即使 n=9 也只返回 ab；验证长度超上限不是错误或 panic。'),
      step(9, 9, 'e\\u{301} 由 e 和组合重音两个标量构成，取一个得到 e 而不是完整视觉字形，明确当前契约的边界。'),
      step(10, 11, 'assert_eq! 均通过后输出 unicode checks passed，闭合 main；拥有型结果不依赖输入文本活得更久。'),
    ],
    trace: ['chars 对 你好Rust 首先产出你、好，take(2) 在它们后结束，collect 建立有效 UTF-8 String 你好。', '组合文本 e+重音取一项只得 e；所有边界检查通过才打印成功，结果定义仍是 Unicode 标量，不是字素簇。'],
  },
  'rust-intern': {
    starterWalkthrough: [
      step(1, 3, '导入不保证键顺序的 HashMap，main 用 pen,bad 演示非法数量文本。'),
      step(4, 5, 'split 逗号并 collect 到 Vec<_>，当前碰巧两项但没有结构验证；新建 HashMap 也未规定稳定报表顺序。'),
      step(6, 6, '直接访问 parts[0/1] 对缺列会越界；bad.parse::<u64>() 返回 Err，unwrap 触发 panic，未给行号、重复聚合或溢出诊断。'),
      step(7, 8, '本输入在上一行已 panic，到不了 Debug 输出；即使解析成功也会以无序 HashMap 格式报告而非稳定 SKU:quantity。'),
    ],
    solutionWalkthrough: [
      step(1, 3, 'BTreeMap 提供按键有序输出；parse 借用 &str 列表，成功返回拥有型 String 键和 u64 数量，失败返回有定位信息的 String；本地 stock 初始为空。'),
      step(4, 5, 'enumerate 提供零基 index，fail 闭包捕获它，任何消息都格式化为 line index+1: message，使外部行号从 1 开始。'),
      step(6, 8, 'split_once 找首个逗号，没有则 ok_or_else 延迟构造错误，? 提前返回；SKU trim 去两端空白，空 SKU 明确拒绝。额外逗号留在 raw 中，后续数字解析会失败。'),
      step(9, 9, '数量 trim 后 parse::<u64>，格式或范围失败由 map_err 换成含当前行号的 invalid quantity；? 将 Err 传回，不使用 unwrap。'),
      step(10, 11, 'sku.to_owned 创建独立键，entry(...).or_insert(0) 提供现有累计值或新零值的可变引用；checked_add 返回 Option，溢出经 ok_or_else 转错误，否则才写回新总数。'),
      step(12, 14, '所有输入完成才 Ok(stock) 返回有序拥有型结果；遇错时局部结果销毁，输入借用未被修改，关闭 parse。'),
      step(15, 17, '固定合法 fixture 使用 expect("valid fixture") 获取结果：pen 两条 2+3=5、book 空白被 trim 成 book 且值 0；get("pen") 应为 Some(&5)。'),
      step(18, 18, '空 fixture 应成功返回空图；这里 expect 是对自写合法测试前提的断言，不是建议外部数据无条件 expect。'),
      step(19, 20, 'bad 在第二行必须回报精确消息 line 2: invalid quantity，unwrap_err 只用于测试预期失败；u64 最大值再加 1 必须 is_err，验证受检加法。'),
      step(21, 22, '消费结果 BTreeMap，按键序输出 book:0 再 pen:5，每个键和值按所有权规则移出迭代，关闭 main。'),
    ],
    trace: ['前三条合法输入依次建立 pen=2、book=0，再把 pen 更新为 5；BTreeMap 输出顺序 book 在 pen 前。', '第二行数量 bad 产生 line 2: invalid quantity；最大 u64 加 1 产生带行号的 quantity overflow，而非环绕为 0 或 panic。'],
  },
};

/** These ranges explain the comparison snippets in their original surrounding-language context. */
export const systemComparisonGuides: Record<string, Record<string, CodeStep[]>> = {
  c: {
    类型: [
      step(1, 1, 'int count=3 声明并初始化整数对象，类型在编译期确定；未初始化的自动 int 不能假定是零。'),
      step(2, 2, 'const int limit=10 建立不能经此对象赋值修改的整数；C 的 const 对象并不自动等同于所有语境中的整型常量表达式。'),
      step(3, 3, '2.0 是 double，7 在除法前转换为 double，结果 3.5 保存到 average；若写 7/2 则会先得到 3。此片段只有声明，没有输出调用。'),
    ],
    集合: [
      step(1, 1, 'values 是长度由初始化列表推断的 int[3]，依次保存 1、2、3；标准 C 没有自带 vector 风格动态容器。'),
      step(2, 2, 'sizeof 完整数组除以 sizeof 单元素得到 size_t 3，这里 a 尚未退化为指针。size_t 需要合适标准头声明；进入指针参数后同一公式不能恢复原长度。'),
    ],
    函数: [
      step(1, 1, 'add 以两个 int 的值副本 a、b 为输入，返回 a+b；没有默认参数，调用必须提供两个实参，任意大整数输入需考虑和溢出。'),
      step(2, 2, 'increment 返回 void，p 按值接收地址；if(p) 拒绝空指针，(*p)++ 修改目标整数。它不改变调用方指针变量，也不自动证明非空地址仍有效。'),
    ],
    错误处理: [
      step(1, 1, '在已引入 stdio.h 的函数体中，fopen("data.txt","r") 只读打开相对路径，成功返回 FILE *，失败为 NULL。'),
      step(2, 2, '!f 检测空流，perror 把 open 前缀与当前 errno 说明写 stderr，再 return 1 结束所在入口；错误输出和退出状态各有职责。'),
      step(3, 3, '成功打开才 fclose，结束句柄生命周期；返回值为零表示关闭成功，此短片段没有检查非零的关闭错误。'),
    ],
    对象: [
      step(1, 1, 'struct Item 定义包含只读字符指针 name 与整数 price 的记录；const 限制经指针修改文本，末尾分号结束类型定义。'),
      step(2, 2, '以声明顺序初始化 item，name 指向静态字面量 pen，price=3；结构体本身不自动复制指向的文本，也没有自动析构方法。'),
    ],
    异步: [
      step(1, 1, '/* 开启多行注释；<threads.h> 是 C11 线程接口的头文件提示，不是实际 #include，也没有在此创建线程。'),
      step(2, 2, '注释建议先理解同步 I/O 的阻塞、状态返回与资源责任，这些也是并发任务需要继承的接口契约。'),
      step(3, 3, '*/ 结束注释。片段没有可执行异步代码，不能运行后期待并发输出；线程支持与平台事件循环需另选具体工具链和 API。'),
    ],
  },
  cpp: {
    类型: [
      step(1, 1, 'auto 从 int 字面量 3 推断 count 为 int；这是编译期类型推断，不是动态类型变量。'),
      step(2, 2, 'const int& view 只读引用 count，避免复制并限制经 view 写入，但原 count 仍可修改。'),
      step(3, 3, '把原对象 count 更新为 4，view 读取也会得到 4，因为它是同一对象的引用；本片段没有输出语句。'),
    ],
    集合: [
      step(1, 1, 'vector<int> values 以 1、2、3 构造连续动态元素存储，需要 <vector> 声明，资源随容器生命周期管理。'),
      step(2, 2, 'push_back(4) 在末尾增加元素，size 变为 4；若触发重分配，旧元素指针、引用和迭代器会失效。'),
      step(3, 3, 'map<string,int> 以键 pen 映射 3，默认按键自然顺序维护；需要 <map> 与 <string>，和 vector 的位置索引语义不同。'),
    ],
    函数: [
      step(1, 1, 'add 按值接收 a、b，b=0 是默认实参：add(2) 等效本例 add(2,0)，显式提供第二参数则覆盖默认；返回 int 和。'),
      step(2, 2, 'template<class T> 定义编译期类型参数，twice 接收 T 值并要求 n+n 可作为 T 返回；对 int 是加法，对 string 可为连接，不能假设所有 T 都支持 +。'),
    ],
    错误处理: [
      step(1, 1, '在函数体的 try 内 throw runtime_error("bad")，中断正常路径；异常类需 <stdexcept>，不是返回普通字符串 bad。'),
      step(2, 2, 'catch(const std::exception& e) 以基类 const 引用接住派生异常，避免按值切片并保留多态 what 方法。'),
      step(3, 3, 'cerr 需 <iostream>，e.what() 返回诊断 C 字符串 bad；此行没有添加换行，不会自动补 LF。'),
      step(4, 4, '结束 catch，异常已经由这一层处理，所在函数会继续后续语句；若此前有 RAII 对象离开作用域，会在展开时析构。'),
    ],
    对象: [
      step(1, 1, 'struct Item 定义公开 string name 与 int price；string 拥有文本并自动管理存储，结构体也可以拥有成员方法。'),
      step(2, 2, 'Item{"pen",3} 构造值，make_unique<Item> 为动态 Item 建立独占拥有者，auto 推断 unique_ptr<Item>；需要 <memory>，离开作用域自动删除，不允许直接复制所有权。'),
    ],
    异步: [
      step(1, 1, '#include <future> 提供 async、future 与 launch 声明，实际输出还需上下文引入 <iostream> 并放在函数体中。'),
      step(2, 2, 'std::launch::async 明确要求异步执行，而非允许 deferred；无捕获 Lambda 返回 int 6，async 立即给 future<int> task，任务失败会存入 future。'),
      step(3, 3, 'task.get() 等待任务并提取 6，或者重新抛出任务异常；future 通常只能 get 一次。cout 输出 6，本行没有换行，异步并不保证任务何时完成。'),
    ],
  },
  java: {
    类型: [
      step(1, 1, '局部 var count=3 被推断为 int，需要放在方法等局部语境；它不能声明为未初始化或运行时换成字符串。'),
      step(2, 2, 'Integer 是包装对象类型，可保存 null 表示缺失，和不能为 null 的基础 int 不同；若拆箱这个 missing 会抛 NullPointerException。'),
      step(3, 3, 'println 输出 count 的 3 并换行，没有读取 missing；示例没有因为声明空引用就自动报错。'),
    ],
    集合: [
      step(1, 1, 'List.of(1,2,3) 创建不可修改源列表，再由 ArrayList 构造器复制为可变列表；泛型从装箱整数推断 Integer。'),
      step(2, 2, 'stream 建惰性流，map 把各 n 平方，toList 作为终端操作收集 [1,4,9]；结果不可修改且源 values 不变，当前没有 println 自动显示列表。'),
    ],
    函数: [
      step(1, 1, 'static add 应声明在类体中，按值接收两个 int 并返回和；Java 不提供这个签名的默认 b 值，调用必须给两项或另写重载。'),
      step(2, 2, 'IntUnaryOperator 是 int→int 的函数式接口，Lambda n->n*2 实现 applyAsInt；这里仅创建 twice，真正使用需调用 twice.applyAsInt(3) 才得到 6。声明位置需与类/方法语境相符。'),
    ],
    错误处理: [
      step(1, 1, 'path 是需要在上下文提供的 Path 变量，Files.newBufferedReader 默认 UTF-8 打开；try 资源声明登记自动 close，需相应 java.nio.file 与 java.io 类型 import。'),
      step(2, 2, 'readLine 返回首行且不含行结束符，到 EOF 返回 null；println 对 null 会显示 null，不会自动将空文件当错误。'),
      step(3, 3, '关闭资源块时自动 close，IOException 处理器覆盖打开、读取及关闭等 I/O 失败；参数/空引用等其他异常不由此 catch 全包。'),
      step(4, 4, 'System.err 输出异常 getMessage 诊断并换行，和正常 System.out 分开；这里没有设置进程失败码。'),
      step(5, 5, '结束 catch 后恢复所在方法后续流程；处理错误消息不等于重试成功，资源已按 try-with-resources 关闭。'),
    ],
    对象: [
      step(1, 1, 'record Item 声明 name、price 组件，生成访问器与按组件比较的 equals/hashCode；需要支持 record 的 JDK，引用组件并不自动深度冻结。'),
      step(2, 2, '构造 Item("pen",3) 并把引用交给局部 a，var 从初始化推断为 Item。'),
      step(3, 3, '再建相同组件的新实例，a.equals 比内容返回 true 并打印；若改用 a==new Item(...) 则比较对象身份。'),
    ],
    异步: [
      step(1, 1, 'supplyAsync 提交返回 6 的无参 Lambda，默认使用公共异步执行器并返回 CompletableFuture<Integer>；后台计算与 main 的时序不固定。'),
      step(2, 2, 'join 若未完成就阻塞调用线程，成功返回装箱整数 6 后 println 输出；失败常以 CompletionException 传播，这个短片段没有处理失败。'),
    ],
  },
  rust: {
    类型: [
      step(1, 1, 'let mut count=3 默认推断为 i32，mut 允许对这个绑定重新赋值；类型仍固定。'),
      step(2, 2, 'count+=1 读取 3 并写回 4，没有创建新绑定；数值到达边界时仍需要溢出策略。'),
      step(3, 3, 'missing 的类型注解 Option<i32> 为不携带值的 None 指定内部类型；缺失不等于 0，本片段只声明和修改，没有自动打印值。'),
    ],
    集合: [
      step(1, 1, 'vec! 宏创建拥有 1、2、3 的向量，绑定无需 mut，因为后续只读借用。'),
      step(2, 2, 'iter() 借用各元素，map 的 |n|n*n 计算平方，collect 消费惰性迭代器并按左侧 Vec<_> 收集为 [1,4,9]；_ 让编译器推断元素类型，values 仍可继续使用。'),
    ],
    函数: [
      step(1, 1, 'fn add 两个 i32 按值输入，->i32 明确返回类型，无分号的 a+b 为结果；Rust 不为 b 提供隐式默认值。'),
      step(2, 2, 'length 借用 &str，不取得 String 所有权，text.len() 返回 usize 字节数并作为尾表达式；对 UTF-8 文本不等于标量或视觉字符数。'),
    ],
    错误处理: [
      step(1, 1, 'parse 函数返回 Result<i32,ParseIntError>，声明成功整数与可恢复解析失败两条通道，而非让调用方接收不明含义的零。'),
      step(2, 2, 'text.parse::<i32>() 显式选择整数目标，? 成功提取 value，失败提前返回兼容 Err；只有成功才执行下一行。'),
      step(3, 3, 'Ok(value*2) 把成功计算包装为 Result，但乘法溢出并不被 ParseIntError 契约处理，需要 checked_mul 等独立策略。'),
      step(4, 4, '闭合函数，尾表达式没有分号所以返回 Result；片段只定义行为，未调用它，不会自行解析或输出。'),
    ],
    对象: [
      step(1, 1, 'struct Item 以 String 拥有名称、i32 保存价格；不写 pub 时字段受模块可见性规则限制，类型声明不创建实例。'),
      step(2, 2, 'impl Item 给类型定义 total，&self 共享读取当前对象，qty 按值接收 i32，返回 price*qty；没有修改字段或转移名称所有权，也未验证负数量与溢出。'),
    ],
    异步: [
      step(1, 1, 'async fn double 调用后产生 Future，轮询执行时才计算 n*2 并完成为 i32；声明本身不创建线程，必须由异步上下文 .await 或执行器驱动。'),
      step(2, 2, '注释说明 poll 的责任来自选定运行时，Rust 标准库没有为这段代码直接提供通用异步 I/O 调度器；片段没有 main 或驱动调用，因此无实际输出。'),
    ],
  },
};

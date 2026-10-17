import type { TopicGuide } from '../types';

const program = (body: string, helper = '') => `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <stdbool.h>\n#include <stdint.h>\n#include <assert.h>\n#include <ctype.h>\n#include <errno.h>\n${helper}\nint main(void) {\n${body}\nreturn 0;\n}\n`;

// The eight common headers and entry/exit lines are present in every actual C sample.
const walk = (lines: string[], helper?: string): TopicGuide['walkthrough'] => [
  { from: 1, to: 4, explanation: '预处理器引入标准声明：stdio 提供 printf、FILE 等输入输出接口，stdlib 提供分配、转换和排序，string 提供字节串函数，stdbool 提供 bool、true 和 false。头文件声明不是函数调用。' },
  { from: 5, to: 8, explanation: 'stdint 提供可用的定宽整数类型，assert 提供开发断言，ctype 声明字符转换函数，errno 声明错误状态及相关常量。这里保留整套示例头文件，不表示每课都会调用其中所有 API。' },
  ...(helper ? [{ from: 9, to: 9, explanation: helper }] : []),
  { from: 10, to: 10, explanation: 'int main(void) 是无命令行参数的程序入口；左花括号开启函数体，自动局部对象的生命周期从所属块开始。' },
  ...lines.map((explanation, index) => ({ from: 11 + index, to: 11 + index, explanation })),
  { from: 11 + lines.length, to: 12 + lines.length, explanation: 'return 0 向操作系统报告正常结束；右花括号关闭 main。若前面的失败分支先 return 1，就不会到达这里。' },
];

const guides = [
  {
    overview: '控制台程序从 main 进入，再通过 printf 将值按格式写到标准输出。适合命令行反馈、调试与文本报表；需要字符串末尾换行时必须写出 \\n，退出状态与屏幕文字是两个通道。',
    walkthrough: walk(['printf 的第一个参数是格式字符串；Hello, C! 是普通文字，\\n 是一个换行字符。这里没有格式占位符，因此不需要额外实参；分号结束调用。']),
    variations: [{ title: '一次调用格式化姓名与数量', code: program('const char *name = "Ada";\nint lessons = 2;\nprintf("%s: %d lessons\\n", name, lessons);'), explanation: '将固定问候改为两个变量。%s 读取以零字节结尾的字符串，%d 读取 int；参数顺序必须与占位符一致。', expected: 'Ada: 2 lessons' }],
    trace: ['启动后执行 main，printf 写入 9 个可见字符 Hello, C!，再写入换行。', 'printf 返回后到达 return 0；标准输出是一行文字，进程退出状态是 0。'],
    theory: ['printf 是可变参数函数，格式与实参类型不匹配可能产生未定义行为；编译器的格式警告可以提前发现问题。', '标准输出可能有缓冲；换行在终端上常触发行缓冲刷新，但重定向到文件时不能把它当作强制 fflush。'],
  },
  {
    overview: 'int 适合范围已知的整数计数，声明时给初始值，再用赋值或复合赋值更新状态。局部自动变量不会自动清零；价格若含小数或范围很大，需要重新选择表示方式。',
    walkthrough: walk(['声明 price 为 int，并把初始值 12 写入该对象；此时变量有确定值。', 'price += 3 读取旧值 12，加 3 后写回 15；对于本例简单变量，它与 price = price + 3 的结果一致。', 'printf 使用 %d 输出当前 int 值 15，再输出换行；不会输出变量名 price。']),
    variations: [{ title: '折扣后的整数价格', code: program('int price = 12;\nprice += 3;\nprice -= 2;\nprintf("%d\\n", price);'), explanation: '保留初始化与加价，再加入减价。每次复合赋值都建立在上次写回的值上。', expected: '13' }],
    trace: ['进入 main 后 price 从不存在的绑定变为已初始化对象，值为 12。', '执行 += 后 price 为 15；%d 消费这个值，输出 15，随后正常退出。'],
    theory: ['int 的宽度由实现决定，至少满足标准规定的最小范围；跨平台协议应按需要选用 stdint.h 中可用的定宽类型。', '有符号整数溢出不是可靠的环绕计算；外部输入和累积金额必须在运算前检查范围。'],
  },
  {
    overview: '除法采用操作数的类型，而不是结果将保存的位置。整数除法适合商和分组计数，double 除法用于近似实数；格式字符串只控制输出形式，不能恢复已丢弃的小数。',
    walkthrough: walk(['printf 先接收两个算好的实参：7/2 的两个操作数是 int，结果为 3；7/2.0 中 7 转为 double，结果为 3.5。%d 输出第一个值，%.1f 将第二个值保留一位小数；两个 \\n 形成两行。']),
    variations: [{ title: '先除后转换与先转换再除', code: program('double truncated = 7 / 2;\ndouble precise = (double)7 / 2;\nprintf("%.1f\\n%.1f\\n", truncated, precise);'), explanation: '第一条在赋给 double 之前已经完成整数除法；第二条用显式转换改变除法的类型。', expected: '3.0\n3.5' }],
    trace: ['求值 7/2 得到 int 3；第一处 %d 因此输出 3。', '求值 7/2.0 得到 double 3.5；%.1f 输出 3.5，两次格式化按格式字符串的顺序写出。'],
    theory: ['整数除法对负数向零截断，例如 -7/2 为 -3；这与向下取整不同。', '除数为零以及有符号最小值除以 -1 都需要额外防护；double 通常是二进制浮点，不能精确表示所有十进制小数。'],
  },
  {
    overview: 'char 表示一个编码单元，适合本课的单字节字母。ctype 的 toupper 适合受 locale 规则约束的字节转换；处理完整 Unicode 文本需要解码与专门的字符处理策略。',
    walkthrough: walk(["把字符常量 'a' 的编码值存入 char letter；单引号表示字符常量，不是字符串。", '先将 letter 转为 unsigned char，让传给 toupper 的值满足可表示为 unsigned char 或 EOF 的参数契约。toupper 返回 int；printf 的 %c 把转换结果作为一个字符输出，因此显示 A。']),
    variations: [{ title: '将单字节大写字母变成小写', code: program("char letter = 'Z';\nint lowered = tolower((unsigned char)letter);\nprintf(\"%c\\n\", lowered);"), explanation: '改用 tolower，与 toupper 共享参数范围要求；中间结果保留为 int，与字符分类库的返回类型一致。', expected: 'z' }],
    trace: ["letter 初始存储 'a' 对应的编码单元；强转只保证参数范围，没有把它变成字符串。", 'toupper 在本例字母范围内得到大写 A 的编码；%c 输出 A，随后换行。'],
    theory: ['在 char 为有符号类型的实现上，直接把负 char 传给 ctype 函数可能产生未定义行为，unsigned char 转换不是装饰。', 'UTF-8 汉字一般占多个字节，逐字节调用 toupper 不能实现 Unicode 大小写转换；locale 也会影响字符分类。'],
  },
  {
    overview: 'if/else 用于互斥决策，先明确比较边界，再选择恰好一个分支。成绩阈值属于业务约定；>= 包含 80，> 排除 80，= 则执行赋值而不是比较。',
    walkthrough: walk(['将 score 初始化为整数 80，确保条件读取的是明确输入。', 'score>=80 得到真值，因为 80 等于阈值；执行 puts("excellent")，跳过 else。puts 自动补一个换行，这与 printf 的默认行为不同。']),
    variations: [{ title: '检验刚好低于阈值', code: program('int score = 79;\nif (score >= 80) puts("excellent");\nelse puts("other");'), explanation: '只改变输入为 79，保持阈值规则，以验证 else 分支和边界含义。', expected: 'other' }],
    trace: ['score=80 后，计算 80>=80，结果非零，进入第一个分支。', 'puts 输出 excellent 和换行；else 不执行，最终 return 0。'],
    theory: ['C 的条件把零当作假、非零当作真；比较运算产生 int 类型的 0 或 1。', '赋值表达式本身有值，所以 if(score=80) 在语法上可能成立并改变状态；开启编译器警告并将分支写成清晰块可降低失误。'],
  },
  {
    overview: 'for 把初始化、继续条件和更新放在一处，适合已知范围的计数遍历。求和需要独立累加器；把 <= 改成 < 会改变数据集合，而非仅改变写法。',
    walkthrough: walk(['total 从加法单位元 0 开始，避免把未初始化值带入累积。', 'int n=1 只执行一次；每轮先检查 n<=3，再把 n 加入 total，最后 n++。循环体只有 total+=n 这一条语句，n 的作用域结束于 for。', '循环结束后输出 total；n 已经不能在此使用，total 仍在 main 的块内。']),
    variations: [{ title: '只累加偶数 2、4、6', code: program('int total = 0;\nfor (int n = 2; n <= 6; n += 2) total += n;\nprintf("%d\\n", total);'), explanation: '把初值与步长都改为 2，继续使用包含上界的条件，以直接表达偶数序列。', expected: '12' }],
    trace: ['n=1 时 total 从 0 变为 1；n=2 时 total 从 1 变为 3。', 'n=3 时 total 变为 6，随后 n++ 得到 4；4<=3 为假，输出 6。'],
    theory: ['循环不变量可以写成“每轮开始时 total 是已处理整数之和”，用它检查初始化、保持和退出后的结论。', '遍历 k 个元素的时间复杂度是 O(k)，额外空间是 O(1)；较大上界还要检查计数器和累加器是否溢出。'],
  },
  {
    overview: 'while 适合终止时刻取决于状态的循环，break 表达提前结束。阅读时同时找入口条件、状态推进和提前出口，才能确认循环何时停下。',
    walkthrough: walk(['n 初始化为 0，首次 n<5 为真，允许进入循环。', '每轮先 n++；随后比较 n==3，满足时 break 立即退出最内层循环。花括号把递增和判断都包含在循环体内，条件不是只检查一次。', '输出退出循环时留下的 n；break 不退出 main，因此此行仍执行。']),
    variations: [{ title: '让条件本身控制终止', code: program('int n = 0;\nwhile (n < 3) { n++; }\nprintf("%d\\n", n);'), explanation: '移除提前出口，将目标值写进继续条件。结果相同，但结束原因变为条件为假。', expected: '3' }],
    trace: ['第 1 轮 n 从 0 到 1，第 2 轮从 1 到 2；两轮的 n==3 都是假。', '第 3 轮从 2 到 3 后立即 break，尚未达到入口上限 5，最终输出 3。'],
    theory: ['终止性需要一个趋近边界的度量；本例在未 break 的情况下 5-n 每轮减小。', 'break 只影响最内层循环或 switch；嵌套循环、多重失败路径应明确想退出的是哪一层。'],
  },
  {
    overview: '固定数组把同类型元素连续存储；在数组对象仍可见的作用域，用总字节数除以单元素字节数得到元素个数。跨函数边界应显式传长度，而不是对指针继续套用公式。',
    walkthrough: walk(['创建 int 数组 a，三个元素依次为 2、4、6，长度由初始化列表推断。', 'sizeof a 返回整个数组占用的字节数，sizeof a[0] 返回一个 int 的字节数；相除得到 size_t 类型的 3。此处没有把 a 当作指针参数。', '用 %zu 输出 size_t 长度 n，再用 n-1 得到最后索引 2，读取 a[2] 为 6，并用 %d 输出。']),
    variations: [{ title: '显式长度传给求和函数', code: program('int a[] = {2, 4, 6, 8};\nsize_t n = sizeof a / sizeof a[0];\nprintf("%d\\n", sum(a, n));', 'int sum(const int *a, size_t n) { int total=0; for(size_t i=0;i<n;i++) total+=a[i]; return total; }'), explanation: '把数组与元素数作为两个参数传递；辅助函数只遍历 [0,n)，不对指针求“数组长度”。', expected: '20' }],
    trace: ['数组布局包含 3 个 int；不论 int 在当前平台占几个字节，两个 sizeof 的比值都是 3。', 'n-1=2，索引 2 是有效末位置，输出两行 3 和 6。'],
    theory: ['函数参数中的 int a[] 通常调整为 int *a；sizeof 参数得到指针大小，无法恢复调用方数组长度。', 'a[n-1] 要求 n>0，且 n 与真实容量一致；C 不会自动进行数组边界检查。'],
  },
  {
    overview: 'C 字符串依赖末尾的零字节，数组容量与文本字节长度必须分开。strlen 适合检查已保证终止的文本；sizeof 适合在对象类型仍是数组时了解存储空间。',
    walkthrough: walk(['name 由字符串字面量初始化，数组包含 A、d、a、\\0 四个 char；这里是可修改的数组副本。', 'strlen 从首字节寻找零终止符并返回 3；sizeof name 计算整个数组大小，包含终止符，得到 4。两者都用 %zu 打印。']),
    variations: [{ title: '预留容量不改变字符串长度', code: program('char name[8] = "Ada";\nprintf("%zu\\n%zu\\n", strlen(name), sizeof name);'), explanation: '显式扩大数组至 8 字节，初始文本依然只到第四个字节的零为止。', expected: '3\n8' }],
    trace: ['初始化后 name[0..2] 是三个字母，name[3] 是零字节。', 'strlen 在 name[3] 停止，计数 3；sizeof 不扫描内容，直接得到数组类型的 4。'],
    theory: ['strlen 的计数单位是字节，不是 Unicode 字符；缺少可访问的终止符会导致越界读取。', 'char * 与 char[] 的 sizeof 含义不同；当接口只收到指针时，应另传容量以支持安全写入。'],
  },
  {
    overview: '函数将可重复计算封装为带类型的输入输出契约。先定义或声明，再调用，让编译器检查参数；本例以两个 int 的值求和并返回一个 int。',
    walkthrough: walk(['main 调用 add(2,3)，拿到返回值后才传给 printf；%d 输出 5。这里不会额外打印函数内部的参数。'], '在 main 之前定义 add，形参 a、b 各接收实参的副本；return a+b 计算和并立即结束该次调用。签名 int add(int,int) 使调用点的类型检查成为可能。'),
    variations: [{ title: '加入有意义的零值输入', code: program('printf("%d\\n", add(0, 8));\nprintf("%d\\n", add(-2, 2));', 'int add(int a, int b) { return a + b; }'), explanation: '复用同一函数验证加法单位元与正负抵消，不把输出责任塞进计算函数。', expected: '8\n0' }],
    trace: ['调用 add 时 a=2、b=3；return 表达式计算 5，将控制权交回 main。', 'printf 接收的是返回的整数 5，写出一行后 main 返回 0。'],
    theory: ['C 参数按值传递；修改形参 a 不会修改调用者用于传值的变量。', '函数类型只能描述 int 输入输出，不能表达“和必须在 int 范围内”；溢出前置条件仍需设计和验证。'],
  },
  {
    overview: '作用域决定名字能在哪里使用，生命周期决定对象在哪段时间有效。内层声明可以遮蔽外层名字，但不会覆盖外层对象；局部对象的地址不能在生命周期结束后继续解引用。',
    walkthrough: walk(['外层 main 块中声明 value=1；这个对象一直存在到 main 结束。', '新花括号建立内层块，另建 value=2。内层 printf 按最近的可见声明绑定名字，因此输出 2；闭合花括号后内层对象生命周期结束。', '此处内层名字已不可见，value 又指外层的 1，所以输出 1。']),
    variations: [{ title: '没有重声明时修改的是外层值', code: program('int value = 1;\n{ value = 2; printf("%d\\n", value); }\nprintf("%d\\n", value);'), explanation: '移除内层 int 后不再创建新对象，赋值直接写入外层 value。', expected: '2\n2' }],
    trace: ['创建外层对象值 1；进入内层后创建第二个对象值 2，两者同时存在。', '先输出内层 2，再结束内层生命周期，最后通过外层名字输出 1。'],
    theory: ['可见性与存活并不相同：被遮蔽的外层对象仍存在，只是这个名字在内层优先解析到新对象。', '返回局部变量地址会产生悬空指针；需要跨调用保留结果时，应返回值、写入调用方对象或使用明确所有权的动态内存。'],
  },
  {
    overview: 'struct 适合把名称和价格等相关字段组合为一个记录。不同字段可使用不同类型；对象用点号访问，指针用箭头访问，字符串指针字段还需要明确所指内存的所有权。',
    walkthrough: walk(['定义局部结构体类型 struct Item，name 是指向只读字符的指针，price 是 int；末尾分号结束类型声明，并未创建商品对象。', '声明 item 并按字段顺序用 "pen" 与 3 初始化；name 指向字符串字面量，price 存储整数值。', 'item.name 和 item.price 通过点号读字段；%s 输出 name 指向的零终止文本，%d 输出价格，冒号将二者连接。']),
    variations: [{ title: '经由结构体指针调整价格', code: program('struct Item { const char *name; int price; };\nstruct Item item = {"book", 5};\nstruct Item *p = &item;\np->price += 2;\nprintf("%s:%d\\n", p->name, p->price);'), explanation: '增加结构体指针，使用 p->price 修改同一对象；箭头相当于先解引用再点号访问。', expected: 'book:7' }],
    trace: ['建立 item 时，两个字段分别获得 "pen" 的地址与整数 3。', 'printf 按字段读取现有值，输出 pen:3；它没有复制或修改字符串。'],
    theory: ['结构体可能包含对齐填充，sizeof struct 不一定等于各字段 sizeof 的简单相加。', '复制含指针的结构体只复制指针值，不复制它指向的文本；动态字符串字段需要额外的所有权与释放约定。'],
  },
  {
    overview: '指针把“某个对象的位置”作为值保存。& 获取地址，声明中的 * 表示指针类型，表达式中的 * 表示解引用；修改指向的对象与改变指针本身是两类操作。',
    walkthrough: walk(['建立局部 int 对象 value，当前值为 3；它拥有自己的存储位置，后续取地址才可让指针间接访问它。', 'p 的类型是 int *，初始化为 value 的地址；没有创建第二个 int 对象。', '*p 表示 p 指向的 value，把 4 写到该地址，因此原对象发生改变。', '读取 value 而不是 p 的地址，%d 因此输出 4。']),
    variations: [{ title: '重新指向另一个有效对象', code: program('int a = 3, b = 8;\nint *p = &a;\np = &b;\n*p += 1;\nprintf("%d,%d\\n", a, b);'), explanation: '先改变 p 的目标，再解引用递增；只有 b 被修改，a 仍为 3。', expected: '3,9' }],
    trace: ['p=&value 后，*p 和 value 表示同一块 int 存储，读取都得到 3。', '*p=4 写入后 value 变为 4；printf 读取该对象并输出 4。'],
    theory: ['指针有效性包含正确类型、对齐、仍存活且可访问的目标；非 NULL 也不自动证明这些条件。', '指针算术只在同一数组及其尾后位置的规则内有效，尾后指针可以比较但不能解引用。'],
  },
  {
    overview: '输出参数让函数通过地址写回调用方对象，但 C 本身仍按值传递指针。需要修改外部状态时使用明确命名的指针参数，并约定 NULL 与数值边界的行为。',
    walkthrough: walk(['x 初始为 3；increment(&x) 传入地址的副本，函数通过它将 x 加一；返回后 printf 读取更新后的 4。'], 'increment 不返回计算值，参数 value 是 int *。if(value!=NULL) 先拒绝空地址；(*value)++ 先定位目标 int 再递增，括号避免被解析成递增指针。'),
    variations: [{ title: '验证 NULL 路径不会写入', code: program('int x = 3;\nincrement(NULL);\nincrement(&x);\nprintf("%d\\n", x);', 'void increment(int *value) { if(value != NULL) (*value)++; }'), explanation: '新增空指针调用，验证保护分支跳过解引用；有效地址调用仍完成原操作。', expected: '4' }],
    trace: ['main 中 x=3，传入 &x 后函数的 value 与 &x 是同一地址值。', '检查通过后 *value 从 3 变为 4，函数返回；x 的对象没有被重新绑定，值已经更新。'],
    theory: ['改变形参 value 自身不会改变调用方的指针变量；如需修改调用方指针通常要传指针的地址，即二级指针。', 'NULL 检查无法发现悬空地址；递增 INT_MAX 也会溢出，因此接口完整契约还需限定目标存活性与允许值。'],
  },
  {
    overview: 'malloc 用于运行期才知道容量或需要显式生命周期的存储。分配、检查、初始化、使用、释放应成对安排；malloc 不初始化元素，free 之后所有指向该块的访问都必须停止。',
    walkthrough: walk(['申请能容纳三个 *p 对象的字节数，sizeof *p 与 int 类型保持一致；malloc 返回可能为 NULL 的地址。', '立即检查分配失败；失败时 return 1，避免对 NULL 写入。', 'i 依次为 0、1、2，将未初始化的三个元素分别写成 1、2、3。', '只在初始化完毕后读取 p[0]、p[1]、p[2]，计算和 6 并打印。', 'free(p) 归还申请的存储；p 变量本身仍存在，但不能再解引用该地址。']),
    variations: [{ title: '动态容量与统一初始化', code: program('size_t n = 4;\nint *p = malloc(n * sizeof *p);\nif (p == NULL) return 1;\nint total = 0;\nfor (size_t i = 0; i < n; i++) { p[i] = 2; total += p[i]; }\nprintf("%d\\n", total);\nfree(p);'), explanation: '用 n 同时约束分配与遍历，再把四个元素置为 2；本例小常量不触及容量乘法溢出。', expected: '8' }],
    trace: ['成功分配后，循环依次写入 p[0]=1、p[1]=2、p[2]=3。', '读取和得到 6，输出后释放一次该块，最后正常退出；失败路径提前返回 1。'],
    theory: ['一般容量 n 必须先验证 n <= SIZE_MAX / sizeof *p，避免字节数乘法溢出造成分配过小。', '内存泄漏、重复释放、释放后使用是不同错误；单一所有者与明确释放点能帮助控制三者。'],
  },
  {
    overview: 'const int * 表示经这条访问路径读取 int，不限制指针重新指向其他对象。适合只读函数参数；若要固定地址本身，应另用 int *const，二者可组合。',
    walkthrough: walk(['创建 a=3、b=4 两个可修改 int 对象，它们在 main 内都保持存活。', 'p 初始指向 a；const 修饰的是指向的 int，因此不能通过 *p 给 a 赋值。', 'p=&b 合法，因为指针自身并非 const；这一步没有修改 a 或 b。', '现在 *p 读取 b 的 4，printf 输出 4。']),
    variations: [{ title: '原对象变化仍可经只读指针观察', code: program('int value = 3;\nconst int *p = &value;\nvalue = 7;\nprintf("%d\\n", *p);'), explanation: '从原变量路径修改对象，随后通过只读指针读取；const 访问权限不等于冻结所有别名。', expected: '7' }],
    trace: ['p=&a 后 *p 为 3；p=&b 后地址改变，*p 变为读取 4。', 'a 仍为 3，b 仍为 4；程序只输出当前目标 b 的值。'],
    theory: ['const int *p、int *const p 与 const int *const p 分别限制目标访问、指针重绑定以及两者。', '不能通过强制转换去修改一个实际定义为 const 的对象；类型转换不会让这种写入变得合法。'],
  },
  {
    overview: 'snprintf 适合把格式化文本写入固定容量缓冲区，同时检测截断。容量必须包含末尾零字节；返回值表示“本来需要多少字节”，不只是已经写了多少。',
    walkthrough: walk(['建立 8 字节的 char 缓冲区，此时未初始化；下一步负责形成合法字符串。', 'sizeof buffer 传入真实容量 8，%s 从 "Ada" 复制三个字母并加零终止符；needed 得到所需文本长度 3。', '先检测负返回值；只有非负时才转 size_t 比较容量，needed>=8 表示截断。这里 3<8，继续执行。', 'puts 读取已终止且未截断的 buffer，输出 Ada 和换行。']),
    variations: [{ title: '主动检测长文本截断', code: program('char buffer[4];\nint needed = snprintf(buffer, sizeof buffer, "%s", "Grace");\nif (needed < 0) return 1;\nif ((size_t)needed >= sizeof buffer) puts("truncated");\nprintf("%s\\n", buffer);'), explanation: '容量只能放三个字母和零字节；返回值 5 揭示原文本长度，截断后的字符串仍可安全显示。', expected: 'truncated\nGra' }],
    trace: ['snprintf 需要写三个有效字符，8 字节空间足够；needed=3。', '检查分支不退出，buffer 内容为 A、d、a、零字节，puts 因此输出 Ada。'],
    theory: ['返回值等于容量时同样表示截断，因为终止符还需一字节；应使用 >= 而不是 >。', '不要用不可信输入作为格式字符串；固定 "%s" 能避免输入中的 % 被解释为格式指令。'],
  },
  {
    overview: 'enum 将整数状态命名，让状态机判断更可读。适合少量离散阶段；来自文件或网络的数字仍要验证，枚举类型本身并不替代业务合法性检查。',
    walkthrough: walk(['声明 Status 的三个枚举常量；未显式赋值时 READY=0、RUNNING=1、DONE=2。', '创建 state 并初始化为 DONE，保存的是对应枚举状态。', 'state==DONE 为真，C 比较表达式产生 int 1，%d 输出 1。']),
    variations: [{ title: '按状态选择文字反馈', code: program('enum Status { READY, RUNNING, DONE };\nenum Status state = RUNNING;\nswitch (state) {\ncase READY: puts("ready"); break;\ncase RUNNING: puts("running"); break;\ncase DONE: puts("done"); break;\ndefault: return 1;\n}'), explanation: '把简单相等检查变为显式分派，break 防止落入后续 case，default 为异常状态提供失败出口。', expected: 'running' }],
    trace: ['枚举定义确定 DONE 的值为 2，随后 state 也取这个状态。', '比较两个相同枚举值结果为 1；此处输出的是比较结果，并非直接打印 DONE 的 2。'],
    theory: ['枚举的数值编码若用于持久化或协议，应明确赋值并维护兼容性，避免插入成员后隐式编号改变。', '一个状态只能取单一阶段时使用 enum；需要同时具有多个能力时通常采用不同的位标志设计。'],
  },
  {
    overview: '位标志用一个无符号整数的多个位同时表达选项。| 设置若干位，& 读取掩码命中的位；如果只需要布尔判断，检查按位与结果是否非零。',
    walkthrough: walk(['1u 为二进制 001，4u 为 100；按位或得到 101，即无符号 5。u 后缀让本例按无符号整数处理。', '第一处 %u 打印 flags=5；flags&4u 只保留第三位，得到 4，第二处 %u 打印 4，而不是布尔 1。']),
    variations: [{ title: '清除一个标志并作布尔判断', code: program('unsigned flags = 1u | 4u;\nflags &= ~1u;\nprintf("%u\\n%d\\n", flags, (flags & 4u) != 0);'), explanation: '~1u 将第一位清零所需的掩码反转出来；最后把第三位命中转换为 0/1 判断。', expected: '4\n1' }],
    trace: ['001 | 100 合成 101，flags 因而是十进制 5。', '101 & 100 得到 100，输出两行 5 与 4；程序没有使用逻辑 &&。'],
    theory: ['&& 只关心两个操作数是否为零并返回 0/1；& 则逐位计算，不具备逻辑短路行为。', '移位构造掩码时，移位数不能达到或超过类型位宽；无符号类型更适合明确的位级计算。'],
  },
  {
    overview: 'FILE 接口把文件视为需要打开、读写、关闭的资源。模式 w 可能覆盖已有教学文件，因此只在独立目录试验；NULL、读写返回值和 fclose 结果分别代表不同失败阶段。',
    walkthrough: walk(['以 w 模式创建或截断 lesson-data.txt，返回文件流指针；路径相对于进程当前目录。', 'if(!f) 检查 NULL；打开失败立即返回 1，后续不触碰无效流。', 'fputs 写入 learn，不附加换行；本示例未检查这一调用的返回值。', '关闭写流并检测 fclose 错误；关闭会刷新缓冲区，因此延迟写入错误也可能在此出现。', '重新以 r 模式打开同一路径，并把新流赋给 f；原写流已不能继续使用。', '再次检查以读取模式打开文件是否失败；第二次 fopen 是独立操作，不能沿用第一次写入打开成功的结论。', '为读取准备 16 字节字符数组 text；后续 fgets 必须考虑末尾空字符需要占用一个字节，避免写出数组边界。', 'fgets 最多读取 15 字节并补零；成功才交给 puts。文件只有 learn，所以 puts 输出 learn 和换行；读取失败时本例不打印。', '关闭读流；此处原示例未检查关闭结果，完整工程代码还应区分读取失败与到达文件末尾。']),
    variations: [{ title: '临时流验证完整读写状态', code: program('FILE *f = tmpfile();\nif (!f) return 1;\nif (fputs("learn\\n", f) == EOF) { fclose(f); return 1; }\nif (fflush(f) == EOF || fseek(f, 0, SEEK_SET) != 0) { fclose(f); return 1; }\nchar text[16];\nif (!fgets(text, sizeof text, f)) { fclose(f); return 1; }\nfputs(text, stdout);\nif (fclose(f) != 0) return 1;'), explanation: '改用独立临时文件，检查写入、刷新、定位、读取和关闭。先定位到开头，再从同一更新流读取。', expected: 'learn' }],
    trace: ['成功路径先写入五个字母 learn 并关闭写流，再建立独立读流。', 'fgets 得到零终止的 learn，puts 补换行；关闭读流后正常退出。'],
    theory: ['资源关闭与操作成功是两个问题：即使 fopen 成功，磁盘满、权限变化或 I/O 失败仍可能在后续发生。', '更新流在读写切换时有刷新或定位要求；固定容量读取还需制定长行被分段时的处理策略。'],
  },
  {
    overview: 'strtol 适合把文本转换为 long，同时获取停止位置与范围错误。完整验证通常需要检查“至少读到一个数字”“没有多余尾部”“数值在业务范围内”；原例只针对固定合法字符串展示其中部分检查。',
    walkthrough: walk(['声明 end 接收停止地址；先把 errno 清零，避免上一操作留下的错误影响这次判断。', '以十进制转换 "42"；n 得到 long 42，end 指向字符串末尾的零字节。', 'errno 非零或 *end 不是零字节时失败返回 1。本例会通过，但这条判断没有检查 end 是否等于起点，因此不足以拒绝空字符串。', '使用 %ld 与 long n 的类型匹配，打印 42。']),
    variations: [{ title: '拒绝未发生转换的空文本', code: program('const char *text = "";\nchar *end;\nerrno = 0;\nlong n = strtol(text, &end, 10);\nif (end == text || errno == ERANGE || *end != \'\\0\') puts("invalid integer");\nelse printf("%ld\\n", n);'), explanation: '加入 end==text 检查，捕获一个数字都没读到的情况；ERANGE 明确表示 long 范围溢出。', expected: 'invalid integer' }],
    trace: ['errno 被置为 0，strtol 依次消费 4 与 2，得到 n=42。', 'end 指向末尾 \\0 且没有范围错误，验证通过；%ld 输出 42。'],
    theory: ['strtol 会接受前导空白与可选正负号；是否允许这些形式属于接口契约，需要另行限制。', 'long 的范围不一定等于 int；转换后若要缩窄为 int，应先比较 INT_MIN、INT_MAX，而不是直接强转。'],
  },
  {
    overview: 'qsort 使用通用指针与比较回调排序固定大小元素。比较器只需给出负、零、正的顺序关系；用关系运算组合结果，可以避免直接对任意两个 int 相减时溢出。',
    walkthrough: walk(['数组 a 初始为 3、1、2；qsort 接收起点、元素数 3、单元素大小以及 compare 回调，原地重排数组。', '排序完成后按索引读取三个元素，使用逗号分隔，输出 1,2,3。'], 'compare 将 void 指针转回 const int * 并解引用为 x、y；(x>y)-(x<y) 只在 0、1 间相减，结果为 1、0、-1，分别表示大于、相等、小于。'),
    variations: [{ title: '降序排序并保留重复值', code: program('int a[] = {3, 1, 3, 2};\nqsort(a, 4, sizeof a[0], descending);\nfor (size_t i=0; i<4; i++) printf("%d%s", a[i], i==3 ? "\\n" : ",");', 'int descending(const void *a, const void *b) { int x=*(const int*)a, y=*(const int*)b; return (x<y)-(x>y); }'), explanation: '反转比较符号定义降序；排序不负责去重，两个 3 都保留。', expected: '3,3,2,1' }],
    trace: ['例如比较 3 与 1 时得到 1，比较 1 与 2 时得到 -1，比较相等值时得到 0；具体调用次数由实现决定。', 'qsort 根据一致的顺序关系将同一数组排为 1、2、3，随后按顺序打印。'],
    theory: ['qsort 不保证稳定，相等元素的原始顺序可能改变；需要稳定排序时应选合适算法或显式加入次键。', 'void * 接口无法替调用方检查元素类型与大小；错误的 sizeof 或回调强转会破坏内存访问契约。'],
  },
  {
    overview: '状态返回值与输出参数分离，能区分成功得到 0 和计算失败。bool 表达调用是否成功，*out 保存成功结果；调用方必须先检查状态，再使用输出。',
    walkthrough: walk(['result 初始化为 0，避免任何失败路径读取未初始化存储。', 'divide(6,2,&result) 在成功时写入 3 并返回 true，因此 if 执行 printf；若失败则不会打印结果。'], 'divide 首先检查除数 b 是否为 0、输出地址是否为 NULL；逻辑或会短路。验证通过才执行整数除法并写入 *out，随后返回 true；原接口仍需额外处理最小整数除以 -1 的溢出边界。'),
    variations: [{ title: '验证零结果与零除数不同', code: program('int result = 99;\nif (divide(0, 2, &result)) printf("ok:%d\\n", result);\nif (!divide(6, 0, &result)) puts("invalid divisor");', 'bool divide(int a, int b, int *out) { if (b==0 || out==NULL) return false; *out=a/b; return true; }'), explanation: '成功的 0/2 写回 0；失败的 6/0 返回 false，不执行除法，也不冒充合法零结果。', expected: 'ok:0\ninvalid divisor' }],
    trace: ['检查 b=2 非零且 out 指向 result，因此进入成功路径。', '6/2 得到 3，写回 result，返回 true；调用方只在这个状态下输出 3。'],
    theory: ['输出参数在失败时是否保持原值是可测试的契约；本实现先验证后写入，因此这两类已检查失败都不修改 *out。', '更丰富的错误码可区分无效地址、零除与溢出；错误状态应覆盖所有允许输入，而不只是演示正常值。'],
  },
  {
    overview: '测试要断言具体结果，包含空集合和普通集合。assert 可用于调试，但不能承担必须执行的验收；显式 if 返回失败码即使定义 NDEBUG 也继续检查。',
    walkthrough: walk(['sum(NULL,0) 中长度为 0，循环不执行，因此不解引用 NULL；若结果不是加法单位元 0，立即失败退出。', '数组 a 含 2、3；sum(a,2) 应为 5，不符则返回 1。第二条检查只有第一条通过后才执行。', '两项条件都通过后才输出 2 tests passed；不是仅凭程序没有崩溃宣告成功。'], 'sum 以 const int * 只读接收元素，以 size_t n 接收个数；total 从 0 开始，i 只在 [0,n) 中读取，最后返回累积值。n>0 时 a 必须指向足够多的有效元素。'),
    variations: [{ title: '加入单元素与负数边界', code: program('int single[] = {7};\nint mixed[] = {-2, 2};\nif (sum(NULL, 0) != 0) return 1;\nif (sum(single, 1) != 7) return 1;\nif (sum(mixed, 2) != 0) return 1;\nputs("3 tests passed");', 'int sum(const int *a, size_t n) { int total=0; for(size_t i=0;i<n;i++) total+=a[i]; return total; }'), explanation: '增加不能靠“返回固定 0”通过的单元素测试，再验证正负抵消，覆盖不同输入结构。', expected: '3 tests passed' }],
    trace: ['第一次调用 n=0，i<n 初始为假，返回 0，第一项测试通过。', '第二次 total 依次为 0、2、5，返回 5，随后打印 2 tests passed。'],
    theory: ['测试案例是有限样本，不能证明对所有输入正确；将空集、单值、正负和极值按等价类划分能提升覆盖。', '求和函数仍可能发生有符号溢出；不允许溢出的接口应改用受检加法或更宽累加类型，并加入对应失败测试。'],
  },
];

// Each entry follows the same topic order as guides; the text is authored for its exact variant.
const additions = [
  {
    terms: [{ term: 'printf / format string', explanation: '格式字符串规定后续实参如何转成文本：%s 要求零终止字符串，%d 对应 int，\\n 是换行；printf 返回写出的字符数，负数表示输出错误。' }, { term: 'const char * / string literal', explanation: 'name 保存字符串字面量的地址，const 限制经该指针写入字符；"Ada" 自带末尾零字节，不是可随意写入的动态缓冲区。' }],
    walkthrough: walk(['name 指向程序中静态存储的 "Ada"；const char * 只保存地址，不复制整段文本，也不需要 free。', 'lessons 是已初始化的 int 2，给 %d 提供匹配的整数实参。', 'printf 依次将 name 的文本与 lessons=2 填入 %s、%d，固定部分保留冒号、空格和 lessons，末尾换行；返回值在本例被忽略。']),
  },
  {
    terms: [{ term: 'initialization / 初始化', explanation: 'int price=12 在声明对象时赋予确定初值；自动局部整数没有初始化时不能假定为零。' }, { term: 'compound assignment / +=、-=', explanation: 'price+=3 与 price-=2 分别读取并更新同一 price；运算结果仍须位于 int 表示范围内。' }],
    walkthrough: walk(['创建int类型的price并初始化为12，为后续格式化金额提供输入；这是整数对象，声明不会自动输出，也不能直接保存12.5的小数部分。', '复合加法把原值 12 加 3 后写回，price 变为 15。', '复合减法在最新值 15 上减 2，price 变为 13。', '%d 读取当前 int 13 并输出换行；printf 的返回值没有参与价格计算。']),
  },
  {
    terms: [{ term: 'integer division / 整数除法', explanation: '两个 int 操作数相除先得到向零截断的整数商；再转 double 无法恢复小数。' }, { term: 'cast / 显式类型转换', explanation: '(double)7 在除法发生前把 7 变为浮点操作数，从而让另一操作数也参与浮点除法；%.1f 仅控制一位小数显示。' }],
    walkthrough: walk(['7/2 先求整数商 3，再转成 double 3.0 保存到 truncated。', '(double)7 先得到 7.0，除法因而按 double 进行，precise=3.5。', '两个 %.1f 分别显示一位小数，输出 3.0 和 3.5；它们不改变变量中保存的数值。']),
  },
  {
    terms: [{ term: 'char / character constant', explanation: "'Z' 是字符常量，char 保存本例单字节字母的编码单元；它不代表任意完整 Unicode 字符。" }, { term: 'tolower / unsigned char domain', explanation: 'tolower 接受 EOF 或可表示为 unsigned char 的值，返回转换后的 int；先转换到 unsigned char 避免负 char 违反接口前提。' }],
    walkthrough: walk(["声明 letter 并以字符常量 'Z' 初始化；单引号形成一个字符值。", '先把 letter 转成 unsigned char，再交给 tolower；本例得到小写 z 的编码，返回 int 存入 lowered。', '%c 将 lowered 作为字符显示为 z，\\n 单独换行；%c 接受整数提升后的字符值。']),
  },
  {
    terms: [{ term: 'if / else', explanation: '条件非零执行 if，条件为零执行 else，互斥选择恰好一条路径。' }, { term: '>= / inclusive boundary', explanation: '>= 包含阈值本身，79>=80 为假而 80>=80 为真；puts 输出字符串并自动添加换行，失败时返回 EOF。' }],
    walkthrough: walk(['score初始化为79，故意取在80阈值下方，检查边界分档；初始化只保存分数，实际选择哪个分支还由后续比较决定。', '79>=80 为假，因此跳过 puts("excellent")，不输出该文字。', '进入 else 调用 puts("other")，puts 添加换行；返回值本例未检查。']),
  },
  {
    terms: [{ term: 'for / counting loop', explanation: 'for 的初始化只执行一次，随后每轮先判条件，执行循环体，再执行更新；三个位置共同决定遍历序列。' }, { term: 'accumulator / 累加器', explanation: 'total 由加法单位元 0 初始化，循环体把当前 n 加入它；累计结果必须考虑类型范围。' }],
    walkthrough: walk(['total设为0，作为加法累计的单位元；它必须在循环外初始化，若每轮重新置零，就只能保留最后一项而非所有项之和。', 'n 从 2 开始，n<=6 包含 6，n+=2 产生 2、4、6；total 依次为 2、6、12，下一次 n=8 时终止。', '用 %d 输出最终 int total=12，末尾显式换行。']),
  },
  {
    terms: [{ term: 'while / pre-test loop', explanation: 'while 每次进入循环体之前重新检查条件，初次为假时一次也不执行。' }, { term: 'termination / state progress', explanation: 'n++ 每轮推进状态，令 3-n 逐渐减少；break 则是跳过后续轮次的另一种出口，本变体只依靠条件结束。' }],
    walkthrough: walk(['建立n=0作为循环控制变量，首次0<3成立进入循环；后续必须更新n才有机会让条件变假，否则会一直停在同一状态。', '每轮 n++，得到 1、2、3；第三轮结束后重新判断 3<3 为假，离开循环。', '输出退出时的 n=3；循环结束不会把变量自动恢复为初始值。']),
  },
  {
    terms: [{ term: 'sizeof / array extent', explanation: '对当前作用域中的完整数组求 sizeof 得到整个数组字节数，除以单元素大小才是元素数；参数已是指针时不能如此恢复长度。' }, { term: 'const int * + size_t / slice contract', explanation: 'a 提供只读起点，n 提供元素个数，函数要求 n>0 时存在至少 n 个有效整数；size_t 是表示对象大小的无符号类型。' }],
    walkthrough: walk(['a 由四个值 2、4、6、8 初始化，编译器推断数组长度为 4。', '此处 a 仍是完整数组对象，sizeof a/sizeof a[0] 得到 size_t 4。', '调用 sum 时 a 转为首元素指针，n=4 独立传入；返回和 20 后再由 printf 输出。'], 'sum 用 const int * 借助起点只读访问元素，size_t n 明确长度；total 从 0 开始，i 遍历 [0,n)，依次累加后 return 返回 int 结果。'),
  },
  {
    terms: [{ term: 'null terminator / 零终止符', explanation: '字符串有效文本在第一个零字节停止，"Ada" 的字符长度为 3，存储还需要一个零字节。' }, { term: 'strlen / sizeof', explanation: 'strlen 扫描零终止字符串并返回 size_t 字节数；sizeof 数组取容量，本变体容量为 8，不需扫描内容。' }],
    walkthrough: walk(['创建容量 8 的字符数组，前四字节依次为 A、d、a、零，其余元素也被零初始化。', 'strlen 在第一个零处停止得到 3，sizeof name 得到 8；%zu 与两个 size_t 返回值匹配。']),
  },
  {
    terms: [{ term: 'function signature / 函数签名', explanation: 'int add(int,int) 说明接收两个整数值并返回整数，定义在调用前让编译器进行类型检查。' }, { term: 'return / value parameter', explanation: 'a、b 是实参值的局部副本；return a+b 把结果交回调用点，并不是直接写标准输出。' }],
    walkthrough: walk(['add(0,8) 创建 a=0、b=8，返回 8；printf 负责显示结果和换行。', '下一次调用有独立形参 a=-2、b=2，返回 0；合法零结果同样被打印。'], 'add 的两个 int 参数按值传递，函数体求和后 return；本例输入不会溢出，但接口对任意 int 输入仍需定义溢出策略。'),
  },
  {
    terms: [{ term: 'block scope / 块作用域', explanation: '花括号建立局部名字的可见区域；只有在块内重新声明同名对象才产生遮蔽。' }, { term: 'assignment / shadowing', explanation: 'value=2 修改已有对象；int value=2 才创建新的局部对象，两种写法导致块外可观察值不同。' }],
    walkthrough: walk(['外层 int value 初始化为 1，生命周期持续到 main 结束。', '内层没有重新声明 value，因此 value=2 修改外层对象；随后的 printf 输出 2。', '离开内层块没有新对象需要恢复，外层 value 仍是 2，第二次也输出 2。']),
  },
  {
    terms: [{ term: 'struct / aggregate initialization', explanation: 'Item 把 name 指针与 price 整数组为一条记录，初始化列表按字段声明顺序提供值。' }, { term: '-> / pointer member access', explanation: 'p->price 相当于 (*p).price，先经有效结构体指针定位对象，再访问字段；修改该字段会作用于原 item。' }],
    walkthrough: walk(['定义 struct Item 的字段布局；const char *name 指向只读文本，price 保存 int，定义末尾必须有分号。', '构造 item，name 指向 "book"，price 为 5。', 'p=&item 保存 item 的地址，类型为 struct Item *；item 仍在 main 内有效。', 'p->price 先定位 item.price，再加 2 写回，原字段变为 7。', '%s 读取 p->name 的零终止文本，%d 读取 p->price=7，组合为 book:7。']),
  },
  {
    terms: [{ term: '& / address-of', explanation: '&a 和 &b 分别取得两个仍存活 int 对象的地址，地址不是对象当前数值。' }, { term: '* / dereference', explanation: '表达式 *p 访问当前地址所指对象，p=&b 则修改指针的目标；二者写入的是不同存储位置。' }],
    walkthrough: walk(['建立两个独立整数对象a=3、b=8，它们各有自己的存储地址；相同类型不意味着共享存储，后续指针重新指向时需区分地址与值。', 'p初始保存&a，即a的地址；*p对这个有效地址解引用读取当前值3。指针保存地址而不是自动复制出一个新的a，后续修改*p会作用于它指向的对象。', '把 p 改为 b 的地址，a、b 的数值都尚未改变。', '*p+=1 定位 b 并把 8 更新成 9，a 保持 3。', 'printf 输出两个原对象的当前值 3,9，验证重指向的作用。']),
  },
  {
    terms: [{ term: 'pointer parameter / 输出地址参数', explanation: 'increment 按值接收地址副本，但可通过它写入调用方对象；不会取得该对象的释放责任。' }, { term: 'NULL / guard clause', explanation: 'NULL 表示不指向对象的空指针，先判断 value!=NULL 再解引用；非 NULL 仍要求目标有效且数值可递增。' }],
    walkthrough: walk(['在 main 建立已初始化的 int x=3，接下来将其地址交给函数修改。', '传 NULL，函数保护条件为假，没有执行解引用，也没有修改 x。', '传 &x，参数保存其地址副本，(*value)++ 将 x 从 3 加到 4。', '函数返回后直接读 x，输出 4；void 函数没有供 printf 使用的返回数值。'], 'increment 返回 void；if(value!=NULL) 只在有地址时执行递增，括号把解引用绑定到目标整数，避免变成递增指针。'),
  },
  {
    terms: [{ term: 'malloc / uninitialized allocation', explanation: 'malloc 接收字节数量并返回未初始化存储或 NULL；调用方负责检查、初始化以及安排释放。' }, { term: 'free / ownership', explanation: 'free 结束动态分配块的有效生命周期，之后不能读写该块；一个成功分配应有明确的单次释放责任。' }],
    walkthrough: walk(['n=4 使用 size_t 表达元素数，后续分配与遍历共享同一数量。', 'n*sizeof *p 计算四个 int 所需字节数，malloc 返回存储地址；sizeof *p 不解引用未初始化指针。', '分配失败立刻 return 1，避免后续写 NULL。', 'total 初始化为 0，此时四个动态元素还未初始化。', 'i 取 0、1、2、3，每次先把 p[i] 设为 2 再累加；total 依次为 2、4、6、8。', 'printf用%d按有符号int格式输出total=8，格式占位符必须与实参类型匹配；这里展示计算结果，不会改变total或再次执行求和。', 'free 归还这块动态存储，本例之后不再读取 p；若 n 来自外部还应先检查容量乘法溢出。']),
  },
  {
    terms: [{ term: 'const int * / read-only access', explanation: 'const 限制经 p 修改所指整数，不限制可变原对象从其他合法路径更新。' }, { term: 'alias / 别名', explanation: 'value 与 *p 指向同一整数存储，读取 p 会观察原对象的最新值；它不是一份快照副本。' }],
    walkthrough: walk(['创建可修改的int对象value并初始化为3；后续通过有效地址间接更新它。对象本身没有const限制，与只读指针视图的约束应分开理解。', 'p 保存 value 的地址，但 *p 只能作为只读访问路径。', '通过原名字 value 赋值 7，合法修改对象，p 的地址未变化。', '解引用 p 读取同一对象的最新值 7，%d 输出它。']),
  },
  {
    terms: [{ term: 'snprintf / bounded formatting', explanation: 'snprintf 的大小参数包含零终止符空间；返回原本需要写出的文本字节数，非实际保留字节数，负值表示编码等错误。' }, { term: 'truncation / capacity check', explanation: 'needed>=capacity 意味着放不下文本与终止符；先判 needed<0 再转 size_t，避免负数变成巨大无符号值。' }],
    walkthrough: walk(['buffer 容量为 4，只够三个普通字符和末尾零字节。', '尝试写 Grace，所需文本长度为 5；实际缓冲区保存 G、r、a、零，needed=5。', '负值分支用于格式化失败；本次 needed=5，不会退出。', '(size_t)5>=4 为真，puts 输出 truncated 并换行，明确报告不完整文本。', '%s 在已保留的零字节处停止，输出 Gra；本例选择报告后继续显示已截断内容。']),
  },
  {
    terms: [{ term: 'enum / named states', explanation: '未指定数值时 READY、RUNNING、DONE 依次为 0、1、2；名字表达业务阶段，仍需验证外部数值。' }, { term: 'switch / case / break', explanation: 'switch 按整型控制值进入相应 case，break 结束分派，default 处理没有匹配的值；没有 break 会继续落入后续标签。' }],
    walkthrough: walk(['枚举定义三种具名状态，未显式赋值时依次从0递增为0、1、2；名称让状态含义可读，但这些整数编号仍需和外部数据协议分别约定。', 'state初始化为RUNNING，即枚举声明中的第二项编号1；使用具名常量表明正在运行，比直接写1更清楚，后续switch据此匹配分支。', 'switch 读取 state 决定入口标签，不按顺序把所有分支都执行。', 'READY 对应 0，本次不会进入这个标签；若进入则输出 ready 后 break。', 'RUNNING 与 state 匹配，输出 running 后 break，直接跳过余下 case。', 'DONE 对应 2，本次已经由 break 跳过；它负责完成状态反馈。', 'default 用于没有已知标签的状态，返回 1 明确失败。', '右花括号结束 switch，成功的 RUNNING 路径继续到 main 的正常返回。']),
  },
  {
    terms: [{ term: 'bit mask / 位掩码', explanation: '无符号 1u 与 4u 分别选择第一位和第三位，| 组合多个标志，& 保留掩码命中位。' }, { term: '~ / &= / !=0', explanation: '~1u 反转所有位，flags&=~1u 清第一位；(flags&4u)!=0 把位结果转换成 int 0 或 1 的条件结果。' }],
    walkthrough: walk(['按位或把001与100中任意一侧为1的位合并，得到101即无符号5；这是位标志组合，不是逻辑或||产生的单个真假结果。', '~1u 除最低位外均为 1，与 flags 按位与后得到 100，即 4。', '%u 打印 flags=4；flags&4u 得到 4，再 !=0 得到 int 1，由 %d 输出。']),
  },
  {
    terms: [{ term: 'tmpfile / FILE *', explanation: 'tmpfile 创建二进制更新模式的独立临时流，成功返回 FILE *，失败返回 NULL；关闭或正常结束时临时文件被移除。' }, { term: 'fflush / fseek / stream transition', explanation: 'fflush 检查待写缓冲刷新，fseek(f,0,SEEK_SET) 将位置移到开头并满足后续切换为读取的定位要求；分别用 EOF 与非零检查失败。' }, { term: 'fgets / EOF / fclose', explanation: 'fgets 最多读容量减一字节并补零，失败或无数据可读返回 NULL；fputs 返回负值/EOF 表示失败，fclose 返回零表示成功。' }],
    walkthrough: walk(['tmpfile 请求独立临时更新流，避免覆盖固定命名文件；成功时 f 指向打开的流。', 'if(!f)检查tmpfile返回的文件指针是否为空；创建失败则返回状态1并结束入口，避免后续对无效FILE指针写入造成未定义行为。', 'fputs 写入 learn 和换行，若返回 EOF 则尝试关闭后返回 1，防止把写入失败当成功。', '先 fflush 检查缓冲写入，再 fseek 到开头；|| 短路，任何一步失败都关闭流并返回 1。', 'text 是容量 16 的字符数组，交给下一个读取调用填充。', 'fgets 最多读取 15 字节并补零；若未读到一行则关闭并失败退出，本例成功读 learn\\n。', 'fputs(text,stdout) 把原行原样写出，不再补换行；此处标准输出失败返回值仍被忽略。', 'fclose 成功返回 0，失败返回非零；只有关闭成功才走末尾 return 0，临时文件随关闭移除。']),
  },
  {
    terms: [{ term: 'strtol / end pointer', explanation: 'strtol(text,&end,10) 解析十进制 long 并回传停止地址；end==text 表示一个数字也未转换，*end 非零表示剩余尾部。' }, { term: 'errno / ERANGE', explanation: '解析前清 errno，转换超出 long 范围时检查 ERANGE；失败不能只检查返回数值，因为 0 本身也可能是合法结果。' }],
    walkthrough: walk(['text 指向只有零终止符的空字符串，专门验证未发生转换。', '声明 end，由 strtol 通过其地址写回停止位置；在调用前不读取未初始化的 end。', '转换前把errno置0，避免先前操作残留的ERANGE被误认作这次溢出；它只是配合转换结果与end指针一起检查，不能单看errno判断所有格式错误。', 'strtol 不找到数字，返回 0，并使 end 等于输入起点 text。', '第一个条件 end==text 为真，逻辑或短路，直接输出 invalid integer；并列条件还覆盖范围错误和尾部垃圾。', 'else 只在所有检查通过时输出 long n；本次不进入，避免把失败返回的 0 当合法值。']),
  },
  {
    terms: [{ term: 'qsort / comparator callback', explanation: 'qsort 接收起点、元素数量、单元素字节数和比较函数，原地重排；回调必须对该真实元素类型定义一致顺序。' }, { term: 'descending order / comparison sign', explanation: '(x<y)-(x>y) 对 x<y 返回正，要求较大值排前；避免直接用 y-x 产生有符号溢出。' }],
    walkthrough: walk(['a 有四个 int，其中数值 3 出现两次；排序不会去重。', 'qsort 处理四个元素，每个大小 sizeof a[0]，descending 定义降序，最终为 3、3、2、1。', 'i 遍历 0 到 3，%d 输出元素，%s 选择分隔符；i==3 时选择换行，否则选择逗号，不会产生末尾逗号。'], '回调接收 const void * 元素地址，将它们转回 const int * 后读取 x、y；关系比较只产生 0/1，再相减返回 -1、0、1，x 较大时返回负以排到前面。'),
  },
  {
    terms: [{ term: 'bool status / output parameter', explanation: 'divide 的返回值只表达成功失败，*out 只在成功时保存商；这样 0 不再兼任错误标记。' }, { term: 'short-circuit guard / failure contract', explanation: 'b==0||out==NULL 先拒绝不能计算或不能写回的调用；失败前没有写 *out，所以已检查失败保持原输出值。' }],
    walkthrough: walk(['result 先置为可识别的 99，用于观察成功调用是否实际写回。', 'divide(0,2,&result) 成功，商为 0 并写回 result；true 进入 if，输出 ok:0。', 'divide(6,0,&result) 在除法前返回 false，! 转为 true，因此输出 invalid divisor；result 没有因失败被改写。'], 'divide 检查零除与 NULL，失败返回 false；成功才执行 *out=a/b，随后返回 true。任意输入接口还需处理最小 int 除以 -1 的溢出边界。'),
  },
  {
    terms: [{ term: 'boundary test / unit element', explanation: '空输入求和应返回加法单位元 0，单元素应原样返回，正负抵消验证累积而非固定常数。' }, { term: 'explicit failure / NDEBUG', explanation: '这些 if 检查独立于 assert，不会因为定义 NDEBUG 而被移除；返回非零状态使命令行可检测测试失败。' }],
    walkthrough: walk(['建立单元素数组 single={7}，用于验证长度为 1 的路径。', '建立 mixed={-2,2}，验证带负值的累加抵消。', 'sum(NULL,0) 不执行循环、不解引用 NULL，必须返回 0，否则立刻失败。', 'sum(single,1) 只读 single[0]，必须得到 7，否则返回 1。', 'sum(mixed,2) 依次累计 -2、0，结果必须为 0。', '前述三项全部通过才 puts 成功消息，并自动换行。'], 'sum 只读接收整数起点和 size_t 长度，total 从 0 开始，i 仅遍历 [0,n)，最后返回 int 和；n>0 时调用方必须提供足够元素。'),
  },
];

export default guides.map((guide, index) => ({
  ...guide,
  terms: additions[index].terms,
  variations: guide.variations.map((variation) => ({ ...variation, walkthrough: additions[index].walkthrough })),
})) satisfies TopicGuide[];

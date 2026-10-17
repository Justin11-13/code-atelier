import type { TopicGuide } from '../types';

const program = (body: string, helpers = '') => `${helpers}\nfn main() {\n${body}\n}\n`;

const walk = (lines: string[], helpers: string[] = []): TopicGuide['walkthrough'] => {
  const main = 1 + Math.max(1, helpers.length);
  return [
    ...helpers.map((explanation, index) => ({ from: 1 + index, to: 1 + index, explanation })),
    { from: main, to: main, explanation: 'fn main() 定义程序入口，左花括号开启函数体。没有显式返回类型时返回单元类型 ()；各局部拥有者在离开有效作用域时按 Rust 的析构规则释放资源。' },
    ...lines.map((explanation, index) => ({ from: main + 1 + index, to: main + 1 + index, explanation })),
    { from: main + 1 + lines.length, to: main + 1 + lines.length, explanation: '右花括号关闭 main；正常到达此处完成程序。仍拥有的 String、Vec 等值会被 drop，移动走的绑定不会重复释放资源。' },
  ];
};

const guides = [
  {
    overview: 'Rust 程序从 main 开始，println! 通过编译期检查的格式语法输出一行。它是宏而非普通 println 函数，! 是调用语法的一部分；适合控制台反馈和学习时观察值。',
    walkthrough: walk(['println!("Hello, Rust!") 调用输出宏，字符串没有占位符，直接输出文字并添加换行；分号把这次调用作为语句结束。']),
    variations: [{ title: '用占位符输出绑定', code: program('let name = "Ada";\nlet lessons = 2;\nprintln!("{}: {} lessons", name, lessons);'), explanation: '{} 按 Display 格式化值，两个占位符与两个实参对应，宏在编译时检查格式关系。', expected: 'Ada: 2 lessons' }],
    trace: ['进入 main 后调用 println!，将 Hello, Rust! 格式化为文本。', '标准输出收到文字与换行，随后正常离开入口。'],
    theory: ['宏可以在编译期展开并检查可变数量的格式参数；它的语法和普通函数调用不同。', 'println! 使用标准输出，其写入失败可能触发 panic；需要可恢复处理输出错误时可显式使用 Write 接口。'],
  },
  {
    overview: 'let 绑定默认不可变，mut 只在需要更新状态时开放修改。适合把只读值与累加器区分开，降低意外状态变化；重新赋值和遮蔽是两种不同操作。',
    walkthrough: walk(['let mut price=12 建立可修改整数绑定，当前上下文推断为 i32；price+=3 写回 15。println! 借用当前值格式化输出，不移动这个 Copy 整数。']),
    variations: [{ title: '用遮蔽表达新的计算阶段', code: program('let price = 12;\nlet price = price + 3;\nprintln!("{}", price);'), explanation: '不使用 mut，而是以新 let 遮蔽旧名字；适合只需要保存阶段结果而不反复修改的流程。', expected: '15' }],
    trace: ['price 以值 12 初始化，mut 使后续赋值合法。', '+=3 后值为 15，println! 输出 15，绑定保持有效直到入口结束。'],
    theory: ['绑定可变性与所有权不同：不可变绑定也可以把拥有的资源移动给其他绑定。', '可变绑定不自动提供多线程安全；跨线程共享可变状态需要满足 Send/Sync 和同步规则。'],
  },
  {
    overview: 'Rust 静态类型可由上下文推断，除法依操作数类型执行。整数商适合离散分组，浮点适合近似比例；输出格式不会把整数除法丢掉的小数找回来。',
    walkthrough: walk(['7/2 使用整数运算得到 3；7.0/2.0 使用浮点运算得到 3.5。两次 println! 依源代码顺序各输出一行，Rust 不会在同一算式中无条件混用整数与浮点数。']),
    variations: [{ title: '显式转换后再相除', code: program('let total: i32 = 7;\nlet groups: i32 = 2;\nprintln!("{}", total / groups);\nprintln!("{}", total as f64 / groups as f64);'), explanation: '用类型注解固定输入类型，再在需要比例的位置显式转换为 f64。', expected: '3\n3.5' }],
    trace: ['整数表达式计算出 3，第一次输出不带小数部分。', '浮点表达式计算出 3.5，第二次输出 3.5。'],
    theory: ['整数除法向零截断；除数为零以及最小有符号整数除以 -1 都是需要处理的边界。', '调试与发布配置的整数溢出行为可能不同；要求一致策略时使用 checked_*、saturating_* 或 wrapping_* 等显式接口。'],
  },
  {
    overview: '块本身可以是表达式，用最后一个没有分号的表达式产生结果。适合在局部暂存中间变量而只输出最终值；分号会把结果丢弃并让该位置成为单元值。',
    walkthrough: walk(['外部 let value 的右侧是块；内部 a=2 只在块内可见，尾表达式 a+3 没有分号，产生 5 作为块值，赋给 value。块后分号结束外部 let，println! 输出 5。']),
    variations: [{ title: '将多个中间步骤留在块内', code: program('let value = {\n    let base = 2;\n    let bonus = 4;\n    base + bonus\n};\nprintln!("{}", value);'), explanation: '两个中间绑定都不逃出块，只有末尾表达式的 6 作为结果。', expected: '6' }],
    trace: ['进入右侧块后建立 a=2，求值 a+3 得到 5。', '用块结果初始化 value，再输出 5；a 在此时已不可见。'],
    theory: ['给尾表达式添加分号会使块返回 ()，这通常会导致后续数值使用出现类型错误。', '表达式导向语法允许 if、match、块参与赋值；编译器仍要求这些表达式的类型满足上下文约束。'],
  },
  {
    overview: 'if 是可以产生值的表达式，适合从条件选择状态文本或计算结果。条件必须是 bool，各分支需要可统一的结果类型；比较阈值应包含明确的边界约定。',
    walkthrough: walk(['score 初始化为 80，score>=80 产生 true。if 的真分支返回 &str "excellent"，假分支也返回 &str；status 接收选中值，println! 输出 excellent。']),
    variations: [{ title: '验证等于阈值与低一分', code: program('for score in [79, 80] {\n    let status = if score >= 80 { "excellent" } else { "other" };\n    println!("{}:{}", score, status);\n}'), explanation: '保留分支表达式，只更换输入集合，观察 80 被包含而 79 被排除。', expected: '79:other\n80:excellent' }],
    trace: ['读取 score=80，计算 >= 得到 true。', '只求值真分支获得 excellent，绑定 status 后输出。'],
    theory: ['if 1 不能作为条件，Rust 不把整数隐式转换为 bool；可写 1!=0 明确意图。', '用于产生值的 if 通常需要 else；若遗漏，隐含的单元类型分支可能无法与数值或字符串分支统一。'],
  },
  {
    overview: '范围直接表达循环边界，a..b 排除 b，a..=b 包含 b。适合数字序列遍历；累积变量需 mut，而迭代得到的 n 在各轮按需要使用。',
    walkthrough: walk(['total 从 0 开始；1..=3 依次产生 1、2、3，for 每次将 n 加入 total。循环结束得到 6，再输出；范围没有产生 4。']),
    variations: [{ title: '排除上界的范围', code: program('let mut total = 0;\nfor n in 1..3 { total += n; }\nprintln!("{}", total);'), explanation: '把 ..= 改成 .. 后只迭代 1、2，结果由 6 变成 3。', expected: '3' }],
    trace: ['第 1 轮 total=1，第 2 轮 total=3。', '第 3 轮 total=6，包含上界 3 后范围结束，打印 6。'],
    theory: ['for 消费一个 IntoIterator，范围是标准库提供的迭代源之一；无需手工修改 n 才能推进。', '范围为空时循环不执行，所以初值决定空输入结果；大范围累加还需分析复杂度与整数溢出。'],
  },
  {
    overview: '元组把固定数量、允许不同类型的数据组合为一个值，模式解构把位置映射到有意义的名字。适合短小返回值；字段较多或需要稳定公共接口时通常考虑命名 struct。',
    walkthrough: walk(['右侧元组包含字符串切片 "pen" 与整数 3；左侧模式 (name,price) 按位置分别绑定它们，println! 用冒号连接两个值，输出 pen:3。']),
    variations: [{ title: '解构函数返回的商与余数', code: program('let (quotient, remainder) = divide(7, 2);\nprintln!("{}:{}", quotient, remainder);', 'fn divide(a:i32, b:i32)->(i32,i32) { (a/b, a%b) }'), explanation: '返回两个相关结果并解构，完整变体使用固定非零除数；对外接口仍应处理零除等边界。', expected: '3:1' }],
    trace: ['构造元组 ("pen",3)，模式第一位置绑定 name，第二位置绑定 price。', '格式化 name 与 price，输出 pen:3；没有创建动态映射。'],
    theory: ['元组的每个位置有独立的静态类型，长度和类型布局在编译期确定。', '解构拥有资源的元组可能移动字段；使用引用模式可以借用字段，不能假设解构总是深拷贝。'],
  },
  {
    overview: '数组拥有固定长度元素，切片 & [T] 借用一段连续区域并携带长度。适合函数接收不同长度的连续数据；借用不复制数据，也不能比原数组活得更久。',
    walkthrough: walk(['a 是长度为 3 的整数数组 [2,4,6]；&a[1..] 借用从索引 1 到尾部的两个元素 [4,6]。slice.len() 读取切片携带的长度 2，原数组并未缩短或复制。']),
    variations: [{ title: '空切片是合法边界', code: program('let a = [2,4,6];\nlet tail = &a[3..];\nprintln!("{}", tail.len());\nprintln!("{}", a.len());'), explanation: '从尾后索引开始到尾部产生空切片，数组本身仍有三个元素。', expected: '0\n3' }],
    trace: ['数组索引为 0、1、2，范围 1.. 选中 1、2。', '切片长度为 2，println! 输出 2；a 的长度仍为 3。'],
    theory: ['数组长度属于类型 [T;N]；切片引用通过数据指针与长度描述借用区域。', '无效索引或范围可能 panic；外部索引可用 get 返回 Option，以显式处理失败而非直接切片。'],
  },
  {
    overview: 'Vec 拥有可增长的连续元素，push 追加数据，len 报告当前数量。适合动态输入；容量变化可能重分配，Rust 的借用检查帮助防止旧元素引用在冲突修改后继续使用。',
    walkthrough: walk(['vec![2,4] 构造拥有两个元素的可变 Vec；values.push(6) 使用可变访问追加，len 由 2 变为 3，随后 println! 输出 3。']),
    variations: [{ title: '弹出元素时显式处理缺失', code: program('let mut values = vec![2,4];\nvalues.push(6);\nif let Some(last) = values.pop() { println!("{}", last); }\nprintln!("{}", values.len());'), explanation: 'pop 返回 Option，因为 Vec 可能为空；本例弹出追加的 6 后恢复两个元素。', expected: '6\n2' }],
    trace: ['初始化时 Vec 为 [2,4]，长度 2。', 'push 后为 [2,4,6]，读取新的长度 3 并输出。'],
    theory: ['len 是已初始化元素数，capacity 是当前分配可容纳的元素数；with_capacity 不会自动创建元素。', '如果旧元素引用还会被使用，push 所需的可变借用通常与之冲突；先结束借用或改存索引能表达合法顺序。'],
  },
  {
    overview: 'String 拥有 UTF-8 字节，str 是借用的文本视图。len 用于字节容量或协议长度，chars 用于 Unicode 标量值迭代；用户看到的字形可能由多个标量组成。',
    walkthrough: walk(['String::from("你好") 创建拥有者；两个汉字各占 3 个 UTF-8 字节，因此 len 输出 6。chars 解码出两个 Unicode 标量值，count 输出 2；两种计数回答不同问题。']),
    variations: [{ title: '组合字符展示第三种长度概念', code: program('let text = String::from("e\\u{301}");\nprintln!("{}", text.len());\nprintln!("{}", text.chars().count());'), explanation: 'e 加组合重音通常显示成一个字形，但由两个标量组成；UTF-8 共 3 字节。', expected: '3\n2' }],
    trace: ['构造字符串后 UTF-8 存储为两个三字节序列，共 6 字节。', 'chars 逐标量解码出“你”和“好”，计数 2，输出两行 6 与 2。'],
    theory: ['String 不支持用整数索引直接取“第几个字符”，因为变长 UTF-8 无法按该语义常量时间定位。', '按字节切片必须落在 UTF-8 边界；处理用户感知字符还需 grapheme segmentation，chars 并不等于字形分割。'],
  },
  {
    overview: 'fn 以形参类型和箭头后的返回类型表达契约，末尾表达式可隐式返回。适合复用无副作用计算；return 可用于提前退出，但并非每个结果都必须显式写 return。',
    walkthrough: walk(['main 调用 add(2,3)，等待结果 5，再用 {} 输出。两个参数按值进入函数，本例 i32 是 Copy 类型。'], ['fn add(a:i32,b:i32)->i32 定义两个整数输入和整数输出；函数体的 a+b 没有分号，因此作为返回值。']),
    variations: [{ title: '显式提前返回零分支', code: program('println!("{}", add_unless_zero(0,3));\nprintln!("{}", add_unless_zero(2,3));', 'fn add_unless_zero(a:i32,b:i32)->i32 { if a==0 { return b; } a+b }'), explanation: '用 return 表示提前分支，正常路径继续使用尾表达式，展示两种返回方式可共存。', expected: '3\n5' }],
    trace: ['调用时 a=2、b=3，尾表达式算出 i32 值 5。', '返回 main 后 println! 格式化 5，函数调用本身不额外输出。'],
    theory: ['尾表达式加分号后将不再提供 i32 返回值，编译器会报告返回类型不匹配。', 'i32 加法仍受溢出策略限制；类型签名说明表示范围，不自动证明对所有输入运算安全。'],
  },
  {
    overview: '所有权让每份资源具有明确释放责任；String 赋给另一个绑定通常移动，而不是复制堆文本。需要两份独立内容时应明确 clone，短暂读取则优先借用。',
    walkthrough: walk(['name 拥有 String("Ada")；let moved=name 转移所有权，使原绑定 name 不再可用。println! 读取 moved 输出 Ada；入口结束时由 moved 释放字符串，name 不会重复释放。']),
    variations: [{ title: '明确克隆得到两份独立所有者', code: program('let name = String::from("Ada");\nlet copied = name.clone();\nprintln!("{}:{}", name, copied);'), explanation: 'clone 显式复制文本资源，因此两个绑定都可继续使用，各自承担析构责任。', expected: 'Ada:Ada' }],
    trace: ['构造时资源归 name 所有；赋值给 moved 后归 moved 所有。', '只访问 moved，输出 Ada；若此时再访问 name，编译期会拒绝。'],
    theory: ['移动通常转交句柄而非复制全部堆字节；不同类型的移动成本与布局应分开考虑。', 'Copy 类型赋值会保留两份可用值，String 不是 Copy；Drop 与 Copy 的规则帮助避免重复释放。'],
  },
  {
    overview: '共享引用支持在不转移所有权的情况下读取，&str 让接口既接收 String 文本也接收字面量。适合长度、验证与查找；引用的有效期不能超出其借用来源。',
    walkthrough: walk(['name 拥有 Ada，length(&name) 借用它并由 &String 解引用强制转换为 &str；函数返回字节数 3。借用调用结束后 name 仍拥有文本，第二个 println! 可继续输出 Ada。'], ['length 接收 &str，不需要字符串所有权；text.len() 返回 usize 字节长度，作为无分号尾表达式返回。']),
    variations: [{ title: '同一接口接收字面量和 String', code: program('let name = String::from("Ada");\nprintln!("{}", length("Hi"));\nprintln!("{}", length(&name));\nprintln!("{}", name);', 'fn length(text:&str)->usize { text.len() }'), explanation: '以 &str 作为参数避免把接口限制在某一种拥有型字符串上。', expected: '2\n3\nAda' }],
    trace: ['length 暂时获得共享读取视图，读取 3 字节但不销毁 String。', '返回后打印 3，再通过原绑定打印 Ada，证明所有权仍在 main。'],
    theory: ['多个共享引用可共存，但它们仍在使用时通常不能同时产生冲突的可变访问。', '生命周期分析主要检查引用关系，不能通过给悬空引用写更长生命周期注解让其变得有效。'],
  },
  {
    overview: '可变借用 &mut T 允许函数修改调用方对象，同时要求相关访问的独占性。适合原地更新；它不转移对象所有权，也不允许多个仍在使用的冲突引用并存。',
    walkthrough: walk(['value 初始化为可变 i32 3；&mut value 暂时将独占访问交给 increment。函数返回后借用结束，main 可以读取已变为 4 的 value 并输出。'], ['increment 接收 &mut i32；*value 解引用到整数对象，+=1 原地递增，函数返回 ()。参数名 value 是引用，不是整数副本。']),
    variations: [{ title: '按顺序进行两次可变借用', code: program('let mut value=3;\nincrement(&mut value);\nincrement(&mut value);\nprintln!("{}", value);', 'fn increment(value:&mut i32) { *value += 1; }'), explanation: '两次调用的可变借用按顺序结束后再开始，因此合法，最终累计两次。', expected: '5' }],
    trace: ['调用前 value=3，函数通过独占引用将同一对象改为 4。', '调用结束后 main 恢复访问，println! 输出 4。'],
    theory: ['借用检查按引用的实际使用范围工作，不简单等于从声明到右花括号的整段文本。', '独占借用防止相关别名同时读写引发问题，但数值溢出等业务边界仍需由函数策略处理。'],
  },
  {
    overview: 'struct 命名相关字段，impl 给类型组织方法，接收者 &self 与 &mut self 表达读写权限。适合封装有状态实体；方法调用语法会按签名安排借用。',
    walkthrough: walk(['Counter{value:0} 构造实例并绑定为 mut c；c.add() 借用可变 c，将字段加到 1。方法返回后读取 c.value 输出 1。'], ['struct Counter 声明一个 i32 字段 value；类型声明不会创建实例。', 'impl Counter 内定义 add(&mut self)，独占借用当前实例并将 self.value 加一，未获取整个对象所有权。']),
    variations: [{ title: '同时提供只读访问方法', code: program('let mut counter=Counter{value:0};\ncounter.add();\ncounter.add();\nprintln!("{}", counter.get());', 'struct Counter { value:i32 }\nimpl Counter { fn add(&mut self){self.value+=1;} fn get(&self)->i32{self.value} }'), explanation: 'get 使用共享引用，add 使用可变引用；接收者签名清楚表达操作权限。', expected: '2' }],
    trace: ['构造 c 后字段 value=0；调用 add 后字段 value=1。', '可变方法借用结束，输出字段 1，最后 c 随 main 结束离开作用域。'],
    theory: ['字段与方法可见性按模块边界管理，不写 pub 默认不对外公开；同模块示例可以直接访问。', '带 &self 的方法通常不能修改普通字段，但 Cell/RefCell 等内部可变性类型有单独的规则与检查成本。'],
  },
  {
    overview: '枚举把可选状态建模为有限变体，match 按结构解构并要求覆盖所有可能情况。Option<T> 是标准枚举，适合明确处理有值与缺失，而不是约定特殊哨兵值。',
    walkthrough: walk(['value=Some(3)；match 进入 Some(n) 分支并把携带值绑定为 n=3，产生 n*2=6。None=>0 覆盖另一个合法变体但此时不执行；result 得到 6，再输出。']),
    variations: [{ title: '让缺失分支真正执行', code: program('let value: Option<i32> = None;\nlet result = match value { Some(n)=>n*2, None=>0 };\nprintln!("{}", result);'), explanation: '增加类型注解解决 None 自身不携带类型信息的问题，并验证缺失分支。', expected: '0' }],
    trace: ['value 的变体为 Some，因此匹配携带值 3，不选择 None。', '真正在执行的分支只计算 3*2=6，match 结果赋给 result 后打印。'],
    theory: ['穷尽匹配让新增枚举变体时遗漏处理更容易被编译器发现；随意使用 _ 会放宽这种提醒。', '分支的结果类型需要可统一；模式不只是条件，也可以转移或借用内部数据，应注意拥有资源的字段。'],
  },
  {
    overview: 'Option 将“有整数”和“没有整数”作为不同类型状态。unwrap_or 适合有明确默认策略的读取；不能用 0 统一替代所有缺失，否则会丢失业务信息。',
    walkthrough: walk(['count 的显式类型是 Option<i32>，当前为 None；unwrap_or(10) 消费这个 Option 并产生备用整数 10，println! 输出它。本例 Option<i32> 是 Copy，因此后续仍可按复制规则使用绑定。']),
    variations: [{ title: '保留有值的零', code: program('let count = Some(0);\nprintln!("{}", count.unwrap_or(10));\nprintln!("{}", Option::<i32>::None.unwrap_or(10));'), explanation: '并排比较 Some(0) 与 None；默认值只在 None 时生效。', expected: '0\n10' }],
    trace: ['count 不包含 i32 值，状态为 None。', 'unwrap_or 选取备用 10 并输出；程序没有调用会 panic 的 unwrap。'],
    theory: ['unwrap_or 的备用表达式会先求值；若构造昂贵或有副作用，可使用 unwrap_or_else 延迟计算。', 'Option<String> 等非 Copy 值被消费后不能继续使用；可先 as_ref 将它转换成借用视图来读取。'],
  },
  {
    overview: 'Result<T,E> 把成功与可恢复失败纳入类型，match 让调用方明确选择处理路径。解析外部文本时应返回可诊断错误，而不是静默把非法输入变成 0。',
    walkthrough: walk(['"bad".parse::<i32>() 中 turbofish 指定目标整数类型；解析失败返回 Err。match 的 Ok(n) 分支不会执行，Err(_) 接受并忽略具体错误对象，输出 invalid integer；末尾分号丢弃 match 的单元结果。']),
    variations: [{ title: '对成功与失败都给出反馈', code: program('for text in ["42", "bad"] {\n    match text.parse::<i32>() {\n        Ok(n) => println!("ok:{}", n),\n        Err(_) => println!("invalid integer"),\n    }\n}'), explanation: '使用两个输入覆盖两个 Result 变体，成功值不与错误文本混在一起。', expected: 'ok:42\ninvalid integer' }],
    trace: ['解析遇到非数字文本，返回 Err 而非抛普通异常或产生 0。', 'match 选中 Err 分支，只输出 invalid integer，然后 main 正常完成。'],
    theory: ['Result 被标记为必须关注的结果类型，直接丢弃通常产生警告；仍需业务代码选择处理或传播。', '解析成功只说明能表示为 i32，不等于满足非负数量等业务要求；应在成功路径继续验证。'],
  },
  {
    overview: '? 把失败沿兼容的返回类型传播给调用方，并在当前函数提前退出。适合串联多个可能失败的步骤；它不重试或修复错误，顶层仍需决定如何反馈。',
    walkthrough: walk(['main 调用 double("3") 得到 Ok(6)，expect("valid sample") 提取成功值并输出；这里信任的是固定示例输入，若失败 expect 会 panic。'], ['double 返回 Result<i32,ParseIntError>；parse 成功时 ? 解出 n，失败时立即返回 Err；成功后 Ok(n*2) 包装整数结果，尾表达式返回。']),
    variations: [{ title: '调用方接住被传播的错误', code: program('match double("bad") {\n    Ok(n) => println!("{}", n),\n    Err(_) => println!("invalid integer"),\n}', 'fn double(text:&str)->Result<i32,std::num::ParseIntError> { let n=text.parse::<i32>()?; Ok(n*2) }'), explanation: '改用非法输入并去掉 expect；? 立即传播解析错误，调用方用 match 恢复为用户反馈。', expected: 'invalid integer' }],
    trace: ['parse("3") 成功，? 取出 n=3，随后计算 6 并返回 Ok(6)。', 'expect 提取 6，println! 输出 6；成功路径没有使用错误消息 valid sample。'],
    theory: ['? 常通过 From 等转换机制使错误与返回契约兼容；不能在任意返回 () 的函数中直接传播 Result。', '本函数只把解析失败建模为错误，n*2 的溢出仍需单独设计；可用 checked_mul 并扩展错误类型。'],
  },
  {
    overview: '迭代器将筛选与映射组成惰性流水线，collect 消费后建立结果容器。适合从已有序列派生数据；若没有消费操作，通常不会执行每个元素上的转换。',
    walkthrough: walk(['1..=4 产生 1 到 4；filter 接收元素引用并保留偶数 2、4，map 接收通过的值并平方。collect 借助左侧 Vec<i32> 确定目标类型并驱动计算，{:?} 用 Debug 格式输出 [4, 16]。']),
    variations: [{ title: '用 sum 消费而不建立结果 Vec', code: program('let total: i32 = (1..=4)\n    .filter(|n| n%2==0)\n    .map(|n| n*n)\n    .sum();\nprintln!("{}", total);'), explanation: '将终端操作从 collect 改为 sum，减少保存中间结果的需求，得到 4+16。', expected: '20' }],
    trace: ['消费时 1 被过滤，2 变成 4，3 被过滤，4 变成 16。', 'collect 形成两个元素的 Vec，Debug 输出含括号和逗号的 [4, 16]。'],
    theory: ['filter 的谓词一般借用候选项，map 则接收上游迭代项；操作符签名决定闭包参数的所有权。', '迭代器适配器可组合并由编译器优化，但排序、分组等操作仍有自己的存储与复杂度要求。'],
  },
  {
    overview: 'Trait 定义可共享的行为，泛型约束声明算法需要哪些能力。适合编译期复用不同类型实现；函数只有在约束提供相应方法时才能合法调用。',
    walkthrough: walk(['format(&Upper) 借用一个零大小 Upper 值；泛型函数调用它的 Formatter 实现，把 ada 变成 ADA，main 打印返回的 String。'], ['trait Formatter 声明 format(&self,text:&str)->String，契约要求只读接收者、借用输入并返回拥有型字符串。', 'struct Upper 是单元结构体；impl Formatter for Upper 用 to_uppercase 实现行为，产生新的 String。', 'fn format<T:Formatter> 的约束证明 value.format 合法；固定输入 "ada" 传给具体实现，返回它的结果。']),
    variations: [{ title: '用不同类型实现相同 Trait', code: program('println!("{}", render(&Bracket));', 'trait Formatter { fn format(&self,text:&str)->String; }\nstruct Bracket;\nimpl Formatter for Bracket { fn format(&self,text:&str)->String { format!("[{}]",text) } }\nfn render<T:Formatter>(value:&T)->String { value.format("ada") }'), explanation: '替换为加方括号的实现，泛型调用结构与约束保持一致；format! 是宏，与示例同名函数的普通调用不同。', expected: '[ada]' }],
    trace: ['编译器从 &Upper 推断 T=Upper，并检查它实现了 Formatter。', '运行时调用 Upper.format，生成 String ADA，返回后 main 输出并最终释放它。'],
    theory: ['普通泛型通常经单态化实现静态分派；&dyn Trait 则提供另一种运行时动态分派方式。', 'Trait 约束表达可调用行为，不自动证明业务性质；例如格式化是否保持长度或如何处理 Unicode 仍需实现契约。'],
  },
  {
    overview: '闭包把函数逻辑与捕获环境组合成值，适合回调与短计算。move 要求取得捕获值；如果值是 Copy，则取得的是副本，若为 String 等则通常转移所有权。',
    walkthrough: walk(['factor=3 是 Copy 整数；move |n|n*factor 将其副本放入闭包 triple，参数类型由使用推断。triple(4) 计算 4*3=12，println! 输出结果。']),
    variations: [{ title: 'move 捕获 String 后在闭包中读取', code: program('let prefix=String::from("Ada");\nlet label=move |n:i32| format!("{}:{}",prefix,n);\nprintln!("{}",label(4));\nprintln!("{}",label(5));'), explanation: 'prefix 被移动进闭包；闭包内部只借用它生成新文本，所以闭包可被重复调用，但外部不能再使用 prefix。', expected: 'Ada:4\nAda:5' }],
    trace: ['构造 triple 时捕获 factor 的 3，不需要借用外部整数存储。', '调用 triple(4) 返回 12，闭包未修改其捕获状态，输出 12。'],
    theory: ['闭包按其调用行为实现 Fn、FnMut、FnOnce，move 捕获不必然意味着只能调用一次。', '在线程间传递闭包还需满足 Send 等约束与生命周期要求；取得所有权并不自动令所有类型都可跨线程。'],
  },
  {
    overview: 'std::fs 以 Result 报告文件读写失败，String 读取要求文件为有效 UTF-8。只在独立教学目录运行会覆盖文件的示例；固定样例可用 expect 演示，真实输入通常应传播或处理错误。',
    walkthrough: walk(['write 写入 lesson-notes.txt，文本为两条带换行的记录；expect 在失败时 panic 并附带 write sample，而不是忽略失败。', 'read_to_string 重新读取该文件并验证 UTF-8，成功产生拥有型 String text；失败则 expect 提前终止。', 'text.lines() 迭代两条逻辑行，不把末尾单个换行算额外空行；count 得到 2 并输出。']),
    variations: [{ title: '用返回 Result 的函数传播文件错误', code: program('match save_count() {\n    Ok(count) => println!("{}", count),\n    Err(error) => eprintln!("file error: {}", error),\n}', 'fn save_count()->std::io::Result<usize> {\n    let path="lesson-variant.txt";\n    std::fs::write(path,"learn\\npractice\\n")?;\n    let text=std::fs::read_to_string(path)?;\n    Ok(text.lines().count())\n}'), explanation: '将两个文件步骤放入 io::Result 契约，? 传播任一步失败；主入口分离成功标准输出与失败标准错误。', expected: '2' }],
    trace: ['成功路径先写入 learn\\npractice\\n，再读回相同 UTF-8 文本。', 'lines 产生 learn 与 practice 两项，count=2，打印 2；任一步失败都不会继续宣告成功。'],
    theory: ['相对路径依赖进程当前目录；read_to_string 会一次性读入内存，大文件应考虑流式缓冲读取。', 'fs::write 不提供完整业务事务保证；重要文件可采用临时文件、同步与原子重命名等独立策略，并定义失败恢复。'],
  },
  {
    overview: '断言验证结果而不是只验证可编译，空切片与正常切片覆盖求和的基本契约。assert_eq! 在普通与发布构建中都检查，cargo test 则进一步提供独立测试发现与报告。',
    walkthrough: walk(['在 main 块内定义局部函数 sum；形参借用 i32 切片，iter 产生共享引用，sum() 用类型上下文求整数和，空迭代器返回 0。', '先 assert_eq!(sum(&[]),0)，再检查 [2,3] 得到 5；任一不等会 panic，因此仅在两项都通过后打印 2 tests passed。']),
    variations: [{ title: '可直接编译的三项边界检查', code: program('assert_eq!(sum(&[]),0);\nassert_eq!(sum(&[7]),7);\nassert_eq!(sum(&[-2,2]),0);\nprintln!("3 tests passed");', 'fn sum(values:&[i32])->i32 { values.iter().sum() }'), explanation: '加入单元素和正负抵消，保留无外部 crate 的完整可执行程序；进一步可把断言移入 #[test] 函数交给 cargo test。', expected: '3 tests passed' }],
    trace: ['空切片没有元素参与求和，结果为 0，第一条断言通过。', '普通切片累加 2 与 3 得到 5，第二条通过，成功消息此后才输出。'],
    theory: ['assert_eq! 与 debug_assert_eq! 的启用条件不同；必需执行的测试不能误用发布时可能关闭的调试断言。', '测试应根据输入契约覆盖空集、单值、符号与极值；当前 i32 求和仍需明确溢出行为，有限测试不能证明所有输入正确。'],
  },
];

const additions = [
  {
    terms: [{ term: 'println! / formatting macro', explanation: 'println! 是带 ! 的宏，按格式字符串与参数生成输出并换行；{} 使用 Display，格式与参数关系在编译期检查。' }, { term: 'let / immutable binding', explanation: 'let 为值建立默认不可变的名字，字符串字面量推断为 &str，整数在本例推断为 i32；只读格式化不要求 mut。' }],
    walkthrough: walk(['name 绑定到静态字符串切片 Ada，没有分配新的拥有型 String。', 'lessons初值为未显式标注的整数字面量2，在没有其他类型约束时推断为i32；默认绑定不可变，后续重新赋值需mut或同名遮蔽声明。', '两个 {} 分别格式化 name 与 lessons，固定冒号、空格和 lessons 组合成 Ada: 2 lessons，宏添加换行且返回 ()。']),
  },
  {
    terms: [{ term: 'mut / reassignment', explanation: 'mut 允许修改现有绑定；没有 mut 时不能直接 price+=3，但仍可以用新 let 遮蔽旧绑定。' }, { term: 'shadowing / 遮蔽', explanation: '第二次 let price 建立新绑定，右侧仍先读取旧 price；新绑定可以保持不可变，并可根据新表达式拥有不同类型。' }],
    walkthrough: walk(['第一个let price将不可变绑定初始化为整数12；后面的同名let会遮蔽该名称，而不是在此绑定上直接赋不同类型，区分shadowing与mut修改。', '右侧 price+3 先读取旧值，算得 15，再用新的不可变 price 遮蔽旧名字，不是给旧绑定赋值。', '名字解析到最近的 price，输出 15；此处没有可变状态更新。']),
  },
  {
    terms: [{ term: 'type annotation / i32', explanation: '冒号后的 i32 明确变量为 32 位有符号整数，避免只依赖字面量默认推断。' }, { term: 'as / numeric cast', explanation: 'as f64 将整数显式转换为 64 位浮点数，使除法采用浮点语义；整数除法先执行则小数已经丢失。' }],
    walkthrough: walk(['total显式声明为i32并初始化7，决定后续除法与运算范围；类型声明不会把整数除法自动转成小数，也不消除有符号整数的溢出边界。', 'groups 显式声明为 i32 并初始化为非零 2。', '两个i32操作数执行整数除法，7/2朝零截断得到3；println!的{}把该整数格式化输出。若要3.5，必须在除法前把操作数转换为浮点。', '两个操作数先各自转 f64，再计算 7.0/2.0=3.5，输出 3.5；本例数值转换没有精度损失。']),
  },
  {
    terms: [{ term: 'block expression / tail value', explanation: '块最后没有分号的表达式决定块值；let value={...} 可以只把最终结果带出，而隐藏中间绑定。' }, { term: 'semicolon / unit type ()', explanation: '分号终止语句并丢弃表达式值；给 base+bonus 加分号会让该块尾部变成 ()，不再返回整数。' }],
    walkthrough: walk(['开始 value 的初始化块，最终块值将在闭合时写给 value。', '在花括号块内把base绑定为2，仅在该作用域内可见；退出块后不能通过这个名称访问它，但计算出的值可作为块的尾表达式交给外层。', '块内bonus绑定为4，用于后续和base相加；名称不会逃出该块，返回表达式的数值与保留局部变量访问权是不同概念。', 'base+bonus 没有分号，产生整数 6 作为块结果。', '右括号结束块，外面的分号结束 let 声明，value 现在为 6。', 'println! 读取外层 value=6 并输出，中间 base、bonus 在此已不可用。']),
  },
  {
    terms: [{ term: 'if expression / compatible branches', explanation: 'if 可产生一个值，各分支需要类型兼容；本例两个分支都是 &str，条件是 bool。' }, { term: 'inclusive boundary / array iteration', explanation: '>=80 包含 80；for score in [79,80] 依次按值取得两个 i32，方便验证边界两侧。' }],
    walkthrough: walk(['for 消费两个整数的数组，score 依次为 79、80，每轮进入块。', 'score>=80 为 bool；79 选 other，80 选 excellent，两分支返回同类字符串切片，初始化 status。', '两个 {} 分别显示本轮分数和状态，形成 79:other 与 80:excellent。', '右大括号结束本轮循环体并释放该轮局部绑定；迭代器还有值则开始下一轮，两个输入均处理完才退出整个for，不是遇大括号就退出函数。']),
  },
  {
    terms: [{ term: 'Range / RangeInclusive', explanation: '1..3 是不含 3 的范围，1..=3 才包含 3；两种语法对应不同端点契约。' }, { term: 'for / accumulator', explanation: 'for 从迭代器取得各值，无需手工推进 n；total 使用 mut，因为 += 写回累加状态。' }],
    walkthrough: walk(['let mut total=0建立可更新的累计值，0是加法单位元；mut允许后续+=重新赋值，若省略mut则编译器拒绝修改，不是运行时自动忽略。', '1..3 只产生 1、2，total 先变为 1 再变为 3；上界 3 不进入循环。', '输出最终 total=3，与含上界的主例结果 6 比较。']),
  },
  {
    terms: [{ term: 'tuple / destructuring pattern', explanation: '(i32,i32) 表达固定两个整数的返回类型，let (quotient,remainder) 按位置拆成有名字的绑定。' }, { term: '/ and % / quotient and remainder', explanation: '/ 得向零截断的商，% 得对应余数；固定正输入 7、2 得 3、1，零除和最小值除以 -1 仍需另设错误策略。' }],
    walkthrough: walk(['divide(7,2) 返回元组 (3,1)，模式按顺序把 3 交给 quotient、1 交给 remainder。', '两个 {} 读取解构后的绑定，用冒号连接为 3:1；函数本身没有输出。'], ['divide 的两个 i32 参数按值接收，返回类型 (i32,i32)；尾表达式 (a/b,a%b) 同时计算商与余数并形成元组。']),
  },
  {
    terms: [{ term: 'array / slice reference', explanation: '[i32;3] 拥有三个元素，&a[range] 只借用范围且带长度，不复制原数组。' }, { term: 'empty slice / boundary index', explanation: '3.. 对长度 3 的数组表示合法空尾部，和读取 a[3] 的越界元素不同；len 返回 usize。' }],
    walkthrough: walk(['数组a按顺序拥有2、4、6三个整数，长度3是数组类型的一部分；与可增长Vec不同，不能用push直接追加第四项。', '借用从尾后位置 3 到末尾的空区域，tail 长度为 0；不解引用索引 3 的元素。', 'tail.len() 返回 usize 0，输出 0。', 'a.len() 仍返回 3，证明切片没有删除或移动原数组元素。']),
  },
  {
    terms: [{ term: 'Vec / push', explanation: 'Vec 拥有堆上的连续元素，push 需要可变访问并在末尾新增元素，可能因扩容重新分配。' }, { term: 'pop / if let', explanation: 'pop 删除并返回末元素的 Option，空向量返回 None；if let Some(last) 只在有值时解构并执行块。' }],
    walkthrough: walk(['vec! 宏创建可变向量 [2,4]，当前长度 2。', 'push(6) 把值加到末尾，长度变为 3，返回 () 被忽略。', 'pop 取走末元素并返回 Some(6)，if let 绑定 last=6 后打印；若原先为空则整个输出块跳过。', '弹出后向量回到 [2,4]，len 返回 2 并输出。']),
  },
  {
    terms: [{ term: 'String.len / UTF-8 bytes', explanation: 'String.len 返回 UTF-8 字节数，适合存储容量与协议长度，不直接表示字符或字形数量。' }, { term: 'chars / Unicode scalar / grapheme', explanation: 'chars 逐 Unicode 标量值迭代，count 消费计数；e 加组合重音通常显示一个字形，但仍有两个标量。' }],
    walkthrough: walk(['"e\\u{301}" 包含 e 和 U+0301 组合重音，String::from 复制成拥有型 UTF-8 字符串；并非字面反斜杠文本。', 'e 占 1 字节、组合重音占 2 字节，len 返回 3。', 'chars 解码为两个标量，count 消费迭代器返回 usize 2；字符视觉合成不改变这个结果。']),
  },
  {
    terms: [{ term: 'fn / return type', explanation: 'fn add_unless_zero(a:i32,b:i32)->i32 用参数和箭头声明输入输出类型，所有正常路径都必须提供整数。' }, { term: 'return / tail expression', explanation: 'return b 提前退出当前函数，尾表达式 a+b 在普通路径隐式返回；return 后不再计算尾表达式。' }],
    walkthrough: walk(['a=0、b=3 时命中提前 return，返回 3 并打印。', 'a=2、b=3 时不进入零分支，尾表达式产生 5 并打印。'], ['函数先检查 a==0，命中就 return b；否则继续求无分号的 a+b 作为 i32 返回值，两条路径都符合签名。']),
  },
  {
    terms: [{ term: 'move / ownership transfer', explanation: 'String 默认赋值转移资源拥有权，使原绑定不可再用，以避免两个所有者重复释放同一分配。' }, { term: 'Clone / deep string copy', explanation: 'name.clone() 显式复制 String 的文本内容，创建独立所有者；复制有成本，临时读取通常应借用。' }],
    walkthrough: walk(['String::from 创建拥有文本 Ada 的 name。', 'clone 借用 name 并复制其堆文本，copied 成为独立 String，name 仍可用。', 'println! 借用两者格式化为 Ada:Ada，结束后各自 drop，互不重复释放。']),
  },
  {
    terms: [{ term: '&str / borrowed text', explanation: '&str 是不拥有 UTF-8 文本的借用视图，可接收字符串字面量，也可从 String 借出；len 返回字节数。' }, { term: 'deref coercion / shared borrow', explanation: '&String 可在需要 &str 的参数位置自动解引用强转，保持原所有权，函数调用后原 String 仍可使用。' }],
    walkthrough: walk(['String::from创建拥有文本Ada的堆字符串并绑定为name；它不同于借用的&str，后续按值传递可能转移拥有权，原名称能否继续使用由借用检查决定。', '字面量 Hi 直接作为 &str 传给 length，返回字节数 2 并打印。', '&name 创建共享借用，经解引用强转为 &str，读取三字节 Ada，返回 3。', '借用没有消耗 name，继续打印 Ada；name 最后由 main 释放。'], ['length 接受 &str 并返回 usize；text.len() 是字节长度的尾表达式，不修改或拥有输入文本。']),
  },
  {
    terms: [{ term: '&mut T / exclusive borrow', explanation: '可变引用暂时提供独占读写权限，不转移整数所有权；冲突引用不能同时仍在使用。' }, { term: '* / mutation through reference', explanation: '*value 解引用到调用方整数，+=1 原地更新；函数参数本身保存引用，不是独立整数副本。' }],
    walkthrough: walk(['let mut value=3允许取得&mut value供函数更新；可变借用期间要遵守独占访问规则，不能同时用另一个有效可变借用竞争修改同一对象。', '第一次 &mut value 调用把值更新为 4，返回后该次借用结束。', '第二次借用顺序开始，没有与第一次重叠，把值更新为 5。', '两次可变借用已结束，println! 可以共享读取 value=5。'], ['increment 接受独占 &mut i32，*value+=1 修改目标整数并返回 ()；本例数值在安全范围内。']),
  },
  {
    terms: [{ term: 'struct / impl', explanation: 'struct 声明字段，impl 为类型组织关联函数与方法；方法签名决定它是否读取、修改或消耗接收者。' }, { term: '&self / &mut self', explanation: 'get(&self) 共享读取并返回 i32 副本，add(&mut self) 独占修改；mut counter 使可变方法调用合法。' }],
    walkthrough: walk(['Counter{value:0} 创建实例，绑定 mut counter 允许后续可变方法。', '第一次 add 自动取得短暂可变借用，字段从 0 变为 1。', '第二次 add 在上一借用结束后将字段从 1 变为 2。', 'get 只共享借用，返回 Copy 整数 2 供 println! 输出，不交出 Counter 所有权。'], ['struct Counter声明名为value的i32字段，描述实例结构而不创建实例；后续构造Counter{value:...}才分配具体值，字段可见性默认受模块规则限制。', 'impl 中 add 以 &mut self 递增字段，get 以 &self 读取并用尾表达式返回字段副本；两种权限由签名表达。']),
  },
  {
    terms: [{ term: 'Option enum / Some / None', explanation: 'Option<i32> 仅有携值 Some(i32) 与缺失 None 两种状态，不需要约定 -1 等哨兵数。' }, { term: 'match / exhaustive patterns', explanation: 'match 必须覆盖所有合法变体，模式 Some(n) 还能绑定携带值；分支结果必须兼容为同一表达式类型。' }],
    walkthrough: walk(['None 不携带能推断元素类型的数据，所以注解 Option<i32> 明确目标类型。', 'match 因 None 进入缺失分支产生 0，Some(n) 的乘 2 路径不执行；整个表达式初始化 result。', '输出 result=0；这个 0 是选择的缺失策略，不是解开 None 得到的默认内存值。']),
  },
  {
    terms: [{ term: 'unwrap_or / eager fallback', explanation: 'unwrap_or 消费 Option，Some 时返回内值，None 时返回已求值的备用值；昂贵备用计算可用 unwrap_or_else。' }, { term: 'Some(0) / typed None', explanation: 'Some(0) 是存在的合法零，Option::<i32>::None 给缺失状态明确类型；不能把两种状态视为相同。' }],
    walkthrough: walk(['count=Some(0) 建立有值状态，整数类型在本例推断为 i32。', 'unwrap_or(10) 读取实际值 0 而非备用 10，输出 0；Option<i32> 可 Copy，不造成资源移动问题。', '显式 Option::<i32>::None 是无值状态，unwrap_or(10) 返回备用 10 并输出。']),
  },
  {
    terms: [{ term: 'Result<T,E> / Ok / Err', explanation: 'Result 将可恢复成功值与错误表示为互斥变体，调用方必须选择处理或传播，失败不会自动等于零。' }, { term: 'parse::<i32> / turbofish', explanation: '::<i32> 显式指定解析目标，成功返回 Ok(i32)，非法文本或范围失败返回 Err(ParseIntError)。' }],
    walkthrough: walk(['for 依次取得两个 &str 输入 42 与 bad，每轮处理一个独立 Result。', 'parse::<i32> 针对本轮文本解析，match 检查成功或失败变体。', '42 走 Ok，绑定 n=42 并输出 ok:42；bad 不进入这一分支。', 'bad 走 Err，_ 明确不使用错误细节，输出 invalid integer；42 不走此分支。', '结束 match，每轮结果是 ()，没有生成额外集合。', '右大括号结束当前输入的处理体，for向迭代器请求下一项；两个输入耗尽后才离开循环，错误分支也不会自动阻止后续独立输入处理。']),
  },
  {
    terms: [{ term: '? / early error propagation', explanation: 'parse 后的 ? 在成功时提取值，失败时提前返回兼容 Err；它不会让错误变为成功，也不自动重试。' }, { term: 'Result contract / caller recovery', explanation: 'double 保留 ParseIntError 类型交给调用者，main 用 match 选择用户反馈，避免对外部输入直接 expect。' }],
    walkthrough: walk(['调用 double("bad")，解析失败经 ? 提前返回 Err，main 对这个 Result 做 match。', 'Ok(n) 只在成功时输出数值，本次不执行，也没有计算 n*2。', 'Err(_) 匹配传播来的解析错误，输出 invalid integer，程序按已处理失败继续。', '闭合 match，分支均返回 ()；没有 panic 来替代这个可恢复路径。'], ['double 返回 Result<i32,ParseIntError>；parse 失败由 ? 原样传播，成功才计算 n*2 并包装 Ok。本函数仍需另定乘法溢出策略。']),
  },
  {
    terms: [{ term: 'Iterator adapter / lazy map and filter', explanation: 'filter、map 是惰性适配器，组合处理步骤但通常不立刻遍历；filter 谓词借用候选值，map 接收通过的迭代项。' }, { term: 'sum / consuming reduction', explanation: 'sum 消费流并用加法单位元归约成一个值，左侧 i32 为目标类型提供推断，不建立结果 Vec。' }],
    walkthrough: walk(['从包含 1、2、3、4 的范围开始建立流水线；total 的 i32 注解约束最终 sum 类型。', 'filter 保留余数为零的 2、4，尚未因为定义这一步就计算全体结果。', 'map对前一筛选阶段保留的2和4分别求平方，产生4和16的惰性迭代结果；只有后续collect等消费操作才实际执行整条管线。', 'sum 触发实际迭代，从 0 累加到 4 再到 20，返回 i32 初始化 total。', '打印 total=20，不需要保存 [4,16] 的独立向量。']),
  },
  {
    terms: [{ term: 'trait bound / T:Formatter', explanation: 'Trait 定义类型必须提供的行为，泛型约束 T:Formatter 让编译器允许在 &T 上调用 format。' }, { term: 'format! / owned String', explanation: 'format! 是生成 String 的格式化宏，和普通 format 方法不同；返回拥有文本的值，可安全离开调用作用域。' }],
    walkthrough: walk(['render(&Bracket) 临时共享借用单元结构体值，泛型推断 T=Bracket，调用实现获得 String [ada]，println! 显示后由拥有者释放。'], ['Formatter 声明 format(&self,text:&str)->String：只读接收者、借用文本、返回拥有型结果。', 'Bracket 是无字段单元结构体，用类型身份表示一种格式策略。', 'impl Formatter for Bracket 实现方法，format!("[{}]",text) 构造新的带括号 String，不把借用引用返回出去。', 'render<T:Formatter> 用约束证明方法存在，给实现传入固定 ada 并返回其 String，调用方无需写具体类型分支。']),
  },
  {
    terms: [{ term: 'move closure / captured ownership', explanation: 'move 把 String prefix 的所有权移入闭包，原绑定后续不可用；捕获 Copy 整数时则取得副本。' }, { term: 'Fn / repeated call / format!', explanation: '闭包只借用其内部 prefix 来创建新 String，没有移走捕获资源，所以可重复调用；FnOnce 并不由 move 关键字单独决定。' }],
    walkthrough: walk(['String::from创建拥有Ada的prefix，用于闭包捕获示例；是否转移拥有权取决于move与使用方式，不能把所有闭包都理解成复制字符串。', 'move 把 prefix 移入 label 的环境，|n:i32| 指定参数类型；format! 每次借用内部 prefix 并新建结果，不消耗它。', 'label(4) 创建 Ada:4 并输出，闭包中原 prefix 仍然存在。', '再次 label(5) 得 Ada:5，证明捕获拥有权不等于调用只能一次；main 结束再 drop 闭包环境。']),
  },
  {
    terms: [{ term: 'std::fs / io::Result', explanation: 'write 与 read_to_string 返回 I/O Result，失败包含 std::io::Error；read_to_string 还要求内容为有效 UTF-8。' }, { term: '? / eprintln! / error channel', explanation: '? 把写入或读取失败传播到 save_count 调用者；eprintln! 输出标准错误，成功行数则用 println! 写标准输出。' }],
    walkthrough: walk(['调用 save_count 后匹配 Result，失败可能发生在写入或读取任一阶段。', '成功时 Ok(count) 提取行数，本例 count=2，输出标准输出。', '失败时 Err(error) 提取 I/O 错误，{} 显示诊断并写标准错误；不打印虚假的成功行数。', '结束 match；本例处理了错误文字，但 main 返回 ()，若命令行需要失败退出码应另设计返回契约。'], ['save_count 返回 std::io::Result<usize>，成功为行数，失败为 I/O 错误。', 'path 绑定相对教学路径 lesson-variant.txt，位置基于进程当前目录。', 'fs::write 默认创建或截断该路径并写两行；? 在 Err 时提前退出函数，成功时提取 ()。', 'read_to_string 成功返回拥有型 String，? 把错误继续向外传播；读取失败不继续计数。', 'text.lines().count() 计数两条逻辑行，Ok 将 usize 2 包装为成功结果，尾表达式返回。', '关闭函数体；局部 text 由作用域释放，文件便捷 API 自身管理打开句柄。']),
  },
  {
    terms: [{ term: 'assert_eq! / boundary verification', explanation: 'assert_eq! 比较两个值，不相等会 panic；普通发布构建也执行，和可能关闭的 debug_assert_eq! 不同。' }, { term: 'slice iterator / sum identity', explanation: 'values:&[i32] 只读借用切片，iter 逐项借用，sum 返回 i32；空输入的加法单位元为 0，但大值仍需溢出策略。' }],
    walkthrough: walk(['空切片长度 0，sum 不读元素而返回 0，第一条 assert_eq! 通过。', '单元素 [7] 的和为 7，第二条检查不是仅验证程序未崩溃。', '[-2,2] 的累积从 0 到 -2 再到 0，第三条验证正负抵消。', '三条断言均未 panic 后才输出 3 tests passed，可直接保存编译为完整程序。'], ['sum 接受任意长度的只读 i32 切片，iter().sum() 由返回类型确定 i32 归约结果，不复制或拥有原数据。']),
  },
];

export default guides.map((guide, index) => ({
  ...guide,
  terms: additions[index].terms,
  variations: guide.variations.map((variation) => ({ ...variation, walkthrough: additions[index].walkthrough })),
})) satisfies TopicGuide[];

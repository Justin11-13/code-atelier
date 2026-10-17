import type { TopicGuide } from '../types';

const program = (body: string, helper = '') => `#include <iostream>\n#include <vector>\n#include <string>\n#include <map>\n#include <set>\n#include <algorithm>\n#include <numeric>\n#include <memory>\n#include <optional>\n#include <fstream>\n#include <sstream>\n#include <stdexcept>\n#include <functional>\n#include <utility>\n${helper}\nint main() {\n${body}\n}\n`;

const walk = (line: string, helper?: string): TopicGuide['walkthrough'] => [
  { from: 1, to: 4, explanation: '#include 引入标准库声明：iostream 提供 cout，vector 提供动态数组，string 提供拥有型文本，map 提供有序键值映射。头文件本身不执行这些操作。' },
  { from: 5, to: 8, explanation: 'set 声明有序唯一集合，algorithm 提供 sort 等区间算法，numeric 提供 accumulate，memory 提供智能指针。具体实例的元素类型由模板参数决定。' },
  { from: 9, to: 12, explanation: 'optional 提供有值或缺失状态，fstream 声明文件流，sstream 声明字符串流，stdexcept 提供标准异常类；引入后仍需显式创建或调用。' },
  { from: 13, to: 13, explanation: 'functional 提供函数包装器与函数对象工具；本套完整示例保留公共头文件，不代表每一课都使用这个头文件中的类型。' },
  ...(helper ? [{ from: 14, to: 14, explanation: helper }] : []),
  { from: 15, to: 15, explanation: 'int main() 是程序入口，花括号建立局部作用域；本课使用的对象在各自作用域结束时析构。' },
  { from: 16, to: 16, explanation: line },
  { from: 17, to: 17, explanation: '右花括号结束 main；正常执行到 main 末尾等价于返回状态 0，同时销毁仍在作用域内的自动对象。' },
];

const variantWalk = (lines: string[], helper?: string): TopicGuide['walkthrough'] => [
  ...walk('').slice(0, 3),
  { from: 13, to: 14, explanation: 'functional 提供函数对象工具；utility 显式声明 std::move 等移动工具，避免依赖其他头文件间接引入。变体比主例多了 utility 这一行，所以后续行号从这里重新计算。' },
  ...(helper ? [{ from: 15, to: 15, explanation: helper }] : []),
  { from: 16, to: 16, explanation: 'int main() 开始完整程序入口；本层局部对象按实际构造顺序的逆序在作用域结束时析构。' },
  ...lines.map((explanation, index) => ({ from: 17 + index, to: 17 + index, explanation })),
  { from: 17 + lines.length, to: 17 + lines.length, explanation: '闭合 main，正常到达入口末尾等价于返回 0；仍在作用域内的 string、vector、流或智能指针自动析构。' },
];

const guides = [
  {
    overview: 'std::cout 将值插入标准输出流，可连续连接文本、数字与换行。适合命令行输出；\\n 只表示换行，std::endl 还要求刷新，频繁刷新会影响批量输出效率。',
    walkthrough: walk('std::cout 是标准输出对象，<< 将字符串 Hello, C++! 与末尾的换行插入流。std:: 指明名称位于标准命名空间；分号结束这一条表达式语句。'),
    variations: [{ title: '串接文字与整数', code: program('int lessons = 2;\nstd::cout << "Ada: " << lessons << " lessons\\n";'), explanation: '用连续的 << 输出不同类型，避免手写 printf 风格的类型占位符。', expected: 'Ada: 2 lessons' }],
    trace: ['main 进入后把字符串交给 cout；\\n 是字符串中的一个控制字符。', '正常离开 main 后程序结束，标准输出显示 Hello, C++! 一行。'],
    theory: ['<< 的链式写法依靠运算符返回流引用，因此下一次插入可以作用于同一个流。', '流存在缓冲与错误状态；输出到失败设备时，调用表达式完成不代表所有内容都已成功持久化。'],
  },
  {
    overview: 'auto 从初始化表达式推断一个固定的静态类型，适合减少重复且保持类型约束。使用花括号初始化可拒绝窄化转换；它并不让一个变量在运行时变成其他类型。',
    walkthrough: walk('12 是 int 字面量，auto 因此把 price 推断为 int。price+=3 将 12 更新为 15，再把 price 的当前值与换行插入 cout；三个分号分隔三条语句。'),
    variations: [{ title: '用列表初始化约束整数', code: program('int price{12};\nprice += 3;\nstd::cout << price << "\\n";'), explanation: '改成显式 int 和花括号；如果把 12 改成 12.5，窄化将被拒绝，而非静默丢弃小数。', expected: '15' }],
    trace: ['编译阶段确定 price 的类型是 int，运行时初始化值为 12。', '执行 += 后得到 15，输出它；后续不能给这个变量赋 std::string。'],
    theory: ['auto 的推断发生在编译期，表达式的值仍在运行时计算；类型推断与动态类型是不同机制。', 'auto x={1,2} 可能推断 initializer_list，auto x=1 则是 int；初始化语法本身也参与类型选择。'],
  },
  {
    overview: '引用为已有对象提供另一个名字，适合需要修改调用方对象或避免复制的场景。引用初始化后不能重新绑定；给引用赋值是修改它所代表的对象。',
    walkthrough: walk('a 先初始化为 3；int& alias=a 把 alias 绑定到 a，不创建第二个 int。alias=4 写入同一对象，所以随后 cout 读取 a 得到 4。'),
    variations: [{ title: '赋另一个变量的值不会重新绑定', code: program('int a=3, b=8;\nint& alias=a;\nalias=b;\nb=9;\nstd::cout << a << "," << b << "," << alias << "\\n";'), explanation: 'alias=b 把 b 的值 8 复制给 a；b 后来变成 9 时，alias 依然引用 a。', expected: '8,9,8' }],
    trace: ['a=3，alias 与 a 是同一个对象的两种访问名称。', 'alias=4 后 a 的存储值变为 4，输出 a 因而显示 4。'],
    theory: ['引用必须绑定到有效对象，不能以“引用非空”替代生命周期分析；返回局部对象引用仍会悬空。', '引用参数可表达必须有对象，指针更自然地表达可为空或可重新指向；选择应匹配接口契约。'],
  },
  {
    overview: 'const 引用支持零拷贝的只读访问，常用于传递字符串与容器。它限制的是这一条访问路径；若原对象可变且还有别名，观察到的内容仍可能改变。',
    walkthrough: walk('name 是拥有文本的 std::string；const auto& ref=name 推断为 const std::string&。name="Lin" 合法地修改原对象，ref 没有保存快照，输出 ref 时读取更新后的 Lin。'),
    variations: [{ title: '引用与副本同时观察', code: program('std::string name="Ada";\nconst auto& ref=name;\nauto copy=name;\nname="Lin";\nstd::cout << ref << "\\n" << copy << "\\n";'), explanation: 'auto copy 按值复制字符串；与引用并排比较，可看到只有引用跟随原对象。', expected: 'Lin\nAda' }],
    trace: ['name 与 ref 关联同一对象，初始文本为 Ada。', '赋值后 name 的内容变为 Lin，经 ref 读取也得到 Lin，输出一行 Lin。'],
    theory: ['const 引用不是线程同步；其他线程同时写同一字符串时仍可能形成数据竞争。', '引用通常避免复制成本，但不能长于被引用对象的有效生命周期；临时对象的生命周期延长规则只适用于特定绑定场景。'],
  },
  {
    overview: '比较表达式决定分支，三元运算符可直接选择一个值。成绩边界应在设计时确定；本例 >= 将 80 归入 excellent，可用阈值两侧输入验证。',
    walkthrough: walk('score 初始化为 80；括号内先计算 score>=80，结果为 true，?: 只选择 "excellent"，不计算另一分支的值；cout 再输出选择结果及换行。'),
    variations: [{ title: '列出阈值两侧结果', code: program('for (int score : {79, 80, 81}) {\n  std::cout << score << ":" << (score>=80 ? "excellent" : "other") << "\\n";\n}'), explanation: '一次验证低于、等于、高于阈值三类输入，判断规则保持一致。', expected: '79:other\n80:excellent\n81:excellent' }],
    trace: ['score=80 时比较为真，选中 excellent。', 'cout 只收到选中的字符串，写出 excellent 后换行，main 正常结束。'],
    theory: ['条件上下文可以将整数转换为 bool，但赋值 = 与比较 == 仍然不同；编译器警告有助于发现条件中的误赋值。', '三元表达式的两个结果分支需要满足类型合成规则；复杂业务分支用清晰的 if 块通常更易维护。'],
  },
  {
    overview: 'range-for 可按值读取，也可通过引用修改元素。容器变换用 auto&，纯读取可用 const auto&；按值循环只修改局部副本，不能改变原数组。',
    walkthrough: walk('values 初始化为 {1,2,3}。第一个 for 用 auto& 将 n 绑定到每个实际元素并乘 2，容器变为 {2,4,6}；第二个 for 的 auto n 是值副本，只负责输出。没有分隔符，所以连续形成 246，最后单独换行。'),
    variations: [{ title: '按值循环只改变副本', code: program('std::vector<int> values{1,2,3};\nfor (auto n : values) { n *= 2; }\nfor (auto n : values) std::cout << n;\nstd::cout << "\\n";'), explanation: '仅移除第一个循环的 &，每次乘 2 的目标变为副本；原容器仍保留 1、2、3。', expected: '123' }],
    trace: ['引用循环依次更新 values[0]=2、values[1]=4、values[2]=6。', '输出循环复制出 2、4、6，逐个写出后加换行，结果是 246。'],
    theory: ['range-for 基于 begin/end 迭代；遍历中改变容器结构可能导致正在使用的迭代器失效。', '复制元素的成本随类型变化；大对象的只读遍历常用 const auto&，但应避免让引用逃出容器生命周期。'],
  },
  {
    overview: 'std::string 自动管理字符存储，size 返回 char 元素数，at 对索引做边界检查。适合字节文本；Unicode 文本中的字节数、码点数与用户感知字符数需要另行区分。',
    walkthrough: walk('text 保存三个 char 元素 A、d、a；text.size() 得到 3，text.at(0) 先验证 0 在范围内再返回首字符 A。链式输出用两个换行把结果分成两行。'),
    variations: [{ title: '捕获 at 的越界失败', code: program('std::string text="Ada";\ntry { std::cout << text.at(3) << "\\n"; }\ncatch (const std::out_of_range&) { std::cout << "invalid index\\n"; }'), explanation: '有效索引为 0、1、2；at(3) 抛出异常，catch 给出明确失败反馈。', expected: 'invalid index' }],
    trace: ['初始化后 size=3，首索引 0 对应 A。', '先写出 3 和换行，再写出 A 和换行，两个访问均合法。'],
    theory: ['size 不包含 C 风格的末尾零终止符，data/c_str 为兼容 C 接口提供存储访问时仍受失效规则限制。', 'operator[] 不等价于 at；对非法元素索引不应依赖它自动抛异常，接口边界应明确检查。'],
  },
  {
    overview: 'vector 是拥有连续元素的动态数组，size 是当前有效元素数，capacity 是无需扩容可容纳的数量。push_back 改变大小，扩容可能移动所有元素并使旧地址失效。',
    walkthrough: walk('values 初始包含 2、4，size=2；push_back(6) 在末尾构造新元素，使 size=3。此代码重新通过容器查询 size，没有保留追加前的元素地址。'),
    variations: [{ title: '预留容量仍不创建元素', code: program('std::vector<int> values;\nvalues.reserve(4);\nstd::cout << values.size() << "\\n";\nvalues.push_back(6);\nstd::cout << values.size() << "\\n";'), explanation: 'reserve 准备存储但 size 仍为 0；只有 push_back 才增加本例中的有效元素。', expected: '0\n1' }],
    trace: ['构造 vector 后两个元素为 2、4。', '追加 6 后元素为 2、4、6，输出当前数量 3。'],
    theory: ['尾部追加的均摊时间通常为 O(1)，触发重分配的一次操作可能为 O(n)。', 'reserve 可降低重分配次数，但一旦超过 capacity 仍可能失效；不能把它当作永远固定地址的承诺。'],
  },
  {
    overview: 'map 适合按键有序查找和维护唯一键值对。find 只查询，operator[] 会在缺失时默认构造值；读取接口应根据是否允许修改容器来选择。',
    walkthrough: walk('stock 初始化只有 "pen"→3。find("book") 返回 end()，比较结果 true 默认按 1 输出；find 没有插入，所以随后 size 仍为 1。end 是尾后位置，不能解引用。'),
    variations: [{ title: '观察下标访问的插入副作用', code: program('std::map<std::string,int> stock{{"pen",3}};\nstd::cout << stock["book"] << "\\n";\nstd::cout << stock.size() << "\\n";'), explanation: '改用下标读取缺失键，会插入默认 int 0，容器数量因此增加。', expected: '0\n2' }],
    trace: ['初始映射大小为 1，唯一键是 pen。', '查找 book 未命中，输出 1；没有插入动作，第二行仍输出 1。'],
    theory: ['std::map 的查找与插入通常为 O(log n)，键按比较器定义的顺序组织。', '查询返回的迭代器必须先与 end 比较再访问 second；业务上的缺失与已有键值为 0 不能混淆。'],
  },
  {
    overview: 'set 用于需要唯一值且要求有序遍历的集合。重复值插入不会产生额外元素；它保存的是比较意义下的唯一性，不是原始插入序列。',
    walkthrough: walk('构造 s 时依次收到 3、1、3，第二个 3 与已有值等价，因此只保留 1 和 3。范围循环按升序读取，分别输出 1、3，没有分隔符，最后换行。'),
    variations: [{ title: '检查重复插入是否生效', code: program('std::set<int> values{1,3};\nauto result=values.insert(3);\nstd::cout << result.second << "\\n" << values.size() << "\\n";'), explanation: 'insert 的返回对中 second 表明是否新增元素；重复 3 不会增加大小。', expected: '0\n2' }],
    trace: ['首个 3 建立元素，1 插入后排序为 1、3，重复 3 被拒绝。', '迭代依次读到 1、3，因此屏幕显示 13 而非 313。'],
    theory: ['set 的唯一性由严格弱序比较器的等价关系定义，不必等于某个自定义类型的 operator==。', '需要计数重复项时可用 multiset 或显式频次映射；不能从已去重的 set 恢复原始重复次数。'],
  },
  {
    overview: '只读容器参数常用 const 引用，避免复制并声明不修改输入。累加算法需要显式初值，它同时决定空输入结果与累加器的类型。',
    walkthrough: walk('total({2,3}) 构造临时 vector 并在调用期间绑定到 const 引用参数；函数返回求和 5，再由 main 输出。临时容器在本条完整表达式结束后销毁。', 'total 接收 const std::vector<int>&，用 begin/end 表达左闭右开范围；accumulate 从 int 初值 0 开始，逐次相加并返回 int。'),
    variations: [{ title: '验证空容器的单位元', code: program('std::cout << total({}) << "\\n";\nstd::cout << total({-2,2}) << "\\n";', 'int total(const std::vector<int>& values) { return std::accumulate(values.begin(),values.end(),0); }'), explanation: '空区间直接返回初值 0；正负相抵也得到 0，两种输入经过不同路径。', expected: '0\n0' }],
    trace: ['accumulate 初始值为 0，处理元素 2 后为 2，处理 3 后为 5。', 'total 返回 5，main 输出 5，调用中临时 vector 随完整表达式结束被销毁。'],
    theory: ['初值 0 推导 int 累加器，即使元素类型更宽也未必得到宽类型累加；应按范围选择 0LL 等合适初值。', 'const 引用不复制整个容器，但要求被引用对象在调用内保持有效；本函数不应返回指向临时容器元素的引用。'],
  },
  {
    overview: 'struct 可将简单数据组成有类型的值对象，默认公开成员。C++ struct 也能拥有构造器与方法；是否需要隐藏字段，应由不变量与接口需求决定。',
    walkthrough: walk('先声明 Item 类型，含 std::string name 和 int price；再用聚合初始化构造 item{"pen",3}。点号访问两个字段，cout 将名称、冒号、价格与换行串接成 pen:3。'),
    variations: [{ title: '给数据结构加入只读计算方法', code: program('struct Item { std::string name; int price; int cost(int quantity) const { return price*quantity; } };\nItem item{"pen",3};\nstd::cout << item.name << ":" << item.cost(2) << "\\n";'), explanation: '增加 const 成员函数计算两件商品总价，证明 struct 能同时提供数据与行为。', expected: 'pen:6' }],
    trace: ['item.name 构造为 pen，item.price 初始化为 3。', '输出两个字段得到 pen:3；main 结束时 string 自动析构，调用方无需手动 free。'],
    theory: ['成员按声明顺序初始化；构造初始化列表的书写顺序不能改变实际成员初始化顺序。', '值对象复制通常会复制其 string 内容；若改为裸指针字段，拷贝与所有权语义也会随之改变。'],
  },
  {
    overview: 'class 将状态藏在 private 区域，通过公开方法维护不变量。计数器示例只开放递增与读取；getter 的 const 声明说明调用不会通过该方法改变普通对象状态。',
    walkthrough: walk('Counter c 构造时 value 已由成员初始化为 0；c.add() 把它递增到 1；c.get() 返回当前值供 cout 输出。外部不能直接用 c.value 绕过类的访问规则。', 'class 默认 private，所以 int value=0 被封装。public: 开放 add 与 get；add 修改内部值，get()const 只读返回 value，末尾分号结束类定义。'),
    variations: [{ title: '多次调用同一对象的方法', code: program('Counter counter;\ncounter.add();\ncounter.add();\nstd::cout << counter.get() << "\\n";', 'class Counter { int value=0; public: void add(){++value;} int get() const {return value;} };'), explanation: '两次调用都更新同一个计数器实例，状态因此从 0 累积到 2；中间没有新建实例或重置其字段。', expected: '2' }],
    trace: ['构造 c 时 value=0，调用 add 后 value=1。', 'get 返回 1，没有修改 value，cout 输出 1。'],
    theory: ['封装不仅是隐藏语法，更是把有效状态变化收敛到少量可验证入口；真实计数器还需定义溢出策略。', 'const 成员函数可在 const 对象上调用，帮助接口表达读写权限；mutable 与外部别名仍需单独理解。'],
  },
  {
    overview: 'RAII 将资源获得与释放绑定到对象构造和析构。作用域退出会自动析构局部对象，适合文件、锁和智能指针；异常展开通常也遵守这一清理机制。',
    walkthrough: walk('内层花括号构造 Guard g；随后先输出 work。到内层右括号时 g 的生命周期结束，析构器随即输出 release，然后 main 才继续结束。', 'Guard 的 ~Guard() 是析构器，在对象生命周期结束时执行；本例用输出模拟释放行为，没有要求手工调用 delete。'),
    variations: [{ title: '异常展开时仍执行析构', code: program('try {\n  Guard guard;\n  std::cout << "work\\n";\n  throw std::runtime_error("stop");\n} catch (const std::runtime_error&) { std::cout << "caught\\n"; }', 'struct Guard { ~Guard(){ std::cout << "release\\n"; } };'), explanation: '异常离开 guard 所在块前先执行析构，再进入外层 catch。', expected: 'work\nrelease\ncaught' }],
    trace: ['g 构造后没有输出，执行 cout 首先产生 work。', '退出内层块触发 ~Guard，产生 release，输出顺序由生命周期确定。'],
    theory: ['同一作用域内多个对象按构造的逆序析构，适合表达后获得的资源先释放。', '析构器通常应避免抛异常，特别是在异常展开期间再次抛出会导致终止；进程被强制终止也不能依赖析构完成。'],
  },
  {
    overview: 'unique_ptr 表示唯一拥有一个动态对象，适合明确的资源归属。复制被禁止，移动转移所有权；需要共享访问时可临时借用，但不应制造第二个独立所有者。',
    walkthrough: walk('make_unique<int>(3) 创建值为 3 的动态 int 并交给 a；std::move(a) 使 b 的移动构造取得所有权，a 随后为空。*b 读取 3，a==nullptr 输出布尔 1；最后 b 自动释放对象。'),
    variations: [{ title: '移动回来后再访问', code: program('auto a=std::make_unique<int>(3);\nauto b=std::move(a);\na=std::move(b);\nstd::cout << *a << "\\n" << (b==nullptr) << "\\n";'), explanation: '第二次移动把所有权还给 a；只解引用当前非空拥有者，utility 头文件在变体中显式提供 std::move。', expected: '3\n1' }],
    trace: ['分配后 a 拥有 int 3；移动后 b 拥有它，a 为 nullptr。', '打印 *b=3 与 a 为空的判断 1；离开 main 时只有 b 释放这块对象。'],
    theory: ['std::move 本身是转换为可移动值类别的工具，实际资源转移由目标类型的移动构造或赋值实现。', 'unique_ptr<int> 与 unique_ptr<int[]> 的删除方式不同；优先通过 make_unique 与正确类型建立所有权。'],
  },
    {
    overview: 'shared_ptr 用共享控制块计数来延长对象生命周期，最后一个拥有者离开时释放资源。适合确实存在多个所有者的场景；不需要共享时 unique_ptr 更清楚。',
    walkthrough: walk('make_shared 创建动态 int 3 与控制块，a 的拥有计数为 1。内层 auto b=a 复制共享所有权，输出 use_count=2；内层结束 b 析构，计数回到 1，第二次输出 1。'),
    variations: [{ title: 'weak_ptr 观察而不增加拥有计数', code: program('auto owner=std::make_shared<int>(3);\nstd::weak_ptr<int> observer=owner;\nstd::cout << owner.use_count() << "\\n";\nowner.reset();\nstd::cout << observer.expired() << "\\n";'), explanation: '弱引用不拥有资源，owner 释放后对象销毁，observer 变为过期状态，可用于打破共享环。', expected: '1\n1' }],
    trace: ['a 创建时计数 1，b 复制后计数 2，内层输出 2。', 'b 离开作用域后计数减为 1，外层输出 1，最后 a 也析构并释放对象。'],
    theory: ['共享计数的控制块线程安全不等于被管理对象的读写线程安全；修改 int 等数据仍需同步。', '两个对象互持 shared_ptr 会形成循环，计数永远不归零；应按所有权方向使用 weak_ptr。'],
  },
  {
    overview: '模板在编译期把算法与类型关联，适合相同操作可用于多种类型的计算。函数体的每个运算仍有要求；twice 需要该类型的 + 结果可作为 T 返回。',
    walkthrough: walk('twice(3) 根据 int 实参推断 T=int，实例化后计算 3+3，返回 6。cout 输出这个整数；模板不是在运行时把值改成任意类型。', 'template<class T> 声明类型参数；形参 value 按值接收 T，返回类型也是 T，value+value 要求该类型支持合适的加法。'),
    variations: [{ title: '同一模板处理字符串', code: program('std::cout << twice(std::string{"Ada"}) << "\\n";', 'template<class T> T twice(T value) { return value+value; }'), explanation: 'std::string 的 + 是连接，所以同一结构实例化为字符串连接，得到两份文本。', expected: 'AdaAda' }],
    trace: ['编译器从实参 3 确定 T=int，并检查 int 加法合法。', '运行时 value=3，value+value=6，返回后输出 6。'],
    theory: ['模板是编译期多态，不同实例可生成不同代码；错误通常在实例化不满足要求时显现。', 'C++20 concepts 可以把操作要求写进约束以改进接口与诊断；即使表达式合法，也仍要考虑溢出和复制成本。'],
  },
  {
    overview: 'lambda 是可携带局部状态的函数对象，适合算法回调和短计算。按值捕获保存创建时的副本，按引用捕获观察原对象且依赖其生命周期。',
    walkthrough: walk('factor 初始为 3，[factor] 把 3 复制到闭包对象 triple；随后外部 factor=9 不改变捕获副本。triple(4) 使用闭包中的 3，返回 12，再输出。'),
    variations: [{ title: '引用捕获读取最新倍数', code: program('int factor=3;\nauto scale=[&factor](int n){return factor*n;};\nfactor=9;\nstd::cout << scale(4) << "\\n";'), explanation: '将捕获改为 &factor；调用时外部对象仍存活，因此读取更新后的 9。', expected: '36' }],
    trace: ['构造 triple 时捕获 factor=3，此后闭包拥有该副本。', '外部 factor 变为 9，但 triple(4) 仍计算 3*4，输出 12。'],
    theory: ['引用捕获如果逃出局部对象生命周期会悬空，异步任务尤其需要审查捕获的拥有关系。', '普通按值捕获的 lambda 调用运算符默认是 const；若要修改内部副本，需 mutable，且该修改仍不影响外部原值。'],
  },
  {
    overview: 'std::sort 对随机访问迭代器区间进行原地排序。比较器定义严格弱序，默认升序；begin 包含首元素，end 是不包含的尾后边界。',
    walkthrough: walk('a 初始为 {3,1,2}，sort(a.begin(),a.end()) 重排为 {1,2,3}；范围 for 按值读取排好序的三个元素，连续写出 123，最后换行。'),
    variations: [{ title: '用比较器降序排序', code: program('std::vector<int> a{3,1,2};\nstd::sort(a.begin(),a.end(),[](int x,int y){return x>y;});\nfor (int n:a) std::cout << n;\nstd::cout << "\\n";'), explanation: '比较器只在 x 应位于 y 之前时返回真，x==y 时仍为假，满足严格性的基本要求。', expected: '321' }],
    trace: ['输入的元素多重集合为 1、2、3，排序仅改变它们的位置。', '排序后按索引顺序为 1、2、3，输出循环因此形成 123。'],
    theory: ['std::sort 的比较次数具有 O(n log n) 量级保证；它不保证相等元素保持原顺序，需要时选 stable_sort。', '比较器若在 x==y 时返回真，或规则随调用改变，就破坏算法前提，不能依赖排序结果。'],
  },
  {
    overview: 'optional 在类型中区分“没有计数”和“计数为零”。value_or 适合给缺失值提供读取默认值；它返回值，不会因为读取而把默认值写入 optional。',
    walkthrough: walk('默认构造的 count 没有值，第一次 value_or(10) 返回 10；count=0 后它明确包含合法整数 0，第二次 value_or(10) 返回 0 而非默认值。'),
    variations: [{ title: '检查默认读取不填充状态', code: program('std::optional<int> count;\nstd::cout << count.value_or(10) << "\\n";\nstd::cout << count.has_value() << "\\n";'), explanation: '读取默认值后再检查状态，证明 value_or 不会改变缺失状态。', expected: '10\n0' }],
    trace: ['count 初始为空，第一次输出默认值 10。', '赋值 0 使 has_value 为真，第二次输出实际值 0。'],
    theory: ['空 optional 的 value() 会抛 bad_optional_access，而 * 解引用要求调用方保证有值；两种接口不能混为一谈。', '默认值必须符合业务语义；把所有缺失都映射为 0 会失去“未记录”与“确实为零”的区别。'],
  },
  {
    overview: '异常把失败传到能够处理它的层级。抛具体异常、按 const 引用捕获可保留动态类型并避免复制；catch 处应选择恢复、转换错误或明确终止。',
    walkthrough: walk('try 内构造并抛出 invalid_argument("bad input")；正常控制流中断，找到相同类型的 catch。e 以 const 引用绑定异常对象，e.what() 返回消息供 cout 输出，随后恢复到 catch 之后。'),
    variations: [{ title: '由参数验证触发异常', code: program('try { std::cout << checked(-1) << "\\n"; }\ncatch (const std::invalid_argument& e) { std::cout << e.what() << "\\n"; }', 'int checked(int n) { if(n<0) throw std::invalid_argument("negative"); return n; }'), explanation: '把失败来源移动到有明确前置条件的函数，调用层负责向用户反馈。', expected: 'negative' }],
    trace: ['throw 发生后，try 中没有正常返回值继续输出，控制权转入 catch。', 'e.what() 给出 bad input，输出后 catch 结束，main 正常完成。'],
    theory: ['按值捕获基类异常可能切掉派生类部分；按 const std::exception& 可用于统一保留多态读取。', '异常展开与 RAII 配合释放资源，但不自动撤销已经发生的业务修改；强异常保证需要额外设计。'],
  },
  {
    overview: '文件流通过状态位报告打开和读写失败，析构负责资源关闭。写教学文件只在独立目录进行；本例用内层作用域确保写流先关闭，再创建读流。',
    walkthrough: walk('内层构造 ofstream 以输出模式打开 lesson-data.txt，失败即 return 1；写入 learn 和换行后离开块，析构关闭写流。再构造 ifstream 并检查打开，getline 读取不含分隔换行的 learn，cout 输出它；原例没有检查写入、关闭和 getline 的具体结果。'),
    variations: [{ title: '补齐写入与读取状态检查', code: program('{\n  std::ofstream out("lesson-variant.txt");\n  if(!out) return 1;\n  out << "practice\\n";\n  out.close();\n  if(!out) return 1;\n}\nstd::ifstream in("lesson-variant.txt");\nstd::string line;\nif(!in || !std::getline(in,line)) return 1;\nstd::cout << line << "\\n";'), explanation: '显式 close 后检查延迟写入错误，并把 getline 成功作为使用文本的前提；文件名隔离到变体文件。', expected: 'practice' }],
    trace: ['成功打开后写入 learn\\n，内层结束保证写流生命周期先完成。', '读流从开头取一行，getline 去除换行，最终 cout 重新补换行输出 learn。'],
    theory: ['RAII 负责关闭，不等于验证关闭成功；析构阶段难以报告错误，关键写入可显式 close 并检查。', '流默认通过 failbit、badbit 等报告失败；可选择开启 exceptions，但必须保持一致的错误处理策略。'],
  },
  {
    overview: '迭代器定位容器元素，但其有效期取决于具体容器与修改操作。vector 删除后应使用 erase 的返回值或重新获取位置；旧迭代器看似还指向地址，也不能继续依赖。',
    walkthrough: walk('a 初始为 {1,2,3}；erase(a.begin()) 删除首元素，并把剩余元素向前移动。随后重新调用 a.begin() 得到当前有效首位置，解引用读取 2，没有复用删除前的迭代器。'),
    variations: [{ title: '用 erase 返回值继续遍历', code: program('std::vector<int> a{1,2,3};\nauto next=a.erase(a.begin());\nif(next!=a.end()) std::cout << *next << "\\n";\nstd::cout << a.size() << "\\n";'), explanation: 'erase 返回删除位置后继的有效迭代器；先与 end 比较，兼顾删除最后一个元素的情况。', expected: '2\n2' }],
    trace: ['删除索引 0 的 1 后，a 的有效元素变为 2、3，size 为 2。', '新的 begin 指向当前 2，解引用输出 2。'],
    theory: ['vector::erase 会使删除点及其后位置的迭代器和引用失效，包括原 end；失效范围与 map 等容器不同。', '解引用 begin 前必须确认非空；对空 vector，begin==end，不能把尾后位置当元素。'],
  },
  {
    overview: '可执行测试把期望值变成失败分支，验证空集合与普通集合的语义。求和算法使用加法单位元 0；测试应检查结果而不是仅观察进程是否崩溃。',
    walkthrough: walk('lambda sum 只读接收 vector 并 accumulate。条件先检查 sum({})!=0，再以短路或检查 sum({2,3})!=5；任一不符返回 1，只有两者都符合才输出 2 tests passed。'),
    variations: [{ title: '加入单元素与抵消测试', code: program('auto sum=[](const std::vector<int>& v){return std::accumulate(v.begin(),v.end(),0);};\nif(sum({})!=0) return 1;\nif(sum({7})!=7) return 1;\nif(sum({-2,2})!=0) return 1;\nstd::cout << "3 tests passed\\n";'), explanation: '增加单元素与正负抵消用例，避免只对某个固定输入碰巧正确。', expected: '3 tests passed' }],
    trace: ['空容器没有元素参与运算，accumulate 返回初值 0，第一项通过。', '普通容器依次累加 2 和 3 得到 5，第二项通过，最终打印成功信息。'],
    theory: ['短路或意味着第一项失败后第二项不会执行；测试框架可在需要时分别报告多个失败。', '有限测试不能替代范围证明；int 累加仍可能溢出，必须根据真实输入规模选择类型或受检算法。'],
  },
];

const additions = [
  {
    terms: [{ term: 'std::cout / stream insertion', explanation: 'cout 是标准输出流，<< 把右侧值格式化写入并返回同一流的引用，以便继续串接下一项。' }, { term: '\\n / std::endl', explanation: '\\n 表示换行字符，endl 还显式刷新；批量输出通常不需要每行强制刷新，流状态仍可能失败。' }],
    walkthrough: variantWalk(['初始化 int lessons=2，为输出提供具体数量。', '连续 << 依次写 Ada:、数字 2、空格和 lessons，再用 \\n 换行；流根据整数类型格式化，不需要 %d 占位符。']),
  },
  {
    terms: [{ term: 'auto / static type deduction', explanation: 'auto 从初始化表达式推断编译期类型，推断后不能任意改成其他类型；它不是运行期动态类型。' }, { term: 'list initialization / narrowing', explanation: 'int price{12} 使用花括号初始化，能拒绝把 12.5 等浮点常量窄化为 int 的写法。' }],
    walkthrough: variantWalk(['int price{12} 用列表初始化确定整数初值，若改成 12.5 会因窄化而不合法。', 'price+=3 在现有 12 上加 3，写回 int 15。', 'cout 插入 price 的当前值与换行，数值输出为 15。']),
  },
  {
    terms: [{ term: 'lvalue reference / 引用', explanation: 'int& alias=a 使 alias 成为 a 的别名，不另建整数对象；绑定后不能重新指向 b。' }, { term: 'assignment through reference', explanation: 'alias=b 读取 b 的值并赋给 a，之后改变 b 不会使 alias 跟随 b；引用身份与数值复制要分开。' }],
    walkthrough: variantWalk(['分别构造a=3、b=8两个独立int，后续std::swap交换它们的值；初始化不建立引用别名，也不会让改变a自动改变b。', 'alias 绑定 a，后续经 alias 读写都作用于 a。', 'alias=b 将数值 8 写到 a，不是把 alias 重新绑定到 b。', '只把 b 改为 9；a 与 alias 仍表示值 8 的对象。', '顺序输出 a、b、alias，得到 8,9,8，逗号由固定字符串提供。']),
  },
  {
    terms: [{ term: 'const reference / 只读引用', explanation: 'const auto& ref=name 不复制 string，只禁止经 ref 修改；原对象若从其他路径变化，ref 会读取变化后的内容。' }, { term: 'copy / value semantics', explanation: 'auto copy=name 不带 &，构造一份独立 std::string 副本，后续 name 赋值不改变 copy。' }],
    walkthrough: variantWalk(['name 是拥有文本 Ada 的 std::string 对象，后续允许修改它。', 'ref 以 const 引用绑定同一 name 对象，当前读取 Ada。', 'copy 按值复制 string 内容，独立保存 Ada。', '给原 name 赋 Lin；ref 仍绑定它，copy 仍是旧内容。', '先输出引用视图的 Lin，再输出副本 Ada，以两个换行分开。']),
  },
  {
    terms: [{ term: 'conditional operator / ?:', explanation: '条件为真选择第二操作数，为假选择第三操作数；只有选中的分支参与本次求值。' }, { term: 'inclusive comparison / >=', explanation: '>= 把 80 包在优秀区间内，79 在外；79、80、81 是测试阈值两侧和正好相等的三个代表。' }],
    walkthrough: variantWalk(['范围 for 从初始化列表依次取得 int score=79、80、81，左花括号开始每轮体。', '输出当前 score 与冒号，再选 >=80 对应的文字；79 为 other，80、81 为 excellent，每轮单独换行。', '右花括号结束循环体，尚有元素时进入下一轮；第三轮后返回 main 后续路径。']),
  },
  {
    terms: [{ term: 'range-for / iteration variable', explanation: '范围循环的 auto n 按值复制每个 int；auto& n 才将本轮变量绑定到容器元素。' }, { term: 'copy mutation / element mutation', explanation: '修改副本不会改变 values，只有对元素本身的引用写入才实现容器原地变换。' }],
    walkthrough: variantWalk(['values 构造为三个整数 1、2、3，自动管理它们的存储。', '每轮 n 是副本，n*=2 仅得到临时的 2、4、6，轮次结束副本销毁，容器未改。', '再次按值读取实际容器 1、2、3，连续输出，没有元素分隔符。', '在逐项输出1、2、3后补一个换行，使它们构成同一行123；字符之间没有自动空格，输出分隔符需由程序显式提供。']),
  },
  {
    terms: [{ term: 'string::at / bounds checking', explanation: 'at(index) 只允许有效元素索引，越界抛 std::out_of_range；本例 size 为 3，有效索引是 0、1、2。' }, { term: 'catch(const T&) / exception handler', explanation: '按 const 引用捕获指定类型的异常避免复制，不需要异常对象内容时可以省略参数名。' }],
    walkthrough: variantWalk(['std::string text拥有Ada三个字符，size为3；字符串对象负责存储生命周期，不等于借用外部字符数组的只读视图，后续修改可影响其迭代器有效性。', 'try 中先求 text.at(3)，它越界抛异常，尚未向 cout 插入字符，也未输出末尾换行。', 'catch 匹配 out_of_range，按引用捕获但省略名字，输出明确的 invalid index；处理后继续正常结束。']),
  },
  {
    terms: [{ term: 'vector::size / capacity', explanation: 'size 是已存在的有效元素数，capacity 是现有分配可容纳的元素数；不能对仅预留的容量直接下标写入。' }, { term: 'reserve / push_back', explanation: 'reserve(4) 请求至少四个元素的容量，不创建元素；push_back(6) 才在末尾构造元素并增加 size。' }],
    walkthrough: variantWalk(['默认构造空 vector<int>，size 为 0。', 'reserve(4) 准备至少四个 int 的存储空间，长度仍为 0，必要时可能分配失败并抛异常。', 'reserve只准备容量，没有创建可访问元素，所以size()仍为0；输出0验证容量与逻辑长度不同，不能因已分配容量便读取values[0]。', 'push_back(6) 创建第一个有效元素，size 变为 1。', '追加实际元素后size()返回1，证明push_back创建元素而reserve只准备容量；容量可能大于1，但可安全按下标访问的范围仍由size决定。']),
  },
  {
    terms: [{ term: 'map::find / end sentinel', explanation: 'find 查找键，缺失返回 end 尾后迭代器且不修改映射；必须判定非 end 才能读取成员。' }, { term: 'map::operator[] / value initialization', explanation: 'stock["book"] 缺失时插入键，并值初始化 int 为 0；读取下标可以产生修改副作用。' }],
    walkthrough: variantWalk(['构造 stock，唯一键 pen 对应 int 3，size 为 1。', '下标查询 book 未命中，插入 book→0，并返回这个值的引用；cout 因而输出 0。', 'size() 现在返回 2，证明 operator[] 的缺失读取发生插入。']),
  },
  {
    terms: [{ term: 'set / ordered uniqueness', explanation: 'set 按比较器保持唯一键，不保留重复元素；遍历顺序取比较顺序而非插入时间。' }, { term: 'insert return pair', explanation: 'insert(value) 返回迭代器与 bool 的 pair；second=true 表示确实新增，false 表示已有等价元素。' }],
    walkthrough: variantWalk(['初始化后的values含1、3两个实际元素，size为2；后续插入操作会在这份容器上修改顺序，不能假定旧迭代器在扩容后仍有效。', 'insert(3) 命中已有值，不新增；result.first 指向已有 3，result.second 为 false。', 'cout 默认将 bool false 输出为 0，再输出仍为 2 的 size。']),
  },
  {
    terms: [{ term: 'const reference parameter', explanation: 'const vector<int>& 只读借用容器，调用期间不复制全部元素；接收临时容器也只在调用期间使用。' }, { term: 'accumulate / initial value', explanation: 'accumulate(begin,end,0) 遍历 [begin,end)，从 int 初值 0 累加，空范围直接返回初值。' }],
    walkthrough: variantWalk(['{} 构造空临时 vector，total 的 accumulate 无元素可加，返回 0 后输出。', '{-2,2} 构造两个元素，累计状态从 0 到 -2 再到 0，返回并输出；每个临时 vector 在完整表达式结束后析构。'], 'total 的 const 引用参数不取得所有权；begin/end 给出左闭右开范围，accumulate 的初值 0 决定 int 结果与空输入的单位元。'),
  },
  {
    terms: [{ term: 'struct / public members', explanation: 'struct 默认字段和方法公开，既能组合 string 与 int，也能定义成员函数；与 class 的主要默认访问差异要明确。' }, { term: 'const member function', explanation: 'cost(int)const 承诺不经 this 修改普通字段，读取 price 并返回单价乘数量；const 不自动验证乘法范围。' }],
    walkthrough: variantWalk(['Item 声明公开 name、price 及 cost；cost 按值接收 quantity，返回 price*quantity，const 允许只读调用。', '聚合初始化 item，name 为 pen，price 为 3。', '读取 item.name，再调用 cost(2) 得到 3*2=6，输出 pen:6；计算函数本身不打印。']),
  },
  {
    terms: [{ term: 'class / encapsulation', explanation: 'class 默认 private，value 只能经类内操作修改；public 显式开放 add 与 get。' }, { term: 'instance state / const getter', explanation: 'counter 的 value 随该对象存活，连续 add 累积同一字段；get()const 返回副本而不修改状态。' }],
    walkthrough: variantWalk(['默认构造 counter，由类内成员初值建立 value=0。', '第一次 add 用前置 ++ 把 value 改为 1。', '第二次调用仍作用于同一个计数对象，把成员value从1改为2；状态由该实例保存，并不是每次调用都重新创建局部计数0。', 'get()const 只读返回 int 2，cout 输出 2。'], 'Counter 的 value 默认私有并初始化为 0；public add 修改状态，public get()const 返回当前值，类定义末尾的分号必需。'),
  },
  {
    terms: [{ term: 'RAII / destructor', explanation: '资源获取即初始化，把释放责任绑定到对象生命周期，析构器在正常块退出及常规异常展开时执行。' }, { term: 'stack unwinding / catch', explanation: 'throw 搜索处理器时先销毁离开的作用域中已构造对象，再进入 catch；不会从 throw 后继续正常执行。' }],
    walkthrough: variantWalk(['try开启异常保护范围，后续块内抛出的匹配异常会转到catch；正常进入try不会自动报错，也不会把异常变成普通返回值。', '构造局部Guard对象guard，资源生命周期从这里开始；离开其作用域时才调用析构器，包含正常退出和后续抛异常展开栈的路径。', '通过标准输出流写入 work 与换行，此时 guard 仍处于生命周期内。', '构造 runtime_error("stop") 并 throw，中断 try 正常路径，开始展开。', '离开 try 前 guard 析构输出 release；再进入 catch 按 const 引用捕获，输出 caught。'], 'Guard 的 ~Guard() 在生命周期结束时输出 release 模拟清理；没有手工 delete，本对象是自动局部对象。'),
  },
  {
    terms: [{ term: 'unique_ptr / exclusive ownership', explanation: 'unique_ptr 独占动态对象，不能复制所有权，可以移动；当前拥有者析构时自动删除对象。' }, { term: 'std::move / moved-from state', explanation: 'std::move 允许目标调用移动操作；unique_ptr 移动后源为空，本例先后把所有权从 a 交给 b 再交回 a。' }],
    walkthrough: variantWalk(['make_unique<int>(3) 创建动态 int 3，a 成为唯一拥有者。', '用 std::move(a) 移动构造 b，b 拥有资源，a 为 nullptr。', 'std::move使unique_ptr的移动赋值转移独占拥有权，从b交给a；b随后为空，不能继续解引用，原资源仍由a负责最终释放。', '只解引用有效的 a 得到 3，再检查 b==nullptr 输出 1；入口结束由 a 单次释放资源。']),
  },
  {
    terms: [{ term: 'shared_ptr / reference count', explanation: 'shared_ptr 复制会增加强拥有计数，最后一个强拥有者释放时销毁对象；use_count 报告当前强计数。' }, { term: 'weak_ptr / expired / reset', explanation: 'weak_ptr 只观察不延长对象生命；owner.reset 释放强拥有权，expired 检测是否已无强拥有者。' }],
    walkthrough: variantWalk(['make_shared 创建 int 3 与控制块，owner 强拥有计数为 1。', 'observer 记录同一控制块的弱引用，不增加强拥有计数。', 'use_count返回当前共同拥有该对象的shared_ptr数量1，weak_ptr不增加此计数；它是此时的观察值，不应在并发代码中作为业务同步保证。', 'owner.reset() 使唯一强拥有者为空，动态 int 被销毁；弱控制信息仍可供 observer 查询。', 'expired() 返回 true，因为已无强拥有者，默认 bool 输出为 1。']),
  },
  {
    terms: [{ term: 'template / instantiation', explanation: 'template<class T> 定义按类型复用的函数结构，调用时从实参推断 T 并检查函数体操作。' }, { term: 'operator+ / type requirements', explanation: 'twice 要求 T 支持 value+value 并可返回 T；int 表示加法，string 表示文本连接，语义由类型决定。' }],
    walkthrough: variantWalk(['std::string{"Ada"} 构造 string 实参，推断 T=std::string；twice 按值接收它并连接 Ada+Ada，返回 AdaAda 供 cout 输出。'], 'twice 模板以 T 同时约束输入和返回；value+value 必须对实际 T 有效，本变体实例化成 string 连接而不是整数加法。'),
  },
  {
    terms: [{ term: 'lambda capture / value capture', explanation: '[factor] 保存创建时副本，后续外部改变不影响它；闭包对象保有自己的环境。' }, { term: 'reference capture / lifetime', explanation: '[&factor] 借用原对象，调用时观察最新值，但闭包使用不能超过 factor 的生命周期。' }],
    walkthrough: variantWalk(['factor 初始为 3，在 main 整个后续范围内保持存活。', '[&factor] 捕获原对象的引用，scale 接受 int n，返回调用时 factor*n；尚未执行乘法。', '外部 factor 更新为 9，闭包没有缓存旧值 3。', 'scale(4) 通过引用读取 9，返回 36，cout 输出它。']),
  },
  {
    terms: [{ term: 'iterator range / [begin,end)', explanation: 'sort 使用包含首位、不包含尾后位的迭代器范围，end 不是可解引用元素。' }, { term: 'strict weak ordering / comparator', explanation: 'x>y 定义较大元素在前，对相等值返回 false；比较器需要一致且满足严格弱序，不能写成 x>=y。' }],
    walkthrough: variantWalk(['容器a初始按3、1、2保存三个整数，后续排序在这份容器内调整顺序；不能把排序后的输出误认为初始化本来就按降序。', 'sort 对完整范围原地排序，Lambda 无捕获，按值接收 x、y 并在 x>y 时返回 true，得到降序 3、2、1。', '范围 for 按值读取排序后的元素，依次写出 3、2、1。', '三个值已按降序逐个输出且没有分隔空格，再追加换行结束这一行321；输出本身不再次排序，也不在数字间自动加入逗号。']),
  },
  {
    terms: [{ term: 'optional / disengaged state', explanation: 'optional<int> 默认构造为空，不等于拥有一个 0；类型把缺失与合法零值分开。' }, { term: 'value_or / has_value', explanation: 'value_or(10) 返回实际值或备用副本，不改变状态；has_value 返回 bool 说明对象是否包含值。' }],
    walkthrough: variantWalk(['默认构造std::optional<int> count时处于未包含值状态，不等于含整数0；读取前应has_value或使用value_or等明确默认策略。', 'value_or(10) 因缺失返回备用 10，cout 输出 10；count 仍为空。', 'has_value() 返回 false，默认格式输出 0，证明默认读取未填入值。']),
  },
  {
    terms: [{ term: 'throw / exception propagation', explanation: 'throw 创建或抛出异常并中断当前正常路径，寻找类型匹配的处理器；失败不需要伪装成正常数值。' }, { term: 'std::invalid_argument / what', explanation: 'invalid_argument 表达非法参数，what() 返回描述字符串；以 const 引用捕获保留异常对象并避免复制。' }],
    walkthrough: variantWalk(['try 先调用 checked(-1)，负值检查抛异常，因而 cout 没有收到正常返回数值或末尾换行。', 'catch 接收 invalid_argument 的 const 引用，e.what() 读取 negative，cout 给出错误反馈后继续结束。'], 'checked 按值接收 n；n<0 时 throw invalid_argument("negative")，否则 return n；成功值与失败通道明确分开。'),
  },
  {
    terms: [{ term: 'fstream state / operator bool', explanation: '文件流状态表示打开和读写是否成功，!stream 识别失败状态；默认不对每种 I/O 失败自动抛异常。' }, { term: 'close / getline / RAII', explanation: '显式 close 后可检查延迟写入失败；getline 返回流引用，便于检查是否实际读到行，析构则负责最终资源关闭。' }],
    walkthrough: variantWalk(['左大括号建立内层作用域，写流在离开该作用域时析构关闭，使后续读取发生在写入和关闭之后；括号本身不执行任何文件I/O。', 'ofstream 默认以输出模式打开 lesson-variant.txt，通常创建或截断教学文件。', '打开失败则 return 1，自动对象按作用域规则清理。', '写 practice 和换行到流；实际错误可能延迟到刷新或关闭时报告。', '显式 close 完成刷新与关闭，返回 void，结果保存在流状态中。', 'close后再次用!out检查流失败标志，因为关闭时刷新缓冲也可能失败；只检查最初open成功不能证明全部文件内容已可靠写完。', '结束写入块，out 析构；它已显式关闭，不再需要保持打开。', '构造 ifstream 以输入模式重新打开同一路径。', '建立空 std::string line，getline 将在成功时写入读取内容。', '先检查输入流，再尝试 getline；|| 短路，任一失败返回 1，成功行不含分隔换行。', '输出读到的 practice 并补一个换行；main 结束时 in 自动关闭。']),
  },
  {
    terms: [{ term: 'iterator invalidation / erase', explanation: 'vector 删除会使删除点及其后迭代器与引用失效，旧地址看似可用也不能继续依赖。' }, { term: 'erase return iterator / end', explanation: 'erase 返回删除位置之后的有效迭代器；若没有后继则返回 end，应先检查再解引用。' }],
    walkthrough: variantWalk(['构造 vector<int> a，三个有效元素按顺序是 1、2、3。', 'erase(begin) 删除 1，元素变为 2、3，返回指向新首元素 2 的有效 next。', 'next!=end 为真，才解引用输出 2；若删除的是唯一元素，这个分支会跳过。', '执行erase后容器逻辑大小降为2，size()读取这个数量并输出；它不同于capacity，删除元素通常不要求立即收缩已分配容量。']),
  },
  {
    terms: [{ term: 'explicit test / exit status', explanation: '测试用 if 对比结果，失败返回 1，成功消息位于所有检查之后；不会因为 assert 被禁用而跳过检查。' }, { term: 'boundary partition / identity', explanation: '空容器、单元素与正负抵消代表不同输入结构，分别检验加法单位元、原值保留和累计符号处理。' }],
    walkthrough: variantWalk(['sum 是无捕获 Lambda，const 引用借用 vector，以 accumulate 的 int 初值 0 计算和。', '空容器应返回 0，否则 return 1；正常时继续下一项。', '单元素 7 应返回 7，防止恒定返回 0 的错误实现通过。', '两元素 -2、2 依次累加应归零，验证符号与累积路径。', '全部检查通过才输出 3 tests passed，随后 main 正常返回 0。']),
  },
];

export default guides.map((guide, index) => ({
  ...guide,
  terms: additions[index].terms,
  variations: guide.variations.map((variation) => ({ ...variation, walkthrough: additions[index].walkthrough })),
})) satisfies TopicGuide[];

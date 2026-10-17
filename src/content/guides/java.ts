import type { TopicGuide } from '../types';

const program = (body: string, helpers = '') => `import java.util.*;\nimport java.util.stream.*;\nimport java.nio.file.*;\nimport java.util.concurrent.*;\npublic class Main {\n${helpers}\npublic static void main(String[] args) throws Exception {\n${body}\n}\n}\n`;

const walk = (lines: string[], helpers: string[] = []): TopicGuide['walkthrough'] => {
  const main = 6 + Math.max(1, helpers.length);
  return [
    { from: 1, to: 4, explanation: '四个 import 引入工具集合、Stream、文件路径与并发包中的类型名，供后文直接写 List、Path、CompletableFuture 等；通配符不会自动引入子包，也不会运行库代码。' },
    { from: 5, to: 5, explanation: 'public class Main 声明公开顶层类，源文件应保存为 Main.java；左花括号开启类体，静态辅助成员和 main 都属于这个类。' },
    ...helpers.map((explanation, index) => ({ from: 6 + index, to: 6 + index, explanation })),
    { from: main, to: main, explanation: 'public static void main(String[] args) 是入口：public 允许启动器访问，static 无需先创建 Main，void 不返回值，args 接收命令行参数。throws Exception 将未处理的受检异常交给调用环境，不代表失败已被恢复。' },
    ...lines.map((explanation, index) => ({ from: main + 1 + index, to: main + 1 + index, explanation })),
    { from: main + 1 + lines.length, to: main + 2 + lines.length, explanation: '两个右花括号依次关闭 main 与 Main 类。正常到达入口末尾时本例完成；异常若未捕获，则沿调用栈传播并导致失败退出。' },
  ];
};

const guides = [
  {
    overview: 'Java 控制台程序通过约定的静态 main 入口启动，用 System.out.println 输出一行。适合练习、命令行与简单报表；编译保存的公开类名、文件名与启动类名需要一致。',
    walkthrough: walk(['System.out 是标准输出 PrintStream，println 接收字符串 Hello, Java!，在文字后附加平台行结束符；分号结束调用，不会额外打印返回值。']),
    variations: [{ title: '组合变量生成一行输出', code: program('String name="Ada";\nint lessons=2;\nSystem.out.println(name+": "+lessons+" lessons");'), explanation: '用字符串拼接把变量转为文字，仍由一次 println 添加行结束符；保存为 Main.java 后编译运行。', expected: 'Ada: 2 lessons' }],
    trace: ['启动器找到 Main.main，args 可以为空数组，本例不读取它。', 'println 输出 Hello, Java! 并换行，随后 main 正常返回。'],
    theory: ['javac 将源代码编译为 JVM 字节码，java 启动器加载类并调用入口；文件名约束与运行时对象是不同层次。', 'println 与 print 的区别是末尾行结束符；跨平台测试输出时通常需要统一 CRLF/LF，而不改动实际文本内容。'],
  },
  {
    overview: 'var 只用于能从初始化表达式确定类型的局部变量，推断结果仍是静态类型。适合右侧类型已清楚的声明；缺少初始化、需要接受不同类型的场景不能靠 var 解决。',
    walkthrough: walk(['初始化表达式 12 的类型是 int，编译器把 price 推断为 int；price+=3 写回 15，println 打印这个整数。整个程序没有在运行时重新决定 price 的类型。']),
    variations: [{ title: '推断浮点局部类型', code: program('var price=12.5;\nprice+=0.5;\nSystem.out.println(price);'), explanation: '把初始化字面量改成 double，price 的静态类型随之变成 double，后续运算与输出按该类型进行。', expected: '13.0' }],
    trace: ['编译期确定 price 为 int，运行期将它初始化为 12。', '复合赋值更新为 15，println 输出 15；再赋给它字符串会编译失败。'],
    theory: ['Java 的局部变量类型推断从 Java 10 提供；var 不能替代普通方法参数或返回类型声明。', '复合赋值包含隐式转换规则，与简单写成 x=x+y 不总是完全相同；窄类型数值代码需特别审查。'],
  },
  {
    overview: '数值运算先按操作数类型求值，再考虑赋值或输出。整数除法适合整份计数，double 除法表达近似小数；把整数结果交给 double 并不能恢复被截掉的小数。',
    walkthrough: walk(['第一处 7/2 的两个操作数是 int，因此得到 3；第二处 7/2.0 中 2.0 是 double，7 经数值提升后计算为 3.5。两个 println 分别输出各自结果。']),
    variations: [{ title: '比较转换发生的时机', code: program('double first=7/2;\ndouble second=(double)7/2;\nSystem.out.println(first);\nSystem.out.println(second);'), explanation: 'first 先执行整数除法再扩大，second 在除法前转换一个操作数。', expected: '3.0\n3.5' }],
    trace: ['7/2 向零截断小数，第一行写出 3。', '7/2.0 采用浮点计算，第二行写出 3.5。'],
    theory: ['整数除以零会抛 ArithmeticException；浮点除零则遵守 IEEE 754 规则，可能产生 Infinity 或 NaN。', 'Java int 溢出按固定宽度环绕；需要检测可使用 Math.addExact 等受检方法，金额的十进制精确性应另选表示。'],
  },
  {
    overview: 'String.equals 比较文本内容，== 比较引用是否指向同一对象。用户输入、解析结果与动态拼接的文本应按内容比较，不能依赖常量池中的偶然共享。',
    walkthrough: walk(['new String("Ada") 创建具有同样内容的新 String 对象；name.equals("Ada") 逐内容判断相等，结果为 boolean true，println 输出 true。这里没有比较引用身份。']),
    variations: [{ title: '同时观察身份与内容', code: program('String name=new String("Ada");\nSystem.out.println(name=="Ada");\nSystem.out.println(name.equals("Ada"));\nSystem.out.println("Ada".equals((String)null));'), explanation: '显式 new 保证身份不同但内容相同；把非空字面量放在 equals 左侧还能安全比较 null。', expected: 'false\ntrue\nfalse' }],
    trace: ['name 指向新对象，其中字符内容是 Ada。', 'equals 接收另一个相同内容的字符串，返回 true，标准输出为 true。'],
    theory: ['String 不可变并允许驻留，但内容相同不保证所有构造路径都返回同一引用。', '调用 null.equals 会抛 NullPointerException；可用已知非空值的 equals 或 Objects.equals 明确处理缺失。'],
  },
  {
    overview: 'Java 条件必须产生 boolean，三元表达式用于从两个值中选择一个。业务分界要同时验证低于、等于和高于阈值，避免把 >= 意外写成 >。',
    walkthrough: walk(['score 初始化为 80；score>=80 的类型是 boolean，结果 true，所以 ?: 选择 "excellent"。println 只输出选中的字符串并换行，不执行另一分支。']),
    variations: [{ title: '一次覆盖成绩边界', code: program('for(int score:new int[]{79,80,81}) {\n  System.out.println(score+":"+(score>=80?"excellent":"other"));\n}'), explanation: '保留相同规则，用相邻输入观察边界归属；79 走 other，80 与 81 都走 excellent。', expected: '79:other\n80:excellent\n81:excellent' }],
    trace: ['读取 score=80，比较等于阈值，得到 true。', '选择 excellent 传给 println，输出一行 excellent。'],
    theory: ['Java 不把整数隐式转换为 boolean，所以 if(1) 不能编译；但 boolean 变量的赋值表达式仍可能误写在条件中。', '条件分支可以用于验证前置条件；对分数还应按业务需要检查合法范围，阈值判断本身不会拒绝负数或超上限值。'],
  },
  {
    overview: 'for 适合遍历一个明确整数区间，初始化、继续条件和更新共同决定循环次数。total 需要从加法单位元开始；n 在循环局部声明，减少状态泄露。',
    walkthrough: walk(['total 初始为 0；n 从 1 开始，每轮先比较 n<=3，执行 total+=n，再 n++。循环完成后 total 为 6，println 输出它；循环变量 n 已离开自己的作用域。']),
    variations: [{ title: '排除上界时观察少一次累加', code: program('int total=0;\nfor(int n=1;n<3;n++) total+=n;\nSystem.out.println(total);'), explanation: '仅把 <= 改成 <，区间从 1、2、3 变成 1、2，用输出证明上界语义。', expected: '3' }],
    trace: ['n=1 后 total=1，n=2 后 total=3。', 'n=3 后 total=6，更新至 n=4 时条件为假，退出并输出 6。'],
    theory: ['循环不变量“total 是已处理元素之和”可以分别验证初始化、每轮保持和退出结论。', '较大整数累加可能溢出；换成 long 可扩大范围，但不替代对最大输入和终止条件的分析。'],
  },
  {
    overview: '数组适合长度已知、同类型的连续索引数据，length 是字段而非方法。有效索引是 0 到 length-1；空数组与越界必须显式纳入接口设计。',
    walkthrough: walk(['values 创建固定长度 3 的 int 数组，元素为 2、4、6。values.length 输出 3；length-1 得到索引 2，访问末元素得到 6。运行时会对数组访问做边界检查。']),
    variations: [{ title: '在读取末元素前处理空数组', code: program('int[] values={};\nif(values.length==0) System.out.println("empty");\nelse System.out.println(values[values.length-1]);'), explanation: '用空数组验证不能无条件访问 length-1；空输入走明确分支，不产生负索引。', expected: 'empty' }],
    trace: ['初始化后 length=3，第一行输出 3。', '末索引为 2，values[2]=6，第二行输出 6。'],
    theory: ['数组长度创建后固定，动态增加元素需要新数组或 List 等集合；数组越界不会自动扩容。', '多维 Java 数组是数组的数组，行长度可不同；泛型容器与数组的类型规则也不同，不能按 C 连续矩阵模型直接推断。'],
  },
  {
    overview: 'ArrayList 用动态列表承载可增长数据，泛型约束元素类型，size() 给出当前数量。List.of 生成不可修改列表；要追加时可用它初始化一个新的可变 ArrayList。',
    walkthrough: walk(['List.of(2,4) 创建两个元素的只读列表，ArrayList 构造器把它们复制到可变容器 values。泛型 Integer 让 add(6) 接受装箱整数并把 size 从 2 改成 3，最后输出 3。']),
    variations: [{ title: '复制后修改不影响源列表', code: program('List<Integer> source=List.of(2,4);\nvar values=new ArrayList<Integer>(source);\nvalues.add(6);\nSystem.out.println(source.size());\nSystem.out.println(values.size());'), explanation: '保留源列表引用，比较原集合与副本的大小；追加发生在 ArrayList 内。', expected: '2\n3' }],
    trace: ['构造可变副本后 values 含 [2,4]，size=2。', 'add(6) 后列表为 [2,4,6]，输出 size=3。'],
    theory: ['泛型不能直接使用原始类型 int，Integer 装箱提供对象表示；拆箱 null 会抛异常。', 'ArrayList 尾追加均摊 O(1)，中间插入或删除需要移动元素；初始容量与当前 size 是不同指标。'],
  },
  {
    overview: 'Map 将唯一键映射到值，getOrDefault 对缺失键提供读取默认值。库存为 0 与没有这个商品是不同事实；默认读取不会增加键，新增或累计应使用明确的修改 API。',
    walkthrough: walk(['创建空 HashMap，再 put("pen",3)，大小变为 1。book 缺失，getOrDefault("book",0) 返回 0，但不插入 book，因此随后 size() 仍输出 1。']),
    variations: [{ title: '比较读取默认值与实际插入', code: program('var stock=new HashMap<String,Integer>();\nstock.put("pen",3);\nSystem.out.println(stock.getOrDefault("book",0));\nstock.putIfAbsent("book",0);\nSystem.out.println(stock.size());'), explanation: '显式 putIfAbsent 才把缺失商品加入映射，清楚区分查询和修改。', expected: '0\n2' }],
    trace: ['put 后只有 pen→3，映射大小是 1。', '查询 book 得到默认 0，不改变键集合，最后输出 0 和 1。'],
    theory: ['HashMap 一般提供平均 O(1) 查找，不保证遍历顺序；依赖顺序时应选合适实现。', '若允许键映射到 null，getOrDefault 对已存在且值为 null 的键返回 null；不能将它无条件拆箱为 int。'],
  },
  {
    overview: 'Set 用于唯一性，TreeSet 进一步按排序规则组织数据。HashSet 不承诺输出顺序；需要稳定有序报表时要明确选择 TreeSet 或单独排序。',
    walkthrough: walk(['List.of(3,1,3) 含重复 3；TreeSet 构造时去重并按自然升序保留 1、3。println 调用集合的字符串表示，输出带括号与逗号的 [1, 3]。']),
    variations: [{ title: '验证重复添加没有新增', code: program('var unique=new TreeSet<>(List.of(3,1,3));\nSystem.out.println(unique.add(3));\nSystem.out.println(unique.add(2));\nSystem.out.println(unique);'), explanation: 'add 返回是否新增，重复 3 返回 false，新增 2 返回 true 并按顺序进入集合。', expected: 'false\ntrue\n[1, 2, 3]' }],
    trace: ['读取 3 后集合为 [3]，插入 1 后为 [1,3]，再次插入 3 不改变集合。', 'println 格式化最终两个元素，得到 [1, 3]。'],
    theory: ['TreeSet 的比较器若将两个不同对象比较为 0，它们会被视为同一集合元素；比较规则要与业务唯一性一致。', '哈希集合依赖 equals/hashCode 契约，有序集合依赖比较顺序；可变字段参与这些规则时，修改元素会破坏查找前提。'],
  },
  {
    overview: '方法用类型化参数和返回值隔离计算。Java 始终按值传递：基本类型传数值，对象参数传引用值的副本；重绑局部形参不会改变调用方变量。',
    walkthrough: walk(['main 调用静态 add(2,3)，拿到返回的 int 5 后交给 println；不需要创建 Main 对象。'], ['static int add(int a,int b) 定义加法方法；a、b 是实参值的局部副本，return a+b 返回和并结束调用。']),
    variations: [{ title: '用数组证明引用值也是按值复制', code: program('int[] values={3};\nchange(values);\nSystem.out.println(values[0]);', 'static void change(int[] values){ values[0]=4; values=new int[]{9}; }'), explanation: '先经共享的数组对象写入 4，再把局部参数重绑到新数组；调用者仍指向旧数组，所以看到 4。', expected: '4' }],
    trace: ['add 调用创建形参 a=2、b=3，方法体求和为 5。', '返回到 main 后 println 输出 5，该次调用的局部参数随栈帧结束消失。'],
    theory: ['对象状态修改能被调用方观察到，因为引用副本指向同一对象；这不等于语言提供了按引用传参。', '方法签名不能表达所有语义前提，int 加法是否允许溢出、是否接受负数等应在契约与测试中明确。'],
  },
  {
    overview: 'parseInt 把严格十进制整数文本转为 int，格式或范围失败抛 NumberFormatException。适合输入边界验证；解析成功之后仍需检查年龄、数量等业务允许范围。',
    walkthrough: walk(['try 中 Integer.parseInt("bad") 无法解析，立刻抛异常而不是返回 0；catch 捕获 NumberFormatException，输出 invalid integer，随后程序正常继续结束。']),
    variations: [{ title: '区分解析成功与业务无效', code: program('try {\n  int count=Integer.parseInt("-2");\n  if(count<0) System.out.println("negative count");\n  else System.out.println(count);\n} catch(NumberFormatException e) { System.out.println("invalid integer"); }'), explanation: '-2 是合法 int 文本，但不满足非负数量要求，走显式业务检查，而不是解析异常分支。', expected: 'negative count' }],
    trace: ['parseInt 读到 b 时无法组成十进制整数，正常求值流程被打断。', '匹配到 catch 后打印 invalid integer，没有可用的解析结果被当作零继续计算。'],
    theory: ['Integer.parseInt 不自动忽略首尾空白；是否先 strip 应根据输入协议决定，不能无条件掩盖格式问题。', '仅捕获预期异常可以保留其他缺陷的诊断；广泛 catch(Exception) 后静默返回 0 会混淆失败与合法值。'],
  },
  {
    overview: '实例字段为每个对象保存独立状态，类方法封装状态变更。static 字段则属于类；计数器若需要彼此独立，就不能把 value 随意改成 static。',
    walkthrough: walk(['new Counter() 创建 value=0 的对象，c.add() 将该对象字段加到 1。Main 作为包围类可以访问这里嵌套类的 private 字段，因此 c.value 可编译；一般外部类仍应通过公开访问方法读取。'], ['static class Counter 是不依赖 Main 实例的嵌套类；private int value=0 为每个 Counter 保存独立字段，add() 更新当前实例的 value。']),
    variations: [{ title: '两个实例状态互不共享', code: program('Counter a=new Counter();\nCounter b=new Counter();\na.add();\nSystem.out.println(a.get());\nSystem.out.println(b.get());', 'static class Counter { private int value; void add(){value++;} int get(){return value;} }'), explanation: '建立第二个实例并加入 getter；只修改 a，b 的默认实例字段仍为 0。', expected: '1\n0' }],
    trace: ['构造 c 后其 value=0，add 作用于同一个对象，更新为 1。', '读取 c.value 得到 1 并打印，没有共享全局计数器。'],
    theory: ['实例字段有默认值，但局部变量仍需明确赋值后才能读取；二者初始化规则不同。', '封装应围绕有效状态与操作设计；真实计数器若跨线程使用，需要原子操作或同步，而不只是 private。'],
  },
  {
    overview: '接口定义可替换行为，调用方依赖契约而非具体实现。只有一个抽象方法的函数式接口可以用 Lambda 实现，适合格式化策略、回调与小型业务规则。',
    walkthrough: walk(['Formatter f 的实际实现由 Lambda s->s.toUpperCase(Locale.ROOT) 提供；调用 f.format("ada") 将参数绑定到 s，返回 ADA，再打印。Locale.ROOT 明确采用不依赖用户区域设置的转换策略。'], ['Formatter 声明一个抽象方法 String format(String text)，参数和返回类型使它成为可由 Lambda 实现的函数式接口。']),
    variations: [{ title: '更换策略而不改调用方式', code: program('Formatter f=s->"["+s+"]";\nSystem.out.println(f.format("ada"));', 'interface Formatter { String format(String text); }'), explanation: '将实现替换为包裹方括号，调用方仍只认识 Formatter.format。', expected: '[ada]' }],
    trace: ['将 Lambda 实例赋给接口变量 f，建立可调用的格式化行为。', '传入 ada 后执行大写转换并返回 ADA，println 输出返回值。'],
    theory: ['多态把“调用什么行为”与“具体怎样实现”分开，便于替换实现和注入测试替身。', '大小写转换受 locale 和 Unicode 规则影响，字符数量不一定保持不变；标识符规范化应明确规则。'],
  },
  {
    overview: 'record 适合按组件内容表达数据值，自动生成构造器、访问器、equals/hashCode 和文本表示。组件引用不可重新绑定，但被引用对象不因此深度不可变。',
    walkthrough: walk(['在 main 内声明局部 record Item，组件为 String name 与 int price；组件名成为访问器 name()、price()。局部 record 需要支持 record 的 Java 版本。', '分别构造两个 Item("pen",3)；它们不是同一实例，但生成的 equals 比较同一 record 类型的组件内容，所以返回 true。']),
    variations: [{ title: '改变一个组件后比较', code: program('record Item(String name,int price){}\nItem first=new Item("pen",3);\nItem second=new Item("pen",4);\nSystem.out.println(first.equals(second));\nSystem.out.println(first.price());'), explanation: '只改变价格，equals 即为 false；price() 是生成的组件访问器。', expected: 'false\n3' }],
    trace: ['局部声明确定 Item 的两个组件，随后生成两个内容相同的实例。', 'equals 对 name 与 price 的比较都相等，打印 true。'],
    theory: ['record 在 Java 16 成为正式特性；本路线的 Stream.toList 也要求相应的新版本工具链。', 'record 若包含 List 等可变对象，只保存引用；需要稳定值语义时应在构造边界进行防御性复制。'],
  },
  {
    overview: '继承允许以父类型引用不同子类型，重写实例方法提供运行时行为。@Override 让编译器确认确实重写了继承成员，适合尽早发现拼写或签名错误。',
    walkthrough: walk(['a 的声明类型是 Animal，实际对象是 Cat；调用 a.sound() 动态派发到 Cat 的实现，得到 meow，println 输出它。'], ['Animal 定义实例方法 sound()，默认返回问号；static 嵌套类不需要 Main 实例。', 'Cat extends Animal 建立继承关系，@Override 标注同签名重写，sound 返回 meow 替换父类行为。']),
    variations: [{ title: '同一个父类型容器调用不同实现', code: program('Animal[] animals={new Animal(),new Cat()};\nfor(Animal animal:animals) System.out.println(animal.sound());', 'static class Animal { String sound(){return "?";} }\nstatic class Cat extends Animal { @Override String sound(){return "meow";} }'), explanation: '循环变量始终是 Animal，实际方法仍由每个对象的动态类型决定。', expected: '?\nmeow' }],
    trace: ['new Cat() 构造子类对象并赋给父类型变量 a，没有把对象变成 Animal 实例。', 'a.sound() 选择 Cat.sound，返回 meow，输出一行。'],
    theory: ['静态方法隐藏与实例方法重写不同；动态派发针对可重写的实例行为，不适用于所有成员。', '继承应满足可替换性，子类不应随意收紧父类承诺的合法输入或破坏返回语义；组合通常更适合纯策略替换。'],
  },
  {
    overview: '泛型方法保留输入集合元素类型与返回值的关系，避免调用方不安全转换。first 的业务契约必须定义空集合行为；本例选择抛出明确异常。',
    walkthrough: walk(['List.of("Ada","Lin") 使 T 推断为 String；first 返回首元素 Ada，println 输出它。调用方无需把 Object 强转成 String。'], ['<T> 声明方法级类型参数；List<T> 和返回类型 T 建立关系。先 isEmpty 检查，空列表抛 IllegalArgumentException；非空才 get(0)。']),
    variations: [{ title: '同一方法用于整数列表', code: program('Integer value=first(List.of(7,9));\nSystem.out.println(value);\ntry { first(List.<Integer>of()); }\ncatch(IllegalArgumentException e) { System.out.println(e.getMessage()); }', 'static <T> T first(List<T> values){if(values.isEmpty())throw new IllegalArgumentException("empty");return values.get(0);}'), explanation: 'T 改推断为 Integer，并显式验证空列表失败路径。', expected: '7\nempty' }],
    trace: ['列表不为空，isEmpty 为 false，不抛异常。', 'get(0) 得到 String Ada，作为 T 返回后输出 Ada。'],
    theory: ['Java 泛型主要通过类型擦除实现，类型参数不能直接用于 new T()；编译期类型关系不等于保留全部运行期类型实参。', '本方法未检查 null 列表，传 null 会抛 NullPointerException；是否接受 null 应作为独立契约明确。'],
  },
  {
    overview: 'Stream 用惰性流水线组合筛选和变换，终端操作驱动计算。适合从集合派生结果；Stream 本身通常只消费一次，重新计算应从源重新创建。',
    walkthrough: walk(['List.of(1,2,3,4).stream() 建立流；filter 保留 n%2==0 的 2、4，map 把它们变成 4、16，toList 触发遍历并收集结果，println 输出 [4, 16]。']),
    variations: [{ title: '将平方列表归约为和', code: program('int total=List.of(1,2,3,4).stream()\n  .filter(n->n%2==0)\n  .mapToInt(n->n*n)\n  .sum();\nSystem.out.println(total);'), explanation: '改用原始 int 流和 sum 作为终端操作，仍只处理筛选后的两个值。', expected: '20' }],
    trace: ['源元素 1、3 被 filter 丢弃；2 通过后映射为 4，4 通过后映射为 16。', 'toList 收集两个结果形成 [4,16]，格式化输出 [4, 16]。'],
    theory: ['中间操作惰性不代表所有操作都可即时逐个输出，sorted 等有状态操作可能需要先收集数据。', 'Stream.toList 返回不可修改列表；若需要修改应显式收集到 ArrayList，且不应在流水线中随意修改源集合。'],
  },
  {
    overview: 'Optional 在返回类型中表达可能缺失，比不说明含义的 null 更明确。orElse 读取默认值而不改变 Optional；默认值是否合理需要由业务决定。',
    walkthrough: walk(['Optional<Integer> count=Optional.empty() 明确没有整数；count.orElse(10) 返回备用值 10，println 输出 10。count 自身仍为空，没有自动填入 10。']),
    variations: [{ title: '有值的零不使用默认值', code: program('Optional<Integer> count=Optional.of(0);\nSystem.out.println(count.orElse(10));\nSystem.out.println(Optional.<Integer>empty().isPresent());'), explanation: '将包含整数 0 的 Optional 与 empty 并排展示：前者保留真实零值，后者才使用默认值，说明存在状态不等于数值是否为零。', expected: '0\nfalse' }],
    trace: ['count 初始状态 empty，不包含可供 get 的元素。', 'orElse 选择备用 10 并输出；不调用会因缺失抛异常的 get。'],
    theory: ['orElse 的实参会先求值，即使 Optional 有值也可能执行昂贵计算；需要惰性备用值时用 orElseGet。', 'Optional.of 不接受 null，ofNullable 可把 null 转成空状态；不要让 Optional 对象自身再用 null 表示缺失。'],
  },
  {
    overview: 'try-with-resources 自动调用 AutoCloseable.close，适合读取器、文件和数据库资源。它覆盖正常与异常退出的清理，但不会自动恢复读取失败或验证业务内容。',
    walkthrough: walk(['StringReader 提供内存文本 learn\\npractice，BufferedReader 包装成按行读取器。try 资源声明绑定 reader；readLine 读取首行 learn 并去掉换行，println 输出。离开 try 时自动关闭 reader，包括发生异常的路径。']),
    variations: [{ title: '读取全部行并观察末尾', code: program('try(var reader=new java.io.BufferedReader(new java.io.StringReader("learn\\npractice"))) {\n  String line;\n  while((line=reader.readLine())!=null) System.out.println(line);\n}'), explanation: '循环依赖 readLine 返回 null 表示结束，不把空行与结束混为一谈。', expected: 'learn\npractice' }],
    trace: ['建立内存读取器，第一次 readLine 在换行前得到 learn。', 'println 输出 learn，随后 try 结束自动 close；本例未读取第二行。'],
    theory: ['多个资源按声明逆序关闭；若正文和 close 都抛异常，关闭异常通常会作为 suppressed exception 附在主异常上。', 'readLine 返回空字符串表示一条空行，返回 null 才表示没有更多内容；输入很大时还需控制单行与总量上限。'],
  },
  {
    overview: 'Path 表达路径，Files 提供文本文件操作；默认 UTF-8 适合跨平台文本。写入可能创建或覆盖文件，只应在独立教学目录运行；权限与 I/O 失败通过异常报告。',
    walkthrough: walk(['Path.of 创建相对路径对象 p；writeString 写入 learn、practice 两行且各带换行；readAllLines 读回整份文件并返回两元素列表，size 输出 2。末尾换行不会额外构造一条空行。']),
    variations: [{ title: '使用独立临时文件保存中文', code: program('Path p=Files.createTempFile("atelier-", ".txt");\ntry {\n  Files.writeString(p,"学习\\n练习\\n");\n  System.out.println(Files.readString(p).startsWith("学习"));\n  System.out.println(Files.readAllLines(p).size());\n} finally { p.toFile().deleteOnExit(); }'), explanation: '改用系统分配的独立临时路径，验证 UTF-8 中文与行计数；登记 JVM 正常退出时清理临时教学文件。', expected: 'true\n2' }],
    trace: ['writeString 成功后文件包含 learn\\npractice\\n，共两条文本行。', 'readAllLines 读成 [learn, practice]，size=2，因此输出 2。'],
    theory: ['相对路径相对于进程工作目录，不是 Main.java 所在目录；路径存在不代表具有读写权限。', 'readAllLines 一次把全部内容放入内存，大文件可用流式读取并及时关闭；重要写入还需考虑原子替换与故障恢复。'],
  },
  {
    overview: 'CompletableFuture 将异步计算与结果句柄分开，适合可并发工作的独立任务。join 等待并返回结果，也传播失败；创建顺序不等于完成顺序，立即 join 则会阻塞调用线程。',
    walkthrough: walk(['supplyAsync 提交返回 3*2 的 Supplier，通常由默认异步执行器调度，value 是 CompletableFuture<Integer>；value.join() 等到结果 6 可用，println 再输出 6。']),
    variations: [{ title: '通过结果链组合计算', code: program('var value=CompletableFuture.supplyAsync(()->3*2)\n  .thenApply(n->n+1);\nSystem.out.println(value.join());'), explanation: '增加 thenApply 只在上一步成功后转换结果；不依靠线程具体执行时序。', expected: '7' }],
    trace: ['main 取得 future 句柄，后台计算可在此之前或之后开始，但结果固定为 6。', 'join 若未完成则等待，完成后返回 6，输出发生在结果可用之后。'],
    theory: ['join 以 CompletionException 包装常见异步失败；与 get 的受检异常及中断契约不同。', '并发不保证更快，阻塞 I/O、线程池容量和任务依赖会影响吞吐；默认公共池不适合无限量阻塞任务。'],
  },
  {
    overview: 'Comparator 把排序规则作为值传入，comparingInt 适合按整数键排序而不做危险减法。稳定排序保留相同长度元素的原始相对次序；需要确定全部顺序时应增加次级键。',
    walkthrough: walk(['names 是由 Lin、A、Ada 构造的可变 ArrayList；comparingInt(String::length) 以字符串长度为键升序排序。A 长度 1 先排，Lin 与 Ada 都为 3，稳定排序保留原先 Lin 在前，输出 [A, Lin, Ada]。']),
    variations: [{ title: '用次级字典序消除长度并列', code: program('var names=new ArrayList<>(List.of("Lin","A","Ada"));\nnames.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));\nSystem.out.println(names);'), explanation: '先比长度，同长时按自然字典序，Ada 因此排在 Lin 前。', expected: '[A, Ada, Lin]' }],
    trace: ['提取长度分别为 Lin→3、A→1、Ada→3。', 'A 移到首位，两个长度 3 的值保持 Lin、Ada 次序，输出 [A, Lin, Ada]。'],
    theory: ['比较器应满足反对称、传递等契约，直接 x-y 可能溢出并破坏顺序；comparingInt 使用安全比较语义。', 'String.length 计 UTF-16 代码单元，不等于所有语言下的可见字符数；面向用户的排序还可能需要 Collator。'],
  },
  {
    overview: '测试通过显式失败分支执行，不依赖默认关闭的 Java assert。空集合验证单位元，普通集合验证真实累积；成功消息必须放在所有检查之后。',
    walkthrough: walk(['先检查 sum(List.of()) 是否为 0，再按短路或检查 sum(List.of(2,3)) 是否为 5；任一失败抛 AssertionError，不受 -ea 开关影响。两项均通过后打印 2 tests passed。'], ['sum 接收 List<Integer>，将元素用 Integer::intValue 拆箱为 IntStream，再 sum；空流返回 0。该函数不改变源列表。']),
    variations: [{ title: '再验证单元素和负数', code: program('if(sum(List.of())!=0) throw new AssertionError("empty");\nif(sum(List.of(7))!=7) throw new AssertionError("single");\nif(sum(List.of(-2,2))!=0) throw new AssertionError("mixed");\nSystem.out.println("3 tests passed");', 'static int sum(List<Integer> values){return values.stream().mapToInt(Integer::intValue).sum();}'), explanation: '拆开检查并给出具体失败名称，同时加入不同结构的边界输入。', expected: '3 tests passed' }],
    trace: ['空流没有元素，sum 得到 0，第一项检查为 false，继续第二项。', '2 与 3 拆箱求和为 5，第二项也为 false，因此不抛错误并输出成功文字。'],
    theory: ['assert 默认可能不执行，所以真实输入验证、业务必检条件不应依赖 assert 或把副作用写入断言。', 'IntStream.sum 仍可能 int 溢出，且 null 元素拆箱会失败；这些边界需要按实际输入契约增加测试。'],
  },
];

const additions = [
  {
    terms: [{ term: 'main / public static void', explanation: 'main 是启动入口；public 允许启动器访问，static 不需要 Main 实例，void 不返回值，String[] args 接收命令行参数。' }, { term: 'println / string concatenation', explanation: 'println 输出文本并添加行结束符，返回 void；当 + 的左侧已是字符串时，整数也被转成文本参与拼接。' }],
    walkthrough: walk(['声明 String name 并保存不可变文本 Ada 的引用。', '声明int lessons并初始化为2，供后续字符串拼接插入课程数量；变量保存的是数值，只有遇到字符串拼接上下文才转成显示文本。', '从 name+":" 的字符串表达式继续拼接空格、整数 2 和 lessons，形成 Ada: 2 lessons；println 最后添加平台行结束符，不返回可用结果。']),
  },
  {
    terms: [{ term: 'var / local variable type inference', explanation: 'var 要求局部声明时具有可推断的初始化表达式；推断后的静态类型不会在运行期任意变化。' }, { term: 'double literal / compound assignment', explanation: '12.5 和 0.5 默认是 double，price+=0.5 在当前数值上累加并写回；本例两个值可精确表示。' }],
    walkthrough: walk(['12.5 是 double 字面量，var 因而将 price 推断为 double 并保存 12.5。', '把 0.5 加到当前 12.5，写回 double 13.0。', 'println 选择匹配 double 的输出语义，显示 13.0 后换行；var 并非把它当整数输出。']),
  },
  {
    terms: [{ term: 'integer division / numeric promotion', explanation: 'int/int 先产生向零截断的整数商；至少一个 double 操作数才让另一个提升为 double 进行除法。' }, { term: 'cast / widening conversion', explanation: '(double)7 在计算前改类型，而把整数商赋给 double 是计算后扩大表示，丢失的小数不能恢复。' }],
    walkthrough: walk(['7/2 先得到 int 3，随后赋值转换成 double 3.0 存入 first。', '(double)7 先变成 7.0，2 被数值提升，除法结果 3.5 存入 second。', 'first 的类型是 double，所以 println 显示 3.0；显示小数不意味着当初执行浮点除法。', 'second由浮点除法计算为3.5，println输出该值并换行；关键是参与运算的操作数在除法前已是浮点，不能先整数除法再转double补回小数。']),
  },
  {
    terms: [{ term: 'String.equals / content equality', explanation: 'equals 比较字符串内容，任何相同内容的非空 String 都应得到相等结果，而不依赖对象身份。' }, { term: '== / reference identity / null', explanation: '引用上的 == 比较是否同一对象；null 表示缺失引用，不能作为接收者调用方法，但非空字符串的 equals(null) 返回 false。' }],
    walkthrough: walk(['new String("Ada") 显式创建不同于字面量对象的新实例，但内容同为 Ada。', 'name=="Ada" 比较引用身份，显式 new 的对象不同，输出 false。', 'name.equals("Ada") 比较文本内容，相同因此输出 true。', '以非空字面量为接收者，equals 接收 (String)null，返回 false；强制类型写明空引用用途，并没有构造空字符串。']),
  },
  {
    terms: [{ term: 'boolean condition / >=', explanation: 'Java 条件必须是 boolean，score>=80 是含边界比较，不会把任意 int 当真或假。' }, { term: 'conditional operator / enhanced for', explanation: '?: 只选择一个结果；for(int score:array) 依次复制数组元素到局部 score，用于多个边界输入复用同一规则。' }],
    walkthrough: walk(['new int[]{79,80,81} 构造三个阈值附近的测试输入；增强 for 依次将每个值绑定到 score。', '先拼接 score 和冒号，再在括号内用 >=80 选择字符串；79 输出 other，80 与 81 输出 excellent，括号防止拼接改变解析意图。', '结束本轮块，仍有数组元素就继续，三个输入全部处理后退出循环。']),
  },
  {
    terms: [{ term: 'for / loop update', explanation: 'for 初始化一次，每轮先判条件再执行体，最后更新 n；n++ 每轮加一，条件决定是否包含末值。' }, { term: 'exclusive upper bound / accumulator', explanation: 'n<3 排除 3，仅处理 1、2；total 从单位元 0 开始累积，修改上界会实际改变结果。' }],
    walkthrough: walk(['声明 int total=0，以加法单位元作为后续累积的起点。', 'n 从 1 开始，n<3 只允许 1 与 2；两次累加分别得到 1、3，n 更新到 3 后退出。', '输出最后的 total=3；这里不是原主例包含 3 时的 6。']),
  },
  {
    terms: [{ term: 'array.length / fixed extent', explanation: 'length 是数组字段，创建后固定且可为 0；有效索引始终满足 0<=index<length。' }, { term: 'empty guard / bounds exception', explanation: '空数组先单独处理，避免 length-1 变为 -1；Java 数组非法索引抛 ArrayIndexOutOfBoundsException，不会扩容。' }],
    walkthrough: walk(['int[] values={} 创建长度为 0 的合法数组，不是 null。', 'values.length==0 成立，输出 empty，明确处理没有末元素的输入。', 'else 不执行，所以不会求值 values[-1]；非空时才可读取 length-1 的末元素。']),
  },
  {
    terms: [{ term: 'ArrayList / mutable collection', explanation: 'ArrayList 能追加和删除元素，size() 返回当前数量；复制构造器创建新的容器结构。' }, { term: 'List.of / shallow copy / boxing', explanation: 'List.of 创建不可修改且拒绝 null 的列表，整数自动装箱为 Integer；ArrayList(source) 复制元素引用，本例 Integer 不可变。' }],
    walkthrough: walk(['List.of(2,4) 建立不可修改列表 source，类型为 List<Integer>，size 为 2。', '用 source 初始化新的 ArrayList<Integer>，容器结构独立，初始也含 2、4。', 'values.add(6) 追加装箱 Integer 6，返回 true 被忽略，values 大小变为 3。', '修改副本的外层结构后，source仍保留原来两项，因此size()输出2；这只证明外层独立，不能推广为所有嵌套对象均被深复制。', 'values.size() 返回 3，两个输出证明追加只改变副本结构。']),
  },
  {
    terms: [{ term: 'getOrDefault / read fallback', explanation: '缺失键读取默认值不插入映射；默认值 0 与是否实际存在该键仍可区分。' }, { term: 'putIfAbsent / mutation', explanation: 'putIfAbsent 在键没有非空值时设置备用值，返回原值或 null；这是明确的修改操作，和默认读取不同。' }],
    walkthrough: walk(['创建空 HashMap<String,Integer>，键为字符串，值为装箱整数。', 'put 插入 pen→3，返回旧值 null 被忽略，当前大小为 1。', 'book 缺失，getOrDefault 返回 0 并输出，不插入 book。', 'putIfAbsent 显式插入 book→0，返回 null 表示此前无非空值；当前大小变为 2。', 'size 输出 2，新增键来自上一条修改而非 getOrDefault。']),
  },
  {
    terms: [{ term: 'TreeSet / sorted uniqueness', explanation: 'TreeSet 按自然顺序或比较器去重并遍历，不能从它恢复原始重复次数。' }, { term: 'Set.add / boolean result', explanation: 'add 返回元素集合是否真的改变：已有等价值返回 false，新值返回 true；有序位置由比较规则决定。' }],
    walkthrough: walk(['从 3、1、3 构造 TreeSet，重复值去掉，内容按序为 [1,3]。', 'add(3) 没有新增，boolean false 直接交给 println 输出。', 'add(2) 新增成功，返回 true，元素重新按序为 [1,2,3]。', 'println 使用集合文本表示，输出 [1, 2, 3]，不是原插入顺序。']),
  },
  {
    terms: [{ term: 'pass by value / reference value', explanation: 'Java 将引用值复制给对象参数，因此双方起初指向同一数组；它没有把调用方变量自身作为引用传入。' }, { term: 'mutation vs rebinding', explanation: 'values[0]=4 修改共享数组内容；values=new int[]{9} 只重绑局部参数，两者对调用方的可见效果不同。' }],
    walkthrough: walk(['main 创建只含 3 的数组，values 保存其引用。', 'change 接收引用副本，先把共享数组首元素改为 4，再把函数内参数指向新数组；调用方仍指向旧数组。', '读取调用方旧数组的 values[0]，输出 4 而非 9。'], ['change 返回 void；形参起初指向调用方数组，所以元素写入可见；随后赋新数组只修改局部引用，方法结束时不会重绑调用方 values。']),
  },
  {
    terms: [{ term: 'parseInt / NumberFormatException', explanation: 'Integer.parseInt 返回 int，格式不合法或超 int 范围时抛 NumberFormatException；合法负整数也可以解析。' }, { term: 'business validation / recovery branch', explanation: '格式成功与业务有效是两道检查：数量小于 0 应由显式分支拒绝，不应误称解析失败。' }],
    walkthrough: walk(['try开始保护整数解析操作，后续NumberFormatException将转入匹配处理器；只捕获能解释的格式失败，避免把任意程序错误都伪装成无效输入。', '"-2" 是合法十进制 int，parseInt 成功返回 -2，存入 count，不进入 catch。', 'count<0 为真，输出 negative count，完成业务范围检查。', 'else只在解析成功且数值非负时执行println；本次输入走负数拒绝分支，所以跳过这里。分支互斥，不会同时打印invalid与正常数值。', 'catch 只在格式/表示范围失败时输出 invalid integer；本次解析成功，不执行此处理器。']),
  },
  {
    terms: [{ term: 'instance field / default initialization', explanation: 'private int value 未给显式初值时，实例字段自动初始化为 0；局部变量没有相同的默认可读规则。' }, { term: 'getter / per-instance state', explanation: 'get() 返回当前实例 value 的副本，add() 改当前实例；字段非 static，所以两个 Counter 互不共享计数。' }],
    walkthrough: walk(['创建 a 实例，它的 value 默认初始化为 0。', '创建第二个 b 实例，具有另一份独立 value=0。', 'a.add() 只把 a.value 从 0 递增为 1。', '调用a.get()读取该实例当前成员值1，由println显示；getter是方法调用，读取值本身不修改计数，也不会让另一个实例自动得到相同状态。', 'b.get() 仍返回 0，输出 0，证明状态没有全类共享。'], ['嵌套静态类 Counter 可无需 Main 实例构造；private 字段为每个实例保存独立计数，void add 修改，int get 返回只读结果。']),
  },
  {
    terms: [{ term: 'functional interface / abstract method', explanation: 'Formatter 只有一个抽象方法 format，声明参数 String 与返回 String，因而可作为 Lambda 目标类型。' }, { term: 'Lambda / strategy substitution', explanation: 's->"["+s+"]" 用不同实现满足同一接口，调用方仍只依赖 format 契约；单表达式结果隐式返回。' }],
    walkthrough: walk(['Lambda 按 Formatter 的方法签名把 s 推断为 String；调用时返回加方括号的新字符串，当前只创建实现尚未格式化具体输入。', 'f.format("ada") 执行该实现，返回 [ada]，println 输出它；不需要知道实现类名字。'], ['接口的 format 声明输入文本与返回文本；接口方法在此没有默认函数体，实际行为由赋给 f 的实现提供。']),
  },
  {
    terms: [{ term: 'record / component', explanation: 'record Item(String name,int price) 定义固定组件，生成构造器、访问器、equals、hashCode 等；引用组件不是自动深度冻结。' }, { term: 'value equality / accessor', explanation: 'first.equals(second) 按同一 record 类型的组件比较；first.price() 是生成的访问器，返回 price 值而非暴露可写字段。' }],
    walkthrough: walk(['声明局部 record Item，包含 String name 与 int price；本例工具链需支持正式 record 特性。', '构造record实例first，两个组件分别为name=pen、price=3；record保存这组值并生成访问器与内容比较方法，但不会自动验证价格业务范围。', '构造独立record实例second，名称仍为pen但price=4；后续equals会比较所有组件，因此不能因为名字相同就认定两个值对象相等。', 'equals 比较发现价格 3!=4，返回 false 并输出。', 'price() 返回 first 的组件 3，println 输出它，未改变任一 record。']),
  },
  {
    terms: [{ term: 'override / dynamic dispatch', explanation: '同签名实例方法重写后，调用取决于真实对象类型；父类型引用不会抹除子类行为。' }, { term: '@Override / compile-time check', explanation: '@Override 请求编译器验证确实重写继承成员，能发现拼写或参数签名错误；不用于随意标注新方法。' }],
    walkthrough: walk(['Animal[] 可以容纳 Animal 与其子类型 Cat 引用；依次构造父类对象与子类对象。', '增强 for 的变量声明类型始终是 Animal，但首对象调用 Animal.sound 得到问号，次对象动态派发到 Cat.sound 得到 meow，两行依次输出。'], ['Animal 提供可重写的实例方法 sound，默认返回 "?"。', 'Cat extends Animal 并以 @Override 校验重写，同签名 sound 返回 "meow"；静态嵌套类型不需要 Main 对象。']),
  },
  {
    terms: [{ term: 'generic method / <T>', explanation: '<T> 声明方法级类型参数，List<T> 与返回 T 保持静态关系，调用者无需从 Object 不安全强转。' }, { term: 'type witness / empty precondition', explanation: 'List.<Integer>of() 显式指定空列表元素类型；first 先拒绝空列表，再读取 get(0)，失败以 IllegalArgumentException 表示。' }],
    walkthrough: walk(['List.of(7,9) 让 T 推断为 Integer，first 返回首个装箱值 7，存入 value。', 'println读取当前value=7并输出换行；变量由之前成功匹配路径产生，显示结果不意味着可以在不满足作用域或匹配条件时任意访问它。', '显式类型见证 <Integer> 给空列表定类型，first 检查为空并抛异常，正常返回路径中断。', 'catch 按 IllegalArgumentException 捕获，getMessage() 返回 empty，输出明确失败原因。'], ['泛型 first 对任何 T 保持输入输出关系；isEmpty 为真抛 IllegalArgumentException("empty")，否则 get(0) 返回 T 类型首元素。']),
  },
  {
    terms: [{ term: 'Stream / lazy intermediate operation', explanation: 'stream、filter、mapToInt 构造惰性流水线，直到终端 sum 才驱动实际遍历；流通常只消费一次。' }, { term: 'IntStream.sum / reduction', explanation: 'mapToInt 生成原始 int 流以减少装箱，sum 以 0 为单位元归约，返回单个 int 而非结果列表。' }],
    walkthrough: walk(['List.of 建立源 1、2、3、4，stream 创建对象流；int total 的初始化表达式跨到后面的 sum 才完成。', 'filter 对每项计算 n%2==0，保留偶数 2、4，暂不主动遍历全源。', 'mapToInt 将保留的 Integer 拆箱并平方，形成潜在的 int 结果 4、16。', 'sum 是终端操作，驱动上述流程并累加 4+16=20，返回 int 初始化 total。', '读取 total=20，println 输出；原源列表内容没有改变。']),
  },
  {
    terms: [{ term: 'Optional.of / empty', explanation: 'of(0) 表示明确存在整数零，empty 表示缺失；of(null) 会失败，可能为 null 的输入应用 ofNullable。' }, { term: 'orElse / isPresent', explanation: 'orElse 返回值或备用值且不修改状态，备用实参会先求值；isPresent 返回是否含值的 boolean。' }],
    walkthrough: walk(['Optional.of(0) 接受非 null 的装箱 Integer 0，建立有值状态 count。', 'count 含实际值，orElse(10) 返回 0，备用 10 不替换它。', 'Optional.<Integer>empty() 明确构造整数可选空状态，isPresent 返回 false，输出 false。']),
  },
  {
    terms: [{ term: 'try-with-resources / AutoCloseable', explanation: '资源声明中的 reader 会在块退出时自动 close，包括正常、异常和提前返回路径，不需要重复 finally 关闭。' }, { term: 'readLine / null vs empty line', explanation: 'readLine 返回不含行结束符的 String，没有更多内容时返回 null；空行返回空字符串，不能把二者混同。' }],
    walkthrough: walk(['StringReader 提供两行内存文本，BufferedReader 增加按行读取能力；var 推断 reader 类型，try 绑定自动关闭责任。', '声明局部 String line，下一行循环条件会在读取之前先赋值，满足确定赋值要求。', '每轮把 readLine 返回值写入 line，再判断 !=null；先得到 learn、再 practice 并分别输出，第三次返回 null 停止。', '离开资源块自动调用 reader.close；若正文和关闭都失败，关闭错误可作为 suppressed exception 保留。']),
  },
  {
    terms: [{ term: 'Files / Path / UTF-8', explanation: 'Path 表达路径，Files 文本便捷 API 默认 UTF-8；相对路径基于进程工作目录，I/O 错误通过受检异常报告。' }, { term: 'createTempFile / finally / deleteOnExit', explanation: 'createTempFile 按前缀与后缀创建独立临时文件并返回 Path；finally 无论正文成功与否都执行，deleteOnExit 登记 JVM 正常退出时清理，不是立即删除。' }],
    walkthrough: walk(['Files.createTempFile("atelier-",".txt") 在默认临时目录生成独立文件名，返回真实创建文件的 Path；创建失败在此抛异常。', '进入 try，保证后续退出时执行 finally 的清理登记。', 'writeString 把学习与练习以 UTF-8 写成两行，默认创建/截断语义用于这个独立临时文件；返回 Path 被忽略。', 'readString 读回整个文本，startsWith("学习") 检查前缀并返回 true，println 输出。', 'readAllLines 形成两元素列表，size() 返回 2，末尾换行不额外增加空行。', 'finally 把 Path 转 File 并 deleteOnExit 登记正常 JVM 退出时删除；该方法返回 void，不能保证异常强制终止仍清理。']),
  },
  {
    terms: [{ term: 'CompletableFuture / supplyAsync', explanation: 'supplyAsync 将无参 Supplier 提交给默认异步执行器，立即返回 future 句柄；该对象代表结果而非立刻得到的整数。' }, { term: 'thenApply / join', explanation: 'thenApply 在前置成功后变换结果并返回新 future，join 等待结果或以未受检 CompletionException 传播失败。' }],
    walkthrough: walk(['supplyAsync 提交 ()->3*2，默认通常由公共池调度，初始 future 最终完成值为 6；本行链式表达式尚未结束。', 'thenApply 注册成功转换 n->n+1，输入 6 后得到 7，新 future 赋给 value；不保证转换一定在某个指定线程执行。', 'join 等待新 future 成功后返回 Integer 7，println 输出；若上游失败，此处也不会伪造正常结果。']),
  },
  {
    terms: [{ term: 'Comparator.comparingInt / key extractor', explanation: 'comparingInt 以 String::length 提取整数键，构造安全比较器，避免用两个整数相减比较产生溢出。' }, { term: 'thenComparing / naturalOrder', explanation: 'thenComparing 只在首规则相等时使用次规则，naturalOrder 对 String 为自然字典序，能明确同长文本顺序。' }],
    walkthrough: walk(['以 Lin、A、Ada 初始化可变 ArrayList，允许 sort 原地重排。', '先按长度 3、1、3 排，A 居首；同长的 Lin 与 Ada 再按自然字典序，A 开头的 Ada 位于 Lin 前，最终 A、Ada、Lin。', 'println 输出列表表示 [A, Ada, Lin]；与仅依靠稳定排序保留 Lin 在前的主例不同。']),
  },
  {
    terms: [{ term: 'AssertionError / explicit verification', explanation: '显式 throw new AssertionError 只在比较不符时执行，不依赖 java -ea 的断言启用开关。' }, { term: 'mapToInt / Integer::intValue', explanation: '方法引用把装箱 Integer 拆为 int，sum 对空流返回 0；null 元素会在拆箱时失败，且 int 求和仍可溢出。' }],
    walkthrough: walk(['空列表求和应得 0，否则抛含 empty 消息的 AssertionError，停止后续测试。', '单元素 7 求和应得 7，否则抛 single，验证算法不是恒定返回 0。', '两个值 -2、2 的和应为 0，否则抛 mixed，覆盖符号抵消。', '三项均未抛错，才输出 3 tests passed；该消息不是编译成功就自动生成。'], ['sum 只读接收 List<Integer>，stream 经 Integer::intValue 拆箱成 IntStream，再 sum 返回 int；空流单位元为 0，本例输入均无 null。']),
  },
];

export default guides.map((guide, index) => ({
  ...guide,
  terms: additions[index].terms,
  variations: guide.variations.map((variation) => ({ ...variation, walkthrough: additions[index].walkthrough })),
})) satisfies TopicGuide[];

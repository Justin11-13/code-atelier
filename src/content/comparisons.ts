type Comparison = { note: string; code: string };
export const comparisons: Record<string, Record<string, Comparison>> = {
  python: {
    类型: {
      note: "动态且强类型。类型属于对象，变量名可以重新绑定；数字与字符串不隐式相加。",
      code: 'count = 3\nprint(type(count).__name__)\ncount = "three"',
    },
    集合: {
      note: "list 保序且可变，dict 按键查找，set 去重。赋值不会自动复制容器。",
      code: 'values = [1, 2, 3]\nsquares = [n*n for n in values]\nstock = {"pen": 3}',
    },
    函数: {
      note: "def 定义函数，return 返回结果。省略 return 会返回 None；可变默认参数跨调用共享。",
      code: "def add(a, b=0):\n    return a + b\n\nprint(add(2, 3))",
    },
    错误处理: {
      note: "按异常类型精确捕获；with 管理文件等资源，finally 处理额外清理。",
      code: 'try:\n    value = int("bad")\nexcept ValueError as error:\n    print(str(error))',
    },
    对象: {
      note: "实例通过 self 保存状态；dataclass 为值对象生成构造器和比较方法。",
      code: "from dataclasses import dataclass\n@dataclass\nclass Item:\n    name: str\n    price: int",
    },
    异步: {
      note: "asyncio 使用协作式事件循环。创建协程不等于执行；浏览器用 await，本地脚本通常用 asyncio.run。",
      code: "import asyncio\nasync def main():\n    await asyncio.sleep(0)\n    return 3\n\n# 本地：asyncio.run(main())",
    },
  },
  javascript: {
    类型: {
      note: "动态类型。const 禁止重新绑定，仍允许对象内部变化；=== 避免比较时隐式转换。",
      code: 'let count = 3;\ncount = "three";\nconsole.log(5 === "5"); // false',
    },
    集合: {
      note: "Array 保序，Map 支持任意键，Set 去重。展开是浅复制，嵌套值仍可能共享引用。",
      code: 'const values = [1, 2, 3];\nconst squares = values.map(n => n*n);\nconst stock = new Map([["pen", 3]]);',
    },
    函数: {
      note: "函数是一等值，箭头函数可捕获词法 this；普通函数省略 return 会返回 undefined。",
      code: "const add = (a, b=0) => a+b;\nconsole.log(add(2, 3));",
    },
    错误处理: {
      note: "try/catch 捕获同步异常和 await 的拒绝；未 await 的 Promise 需单独处理。",
      code: 'try {\n  const data = JSON.parse("bad");\n} catch (error) {\n  console.error(error.message);\n}',
    },
    对象: {
      note: "对象以原型链接共享行为，class 提供组织方法的语法；对象相等默认比较引用。",
      code: "class Item {\n  constructor(name, price) {\n    this.name = name; this.price = price;\n  }\n}",
    },
    异步: {
      note: "Promise 与 async/await 表达异步结果；Promise.all 保持输入顺序，不保证任务完成顺序。",
      code: "async function double(n) { return n*2; }\nconst values = await Promise.all([\n  double(2), double(3)\n]);",
    },
  },
  php: {
    类型: {
      note: "运行时类型加可选参数和返回契约；strict_types 控制标量参数转换，=== 同时比较值和类型。",
      code: "<?php\ndeclare(strict_types=1);\nfunction add(int $a,int $b):int { return $a+$b; }",
    },
    集合: {
      note: "PHP array 统一表达列表和有序映射；array_filter 保留原键，需要时用 array_values 重排。",
      code: '$values = [1,2,3];\n$squares = array_map(fn($n)=>$n*$n,$values);\n$stock = ["pen"=>3];',
    },
    函数: {
      note: "函数可声明参数与返回类型；闭包用 use 捕获外部变量，按值与按引用行为不同。",
      code: "function add(int $a,int $b=0):int {\n return $a+$b;\n}\necho add(2,3);",
    },
    错误处理: {
      note: "异常和 Error 都实现 Throwable；精确捕获，并开启 JSON/PDO 的异常报告。",
      code: 'try {\n $data=json_decode("bad",true,512,JSON_THROW_ON_ERROR);\n} catch(JsonException $e) {\n echo $e->getMessage();\n}',
    },
    对象: {
      note: "对象变量保存对象标识；属性可见性和 readonly 帮助表达模型约束。",
      code: "class Item {\n public function __construct(\n  public readonly string $name,\n  public readonly int $price\n ) {}\n}",
    },
    异步: {
      note: "基础 PHP 请求通常同步运行。Fiber 是协作式控制流原语，本身不提供非阻塞 I/O 或自动并发。",
      code: '$fiber=new Fiber(function(){\n Fiber::suspend("paused");\n return "done";\n});\necho $fiber->start();\n$fiber->resume();',
    },
  },
  csharp: {
    类型: {
      note: "静态类型。var 仅在编译时推断；int? 显式表达可缺失整数。",
      code: "var count = 3; // int\nint? missing = null;\nConsole.WriteLine(missing ?? 10);",
    },
    集合: {
      note: "数组固定长度，List<T> 动态增长，Dictionary<K,V> 映射键值；LINQ 常延迟执行。",
      code: "var values = new List<int> {1,2,3};\nvar squares = values.Select(n=>n*n);",
    },
    函数: {
      note: "方法具有参数和返回契约；Lambda 可以转换为委托，泛型保留输入输出的类型关系。",
      code: "int Add(int a,int b=0) => a+b;\nConsole.WriteLine(Add(2,3));",
    },
    错误处理: {
      note: "异常表达失败，using 确保 Dispose；输入解析可使用 TryParse 表达预期的失败。",
      code: 'if (!int.TryParse("bad", out var count)) {\n Console.WriteLine("invalid integer");\n}',
    },
    对象: {
      note: "class 通常按引用相等；record 为值对象生成内容比较，with 生成修改副本。",
      code: 'record Item(string Name,int Price);\nvar a=new Item("pen",3);\nvar b=a with {Price=4};',
    },
    异步: {
      note: "Task 表达异步操作；async 不保证创建新线程，CancellationToken 支持协作取消。",
      code: "async Task<int> Double(int n) {\n await Task.Yield(); return n*2;\n}\nvar result=await Double(3);",
    },
  },
  c: {
    类型: {
      note: "静态类型，手动控制存储和表示；未初始化自动变量不能依赖，整数溢出等边界需特别处理。",
      code: "int count = 3;\nconst int limit = 10;\ndouble average = 7 / 2.0;",
    },
    集合: {
      note: "原生数组固定大小，无标准动态容器；动态数组需自行管理长度、容量、分配与释放。",
      code: "int values[] = {1,2,3};\nsize_t n=sizeof values/sizeof values[0];",
    },
    函数: {
      note: "按值传递参数；若要修改调用方对象，传递有效指针并明确空指针规则。",
      code: "int add(int a,int b){return a+b;}\nvoid increment(int *p){if(p)(*p)++;}",
    },
    错误处理: {
      note: "常用返回状态、输出参数与 errno；没有语言级异常，资源清理由控制流负责。",
      code: 'FILE *f=fopen("data.txt","r");\nif(!f){perror("open");return 1;}\nfclose(f);',
    },
    对象: {
      note: "struct 组织数据；函数接收结构体指针表达行为，没有内建 class 或自动析构机制。",
      code: 'struct Item { const char *name; int price; };\nstruct Item item={"pen",3};',
    },
    异步: {
      note: "基础 C 没有 async/await。线程或平台事件 API 需要显式同步、资源管理与生命周期设计。",
      code: "/* 标准 C11 可使用 <threads.h>。\n   本路线先掌握同步 I/O、错误码和资源清理，\n   再扩展线程及平台事件循环。 */",
    },
  },
  cpp: {
    类型: {
      note: "静态类型，auto 为编译期推断；引用、const 和所有权类型帮助说明对象的使用方式。",
      code: "auto count = 3;\nconst int& view = count;\ncount = 4;",
    },
    集合: {
      note: "vector 管理连续存储，map 按键排序；容器修改可能使迭代器和引用失效。",
      code: 'std::vector<int> values{1,2,3};\nvalues.push_back(4);\nstd::map<std::string,int> stock{{"pen",3}};',
    },
    函数: {
      note: "按值或引用传参，模板在编译期复用；const 引用适合只读访问较大对象。",
      code: "int add(int a,int b=0){return a+b;}\ntemplate<class T>T twice(T n){return n+n;}",
    },
    错误处理: {
      note: "异常可沿调用栈传播；RAII 在异常展开中释放资源。也可用 optional 或状态类型表达失败。",
      code: 'try { throw std::runtime_error("bad"); }\ncatch(const std::exception& e){\n std::cerr<<e.what();\n}',
    },
    对象: {
      note: "class 封装状态，析构器管理生命周期；unique_ptr 表达独占所有权，shared_ptr 表达共享所有权。",
      code: 'struct Item { std::string name; int price; };\nauto item=std::make_unique<Item>(Item{"pen",3});',
    },
    异步: {
      note: "标准库有 future/async 与线程；C++20 协程是控制流机制，需要执行器提供调度和 I/O 支持。",
      code: "#include <future>\nauto task=std::async(std::launch::async,[]{return 6;});\nstd::cout<<task.get();",
    },
  },
  java: {
    类型: {
      note: "静态类型，var 仅用于局部推断；引用可为 null，基础类型与包装类型要区分。",
      code: "var count=3;\nInteger missing=null;\nSystem.out.println(count);",
    },
    集合: {
      note: "List、Map、Set 为接口，ArrayList/HashMap 等是实现；Stream 表达惰性数据流水线。",
      code: "var values=new ArrayList<>(List.of(1,2,3));\nvar squares=values.stream().map(n->n*n).toList();",
    },
    函数: {
      note: "方法定义在类中；函数式接口允许 Lambda，泛型方法保留类型关系。",
      code: "static int add(int a,int b){return a+b;}\njava.util.function.IntUnaryOperator twice=n->n*2;",
    },
    错误处理: {
      note: "区分受检与非受检异常；try-with-resources 在所有退出路径关闭 AutoCloseable 资源。",
      code: "try(var reader=Files.newBufferedReader(path)){\n System.out.println(reader.readLine());\n}catch(IOException e){\n System.err.println(e.getMessage());\n}",
    },
    对象: {
      note: "class 组合数据与行为；record 提供值数据载体，equals 与 == 的语义不同。",
      code: 'record Item(String name,int price) {}\nvar a=new Item("pen",3);\nSystem.out.println(a.equals(new Item("pen",3)));',
    },
    异步: {
      note: "CompletableFuture 组合异步结果；执行器与线程策略独立于结果类型，失败需显式处理。",
      code: "var task=CompletableFuture.supplyAsync(()->6);\nSystem.out.println(task.join());",
    },
  },
  vb: {
    类型: {
      note: "静态类型，建议 Option Strict On；Nullable 区分数值与缺失，类型推断不代表动态类型。",
      code: "Option Strict On\nDim count As Integer = 3\nDim missing As Integer? = Nothing",
    },
    集合: {
      note: "使用 .NET 泛型集合；VB 数组声明中的数字是最大下标，不是元素数量。",
      code: "Dim values As New List(Of Integer) From {1,2,3}\nDim a(2) As Integer ' 三个元素",
    },
    函数: {
      note: "Function 返回值，Sub 表示过程；ByRef 允许修改调用方变量，默认 ByVal。",
      code: "Function Add(a As Integer,b As Integer) As Integer\n Return a+b\nEnd Function",
    },
    错误处理: {
      note: "Try/Catch/Finally 与 Using 管理失败和资源；TryParse 适合用户输入格式校验。",
      code: 'Dim count As Integer\nIf Not Integer.TryParse("bad",count) Then\n Console.WriteLine("invalid")\nEnd If',
    },
    对象: {
      note: "Class 与 Interface 使用 .NET 类型系统；实现接口时用 Implements 明确对应成员。",
      code: "Class Item\n Public Property Name As String\n Public Property Price As Integer\nEnd Class",
    },
    异步: {
      note: "Async Function 返回 Task，Await 等待结果；入口可通过 GetAwaiter().GetResult() 等待示例任务。",
      code: "Async Function DoubleAsync(n As Integer) As Task(Of Integer)\n Await Task.Yield()\n Return n*2\nEnd Function",
    },
  },
  r: {
    类型: {
      note: "动态类型且以向量为核心；NA 代表缺失，需用 is.na 判断，默认数字通常是 double。",
      code: "values <- c(1, NA, 3)\nsum(values, na.rm=TRUE)\ntypeof(3)",
    },
    集合: {
      note: "向量同类型，list 异构，data.frame 按列组织；索引从 1 开始，[[ 提取成员。",
      code: 'd <- data.frame(name=c("Ada","Lin"),score=c(80,90))\nd$score[d$score>=85]',
    },
    函数: {
      note: "函数是一等值，返回最后一个表达式；参数通常惰性求值，环境参与词法作用域。",
      code: "add <- function(a,b=0) { a+b }\nadd(2,3)",
    },
    错误处理: {
      note: "stop 表达错误，warning 提示可继续的问题；tryCatch 针对条件类型处理。",
      code: 'tryCatch(stop("bad"),\n error=function(e) conditionMessage(e))',
    },
    对象: {
      note: "基础数据分析主要操作向量、列表与数据框；S3 通过 class 属性和泛型方法分派行为。",
      code: 'item <- structure(list(name="pen",price=3),class="item")\nclass(item)',
    },
    异步: {
      note: "基础 R 分析通常同步执行；并行计算可用 parallel 包，但它与 JavaScript 的 Promise 模型不同。",
      code: "# CPU 并行可使用标准推荐包 parallel。\n# 先确保分析函数纯净、数据分块明确，\n# 并记录随机种子及执行环境。",
    },
  },
  sql: {
    类型: {
      note: "本路线使用 SQLite。类型亲和性与 NULL 三值逻辑不同于普通语言变量，必要时使用 STRICT/约束。",
      code: "SELECT typeof(3), typeof(3.0), typeof(NULL);\nSELECT NULL IS NULL;",
    },
    集合: {
      note: "SQL 操作关系数据集合；无 ORDER BY 不保证顺序，重复行需要显式 DISTINCT 或分组处理。",
      code: "SELECT DISTINCT category\nFROM sales\nORDER BY category;",
    },
    函数: {
      note: "SQL 主要组合标量函数、聚合与窗口函数；本路线不将过程式函数强行映射为查询。",
      code: "SELECT category,SUM(amount) AS total\nFROM sales GROUP BY category;",
    },
    错误处理: {
      note: "约束拒绝非法写入，事务控制原子性；查询错误与应用输入错误需要调用层处理。",
      code: "BEGIN;\nUPDATE stock SET qty=qty-1 WHERE id=1;\nROLLBACK;",
    },
    对象: {
      note: "表与关系描述数据，不是带方法的 class；主键、外键及约束表达一致性。",
      code: "CREATE TABLE items(\n id INTEGER PRIMARY KEY,\n name TEXT NOT NULL,\n price INTEGER CHECK(price>=0)\n);",
    },
    异步: {
      note: "SQLite SQL 语法没有 async/await；异步调度属于驱动或应用层，事务隔离属于数据库语义。",
      code: "-- 应用层负责等待查询结果。\nSELECT COUNT(*) FROM items;",
    },
  },
  three: {
    类型: {
      note: "Three.js 是 JavaScript 3D 库，继承 JS 类型语义；Vector3、Color、Matrix4 表达专门的图形数据。",
      code: "const point=new THREE.Vector3(1,2,3);\npoint.multiplyScalar(2);",
    },
    集合: {
      note: "场景图组织 Object3D 层级，BufferAttribute 组织连续顶点数据；两者职责不同。",
      code: "const group=new THREE.Group();\ngroup.add(mesh);\nscene.add(group);",
    },
    函数: {
      note: "函数常用于创建场景组件和更新动画；本工作台 onFrame 提供以秒为单位的经过时间。",
      code: "onFrame(time=>{\n mesh.rotation.y=time;\n renderer.render(scene,camera);\n});",
    },
    错误处理: {
      note: "先检查 WebGL 2 能力；加载资源和渲染失败需反馈。离开场景时释放 GPU 资源。",
      code: "geometry.dispose();\nmaterial.dispose();\nrenderer.dispose();",
    },
    对象: {
      note: "Mesh 组合几何体与材质，Scene 是对象树，Camera 决定观察方式。父变换影响子对象。",
      code: "const mesh=new THREE.Mesh(\n new THREE.BoxGeometry(),\n new THREE.MeshNormalMaterial()\n);\nscene.add(mesh);",
    },
    异步: {
      note: "资源加载可以异步等待；动画是逐帧更新。工作台在 Worker 中渲染，与页面 UI 分离。",
      code: '// 独立项目中的资源加载：\nconst texture=await new THREE.TextureLoader()\n .loadAsync("texture.png");',
    },
  },
  rust: {
    类型: {
      note: "静态类型与所有权规则在编译期检查；变量默认不可变，Option 显式表达缺失。",
      code: "let mut count=3;\ncount+=1;\nlet missing:Option<i32>=None;",
    },
    集合: {
      note: "Vec 拥有动态数组，切片借用连续区域；迭代器通常惰性消费，修改受借用规则约束。",
      code: "let values=vec![1,2,3];\nlet squares:Vec<_>=values.iter().map(|n|n*n).collect();",
    },
    函数: {
      note: "fn 声明参数和返回类型；最后一个无分号表达式返回值，引用避免不必要的所有权转移。",
      code: "fn add(a:i32,b:i32)->i32{a+b}\nfn length(text:&str)->usize{text.len()}",
    },
    错误处理: {
      note: "Result 表达可恢复失败，? 传播错误；panic 用于无法继续的失败，不适合替代常规输入校验。",
      code: "fn parse(text:&str)->Result<i32,std::num::ParseIntError>{\n let value=text.parse::<i32>()?;\n Ok(value*2)\n}",
    },
    对象: {
      note: "struct 保存数据，impl 定义行为，trait 约定共享能力；没有传统 class 继承树。",
      code: "struct Item{name:String,price:i32}\nimpl Item{fn total(&self,qty:i32)->i32{self.price*qty}}",
    },
    异步: {
      note: "async 生成 Future，必须由运行时轮询才执行；标准库没有直接提供通用异步 I/O 执行器。",
      code: "async fn double(n:i32)->i32{n*2}\n// 需要选定运行时来 poll 这个 Future。",
    },
  },
};

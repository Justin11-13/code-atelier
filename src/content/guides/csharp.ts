import type { TopicGuide } from "../types";

const guides: TopicGuide[] = [
  {
    "overview": "控制台项目从入口开始执行；现代 C# 的顶层语句省去显式 Main。WriteLine 输出一整行，Write 可在同一行追加；本路线使用启用隐式 using 的现代 .NET 控制台项目。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "Console.WriteLine 调用标准控制台输出方法，输出 Hello, C#! 并附加平台换行；分号结束这条顶层语句。"
      }
    ],
    "variations": [
      {
        "title": "同一行组合输出",
        "code": "Console.Write(\"Hello, \");\nConsole.WriteLine(\"Ada!\");\nConsole.WriteLine(2 + 3);",
        "explanation": "Write 不换行，接下来的 WriteLine 完成第一行；数值表达式先求值再输出。",
        "expected": "Hello, Ada!\n5",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Write输出Hello和逗号空格，不追加换行，光标停留在当前行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "WriteLine在同一行追加Ada!后换行，完成第一行问候。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "先计算整数2+3得到5，再输出到第二行；顶层表达式并不自动显示返回值。"
          }
        ]
      }
    ],
    "trace": [
      "程序进入编译器生成的入口方法，执行唯一的输出语句。",
      "字符串不包含引号，WriteLine 再添加换行，所以标准输出是一行 Hello, C#!。"
    ],
    "theory": [
      "顶层语句仍会被编译成类型中的入口方法；它是语言提供的简洁写法，并非没有程序入口。",
      "一个项目只能有一个使用顶层语句的编译单元；类型声明可以放在顶层语句之后。"
    ],
    "terms": [
      {
        "term": "top-level statement / generated entry",
        "explanation": "顶层语句由编译器放入生成的入口方法；本路线在启用隐式using的.NET控制台项目执行，故无需逐个导入System命名空间。"
      },
      {
        "term": "Console.Write versus WriteLine / line boundary",
        "explanation": "Write输出内容后不换行，WriteLine追加平台换行；两者返回void，不能把调用当作待继续计算的数值。"
      }
    ]
  },
  {
    "overview": "var 让编译器从初值推断静态类型，之后赋值仍受该类型约束。GetType 观察运行时类型；需要跨数值类型时应明确选择转换与范围策略。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "12 是 int 字面量，因此编译器把 price 推断为 int，等效于 int price = 12。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "price += 3 读出 12，加上 3，再写回整数 15。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "WriteLine 读取更新后的 price=15 并输出；赋值和加法本身没有打印，输出是这一条调用产生的副作用。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "GetType 返回 System.Int32 的类型描述，Name 取短名 Int32。"
      }
    ],
    "variations": [
      {
        "title": "推断 decimal 金额类型",
        "code": "var price = 12.5m;\nprice += 0.5m;\nConsole.WriteLine(price == 13m);\nConsole.WriteLine(price.GetType().Name);",
        "explanation": "m 后缀将字面量声明为 decimal，var 因此推断 decimal；用布尔结果避免区域小数格式差异。",
        "expected": "True\nDecimal",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "12.5m是decimal字面量，编译器因此把price推断为decimal而不是double。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "0.5m同为decimal，复合赋值读取12.5并写回13.0，类型没有改变。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "比较price与decimal 13m得到True；布尔显示不依赖当前小数点的区域格式。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "GetType返回运行时类型对象，Name读取Decimal短名，验证推断的数值类型。"
          }
        ]
      }
    ],
    "trace": [
      "初值决定 price 的静态类型 int，更新后值为 15。",
      "第一行打印数值 15，第二行读取该值装箱后的运行时类型名 Int32。"
    ],
    "theory": [
      "var 与 dynamic 不同；var 的成员和赋值在编译时检查，不能随后直接赋字符串。",
      "类型可表示范围与业务允许范围不同；金额、计数和科学计算需要各自合适的数值类型。"
    ],
    "terms": [
      {
        "term": "var / compile-time inference",
        "explanation": "var根据初值在编译时确定变量类型，此后赋值仍受该类型限制；它不是dynamic，也不允许任意替换类型。"
      },
      {
        "term": "decimal literal / m suffix",
        "explanation": "m后缀指定decimal字面量，适合按十进制规则表达的金额；decimal仍有有限范围和精度，并非无限精确。"
      }
    ]
  },
  {
    "overview": "除法由参与运算的类型决定；先转换操作数才能改变运算语义。整数除法适合整组数量，浮点除法适合比例，还需处理零除与精度。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "7 与 2 均为 int，/ 执行整数除法并向零截断，输出 3。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "2.0 是 double，7 被提升后参与浮点除法，结果为 3.5；示例输出假定使用小数点区域格式。"
      }
    ],
    "variations": [
      {
        "title": "赋值转换与运算前转换",
        "code": "double truncated = 7 / 2;\ndouble precise = (double)7 / 2;\nConsole.WriteLine(truncated.ToString(System.Globalization.CultureInfo.InvariantCulture));\nConsole.WriteLine(precise.ToString(System.Globalization.CultureInfo.InvariantCulture));",
        "explanation": "第一项先得到 int 3 再转换；第二项先把 7 转成 double。显式 invariant 输出固定小数点。",
        "expected": "3\n3.5",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "7/2先以int求值得3，再隐式扩宽为double赋给truncated；小数部分已在整数运算时丢失。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "(double)7先转换操作数，使除法在double域执行，precise保存3.5。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "调用double.ToString并传InvariantCulture，得到固定文本3，再由WriteLine换行。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "同样格式化precise，保留3.5的小数部分；格式化控制表示，不改变数值本身。"
          }
        ]
      }
    ],
    "trace": [
      "7/2 在整数域求值得到 3，丢弃余数 1。",
      "7/2.0 在浮点域求值得到 3.5，WriteLine 显示小数。"
    ],
    "theory": [
      "整数除法向零截断，负数情形与数学 floor 不同，例如 -7/2 为 -3。",
      "double 使用二进制近似表示，大多数十进制小数无法精确存储；比较计算结果通常需要误差容限。"
    ],
    "terms": [
      {
        "term": "integer division / operand-driven semantics",
        "explanation": "两个整数相除执行朝零截断的整数除法；运算完成后再转double无法恢复被截去的小数。"
      },
      {
        "term": "CultureInfo.InvariantCulture / stable formatting",
        "explanation": "InvariantCulture提供稳定的文化无关表示；本例显式传给ToString，使double输出使用小数点而非本机区域规则。"
      }
    ]
  },
  {
    "overview": "插值字符串将表达式嵌入文本，ToUpperInvariant 适合不受系统区域影响的大小写转换。字符串不可变，转换结果与原始数据要分别保存。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "name 被声明为 string，引用内容为 Ada 的字符串对象；字符串不可变，但变量仍可以重新赋值为另一个字符串。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "$ 前缀启用插值，花括号内计算新的大写字符串 ADA，输出 Hi, ADA。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "原 name 没有接收大写转换的返回值，因此仍引用 Ada；再次读取它可以验证转换没有原地修改字符串。"
      }
    ],
    "variations": [
      {
        "title": "保存转换后的新值",
        "code": "string name = \"Ada\";\nstring upper = name.ToUpperInvariant();\nConsole.WriteLine($\"{name} -> {upper}\");\nConsole.WriteLine(name.Length);",
        "explanation": "用单独变量保存结果，清楚展示原值与转换值；Length 返回本例三个 UTF-16 代码单元。",
        "expected": "Ada -> ADA\n3",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "name保存原字符串Ada；变量可重新赋值，但String对象内容不可变。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "ToUpperInvariant产生新字符串ADA并保存到upper，不改写name。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "插值读取两个变量，生成Ada -> ADA；箭头是字面文本。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "读取原姓名的Length得到3，证明原值仍可独立用于后续操作。"
          }
        ]
      }
    ],
    "trace": [
      "ToUpperInvariant 返回 ADA，插值组合成 Hi, ADA。",
      "转换没有改变 name 的引用内容，下一条输出仍是 Ada。"
    ],
    "theory": [
      "不可变字符串有助于共享和推理；连续大量拼接可能产生多个中间对象，可按场景使用 StringBuilder。",
      "字符串 Length 计 UTF-16 代码单元；表情及组合字符的可见字符数可能不同。"
    ],
    "terms": [
      {
        "term": "interpolated string / expression embedding",
        "explanation": "$前缀允许在花括号中放表达式，表达式先求值再格式化为文本；它不对原变量自动赋值。"
      },
      {
        "term": "String.Length / UTF-16 units",
        "explanation": "Length返回UTF-16代码单元数量，Ada恰为3；表情或组合字符可能由多个代码单元构成。"
      }
    ]
  },
  {
    "overview": "关系模式把多个范围约束写进 is 表达式；and 连接必须同时满足的条件。三元表达式根据布尔结果生成一个值，边界由 >=、<= 明确决定。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "score 为整数 80，正好位于优秀区间的下边界。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": ">=80 与 <=100 均成立，and 模式成功，三元表达式选择 excellent 输出。"
      }
    ],
    "variations": [
      {
        "title": "同时验证上下界",
        "code": "foreach (int score in new[] {79, 80, 100, 101})\n{\n    string label = score is >= 80 and <= 100 ? \"excellent\" : \"other\";\n    Console.WriteLine($\"{score}:{label}\");\n}",
        "explanation": "完整枚举四个边界邻近值，验证区间为闭区间 [80,100]。",
        "expected": "79:other\n80:excellent\n100:excellent\n101:other",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "创建含79、80、100、101的int数组，并依次绑定score，覆盖边界两侧和边界本身。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "左花括号开始每次迭代的作用域，label将在每轮重新计算。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "关系模式要求分数同时达到80且不超过100，三元表达式返回excellent或other字符串。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "插值同时显示当前输入和分类结果，使边界行为可直接对照。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "结束循环体，继续下一个score，直到四个测试值全部处理。"
          }
        ]
      }
    ],
    "trace": [
      "检查 score>=80 得到 true，再检查 score<=100 也为 true。",
      "组合模式匹配，选择 excellent；如果改成 101 会走 other 分支。"
    ],
    "theory": [
      "模式匹配可以兼顾类型、null 和结构判断；范围模式只解决当前数值域中的条件。",
      "优秀与合法分数是不同约束；负数走 other 不代表它已经通过合法输入验证。"
    ],
    "terms": [
      {
        "term": "relational pattern / closed interval",
        "explanation": "is >=80 and <=100把两个关系模式组合成闭区间匹配；and是模式组合符，边界由比较符号决定。"
      },
      {
        "term": "foreach / value iteration",
        "explanation": "foreach按枚举顺序把每个元素绑定到局部循环变量，不需要手动维护索引；空集合不执行循环体。"
      }
    ]
  },
  {
    "overview": "for 将初始化、继续条件和推进放在一起，适合次数或索引可明确表达的遍历。循环体维护累积状态；分析不变量比只观察最后输出更可靠。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "sum 初始为加法单位元 0，表示尚未加入任何项；必须在循环外初始化，才能保留前一轮的累计结果。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "n 从 1 开始，每轮先检查 n<=3；通过后加到 sum，再执行 n++，因此包含 1、2、3。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "循环结束后输出累积值 6；n 的作用域限于 for。"
      }
    ],
    "variations": [
      {
        "title": "使用步长累加偶数",
        "code": "int sum = 0;\nfor (int n = 2; n <= 6; n += 2)\n{\n    sum += n;\n}\nConsole.WriteLine(sum);",
        "explanation": "初始化改为 2，步长为 2，仍含终点 6；累加 2+4+6。",
        "expected": "12",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "sum在循环外从加法单位元0开始，跨轮保存已处理偶数之和，不会每轮重新清零。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "n初始2，终点条件包含6，n+=2使循环控制值依次为2、4、6。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "左花括号开始当前迭代的作用域；初始化和推进由for控制，循环体每次只对当前n累加一次。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "sum依次从0变2、6、12，不在循环内重新初始化。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "右花括号结束本轮后执行n+=2；处理完6后n变8，8<=6为假，因此离开循环。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "循环结束才输出最终sum=12，因此不是每轮打印中间值。"
          }
        ]
      }
    ],
    "trace": [
      "n=1 时 sum=1，n=2 时 sum=3。",
      "n=3 时 sum=6，推进至 n=4 后条件失败，退出并输出 6。"
    ],
    "theory": [
      "循环不变量可表述为每轮开始前 sum 等于已处理数的和，用于证明正确性。",
      "累加 int 可能溢出；大范围求和应按需求使用 long 或 checked 明确失败。"
    ],
    "terms": [
      {
        "term": "for / loop state",
        "explanation": "for(init;condition;advance)先初始化，每轮前判断条件，执行体后推进；循环次数由三部分共同决定。"
      },
      {
        "term": "compound assignment / accumulator",
        "explanation": "sum+=n读取旧sum与当前n，计算后写回sum；累积器放在循环外才能保留先前轮次的状态。"
      }
    ]
  },
  {
    "overview": "数组保存固定数量的同类型元素；Length 是数量，普通索引从零开始。^1 是从末尾计数的索引表达式，适合最后一项，但空数组仍需处理。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "集合表达式 [2,4,6] 根据目标类型创建长度为 3 的 int 数组，需要支持该语法的现代 C#。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "values.Length 统计数组的三个元素并输出 3；长度不是最大索引，最后一个合法下标应为 Length-1。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "^1 表示从末尾倒数第一项，等效于 values[values.Length-1]，得到 6。"
      }
    ],
    "variations": [
      {
        "title": "安全读取可能为空的数组",
        "code": "int[] values = [];\nConsole.WriteLine(values.Length);\nConsole.WriteLine(values.Length > 0 ? values[^1].ToString() : \"empty\");",
        "explanation": "先检查长度再访问末项，空集合输出明确状态而非触发索引越界。",
        "expected": "0\nempty",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "目标类型int[]使空集合表达式构造长度0的整数数组，而不是null引用。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "Length返回实际元素数量0；空数组本身仍是有效对象，与无法读取Length的null引用不同。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "三元表达式先判断Length>0；本例为false，跳过values[^1]访问并选择empty，避免越界。"
          }
        ]
      }
    ],
    "trace": [
      "数组下标 0、1、2 分别对应 2、4、6。",
      "Length 输出 3，^1 换算成下标 2，输出 6。"
    ],
    "theory": [
      "数组长度固定但元素可改写；“固定大小”不等于“不可变”。",
      "数组边界检查防止越界访问；空数组上 ^1 不能代表一个有效元素。"
    ],
    "terms": [
      {
        "term": "collection expression / target-typed array",
        "explanation": "[]根据目标类型构造集合；int[] values=[]是空数组，需要支持集合表达式的现代C#编译器。"
      },
      {
        "term": "index from end / ^1",
        "explanation": "^1表示倒数第一项，^0表示末尾之后的位置；数组为空时不存在可读取的倒数第一项。"
      }
    ]
  },
  {
    "overview": "List<T> 在保持元素静态类型的同时支持增删。Count 是有效元素数量，Capacity 是内部缓冲容量，二者用于不同目的。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "创建 List<int>，集合初始值依次加入 2 和 4；var 推断具体列表类型。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "Add 把 6 加到列表末尾，Count 从 2 变为 3，必要时内部会扩容。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "输出 Count=3；不依赖内部 Capacity 的具体数值。"
      }
    ],
    "variations": [
      {
        "title": "容量与数量分开观察",
        "code": "var values = new List<int>(10) {2, 4};\nvalues.Add(6);\nConsole.WriteLine(values.Count);\nConsole.WriteLine(values.Capacity);",
        "explanation": "构造时预留容量 10，加入三个元素后 Count=3、Capacity=10。",
        "expected": "3\n10",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "构造List<int>时预留10个槽位，集合初始器加入2和4，所以Count为2、Capacity为10。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "Add(6)把末尾有效元素数增加到3，预留空间足够，因此无需扩容。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "读取List的Count输出3，表示实际存放了三个数；预留但未使用的容量不计入业务元素数量。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "读取Capacity输出10，与数量并列验证逻辑大小和物理容量的区别。"
          }
        ]
      }
    ],
    "trace": [
      "列表初始有效元素为 2、4，追加后为 2、4、6。",
      "Count 返回 3；预分配容量即使更大也不会产生额外有效元素。"
    ],
    "theory": [
      "动态数组扩容可能复制元素；追加通常为摊销 O(1)，单次扩容可能为 O(n)。",
      "遍历时直接增删 List 通常会使枚举器失效；需要规划索引遍历或先生成新集合。"
    ],
    "terms": [
      {
        "term": "List<T>.Count / logical size",
        "explanation": "Count表示当前有效元素数，Add追加元素；列表内部可预留更多空间而不把它们算成有效元素。"
      },
      {
        "term": "Capacity / allocated storage",
        "explanation": "Capacity是已分配缓冲区可容纳的元素数；构造参数10预留容量，不会创建十个默认业务元素。"
      }
    ]
  },
  {
    "overview": "字典查询用 TryGetValue 同时返回存在状态与输出值。不能只检查 out 值，因为缺失和合法零都可能得到 0；需要新增数据时再显式赋值。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "创建 string 到 int 的字典，只有 pen 键，其值为 3。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "book 不存在，TryGetValue 返回 false，并把 out count 设为 int 默认值 0；WriteLine 将布尔显示为 False。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "输出 count=0，但该零不代表字典新增了 book。"
      }
    ],
    "variations": [
      {
        "title": "缺失与合法零",
        "code": "var stock = new Dictionary<string, int> {{\"pen\", 0}};\nforeach (string key in new[] {\"pen\", \"book\"})\n{\n    bool found = stock.TryGetValue(key, out int count);\n    Console.WriteLine($\"{key}:{found}:{count}\");\n}\nConsole.WriteLine(stock.Count);",
        "explanation": "两次 count 都为零，found 才能区分状态；最终字典仍只有一个键。",
        "expected": "pen:True:0\nbook:False:0\n1",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "字典只包含pen键，值刻意设为合法整数0库存；之后用book测试缺失，以对比相同out值的不同状态。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "循环测试pen与book两种键，分别覆盖存在和缺失状态。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "开始循环体，每轮的found与count将由同一次查找产生。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "TryGetValue找到pen时返回true、count=0；找book时返回false、count也为0，不插入book。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "插值同时输出键、布尔状态和值，显示相同零值背后的不同存在性。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "右花括号结束本轮键查询；TryGetValue仅查找与赋out结果，没有新增book，也没有修改pen库存。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "stock.Count仍为1，额外证明缺失查询不会写入默认键。"
          }
        ]
      }
    ],
    "trace": [
      "查找 book 没有命中，返回 False，同时给 count 默认值 0。",
      "打印 count 得到 0，原字典依然仅含 pen=3。"
    ],
    "theory": [
      "索引器访问缺失键会抛 KeyNotFoundException，TryGetValue 更适合可预期的缺失。",
      "哈希字典依赖键的相等和哈希规则；字符串大小写要求应通过明确 comparer 设置。"
    ],
    "terms": [
      {
        "term": "TryGetValue / presence plus result",
        "explanation": "查找返回bool，并把找到的值或类型默认值写入out参数；缺失不自动插入键。"
      },
      {
        "term": "out parameter / assigned result",
        "explanation": "out声明调用结束后一定得到赋值，int缺失默认是0；成功与否必须读bool而非只判断结果是否为零。"
      }
    ]
  },
  {
    "overview": "方法把可复用计算从输出操作中分离。顶层语句中可以声明局部函数；表达式体 => 直接返回一个表达式，参数和返回类型构成调用契约。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "声明局部函数 Add，接收两个 int，表达式体返回 a+b；声明本身不执行求和。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "调用 Add 时把 2 和 3 分别传给参数 a、b，函数返回整数 5，随后外层 WriteLine 才把结果写到标准输出。"
      }
    ],
    "variations": [
      {
        "title": "多次复用纯计算",
        "code": "int Add(int a, int b) => a + b;\nConsole.WriteLine(Add(-2, 2));\nConsole.WriteLine(Add(7, 3));",
        "explanation": "同一函数分别处理负数抵消和普通输入，两个调用各自传入参数并取得结果，无需复制加法实现。",
        "expected": "0\n10",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Add接受两个int并返回相加结果，声明时不执行加法或控制台输出。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "调用Add时a=-2、b=2，相加返回0；返回值随后交给WriteLine，验证正负抵消而非缓存上次结果。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "再次调用Add(7,3)得到10，展示同一函数可复用，不保留前次调用的局部参数。"
          }
        ]
      }
    ],
    "trace": [
      "入口执行时先建立局部函数 Add 的调用关系；声明函数与真正传入参数调用它是两个步骤。",
      "Add(2,3) 计算 2+3=5，返回控制台调用处后输出 5。"
    ],
    "theory": [
      "纯函数的输出只依赖参数且没有可观察副作用，因此容易进行确定性单元测试。",
      "int 返回契约要求所有可正常结束的路径返回 int；异常路径可以终止方法而不产生结果。"
    ],
    "terms": [
      {
        "term": "local function / reusable computation",
        "explanation": "顶层语句中的Add是局部函数，可通过明确参数与返回值复用；表达式体=>直接返回其右侧计算。"
      },
      {
        "term": "pure function / deterministic mapping",
        "explanation": "纯计算不读取可变外部状态或执行I/O，同样输入产生同样结果；把输出留给调用方更容易测试。"
      }
    ]
  },
  {
    "overview": "外部文本解析预期会失败时，用 TryParse 明确返回状态。out 值只是结果存储，必须先检查 bool；成功之后再检查业务范围。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "abc 不是合法整数，int.TryParse 返回 false 并将 out value 设为 0。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "输出 valid 的布尔值 False，明确表示解析失败；不能因为输出参数默认为零就把它当成合法输入继续计算。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "输出 value 的默认值 0；不能根据这一行判断解析成功。"
      }
    ],
    "variations": [
      {
        "title": "区别零、非法与溢出",
        "code": "foreach (string raw in new[] {\"0\", \"bad\", \"999999999999999999\"})\n{\n    bool valid = int.TryParse(raw, out int value);\n    Console.WriteLine($\"{raw}:{valid}:{value}\");\n}",
        "explanation": "合法零解析成功；非法文本和超出 Int32 范围都失败，且结果为 0。",
        "expected": "0:True:0\nbad:False:0\n999999999999999999:False:0",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "依次枚举合法零、非法单词和超大数字三个字符串，没有先强制转换。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "打开每次解析的作用域，使valid与value每轮依据当前raw重新赋值。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "TryParse返回状态与out值：0成功，bad格式失败，18位9因溢出失败；失败值均为0。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "同时展示原文、状态和结果，避免仅观察value而把失败当成真实零。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "结束循环，不因可预期的坏输入抛FormatException。"
          }
        ]
      }
    ],
    "trace": [
      "尝试按 int 规则解析 abc，格式不匹配，valid=false、value=0。",
      "输出 False 后输出 0；程序正常继续，没有 FormatException。"
    ],
    "theory": [
      "Parse 适合输入保证合法且失败属异常的场景；TryParse 适合常见输入错误路径。",
      "数值解析受 NumberStyles 与区域设置影响；机器交换格式应显式约定 CultureInfo。"
    ],
    "terms": [
      {
        "term": "TryParse / expected input failure",
        "explanation": "int.TryParse格式合法且在Int32范围内时返回true，否则返回false并给out结果0；它不执行业务非负约束。"
      },
      {
        "term": "Int32 range / overflow boundary",
        "explanation": "int是32位有符号整数，范围有限；文本看起来全是数字仍可能因超出范围而解析失败。"
      }
    ]
  },
  {
    "overview": "Nullable<int> 用额外的存在状态区分缺失与整数零。?? 提供 null 默认值，HasValue 可检查存在，Value 只应在确认存在后读取。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "int? count 可保存 int 或 null，此处初始为缺失。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "count 为 null，?? 返回右侧 10 并输出。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "给 count 赋真实整数 0，可空值状态从缺失变为有值；零是业务数据，与 null 表达的缺失不同。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "0 不是 null，空值合并操作符 ?? 保留已经存在的零，因此输出 0；默认值 10 不会覆盖合法零值。"
      }
    ],
    "variations": [
      {
        "title": "观察 HasValue",
        "code": "int? count = null;\nConsole.WriteLine(count.HasValue);\ncount = 0;\nConsole.WriteLine(count.HasValue);\nConsole.WriteLine(count.GetValueOrDefault(10));",
        "explanation": "同样展示缺失和零，但通过存在性属性与显式默认值方法观察。",
        "expected": "False\nTrue\n0",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "count声明为int?并初始化null，内部记录无值状态；不能把它解释为已经存储的整数0。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "HasValue读取缺失状态，输出False，不尝试读取会失败的Value属性。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "count重新赋值为真实整数0后成为有值状态；即使数值为零，HasValue也应返回True。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "HasValue此时输出True，证明存在性与数值大小无关。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "GetValueOrDefault(10)因为已有值而返回0；10只用于null情形。"
          }
        ]
      }
    ],
    "trace": [
      "第一次读取时 count 缺失，默认表达式返回 10。",
      "赋值 0 后 count 有值，第二次读取返回 0 而非 10。"
    ],
    "theory": [
      "Nullable<T> 针对值类型扩展缺失状态；可空引用类型主要提供编译期分析，机制不同。",
      "默认值会隐藏缺失原因；统计和业务接口应决定缺失是允许默认、跳过还是报错。"
    ],
    "terms": [
      {
        "term": "Nullable<T> / value plus presence",
        "explanation": "int?是Nullable<int>，既保存整数也保存是否有值；null与0不同，HasValue读取存在状态。"
      },
      {
        "term": "GetValueOrDefault / explicit fallback",
        "explanation": "该方法有值时返回实际值，无值时返回指定默认值或类型默认值；不会自动写回可空变量。"
      }
    ]
  },
  {
    "overview": "封装把对象状态的变更限制在可控方法中。public get 与 private set 允许调用方读取计数，却必须通过 Add 改变它，为校验和不变量保留入口。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "new Counter 创建对象，自动属性 Value 的 int 默认值为 0。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "通过 c 调用实例方法 Add，在这个对象内部把 Value 从 0 加到 1；它不会修改其他独立实例的状态。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "通过公开 getter 读取 Value=1 并输出。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "Counter 声明公开读取、私有写入的 Value；Add 的表达式体执行后缀递增，无需返回值。"
      }
    ],
    "variations": [
      {
        "title": "多次调用维护同一状态",
        "code": "var counter = new Counter();\ncounter.Add();\ncounter.Add();\nConsole.WriteLine(counter.Value);\nclass Counter\n{\n    public int Value { get; private set; }\n    public void Add() => Value++;\n}",
        "explanation": "同一个实例连续执行两次状态转换，最终为 2；代码保留封装边界。",
        "expected": "2",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "创建counter实例，int自动属性Value默认初始化为0。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "第一次调用当前counter实例的Add，把其私有setter可写的Value由默认0递增为1。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "第二次仍调用同一counter对象，Add读取保留的Value=1再写回2，实例字段不会因方法返回而清空。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "通过公开getter取得2并输出，调用者没有直接执行setter。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "Counter声明开始，类型定义可位于顶层执行语句之后。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "左花括号开始Counter类的成员定义区域；这里的声明属于类型，不是入口中立刻执行的普通语句。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "属性类型int、getter公开、setter私有；对象仍可变，但外部不能任意赋Value。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "Add返回void，表达式体执行Value++，对当前实例属性加一。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "右花括号结束Counter类型定义；对象只由前面的new创建，声明结束不会再自动创建或递增计数。"
          }
        ]
      }
    ],
    "trace": [
      "实例建立后 Value=0，Add 调用使它变为 1。",
      "getter 返回 1；外部代码不能直接写 counter.Value=99。"
    ],
    "theory": [
      "访问控制是编译期可维护性边界，不应当作抵御恶意反射或进程内代码的安全隔离。",
      "封装便于集中业务校验，但 Value++ 并非线程安全的复合操作；并发使用另需同步策略。"
    ],
    "terms": [
      {
        "term": "property accessibility / private setter",
        "explanation": "public get允许外部读取，private set把赋值限制在类型内部；方法可以集中维护状态变更规则。"
      },
      {
        "term": "instance state / object identity",
        "explanation": "每个new Counter拥有独立Value存储；调用同一引用的方法连续更新同一个对象。"
      }
    ]
  },
  {
    "overview": "接口表示调用者需要的能力，变量可持有不同的实现。调用方只使用契约中声明的方法，实现类负责具体行为；替换时还要保持语义一致。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "把 Upper 实例赋给 IFormatter 接口变量 f；引用仍指向同一个对象。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "通过接口调用 Format(\"ada\")，实际执行 Upper 的实现并输出 ADA。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "IFormatter 声明 string 输入与 string 输出，没有在接口中提供本课业务实现。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "Upper 的公开方法满足接口签名，调用 ToUpperInvariant 返回大写字符串。"
      }
    ],
    "variations": [
      {
        "title": "更换实现而复用调用方",
        "code": "IFormatter f = new Prefix();\nConsole.WriteLine(f.Format(\"ada\"));\ninterface IFormatter { string Format(string value); }\nclass Prefix : IFormatter\n{\n    public string Format(string value) => \"user:\" + value;\n}",
        "explanation": "变量与调用语句仍依赖 IFormatter，只更换实现对象。",
        "expected": "user:ada",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "创建Prefix并赋给IFormatter变量，调用方继续只依赖接口。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "Format(\"ada\")分派到Prefix实现，取得返回值后由Console输出。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "接口声明Format输入和输出都为string，没有提供这里的具体前缀逻辑。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "Prefix通过冒号声明实现IFormatter，编译器检查成员契约。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "左花括号开始Prefix的成员定义区域，后续公开Format方法在这个类型内实现接口约定。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "Format将user:与value拼接为新字符串，表达式体返回user:ada。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "右花括号结束Prefix类；调用者仍通过IFormatter接口工作，更换策略时可选择另一个兼容实现对象。"
          }
        ]
      }
    ],
    "trace": [
      "f 的静态类型为 IFormatter，实际对象为 Upper。",
      "接口调用分派到 Upper.Format，把 ada 转成 ADA 后输出。"
    ],
    "theory": [
      "接口降低调用者与具体实现的耦合，常用于替换基础设施及注入测试实现。",
      "满足方法签名不保证行为可替换；空值策略、异常和副作用也应属于契约。"
    ],
    "terms": [
      {
        "term": "interface dispatch / behavioral substitution",
        "explanation": "接口引用只暴露契约成员，运行时按实际对象选择实现；实现签名正确之外还应保持空值和异常约定。"
      },
      {
        "term": "implementation / public method",
        "explanation": "实现IFormatter要求兼容的公开Format(string):string；编译器不会自动生成业务格式化行为。"
      }
    ]
  },
  {
    "overview": "record 适合表达以成员值为身份的数据；with 创建修改后的副本。它提供值相等语义，但引用成员仍可能共享，不能直接推断深度不可变。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "构造 Item，位置参数 Name=pen、Price=3，变量 a 引用这份记录。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "with 复制记录并把新记录的 Price 设为 4，变量 b 引用副本。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "a.Price 仍为 3，输出原始记录价格；创建修改后的副本并没有把新价格写回 a 所引用的记录。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "b.Price 为 4，输出新记录价格；与原记录并排观察，可以验证 with 表达式保留原值并创建了修改结果。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "位置 record 声明生成对应属性、构造器和基于成员的相等行为。"
      }
    ],
    "variations": [
      {
        "title": "验证记录的值相等",
        "code": "var a = new Item(\"pen\", 3);\nvar same = new Item(\"pen\", 3);\nvar changed = a with { Price = 4 };\nConsole.WriteLine(a == same);\nConsole.WriteLine(a == changed);\nrecord Item(string Name, int Price);",
        "explanation": "不同实例只要对应成员相同就值相等；更改价格的副本不相等。",
        "expected": "True\nFalse",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "调用位置record构造器，把Name=pen、Price=3保存到a引用的新记录中，后面将与其他记录按值比较。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "独立构造same，两个成员与a完全相同，但不是同一个创建表达式。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "with从a创建副本并把Price设4，a的Price仍为3。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "record的==比较成员值，a与same相等，输出True。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "a与changed的Price不同，值相等比较为false，输出False。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "位置record声明生成Name、Price属性、构造器与相等逻辑；成员位置决定构造参数顺序。"
          }
        ]
      }
    ],
    "trace": [
      "a 首先保存 pen/3，with 生成 b=pen/4。",
      "依次读取两份记录得到 3 与 4，说明原实例未被重新赋值。"
    ],
    "theory": [
      "普通 class 默认引用相等；record 生成值相等，使数据传递对象的比较更自然。",
      "with 通常是浅复制；若成员是可变 List，两份记录可能仍引用同一列表。"
    ],
    "terms": [
      {
        "term": "record equality / member values",
        "explanation": "record生成基于成员的相等语义；本例Name和Price均相同的两个实例使用==比较为true。"
      },
      {
        "term": "with expression / shallow copy",
        "explanation": "with复制记录并初始化指定成员，不改变原记录；引用成员的内部对象仍可能由两份记录共享。"
      }
    ]
  },
  {
    "overview": "泛型函数把元素类型作为参数保留到返回值，避免退化为 object。读取首项前明确检查空集合；还需区分空集合与 null 引用这两个不同输入。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "First<T> 接受 IReadOnlyList<T>；Count>0 返回索引零，否则用 throw 表达式抛 ArgumentException(\"empty\")。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "字符串数组使 T 推断为 string，首项 Ada 保持 string 类型并输出。"
      }
    ],
    "variations": [
      {
        "title": "空集合遵守异常契约",
        "code": "T First<T>(IReadOnlyList<T> values) => values.Count > 0 ? values[0] : throw new ArgumentException(\"empty\");\ntry { Console.WriteLine(First(Array.Empty<int>())); }\ncatch (ArgumentException ex) { Console.WriteLine(ex.Message); }",
        "explanation": "显式构造空 int 数组，调用后由已声明的异常分支处理。",
        "expected": "empty",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "First声明Count>0时读索引0，否则抛ArgumentException；IReadOnlyList只限制此接口的修改入口。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "Array.Empty<int>()返回长度0的int数组，First推断T=int并立即抛empty，外围WriteLine没有取得返回值。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "catch匹配ArgumentException，读取ex.Message并输出empty，处理的是约定边界而非偶然越界。"
          }
        ]
      }
    ],
    "trace": [
      "调用时类型推断得到 T=string，values.Count=2。",
      "条件为 true，取 values[0] 得 Ada，返回后打印。"
    ],
    "theory": [
      "IReadOnlyList 只限制通过该接口的修改能力；底层对象可能仍被其他引用修改。",
      "空集合策略可选抛错、TryFirst 或可空结果；接口必须说明结果缺失与合法默认值的区别。"
    ],
    "terms": [
      {
        "term": "generic type inference / retained T",
        "explanation": "First<T>把IReadOnlyList<T>的元素类型与返回类型关联；传int数组时T被推断为int，不需退化为object。"
      },
      {
        "term": "throw expression / empty contract",
        "explanation": "条件表达式的空集合分支可直接throw；失败不会产生一个被误当有效元素的默认值。"
      }
    ]
  },
  {
    "overview": "Where 做筛选、Select 做映射，这些 LINQ 查询通常在枚举时执行。string.Join 会枚举结果；需要固定快照时用 ToArray 或 ToList 显式物化。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "values 被推断为整数数组，依次包含 1、2、3、4；后续 LINQ 按这个源数据顺序筛选和转换元素。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "创建延迟执行流水线：先保留偶数，再把每个偶数平方；此处尚未完成遍历。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "string.Join 枚举 result，依次产生 4、16，用逗号连接并输出。"
      }
    ],
    "variations": [
      {
        "title": "比较延迟查询与快照",
        "code": "var values = new List<int> {1, 2};\nvar query = values.Where(n => n % 2 == 0);\nvar snapshot = query.ToArray();\nvalues.Add(4);\nConsole.WriteLine(string.Join(\",\", query));\nConsole.WriteLine(string.Join(\",\", snapshot));",
        "explanation": "ToArray 在新增之前枚举得到 [2]；后续枚举 query 则读取新增后的源集合。",
        "expected": "2,4\n2",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "values初始是含1、2的可变List<int>。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "Where建立偶数筛选查询；此刻不复制源元素，也尚未生成最终偶数列表。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "ToArray立即枚举query，在当前源状态下生成独立数组[2]。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "向原列表追加4，源变成1、2、4，已有snapshot仍只有2。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "Join此时枚举query，读取最新源并输出2,4。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "Join枚举快照数组，只输出2；两次输入源及执行时间不同。"
          }
        ]
      }
    ],
    "trace": [
      "Join 开始枚举：1 被滤除，2 被映射为 4。",
      "3 被滤除，4 被映射为 16，输出 4,16。"
    ],
    "theory": [
      "多次枚举延迟查询可能重复计算，并读取不同时间的数据；昂贵或有副作用的数据源需谨慎。",
      "IEnumerable 查询操作不等同于数据库查询；IQueryable 的提供者可能把表达式翻译成 SQL，支持的语义取决于提供者。"
    ],
    "terms": [
      {
        "term": "deferred execution / enumeration time",
        "explanation": "Where仅建立查询描述，枚举时才读取源；重复枚举可能看到新的内容或重新执行昂贵计算。"
      },
      {
        "term": "ToArray / materialization",
        "explanation": "ToArray立即枚举当前结果并创建数组快照；之后新增源元素不会自动加入已经生成的数组。"
      }
    ]
  },
  {
    "overview": "实现 IDisposable 的资源需要确定性释放，using 声明把 Dispose 安排在作用域结束处。StringReader 在内存文本上工作，ReadLine 每次推进读取位置。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "创建 StringReader，文本含 learn、换行、practice；using var 确保离开当前作用域时调用 Dispose。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "ReadLine 读取第一行且不包含换行，游标推进到下一行开头，输出 learn。"
      }
    ],
    "variations": [
      {
        "title": "逐行读取直到结束",
        "code": "using var reader = new StringReader(\"learn\\npractice\");\nstring? line;\nwhile ((line = reader.ReadLine()) is not null)\n{\n    Console.WriteLine(line);\n}",
        "explanation": "循环用 null 表示流结束；空字符串仍是合法空行，不能与结束混同。",
        "expected": "learn\npractice",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "用两行内存文本构造StringReader，并安排当前作用域退出时释放它。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "声明string? line，允许变量接收ReadLine的末尾null结果。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "每次条件先读一行并赋给line，再用is not null判断；赋值表达式括号保证比较的是读取结果。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "左花括号开始while循环体；只有ReadLine已经返回非null行时进入，空字符串仍会被视为有效空行。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "输出当前行，第一轮learn、第二轮practice；空行若出现也会被正常输出。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "结束循环体后继续读取，第三次ReadLine为null退出，最终using释放资源。"
          }
        ]
      }
    ],
    "trace": [
      "reader 初始位置为首字符 l，第一次 ReadLine 返回 learn。",
      "WriteLine 显示 learn；作用域结束后 using 调用 Dispose，即使中途发生异常也执行释放。"
    ],
    "theory": [
      "垃圾回收负责托管内存，Dispose 用于及时关闭文件句柄等资源；不能用 GC 代替确定性释放。",
      "资源释放不意味着操作必然成功；读取、解析和权限错误仍需在合适层处理。"
    ],
    "terms": [
      {
        "term": "using declaration / deterministic disposal",
        "explanation": "using var在当前作用域结束时调用Dispose，包括异常展开路径；GC回收托管内存不能替代确定性资源释放。"
      },
      {
        "term": "ReadLine / end-of-stream sentinel",
        "explanation": "ReadLine返回不含换行的一行字符串，到末尾返回null；空行返回空字符串，因此不能用空串作为通用结束条件。"
      }
    ]
  },
  {
    "overview": "文本文件 I/O 要明确路径、编码和覆盖策略。WriteAllText 覆盖写入，ReadAllLines 一次读全部行；大文件可用流式接口降低内存占用。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "在当前工作目录覆盖创建 lesson-notes.txt，以 UTF-8 写入 learn、practice 两行及尾换行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "ReadAllLines 返回两个行字符串，尾换行不额外产生第三个空元素，Length 输出 2。"
      }
    ],
    "variations": [
      {
        "title": "区分覆盖与追加",
        "code": "const string path = \"lesson-append.txt\";\nFile.WriteAllText(path, \"learn\\n\", System.Text.Encoding.UTF8);\nFile.AppendAllText(path, \"practice\\n\", System.Text.Encoding.UTF8);\nConsole.WriteLine(string.Join(\",\", File.ReadAllLines(path)));",
        "explanation": "先覆盖建立受控内容，再显式 AppendAllText 追加；请在独立练习目录运行。",
        "expected": "learn,practice",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "const声明本次演示专用相对路径lesson-append.txt，编译后不允许重新赋给path。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "以UTF-8覆盖写入第一行learn及换行，重跑时不会无限叠加旧数据。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "AppendAllText同样采用UTF-8，把practice及换行追加到文件末尾。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "ReadAllLines返回两行字符串，Join用逗号组成一行展示；尾换行不生成第三条记录。"
          }
        ]
      }
    ],
    "trace": [
      "文件写入后字节表示两行文本；若文件已存在，旧内容被覆盖。",
      "按行读取得到 [learn,practice]，数量为 2。"
    ],
    "theory": [
      "相对路径基于进程工作目录，桌面快捷方式与命令行可能不同；生产代码应明确数据位置。",
      "先检查文件存在再读取仍可能发生竞态；应直接操作并按错误类型处理失败。"
    ],
    "terms": [
      {
        "term": "WriteAllText / overwrite",
        "explanation": "WriteAllText覆盖已有文本，AppendAllText明确追加；两者都是可能失败的文件I/O，不返回业务内容。"
      },
      {
        "term": "Encoding.UTF8 / text encoding",
        "explanation": "编码将字符串转换成文件字节；读写双方应约定编码，路径则基于当前工作目录解析。"
      }
    ]
  },
  {
    "overview": "System.Text.Json 把数据对象映射成 JSON 交换文本。匿名对象适合短小示例，公开属性名决定默认字段名；反序列化之后还需执行业务校验。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "匿名对象公开属性 done 为 bool true，Serialize 生成 JSON 对象文本并存入 raw。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "输出 {\"done\":true}；JSON 中的 true 是布尔字面量，不是带引号的字符串。"
      }
    ],
    "variations": [
      {
        "title": "反序列化后校验范围",
        "code": "var raw = \"{\\\"Count\\\":-1}\";\nvar item = System.Text.Json.JsonSerializer.Deserialize<Item>(raw);\nConsole.WriteLine(item is not null && item.Count >= 0 ? \"valid\" : \"invalid\");\nrecord Item(int Count);",
        "explanation": "JSON 语法与映射均成功，但负数违反业务约束，因此输出 invalid。",
        "expected": "invalid",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "raw保存合法JSON对象文本，Count字段值为负整数-1。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "Deserialize<Item>按record的Count成员映射，创建Count=-1的实例；JSON语法本身没有禁止负数。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "先排除null，再检查Count>=0；第二项失败，因此三元表达式输出invalid。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "record Item(int Count)声明目标数据形状和int成员类型，但类型声明没有自动加入非负约束。"
          }
        ]
      }
    ],
    "trace": [
      "对象中 done 的值是 C# bool true，序列化将其映射成 JSON true。",
      "raw 成为字符串，WriteLine 输出对象文本，而非对象的类型名。"
    ],
    "theory": [
      "序列化格式是接口的一部分；命名策略、日期格式和数字精度变化可能影响消费者。",
      "JSON null、缺失属性和默认值需要明确规则；解析成功不能替代必填、范围和权限校验。"
    ],
    "terms": [
      {
        "term": "JsonSerializer.Deserialize<T> / typed mapping",
        "explanation": "按目标类型T把JSON文本映射为对象，语法或类型不匹配可能抛异常；成功也不代表业务数据有效。"
      },
      {
        "term": "property pattern and null check / validation boundary",
        "explanation": "is not null先确认实例存在，&&短路后才读取Count；范围验证是解析之外的独立步骤。"
      }
    ]
  },
  {
    "overview": "async 方法通过 Task<T> 表达尚未完成的结果，await 组合完成后的流程。Task.Yield 用于本课演示异步让出；真实 I/O 通常直接 await 对应 API。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "Double 返回 Task<int>；await Task.Yield() 先让出当前执行，恢复后计算 n*2 并完成任务。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "顶层 await 等待 Double(3) 完成，取出 int 6 后输出；不是把 Task 对象直接打印。"
      }
    ],
    "variations": [
      {
        "title": "复用异步函数处理不同输入",
        "code": "async Task<int> Double(int n)\n{\n    await Task.Yield();\n    return n * 2;\n}\nint first = await Double(2);\nint second = await Double(5);\nConsole.WriteLine($\"{first},{second}\");",
        "explanation": "两次 await 按顺序取得 4 与 10；异步写法仍可表达顺序依赖。",
        "expected": "4,10",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Double声明为async Task<int>，调用者得到任务而非立即得到整数。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "左花括号开始异步函数体，每次调用拥有各自参数n与状态机，不会把上次调用参数当成全局配置。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "await Task.Yield让后续返回计算进入异步续体，当前调用可把控制权交回调用者。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "异步续体恢复后计算n*2，并以Return完成Task<int>结果；该语句不直接输出或创建新的控制台行。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "右花括号结束Double的异步方法定义；方法中的错误同样通过任务传递，调用者await时仍需处理失败。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "先调用Double(2)，await取得完成后的4再赋给first。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "上一行结束后再调用Double(5)，await取得10，流程是顺序组合。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "两个整数都准备好后插值输出4,10，不会打印Task类型名。"
          }
        ]
      }
    ],
    "trace": [
      "调用 Double(3) 后运行到 Yield，方法以未完成任务表示后续计算。",
      "恢复后返回 6，调用处的 await 取得 6，再执行 WriteLine。"
    ],
    "theory": [
      "async/await 编译为状态机；异步等待不要求为每次调用分配专属线程。",
      "应让异步调用链继续返回 Task 并 await；随意使用 .Result 或 .Wait 在部分同步上下文中可能死锁。"
    ],
    "terms": [
      {
        "term": "Task<T> / future result",
        "explanation": "Task<int>表达最终可能成功、失败或取消的整数结果；async方法不等于始终创建线程。"
      },
      {
        "term": "await / continuation",
        "explanation": "await在结果未完成时保存后续状态，完成后恢复并取得T；Task.Yield用于演示让出，不是模拟真实I/O的生产替代。"
      }
    ]
  },
  {
    "overview": "Task.WhenAll 将一组任务组合成一个任务；完成后的结果数组按输入任务顺序排列。执行是否并发取决于任务的启动与工作方式，WhenAll 负责等待与聚合。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "Task.FromResult 创建两个已完成任务，WhenAll 等待它们并按传入顺序组成 int[] {4,6}。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "string.Join 按数组顺序连接结果，输出 4,6。"
      }
    ],
    "variations": [
      {
        "title": "不同完成时间仍按输入排序",
        "code": "var first = new TaskCompletionSource<int>();\nvar second = new TaskCompletionSource<int>();\nTask<int[]> all = Task.WhenAll(first.Task, second.Task);\nsecond.SetResult(6);\nfirst.SetResult(4);\nConsole.WriteLine(string.Join(\",\", await all));",
        "explanation": "显式让第二个任务先完成，仍得到 first、second 的输入排列顺序。",
        "expected": "4,6",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "first创建一个尚未完成的整数任务源，它的Task供WhenAll等待。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "second独立创建另一个整数任务源，尚未设置结果；它与first的完成状态分别维护，便于控制完成顺序。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "WhenAll按first、second的顺序保存任务并返回组合Task<int[]>，目前两个任务尚未完成。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "先把second完成为6；组合任务仍需等待first，因此不会产生部分结果数组。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "再把first完成为4，组合任务完成，结果仍按输入顺序为[4,6]。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "await取得数组，Join按数组顺序输出4,6，明确区别完成次序与结果位置。"
          }
        ]
      }
    ],
    "trace": [
      "两个 FromResult 已完成，输入序列分别承载 4、6。",
      "WhenAll 的结果第零项来自第一个任务，第一项来自第二个任务，Join 输出 4,6。"
    ],
    "theory": [
      "WhenAll 不限制并发数量；大量网络请求通常还需 SemaphoreSlim 等机制控制负载。",
      "部分任务失败时组合任务失败，其他任务不会因此自动取消；错误汇总和取消要有明确策略。"
    ],
    "terms": [
      {
        "term": "Task.WhenAll / ordered aggregation",
        "explanation": "WhenAll等待传入任务全部完成，结果数组按输入顺序排列；它不会按完成先后重新排序。"
      },
      {
        "term": "TaskCompletionSource<T> / explicit completion",
        "explanation": "该对象提供Task供消费者等待，生产者用SetResult显式完成；同一任务不能成功设置结果两次。"
      }
    ]
  },
  {
    "overview": "CancellationTokenSource 发布取消请求，Token 让工作方观察请求。取消是协作协议；工作循环或支持 token 的 API 必须主动响应，Dispose 则释放源的资源。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "创建取消源并用 using 安排释放；此刻 Token 尚未请求取消。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "Cancel 把取消请求状态置为真，并通知已注册的响应者；不强制杀死线程。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "读取 token 的 IsCancellationRequested，输出 True。"
      }
    ],
    "variations": [
      {
        "title": "工作方显式响应请求",
        "code": "using var source = new CancellationTokenSource();\nsource.Cancel();\ntry\n{\n    source.Token.ThrowIfCancellationRequested();\n    Console.WriteLine(\"work\");\n}\ncatch (OperationCanceledException)\n{\n    Console.WriteLine(\"cancelled\");\n}",
        "explanation": "检查点抛出取消异常，工作语句被跳过；捕获后明确报告取消。",
        "expected": "cancelled",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "创建取消源并用using安排结束时释放资源；最初尚未请求取消。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "Cancel发布请求，把Token的取消状态置为真。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "try保护工作方检查点，便于把取消与正常成功分别反馈。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "左花括号打开try体；先执行取消检查再运行后面的work输出，确保收到请求时不宣称已执行工作。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "Token已取消，ThrowIfCancellationRequested立即抛OperationCanceledException。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "该输出位于抛出点之后，本次不会执行，因而没有错误地显示work已完成。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "结束try正常区域，异常控制流转向匹配的catch。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "catch专门捕获取消异常，不把它当作普通数值结果。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "左花括号打开匹配取消异常的catch体，后续语句只在检查点抛OperationCanceledException时执行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "输出cancelled说明工作已在检查点停止，后面using仍会释放source。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "结束catch；示例没有运行需要强行终止的后台线程。"
          }
        ]
      }
    ],
    "trace": [
      "新 source 的请求状态为 false；Cancel 后变为 true。",
      "读取 Token 状态打印 True；示例并未启动需要被终止的后台任务。"
    ],
    "theory": [
      "请求取消与任务已经完成取消是两件事；调用者通常还要等待任务结束才能安全释放相关资源。",
      "取消检查应位于合适粒度，既减少停止延迟，也避免在不安全的半完成状态中断状态更新。"
    ],
    "terms": [
      {
        "term": "CancellationToken / cooperative request",
        "explanation": "Token向工作方暴露取消请求，Cancel只发布状态；同步循环若不主动检查就不会被强行终止。"
      },
      {
        "term": "ThrowIfCancellationRequested / checkpoint",
        "explanation": "有请求时抛OperationCanceledException，无请求时正常返回；它是可规划的协作停止检查点。"
      }
    ]
  },
  {
    "overview": "显式测试把输入与期望结果对应起来。平均值函数先定义空数组策略，再处理普通数据；成功信息必须放在检查之后，避免正常退出被误判为正确。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "Average 空数组返回 0，否则调用 LINQ Average；三元表达式只计算选中的分支，因此空数组不会调用会抛错的聚合。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "短路或表达式检查两项期望，任何一项不符就抛异常；所有检查通过才能继续。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "输出 2 tests passed，表明前面两个条件都没有失败。"
      }
    ],
    "variations": [
      {
        "title": "增加单元素与负数测试",
        "code": "double Average(int[] values) => values.Length == 0 ? 0 : values.Average();\nvar cases = new (int[] Input, double Expected)[]\n{\n    ([], 0), ([7], 7), ([-2, 2], 0), ([2, 4], 3)\n};\nforeach (var test in cases)\n{\n    if (Average(test.Input) != test.Expected) throw new Exception(\"test failed\");\n}\nConsole.WriteLine($\"{cases.Length} tests passed\");",
        "explanation": "使用元组保存测试数据，覆盖空、单值、正负抵消和普通输入。",
        "expected": "4 tests passed",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Average先检查空数组再调用LINQ Average，返回double使平均值不被截断。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "声明元组数组，元组Input为int[]、Expected为double，约束每组测试数据的形状。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "左花括号开始测试元组数组的初始器，后续每个二元组都必须符合Input数组与Expected数值的类型。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "四个元组覆盖空数组、单值7、正负抵消和2/4均值；内部集合表达式按int[]目标类型推断。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "右花括号与分号结束数组初始器，完整四项案例被赋给cases；这一步仅构造数据，还没有运行断言。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "foreach逐个取得元组test，保留输入与期望的对应关系。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "左花括号打开每组测试的循环体；test变量保存当前输入与期望，断言结果不复用前一组的值。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "用test.Input调用函数，与test.Expected比较；不符则抛异常，不执行最终成功输出。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "结束循环，继续检查剩余案例；四轮都通过后才能到下一行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "cases.Length为4，插值生成4 tests passed，报告实际检查案例数。"
          }
        ]
      }
    ],
    "trace": [
      "Average([]) 返回 0，第一项比较为 false，继续计算第二项。",
      "Average([2,4]) 返回 3，第二项也为 false，因此不抛异常并输出成功。"
    ],
    "theory": [
      "测试样例验证选定行为，不能穷尽所有输入；边界分析、性质测试与代码审查可以补充证据。",
      "浮点统计结果一般使用容差比较；本课选用能精确表示的整数均值使断言稳定。"
    ],
    "terms": [
      {
        "term": "value tuple / structured test data",
        "explanation": "(int[] Input,double Expected)是含命名字段的值元组，用于将输入与期望配对；访问字段无需位置猜测。"
      },
      {
        "term": "data-driven assertion / case loop",
        "explanation": "foreach对每个案例调用同一函数并比较结果；失败抛异常，只有所有当前案例通过才报告成功数量。"
      }
    ]
  }
];

export default guides;

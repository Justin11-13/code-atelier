import type { TopicGuide } from "../types";

const guides: TopicGuide[] = [
  {
    "overview": "print 是观察程序结果的出口：可以输出字符串、数值或多个对象，也可用 sep 指定分隔符、用 end 改变结尾。源码中的引号界定字符串，通常不会出现在输出中；交互解释器显示表达式与脚本主动 print 是两种行为。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "先求值括号内的字符串对象 \"Hello, Python!\"，再调用内置函数 print。print 把文字和默认的换行符写到 stdout。函数本身返回 None，但这里没有再次打印这个返回值，因此只有一行问候。"
      }
    ],
    "variations": [
      {
        "title": "sep：默认空格、自定义分隔与空分隔",
        "code": "print(\"Ada\", \"Python\")\nprint(\"Ada\", \"Python\", sep=\" -> \")\nprint(\"Ada\", \"Python\", sep=\"\")\nprint(\"Ada\", sep=\"-\")",
        "explanation": "同一次调用的输出值以逗号分开，sep决定值与值之间的连接内容。四行分别对照默认值、自定义值、空字符串和只有一个值的情况；每行仍使用默认换行。",
        "expected": "Ada Python\nAda -> Python\nAdaPython\nAda",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "没有写sep时使用默认单个空格，两个值之间插入空格，得到Ada Python。逗号是分隔源码实参的语法，本身不作为逗号字符输出。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "sep=\" -> \"用关键字名称覆盖默认分隔符，仅在Ada与Python之间插入这四个字符。若写成print(\"Ada\",\"Python\",\" -> \")，箭头会变为第三个输出值，不能替代sep设置。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "sep=\"\"指定长度为0的空字符串，因此两份内容紧接成为AdaPython。它不会移除内容自身已有的空格，只是不再额外插入分隔字符。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "本次只有一个输出值，值之间不存在间隙，所以sep=\"-\"没有任何可插入的位置，输出仍是Ada。它不会把单词内部拆成A-d-a，也不会在末尾加横线。"
          }
        ]
      },
      {
        "title": "end：连续输出与换行",
        "code": "print(\"loading\", end=\"\")\nprint(\"...\", end=\"!\\n\")\nprint(\"done\")",
        "explanation": "end控制一次调用全部内容写完之后的结尾；它独立于sep。去掉第一次调用的换行后，第二次输出会接在同一行，再用感叹号和换行结束。",
        "expected": "loading...!\ndone",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "end=\"\"让第一句写出loading后不追加换行，光标仍在同一行末尾；print本身正常完成，并不是程序还在等待下一个参数。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "第二句从当前位置写出...，再按end=\"!\\n\"追加!和一个换行，首行成为loading...!。源码\\n代表实际换行，不会显示反斜杠和n。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "没有显式end，默认恢复为\"\\n\"，因此done从新的一行开始并再换行。上一次调用指定的end不会变成全局设置。"
          }
        ]
      },
      {
        "title": "控制分隔符与结尾",
        "code": "print(\"Ada\", \"Python\", sep=\" -> \", end=\"!\\n\")\nresult = print(\"ready\")\nprint(result)",
        "explanation": "第一行将两个实参用箭头连接。第二行先输出 ready，再把 print 返回的 None 绑定给 result；第三行才会把 None 打印出来。",
        "expected": "Ada -> Python!\nready\nNone",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "本行两个位置实参是 \"Ada\" 和 \"Python\"。sep=\" -> \" 是关键字实参，覆盖默认空格，所以中间插入 空格、箭头、空格；end=\"!\\n\" 覆盖默认换行，在Python后加!再换行。sep和end自身不作为第三/第四个输出值。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "=先执行右边print(\"ready\")，它按默认end写出ready并换行，然后返回None。result接住的是None，不是字符串ready；本次赋值不再输出任何文字。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "读取result得到None，外层print把它转换为文字None并追加换行。这一行才让你看见返回值；前面的ready属于副作用，两者是不同的输出。"
          }
        ]
      }
    ],
    "trace": [
      "读取字符串时得到 14 个字符的问候内容，引号只属于源码语法。",
      "调用 print 后 stdout 得到 Hello, Python! 与换行；执行结束不会额外打印 None。"
    ],
    "theory": [
      "stdout 是可被终端、文件或判题器接收的输出流；日志或调试信息混入它会改变精确输出判题结果。",
      "函数的副作用与返回值应分开理解：print 写输出，return 交付值，赋值把名称绑定到值；三者可以发生在同一条语句里。"
    ],
    "terms": [
      {
        "term": "print(*objects, sep=\" \", end=\"\\n\", file=None, flush=False)",
        "explanation": "print 是内置函数，无需 import。圆括号表示调用；objects 是要输出的零个或多个值，逗号分隔实参，数值会转换为文字。配置参数写成 名称=值，放在待输出值后面；调用后返回 None。file=None 使用当前标准输出，flush=False 允许流缓冲；本课工作台收集 stdout，不演示文件重定向。"
      },
      {
        "term": "sep / separator / 分隔符",
        "explanation": "sep 指定同一次 print 调用中相邻两个输出值之间插入的字符串，默认是一个空格 \" \"。print(\"A\", \"B\", sep=\"-\") 输出 A-B；sep=\"\" 则输出 AB。它不会拆开一个字符串内部的字符，也不加在开头或结尾。一个值没有间隙，因此 print(\"AB\", sep=\"-\") 仍是 AB。sep 要写成关键字实参且值必须是字符串或 None；None 恢复默认分隔符，数字会引发 TypeError。"
      },
      {
        "term": "end / 结尾字符",
        "explanation": "end 指定本次输出完所有值后追加什么，默认 \"\\n\" 代表换行。因此连续两次 print 通常分两行。end=\"\" 不追加任何字符，下次输出接在同一行；end=\"!\\n\" 则先追加感叹号再换行。end 不负责两个值之间的分隔，也不会修改已输出的文字。"
      },
      {
        "term": "escape sequence / 转义序列 \\n",
        "explanation": "源码字符串里的反斜杠加 n（\\n）表示一个换行字符，不是两个可见字母。\"!\\n\" 有感叹号和换行两个字符。引号界定字符串而不参与输出；需要打印一个反斜杠时用两个反斜杠，实际使用要区分源码拼写与运行时字符串。"
      },
      {
        "term": "side effect / return value / 副作用与返回值",
        "explanation": "print 的副作用是向 stdout 写文本；它的返回值固定为 None，表示没有交回可计算的结果。result = print(\"ready\") 会先打印 ready，再把 None 绑定到 result；只有另写 print(result) 才会显示 None。= 是赋值，不会自动输出。"
      }
    ],
    "solutionWalkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "调用print，唯一位置实参改为字符串\"Hello, Code Atelier!\"，因此不需要sep；默认end=\"\\n\"在这句问候后换行。引号不显示，源码末尾不必写分号；print仍返回None但没有打印这个返回值。"
      }
    ]
  },
  {
    "overview": "Python 名称绑定对象而不预先锁定类型。= 建立或改变绑定，右侧表达式先计算；type(value) 返回类型对象，type(value).__name__ 读取该类型的简短名称。打印值、返回值和保存值各有用途，不能互相替代。",
    "walkthrough": [
      {
        "from": 1,
        "to": 2,
        "explanation": "price = 12 将名称 price 绑定到整数对象 12。第二行先读取旧 price，计算 12 + 3 得到新整数 15，再把 price 重新绑定到 15；它既不是数学等式，也不会自动输出。整数不可变，这不是把对象 12 改成 15。"
      },
      {
        "from": 3,
        "to": 4,
        "explanation": "print(price) 输出 15。type(price) 得到 int 类型对象，单独 print(type(price)) 会显示 <class 'int'>；.__name__ 再取出字符串 \"int\"，所以当前第二行输出是 int。这里没有函数 return；print 返回 None，赋值则只保存绑定。"
      }
    ],
    "variations": [
      {
        "title": "比较类型对象、类型名和返回值",
        "code": "def increase(value):\n    return value + 3\n\nprice = 12\nprice = increase(price)\nprint(price)\nprint(type(price))\nprint(type(price).__name__)\nprice = \"15\"\nprint(type(price).__name__)",
        "explanation": "increase 用 return 把 15 交回调用处，赋值保存它，print 才输出它。随后 price 重新绑定字符串；type 的结果是类型对象，而 __name__ 是该对象的名称字符串。",
        "expected": "15\n<class 'int'>\nint\nstr",
        "walkthrough": [
          {
            "from": 1,
            "to": 2,
            "explanation": "def建立名为increase的函数，value是调用时接收实参的局部参数，冒号后的缩进是函数体。return value+3把计算结果交回调用者；定义阶段没有数值也不输出。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "price先引用整数12；increase(price)把12传给value，得到15，再由price=重新绑定。若只调用increase(price)而不保存，旧price仍为12。"
          },
          {
            "from": 6,
            "to": 8,
            "explanation": "第一行输出数值15；type(price)取得int类型对象，print显示<class 'int'>；再读.__name__得到字符串int。__name__两边是双下划线，它是属性而不是一个要调用的方法。"
          },
          {
            "from": 9,
            "to": 10,
            "explanation": "带引号的\"15\"是字符串。赋值后price改为引用str对象，不把之前整数转换成可变对象；末行读取新对象的类型名，因此显示str。"
          }
        ]
      }
    ],
    "trace": [
      "第 1 行后 price → 12；第 2 行右侧算得 15，重新绑定后 price → 15。",
      "第 3 行输出 15；第 4 行依次求值 price、type(price)、.__name__，最终输出 int。"
    ],
    "theory": [
      "动态类型不等于没有类型：对象有确定的运行时类型，错误的运算组合仍会抛出 TypeError；类型注解通常不在运行时强制转换。",
      "实习代码中用 isinstance(value, int) 检查兼容类型往往比比较类型名可靠；但 bool 是 int 的子类，严格业务整数校验还要明确是否接受布尔值。"
    ],
    "terms": [
      {
        "term": "name binding / 名称绑定",
        "explanation": "= 先求右侧值，再让左侧名称引用该对象。price = price + 3 先读取旧值再重新绑定；它不是比较，相等比较写 ==。函数参数 value 也只是当前调用中的局部名称。"
      },
      {
        "term": "type / __name__ / 类型对象与类型名",
        "explanation": "type(value) 返回类型对象，可进一步读取其字符串属性 __name__，不是给它再加括号调用。print(type(15)) 显示 <class 'int'>，print(type(15).__name__) 显示 int。int 与 str 是不同类型，数字字符串不能直接参与整数加法。"
      },
      {
        "term": "def / return",
        "explanation": "def increase(value): 定义带一个输入参数的函数，缩进指定函数体；定义时不执行加法。increase(price) 才调用它，return 把 value+3 交回，再由 price = 保存；没有 print 的计算不会自己显示。"
      }
    ]
  },
  {
    "overview": "/ 求真除法，// 求向下取整的商，% 求配套余数，divmod 同时得到两者。分页、时分秒拆分和周期计算常用后两项；遇到负数必须先确定业务要向下取整还是朝零截断。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "7 / 2 得到浮点数 3.5；即使两个操作数都是 int，真除法也不会保留整数商。print 将这个浮点结果输出。"
      },
      {
        "from": 2,
        "to": 3,
        "explanation": "-7 / 2 是 -3.5，向负无穷取整得到 -4，所以第二行不是 -3。7 % 2 得到 1，因为 7 = 3 × 2 + 1；余数与非零除数同号或为零。"
      }
    ],
    "variations": [
      {
        "title": "负数商与余数一起验证",
        "code": "a, b = -7, 2\nq, r = divmod(a, b)\nprint(q, r)\nprint(q * b + r == a)\nprint(7 % -2)",
        "explanation": "divmod 避免分别计算商和余数。负被除数得到商 -4、余数 1；改用负除数时 7 % -2 为 -1，仍满足重建等式。",
        "expected": "-4 1\nTrue\n-1",
        "walkthrough": [
          {
            "from": 1,
            "to": 2,
            "explanation": "先把-7与2分别绑定到a与b。divmod(a,b)同时返回向下取整的商-4和余数1，q,r按位置解包；不需要先声明元组变量。"
          },
          {
            "from": 3,
            "to": 4,
            "explanation": "print(q,r)用默认空格输出-4 1。重建表达式先算-4*2+1=-7，再和a比较得到True，验证商余数满足同一等式。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "除数改为-2后，7//-2=-4，因7=(-4)*(-2)+(-1)，余数为-1。不能套用“余数一定非负”的规则，Python余数符号跟非零除数一致。"
          }
        ]
      }
    ],
    "trace": [
      "第一行执行 7 / 2 → 3.5，然后打印；它不会影响后两条独立表达式。",
      "第二行 -7 // 2 → -4；第三行 7 % 2 → 1，总计三行输出。"
    ],
    "theory": [
      "对整数且 b != 0，总有 a == (a // b) * b + a % b；可用这条不变量检查负数边界。",
      "零作除数会抛出 ZeroDivisionError；浮点 // 仍可能返回 float，并受到浮点表示误差影响，金额和计数宜先明确数据表示。"
    ],
    "terms": [
      {
        "term": "division / floor division / modulo",
        "explanation": "/ 对整数也返回浮点商；// 的商向负无穷取整，不是朝零；% 的非零余数和除数同号。整数运算要求除数非零，否则抛出 ZeroDivisionError。"
      },
      {
        "term": "divmod(a, b) / unpacking",
        "explanation": "divmod 返回 (a // b, a % b) 二元组；q, r = ... 按位置把两项分别绑定到名称。a, b = -7, 2 也是解包赋值。== 比较后得到布尔 True/False，不改变两侧数值。"
      }
    ]
  },
  {
    "overview": "字符串支持从零开始的索引、负索引、左闭右开的切片，以及 lower、strip、split、join 等转换。单个索引取一个字符，切片取一个子串；转换方法返回新字符串，需赋值才能保留结果。",
    "walkthrough": [
      {
        "from": 1,
        "to": 2,
        "explanation": "word 保存 \"Python\"，索引 0、1、2 分别是 P、y、t。word[0:3] 包含起点 0，不包含终点 3，因此输出 Pyt；不是 Pyth。"
      },
      {
        "from": 3,
        "to": 4,
        "explanation": "负索引 -1 从末端取字符，得到 n。lower() 产生新字符串 \"python\" 并被 print 输出，原 word 仍为 \"Python\"，因为 str 不可变。"
      }
    ],
    "variations": [
      {
        "title": "步长切片与清洗",
        "code": "word = \"  Python  \"\ncleaned = word.strip()\nprint(cleaned[::-1])\nprint(cleaned[::2])\nprint(word == cleaned)",
        "explanation": "strip 去掉两端空白；[::-1] 使用负步长倒序，[::2] 每隔一个字符取一次。单独保存 cleaned，保留原始输入用于核对。",
        "expected": "nohtyP\nPto\nFalse",
        "walkthrough": [
          {
            "from": 1,
            "to": 2,
            "explanation": "word包含左右各两个空格，strip()默认从两端移除空白，返回\"Python\"绑定到cleaned；中间空白不受影响，word原值保留。"
          },
          {
            "from": 3,
            "to": 4,
            "explanation": "[::-1]省略边界并将步长设为-1，从最后的n向前得到nohtyP。[::2]从索引0开始取0/2/4，即P/t/o，得到Pto，二者都生成新字符串。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "==比较内容，不是赋值。word仍含两端空格而cleaned没有，比较为False；这证明strip返回副本，没有原地改动原字符串。"
          }
        ]
      }
    ],
    "trace": [
      "word 长度是 6，0:3 提取前三个字符，-1 对应索引 5。",
      "lower 返回新值用于输出；代码结束时 word 仍含大写 P。"
    ],
    "theory": [
      "越界单索引会抛出 IndexError，越界切片通常截到有效范围；空字符串可以安全切片但不能取 [0]。",
      "Python 字符串按 Unicode 码点索引，用户看到的一个表情或组合字形可能由多个码点构成；len 不总等于屏幕字形数。"
    ],
    "terms": [
      {
        "term": "slice / start:stop:step",
        "explanation": "下标从 0 开始；省略起点/终点使用适合步长方向的边界，省略 step 默认 1。切片不包含 stop；[::-1] 用 -1 从末尾反向读取，[::2] 用正步长2读取索引0/2/4。step 不能为0。"
      },
      {
        "term": "str.strip() / str.lower()",
        "explanation": "strip() 默认移除两端空白，不清除中间空格；lower() 返回小写副本。两者都返回新字符串，原 str 不变。给 strip(chars) 传字符串时，含义是从两端移除该字符集合，不是删除完整前缀。"
      }
    ]
  },
  {
    "overview": "input 读取一行文本并去掉末尾换行，int、float 负责显式转换。读取、语法转换、业务范围校验应分层处理；输入为空、格式不合法和超出允许范围是不同问题。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "工作台 stdin 预置 \"20\"。input() 先返回字符串 \"20\"，int 再把它解析成整数 20，最后赋给 age。不能直接将 input() 的字符串和整数 1 相加。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "age + 1 求得整数 21，print 输出它；这里不会改变 age，本例执行结束时 age 仍是 20。若输入 \"twenty\"，转换会在到达本行前抛出 ValueError。"
      }
    ],
    "variations": [
      {
        "title": "同时处理格式与年龄范围",
        "code": "raw = input()\ntry:\n    age = int(raw)\nexcept ValueError:\n    print(\"invalid integer\")\nelse:\n    if 0 <= age <= 130:\n        print(age + 1)\n    else:\n        print(\"age out of range\")",
        "stdin": "20",
        "explanation": "try 仅包围转换；else 只在转换成功后检查业务范围。将 stdin 改为 abc 会输出 invalid integer，改为 -1 会输出 age out of range。",
        "expected": "21",
        "walkthrough": [
          {
            "from": 1,
            "to": 3,
            "explanation": "input先读一行文本，保存在raw；try只包围int(raw)转换。预置20会得到整数20；abc会在第3行抛ValueError并转入except，不再进入成功分支。"
          },
          {
            "from": 4,
            "to": 6,
            "explanation": "except ValueError匹配数字文本错误并输出invalid integer；else属于try，只在转换成功时执行。它不是if的else，缩进层次决定它对应哪一结构。"
          },
          {
            "from": 7,
            "to": 10,
            "explanation": "0<=age<=130要求两个边界同时成立；20通过，输出21。若输入-1，int仍成功，但范围不通过，内层else输出age out of range；语法有效不代表业务值有效。"
          }
        ]
      }
    ],
    "trace": [
      "stdin \"20\" → input 返回 str \"20\" → int 返回 int 20 → age 绑定 20。",
      "计算 20 + 1 → 21，stdout 仅包含 21；读取输入不会自动回显到标准输出。"
    ],
    "theory": [
      "int(\"20.5\") 不会自动四舍五入，而是抛出 ValueError；int(20.5) 对已存在的 float 朝零截断，这是不同输入类型的规则。",
      "读取耗尽会遇到 EOFError；批处理输入要明确行数和缺失策略，不能把缺行静默当成合法的零。"
    ],
    "terms": [
      {
        "term": "input(prompt) / int(text)",
        "explanation": "input 可接提示字符串，缺省不显示提示；返回去掉行尾换行的字符串。int(text) 默认按十进制解析整数，错误格式抛 ValueError；本例不在 input 中放提示以免改变精确输出。"
      },
      {
        "term": "try / except ValueError / else",
        "explanation": "try 中失败后立即转到匹配的 except；else 只在 try 没有异常时执行。except 捕获的是格式错误，后续 0 <= age <= 130 是业务范围检查，两者分别报告原因。"
      }
    ]
  },
  {
    "overview": "if / elif / else 表达互斥的分支链，缩进确定每一分支的范围。比较可以组合成区间判断；多个独立 if 则能执行多段逻辑，应按业务是否互斥选择写法。",
    "walkthrough": [
      {
        "from": 1,
        "to": 3,
        "explanation": "score 为 80。首先判断 80 >= 80 得到 True，于是进入缩进块输出 excellent；>= 明确把边界 80 归入优秀档。"
      },
      {
        "from": 4,
        "to": 7,
        "explanation": "因为首个分支已经命中，整个 elif 与 else 都跳过。虽然 80 >= 60 也成立，这次不会再输出 pass；else 只处理前面条件全假的情况。"
      }
    ],
    "variations": [
      {
        "title": "先拒绝不合法分数",
        "code": "score = 60\nif not 0 <= score <= 100:\n    print(\"invalid\")\nelif score >= 80:\n    print(\"excellent\")\nelif score >= 60:\n    print(\"pass\")\nelse:\n    print(\"retry\")",
        "explanation": "先做范围校验，避免 120 被归入 excellent。60 命中及格边界；改为 59、80、101 可分别验证 retry、excellent、invalid。",
        "expected": "pass",
        "walkthrough": [
          {
            "from": 1,
            "to": 3,
            "explanation": "score=60，0<=60<=100为True，not取反后是False，跳过invalid；这一步先拒绝范围外值，避免120直接被优秀分支接受。"
          },
          {
            "from": 4,
            "to": 7,
            "explanation": "60>=80为False，继续检查60>=60为True，执行print(\"pass\")。>=包含边界，因此60及格；如果写>，会把恰好60误分到retry。"
          },
          {
            "from": 8,
            "to": 9,
            "explanation": "else仅在之前所有条件都没命中时执行，例如59得到retry。当前已经命中pass，所以此块跳过；输出只有一行pass，不会同时打印多档结果。"
          }
        ]
      }
    ],
    "trace": [
      "score = 80 后首条件为 True，执行第 3 行。",
      "控制流跳到分支链末尾，输出只有 excellent；把 score 改为 60 时首条件 False、第二条件 True。"
    ],
    "theory": [
      "分支顺序影响语义：若把 >= 60 放在 >= 80 前，80 会先被较宽的条件截获。",
      "边界值测试应覆盖 59/60、79/80，以及范围外输入；只测一个普通分数无法发现 > 与 >= 的错误。"
    ],
    "terms": [
      {
        "term": "if / elif / else",
        "explanation": "if 后表达式产生真假，冒号和缩进组成分支；elif 只有之前条件都假才判断，else 无需条件。链中只执行首个命中的分支。"
      },
      {
        "term": "chained comparison / not",
        "explanation": "0 <= score <= 100 同时要求两边成立，等价于两个比较用 and 连接；not 将整个区间结果取反。因此 not 0 <= score <= 100 检查范围外，不表示只把0取反。"
      }
    ]
  },
  {
    "overview": "for 可遍历任意可迭代对象，range(start, stop, step) 提供整数序列而不一次生成列表。累加器适合统计总数、总额和条件计数；简单求和可直接用 sum。",
    "walkthrough": [
      {
        "from": 1,
        "to": 3,
        "explanation": "total 在循环外初始化为 0。range(1, 4) 依次提供 1、2、3；每轮 total += n 读取旧 total 与 n 相加再保存，累计值依次为 1、3、6。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "print 没有缩进，因此循环完全结束后只执行一次并输出 6。若把它缩进到循环内，就会分别输出 1、3、6。"
      }
    ],
    "variations": [
      {
        "title": "带步长的偶数累加",
        "code": "total = 0\nfor n in range(2, 9, 2):\n    total += n\nprint(total)\nprint(sum(range(2, 9, 2)))",
        "explanation": "起点 2、停止值 9、步长 2 产生 2/4/6/8。循环与 sum 是同一计算的两种表达，后者在只需要结果时更直接。",
        "expected": "20\n20",
        "walkthrough": [
          {
            "from": 1,
            "to": 3,
            "explanation": "total初始化为0；range(2,9,2)起点2、停止值9不含、步长2，产生2/4/6/8。每轮+=更新累计值，依次变成2、6、12、20。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "循环外print只运行一次输出20。第二行用sum从同样的range逐项求和，默认初始值0，也得到20；sum不需要先把range转为list。"
          }
        ]
      }
    ],
    "trace": [
      "进入循环前 total=0；处理 n=1 后 total=1，处理 n=2 后 total=3。",
      "处理 n=3 后 total=6；range 不提供 4，退出后打印一次 6。"
    ],
    "theory": [
      "累加初始值必须是运算的单位元：加法用 0、乘法用 1；空迭代时会直接保留初始值。",
      "range 支持负步长但步长不能为 0；若方向与起止值不符，例如 range(1, 4, -1)，得到空序列。"
    ],
    "terms": [
      {
        "term": "range(start, stop, step)",
        "explanation": "只给一个参数时为 range(0, stop, 1)；两个参数时步长默认1；三个参数显式指定步长。stop 不包含在内，range(2,9,2) 为2/4/6/8，step=0 无效。range 惰性表示整数范围，不先建大列表。"
      },
      {
        "term": "augmented assignment / sum",
        "explanation": "total += n 在本课整数上表示读取 total+n 后重新绑定。sum(iterable, start=0) 依次求和，空输入返回初始值0；它不修改输入。for 的缩进决定哪些语句每轮执行，循环外 print 只执行一次。"
      }
    ]
  },
  {
    "overview": "while 用于次数不预先确定的重复过程，每轮开始检查条件。break 立即退出最近一层循环，continue 跳到下一轮；状态更新必须使程序有机会到达终止条件。",
    "walkthrough": [
      {
        "from": 1,
        "to": 3,
        "explanation": "n 从 0 开始；只要 n < 5 就进入循环，进入后先加 1。所以循环体第一次检查内部条件时 n 已是 1，不是 0。"
      },
      {
        "from": 4,
        "to": 6,
        "explanation": "内部 if 在 n 达到 3 时执行 break，立即离开 while，不再继续到 4 或 5。循环外的 print 因此输出 3；break 不会把 n 清零。"
      }
    ],
    "variations": [
      {
        "title": "先跳过奇数，再在阈值退出",
        "code": "n = 0\ntotal = 0\nwhile n < 8:\n    n += 1\n    if n % 2:\n        continue\n    total += n\n    if total >= 10:\n        break\nprint(n, total)",
        "explanation": "更新 n 放在 continue 前，避免停在同一个奇数。累计偶数 2、4、6 得到 12 后 break，说明阈值是达到或超过而不保证刚好等于。",
        "expected": "6 12",
        "walkthrough": [
          {
            "from": 1,
            "to": 4,
            "explanation": "n和total分别初始化0。while每轮检查n<8，进入后先把n增加1，确保后续continue也不会跳过状态推进。第一轮n=1，尚未做累加。"
          },
          {
            "from": 5,
            "to": 6,
            "explanation": "n%2在奇数时为1，即真，continue跳过本轮后面的累加与阈值检查。偶数时余数0为假，才向下执行；它不是从while退出。"
          },
          {
            "from": 7,
            "to": 10,
            "explanation": "偶数2、4、6使total依次为2、6、12；12>=10触发break，直接跳到循环外print，输出n=6,total=12。阈值是达到或超过，因此不保证恰好10。"
          }
        ]
      }
    ],
    "trace": [
      "n=0 检查通过，第一、二轮依次把 n 变为 1、2，均未触发 break。",
      "第三轮 n=3 命中 break，跳到第 6 行；外层 n < 5 不再重新判断。"
    ],
    "theory": [
      "证明循环终止通常需要一个持续接近边界的量；忘记状态更新或让 continue 跳过更新都可能导致死循环。",
      "break 只退出最近的一层循环；嵌套搜索需明确结果如何传给外层，可用函数 return 表达整个搜索完成。"
    ],
    "terms": [
      {
        "term": "while / break / continue",
        "explanation": "while 在每轮开始前检查条件；break 直接退出最近一层循环，continue 跳过本轮剩余语句并开始下一轮条件检查。它们不清空变量，也不退出整个程序。"
      },
      {
        "term": "truthiness / n % 2",
        "explanation": "余数0在条件里为假、非零为真，所以 if n % 2 在正整数上选中奇数。先 n += 1 再 continue，才能保证状态继续推进；遗漏更新可能使工作台超时。"
      }
    ]
  },
  {
    "overview": "list 是有序可变容器，append 追加一个元素、extend 追加一批、pop 移除并返回元素。赋值只共享引用；切片、list.copy 创建浅副本，嵌套对象要另行考虑。",
    "walkthrough": [
      {
        "from": 1,
        "to": 3,
        "explanation": "items 创建列表 [2, 4]，other = items 让两个名称指向同一个列表。other.append(6) 原地修改共享对象；append 返回 None，此处没有把它赋回变量。"
      },
      {
        "from": 4,
        "to": 5,
        "explanation": "items 看到同一个已经追加的列表，先输出 [2, 4, 6]。sum 从其中读取三个数字相加得到 12；求和本身不会改变列表。"
      }
    ],
    "variations": [
      {
        "title": "独立外层列表与共享嵌套值",
        "code": "items = [[2], [4]]\nother = items.copy()\nother.append([6])\nother[0].append(8)\nprint(items)\nprint(len(other))",
        "explanation": "copy 复制外层，因此给 other 追加第三项不影响 items 的长度；第一项仍共享同一个内层列表，所以追加 8 会从两侧看到。",
        "expected": "[[2, 8], [4]]\n3",
        "walkthrough": [
          {
            "from": 1,
            "to": 2,
            "explanation": "items有两个内层列表[2]、[4]。copy()新建一个外层列表other，但其两项仍引用原来的内层列表；这叫浅复制，不是把所有层都复制。"
          },
          {
            "from": 3,
            "to": 4,
            "explanation": "other.append([6])仅改other外层，长度变3；other[0]仍指向items[0]的同一列表，对它append(8)会让两边首项都变为[2,8]。两个append均返回None。"
          },
          {
            "from": 5,
            "to": 6,
            "explanation": "items外层长度仍2，内容为[[2,8],[4]]。len(other)统计外层元素为3，不把内层数字个数加起来；两个输出展示了外层独立、内层共享。"
          }
        ]
      }
    ],
    "trace": [
      "items 与 other 最初都引用 [2, 4]；append 后唯一的列表内容变成 [2, 4, 6]。",
      "两次 print 分别读取列表表示与数值总和，产生 [2, 4, 6] 和 12。"
    ],
    "theory": [
      "用 is 判断两个引用是否指向同一对象，用 == 比较内容；内容相等不证明是同一个容器。",
      "列表末尾 append 通常为摊销 O(1)，中间插入或删除需移动后续元素；队列频繁从头删除时可考虑 collections.deque。"
    ],
    "terms": [
      {
        "term": "list.copy() / shallow copy",
        "explanation": "copy() 无参数，返回新的外层列表，元素引用仍共享。append(x) 把 x 作为一个元素原地追加并返回 None；extend(iterable) 逐项追加；pop() 默认移除并返回末项，空列表会报 IndexError。"
      },
      {
        "term": "identity / equality / nested index",
        "explanation": "is 比较对象身份，== 比较值内容。other[0] 取第一个内层列表，后面的 .append(8) 改的是该列表；other.append([6]) 改的却是外层列表。这正是浅复制出现部分共享的原因。"
      }
    ]
  },
  {
    "overview": "dict 按键映射值，可用下标强制读取、get 容错读取、in 检查存在性、items 遍历键值。get 的默认值不写回字典；需要初始化时可明确赋值或使用 setdefault。",
    "walkthrough": [
      {
        "from": 1,
        "to": 2,
        "explanation": "stock 只有键 \"pen\"，值为 3。get(\"book\", 0) 查不到 book，返回默认值 0 给 print；与 stock[\"book\"] 不同，它不会因此抛出 KeyError。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "len 统计键值对数量，结果仍为 1，证明读取缺失键没有插入 book。它也不是统计库存总数；当前库存数值是 3。"
      }
    ],
    "variations": [
      {
        "title": "读取缺省与显式初始化",
        "code": "stock = {\"pen\": 3}\nprint(stock.get(\"book\", 0))\nstock.setdefault(\"book\", 0)\nstock[\"book\"] += 2\nfor name, count in stock.items():\n    print(name, count)",
        "explanation": "setdefault 在键缺失时才插入 0，随后才能安全用 += 更新；items 同时取得名称与数量，按当前插入顺序输出。",
        "expected": "0\npen 3\nbook 2",
        "walkthrough": [
          {
            "from": 1,
            "to": 2,
            "explanation": "stock初始只有pen:3，get(\"book\",0)找不到book就返回0，print输出0；get不会把缺省键写回，因此此时字典仍只有pen。"
          },
          {
            "from": 3,
            "to": 4,
            "explanation": "setdefault(\"book\",0)在缺键时建立book:0（已有键则保留旧值），随后stock[\"book\"]+=2读取0再写成2。如果省掉初始化直接下标读取，会抛KeyError。"
          },
          {
            "from": 5,
            "to": 6,
            "explanation": "items()提供键值对视图；每次for把一对解包到name/count，再print用空格分隔。按插入顺序先pen 3后book 2；name/count不是所有键和值的列表。"
          }
        ]
      }
    ],
    "trace": [
      "建立字典后键集合仅有 pen；get 查 book 返回 0，不改变键集合。",
      "len(stock) 读取剩余一个键值对，因此输出第二行 1。"
    ],
    "theory": [
      "字典键必须可哈希；list 不能作键，包含可哈希成员的 tuple 可以。平均查找通常接近 O(1)，但不能因此忽略恶意或超大输入的资源限制。",
      "值为 None 与键不存在是两种状态；get(key) 都可能得到 None，需用 key in mapping 或独立哨兵区分。"
    ],
    "terms": [
      {
        "term": "dict.get(key, default=None)",
        "explanation": "有键时返回对应值，无键时返回 default，省略默认值时返回 None；这不会插入键。下标 mapping[key] 无键时抛 KeyError。len(mapping) 数的是键值对，不是所有数值的和。"
      },
      {
        "term": "dict.setdefault / items",
        "explanation": "setdefault(key, default=None) 在缺键时插入 default 并返回该值，已有键时保留并返回旧值。items() 返回键值对视图，for name,count 会解包每一对；Python字典按插入顺序迭代。"
      }
    ]
  },
  {
    "overview": "tuple 适合固定结构、解包和不可变序列；set 用于去重、成员查询、并交差集。集合不提供业务排序，需要稳定展示时显式 sorted；单元素元组要写成 (value,)。",
    "walkthrough": [
      {
        "from": 1,
        "to": 2,
        "explanation": "point = (3, 4) 创建两个坐标组成的元组。set([3, 1, 3]) 把重复的 3 合并，只留下值 1 和 3；它不是列表排序操作。"
      },
      {
        "from": 3,
        "to": 4,
        "explanation": "point[0] 读取首坐标 3。sorted(unique) 从集合成员创建升序列表，因此稳定输出 [1, 3]，不依赖集合内部迭代顺序。"
      }
    ],
    "variations": [
      {
        "title": "坐标解包和集合交差集",
        "code": "x, y = (3, 4)\na = {1, 2, 3}\nb = {3, 4}\nprint(x * x + y * y)\nprint(sorted(a & b))\nprint(sorted(a - b))",
        "explanation": "解包将固定结构分配到 x/y。& 取交集，- 取仅在左集合的成员；显示前排序保证运行结果可比。",
        "expected": "25\n[3]\n[1, 2]",
        "walkthrough": [
          {
            "from": 1,
            "to": 3,
            "explanation": "元组(3,4)按位置解包到x/y。a、b用大括号和逗号建立set，重复成员会合并；它们不是dict，因为没有key:value。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "x*x+y*y计算3²+4²=25，这是距离的平方，没有开平方操作。print只负责输出数值，本行不改变x/y。"
          },
          {
            "from": 5,
            "to": 6,
            "explanation": "&创建共同成员集合{3}，-创建只在a的集合{1,2}。sorted把集合变成升序列表，因而显示[3]与[1,2]；原a/b不改变，输出也不依赖集合的内部顺序。"
          }
        ]
      }
    ],
    "trace": [
      "point 的索引 0 为 3、索引 1 为 4；创建后本例不再改变坐标。",
      "重复输入 3 被去重，sorted 将两个唯一元素排成 [1, 3]。"
    ],
    "theory": [
      "元组不可重新赋值某个槽位，但其中若包含 list，该列表仍可变；不可变容器不等于深度不可变。",
      "集合成员同样必须可哈希；浮点 NaN 和自定义相等/哈希行为会影响去重语义，业务去重需明确身份键。"
    ],
    "terms": [
      {
        "term": "tuple / unpacking",
        "explanation": "元组按顺序保存对象引用，x,y=(3,4) 要求右侧恰好两项，分别绑定x=3和y=4。单元素元组用(3,)而不是(3)，后者只是整数加括号。"
      },
      {
        "term": "set intersection / difference / sorted",
        "explanation": "a & b 返回两边都有的成员；a - b 返回只在a的成员，均新建集合而不修改输入。sorted(iterable, reverse=False) 返回升序列表，用于稳定显示集合；交集为{3}，差集为{1,2}。"
      }
    ]
  },
  {
    "overview": "def 封装可复用计算，参数把输入传进函数，return 把结果传回。默认参数在定义时求值，适合不可变默认值；可变容器常用 None 哨兵在每次调用内部创建。",
    "walkthrough": [
      {
        "from": 1,
        "to": 2,
        "explanation": "定义 greet 时创建函数并保存默认字符串 \"Ada\"，不会立刻执行函数体。调用时 f-string 读取当前参数 name；return 将问候字符串交给调用者，自己不写 stdout。"
      },
      {
        "from": 4,
        "to": 5,
        "explanation": "greet() 未传 name，使用默认值，返回 \"Hi, Ada\" 给外层 print。greet(\"Lin\") 使用显式实参覆盖默认值，返回 \"Hi, Lin\"；每次调用的局部参数互不覆盖。"
      }
    ],
    "variations": [
      {
        "title": "避免共享可变默认参数",
        "code": "def add_name(name, names=None):\n    if names is None:\n        names = []\n    names.append(name)\n    return names\n\nprint(add_name(\"Ada\"))\nprint(add_name(\"Lin\"))",
        "explanation": "缺省时在函数体内新建列表，两次调用各自得到独立结果。若签名写 names=[]，默认列表只创建一次，第二次会包含第一次的姓名。",
        "expected": "['Ada']\n['Lin']",
        "walkthrough": [
          {
            "from": 1,
            "to": 3,
            "explanation": "定义name必填、names默认None的函数。每次省略names时，is None成立，函数体新建[]；传入已有列表时保留原对象，不把合法空列表误替换。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "names.append(name)原地追加一个姓名并返回None；下一行return names才把列表交回。若误写return names.append(name)，调用者接到的会是None。"
          },
          {
            "from": 7,
            "to": 8,
            "explanation": "两次均没传names，因此分别创建独立列表，输出['Ada']和['Lin']。name只是本次调用的局部参数，第二次不会保留第一次的姓名。"
          }
        ]
      }
    ],
    "trace": [
      "调用 greet()，name 绑定 Ada，格式化后 return \"Hi, Ada\"，print 输出该字符串。",
      "第二次调用 name 绑定 Lin，return 只结束当前调用，默认值 Ada 不会因此被替换。"
    ],
    "theory": [
      "函数落到末尾或执行裸 return 都返回 None；在函数里 print 结果不能替代 return，否则调用者无法继续组合计算。",
      "默认参数绑定发生在定义阶段；时间戳、随机数和可变对象作为默认表达式都会被提前计算，需评估是否应延迟到调用时。"
    ],
    "terms": [
      {
        "term": "default argument / None sentinel",
        "explanation": "默认参数在 def 执行时建立，不会每次调用都创建新对象。names=None 用不可变的空值作“未提供”标记，if names is None 再创建 []。不能用 if not names，否则显式传入的空列表也会被替换。"
      },
      {
        "term": "return / f-string",
        "explanation": "return expression 结束当前函数并返回表达式的值，不自动输出；省略 return 得到 None。f\"Hi, {name}\" 中花括号求值并插入文本。append 原地更新列表，因此必须 return names，不能 return names.append(name)。"
      }
    ]
  },
  {
    "overview": "推导式将遍历、条件和转换组合成一个表达式，可创建列表、集合或字典；圆括号形式可创建生成器。复杂多层副作用适合普通循环，推导式应保持数据变换的可读性。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "range(6) 产生 0 到 5。对每个 n，先检查 n % 2 == 0；只有 0、2、4 通过，随后计算 n * n，依次追加 0、4、16 到新列表 squares。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "print 在整段推导式完成后输出 [0, 4, 16]。列表顺序来自原遍历顺序；条件不会生成 False 占位，也不会把未通过筛选的奇数保留下来。"
      }
    ],
    "variations": [
      {
        "title": "字典推导式与条件表达式",
        "code": "squares = {n: n * n for n in range(1, 4)}\nlabels = [\"even\" if n % 2 == 0 else \"odd\" for n in range(4)]\nprint(squares)\nprint(labels)",
        "explanation": "字典推导式保存原数到平方的映射；第二行的 if/else 位于转换表达式内，为每个元素选择标签，不会筛掉任何输入。",
        "expected": "{1: 1, 2: 4, 3: 9}\n['even', 'odd', 'even', 'odd']",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "{n:n*n for n in range(1,4)}遍历1/2/3，冒号左边作键右边作值，得到{1:1,2:4,3:9}。这是字典推导式，不是集合，原数和平方的对应关系被保留。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "列表推导式遍历0/1/2/3，每次先算n%2==0，再由前面的if...else选择even或odd。这里if位于转换表达式内而非for后筛选，所以四个输入都产生标签。"
          },
          {
            "from": 3,
            "to": 4,
            "explanation": "先输出按插入顺序的平方字典，再输出四项标签列表；列表和字典展示时会带括号与字符串引号，区别于只打印其中一个字符串。"
          }
        ]
      }
    ],
    "trace": [
      "n=0 通过条件产生 0；n=1 不通过，不计算要收集的平方。",
      "n=2 产生 4、n=3 跳过、n=4 产生 16、n=5 跳过，最终长度为 3。"
    ],
    "theory": [
      "列表推导式立即分配结果空间，复杂度取决于输入量和转换成本；生成器表达式可按需生产而减少峰值内存。",
      "Python 3 的推导式循环变量具有独立作用域；不要依赖它给外部 n 赋值，嵌套推导式也需注意变量名遮蔽。"
    ],
    "terms": [
      {
        "term": "comprehension / dict comprehension",
        "explanation": "[expression for n in source if condition] 先遍历再筛选后收集结果；{key:value for n in source} 生成字典。每次 n 绑定一个元素，不是先对整份列表运算。"
      },
      {
        "term": "conditional expression / if...else",
        "explanation": "\"even\" if condition else \"odd\" 是选择一个结果的表达式，放在 for 前不会过滤元素；for 后没有 else 的 if 才是筛选。%2==0 判断偶数；每个输入都得到一个标签。"
      }
    ]
  },
  {
    "overview": "闭包把函数与其引用的外层词法绑定一起保存，适合配置函数、回调和小型状态封装。读取外层变量不需要声明；在内层重新绑定外层局部名称时才需要 nonlocal。",
    "walkthrough": [
      {
        "from": 1,
        "to": 4,
        "explanation": "multiplier 接收 factor，定义内层 apply；apply 会用外层 factor 与自己的 value 相乘。外层 return apply 返回函数对象而不是调用它，factor 的绑定因闭包引用被保留下来。"
      },
      {
        "from": 6,
        "to": 6,
        "explanation": "multiplier(3)(4) 分两步：先调用 multiplier(3) 得到记住 factor=3 的 apply，再以 value=4 调用这个函数，返回 12 给 print。"
      }
    ],
    "variations": [
      {
        "title": "带私有状态的计数闭包",
        "code": "def counter(start=0):\n    value = start\n    def next_value():\n        nonlocal value\n        value += 1\n        return value\n    return next_value\n\na = counter(10)\nb = counter()\nprint(a(), a(), b())",
        "explanation": "nonlocal 让 += 更新外层 value 的绑定。a 和 b 来自不同工厂调用，各自保存状态；a 递增两次不会改变 b。",
        "expected": "11 12 1",
        "walkthrough": [
          {
            "from": 1,
            "to": 3,
            "explanation": "counter(start=0)是函数工厂，调用时把start赋给外层value，再定义内层next_value；此时并没有递增，返回函数后再调用才执行。"
          },
          {
            "from": 4,
            "to": 7,
            "explanation": "nonlocal value指定更新最近外层函数的value；+=会重新绑定，所以需要声明。每调用一次先加1再return，外层return next_value交回函数对象而非当场调用。"
          },
          {
            "from": 9,
            "to": 11,
            "explanation": "a=counter(10)和b=counter()各自创建一套闭包绑定。print实参从左到右求值，两次a()得到11/12，一次b()从0到1，最后空格分隔输出11 12 1。"
          }
        ]
      }
    ],
    "trace": [
      "进入 multiplier，factor=3；返回 apply 后外层调用结束，但 apply 仍持有 factor 的绑定。",
      "对返回函数传入 4，局部 value=4，计算 3×4=12 并输出。"
    ],
    "theory": [
      "闭包捕获绑定而非强制拷贝某时刻的值；循环中创建函数时可能出现延迟绑定，需要默认参数或独立工厂固定每轮值。",
      "闭包延长所引用对象的生命周期；回调长期持有大对象时，应检查是否可以仅捕获所需字段以减少内存保留。"
    ],
    "terms": [
      {
        "term": "closure / lexical binding",
        "explanation": "内层函数引用外层的局部名称，闭包让这些绑定在外层返回后仍存在。return next_value 返回函数对象，后续 a() 才执行；每次 counter 调用产生独立的外层绑定。"
      },
      {
        "term": "nonlocal / +=",
        "explanation": "内层若只读取外层 value 不用声明；value += 1 同时重新绑定，所以要 nonlocal value 指定最近外层函数中的该名称。它不是 global，不会让a/b共享同一个全局计数。"
      }
    ]
  },
  {
    "overview": "try / except 为可预期失败提供恢复路径，else 处理成功路径，finally 用于必须执行的收尾。应捕获自己能解释和处理的异常类型；保留原错误上下文有助于定位真正缺陷。",
    "walkthrough": [
      {
        "from": 1,
        "to": 2,
        "explanation": "int(\"not a number\") 无法把该文本解析为整数，于是抛出 ValueError，try 块在这一点中断；没有产生可供赋值或输出的整数结果。"
      },
      {
        "from": 3,
        "to": 4,
        "explanation": "except ValueError 与错误类型匹配，执行缩进块输出 invalid integer。若这里是 NameError 等别的异常，本分支不会捕获，避免把程序拼写错误伪装成输入错误。"
      }
    ],
    "variations": [
      {
        "title": "失败返回明确结果",
        "code": "def parse_count(raw):\n    try:\n        value = int(raw)\n    except ValueError:\n        return None\n    return value if value >= 0 else None\n\nfor raw in [\"3\", \"oops\", \"-1\"]:\n    result = parse_count(raw)\n    print(\"invalid\" if result is None else result)",
        "explanation": "格式错误和负数都转换成约定的 None，调用者用 is None 判断，因此合法的 0 不会被误当成失败。",
        "expected": "3\ninvalid\ninvalid",
        "walkthrough": [
          {
            "from": 1,
            "to": 5,
            "explanation": "parse_count将转换放入try；int(raw)若失败，except只捕获ValueError并return None。None是本函数约定的失败标记，return会直接结束当前调用。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "value>=0时返回该整数，否则返回None。它是一行条件表达式，不是给负值返回0，因此调用者可区分合法0与失败。"
          },
          {
            "from": 8,
            "to": 10,
            "explanation": "循环依次传入\"3\"、\"oops\"、\"-1\"，得到3/None/None。is None专门检测失败；用if result会把合法0也误判。条件表达式选择显示invalid或数值，于是三行依次输出。"
          }
        ]
      }
    ],
    "trace": [
      "进入 try 后转换立即失败，控制流转向匹配的 except。",
      "错误被本地处理，print 输出说明，程序正常结束；这不表示转换成功。"
    ],
    "theory": [
      "宽泛 except Exception 后静默通过会把缺陷隐藏；重抛时可用 raise，包装业务异常时可用 raise NewError(...) from error 保留原因。",
      "try 应尽量小，避免把后续独立逻辑产生的同类型异常也误分类为输入转换失败。"
    ],
    "terms": [
      {
        "term": "ValueError / exception handler",
        "explanation": "ValueError 表示参数类型能接受但值不合法，如 int(\"oops\")。try 中断后只运行类型匹配的 except；错误类型不同则继续向上传播。返回 None 是本例的显式业务约定，不是异常自动变成 None。"
      },
      {
        "term": "is None / conditional expression",
        "explanation": "result is None 判断空值身份，避免合法0被假值判断误杀。value if value>=0 else None 在非负时保留整数，负值时返回失败标记；调用者据此决定显示数值或 invalid。"
      }
    ]
  },
  {
    "overview": "pathlib 用对象表示路径，with 管理打开文件的生命周期；r 读取、w 覆盖、a 追加。文本需明确 encoding，二进制内容用 rb/wb；本课工作台路径位于 Pyodide 内存文件系统。",
    "walkthrough": [
      {
        "from": 1,
        "to": 3,
        "explanation": "导入 Path 并创建相对路径对象，不会在第 2 行创建文件。p.open(\"w\", encoding=\"utf-8\") 打开或创建文件，已有内容会被截断；with 将句柄绑定为 f 并保证退出块时关闭。"
      },
      {
        "from": 4,
        "to": 5,
        "explanation": "write 写入含两个换行的文本 learn 与 practice；离开 with 后句柄已关闭。read_text 重新读取完整内容，splitlines 将两行分开，末尾换行不会额外产生空行，len 输出 2。"
      }
    ],
    "variations": [
      {
        "title": "临时目录中追加记录",
        "code": "from pathlib import Path\nfrom tempfile import TemporaryDirectory\n\nwith TemporaryDirectory() as folder:\n    p = Path(folder) / \"notes.txt\"\n    p.write_text(\"learn\\n\", encoding=\"utf-8\")\n    with p.open(\"a\", encoding=\"utf-8\") as f:\n        f.write(\"practice\\n\")\n    print(p.read_text(encoding=\"utf-8\").splitlines())",
        "explanation": "在独立临时目录中演示追加，避免覆盖已有学习笔记。临时目录在上下文退出时由标准库清理，追加模式保留第一行。",
        "expected": "['learn', 'practice']",
        "walkthrough": [
          {
            "from": 1,
            "to": 4,
            "explanation": "导入Path和TemporaryDirectory标准库。with创建临时目录，将路径字符串绑定为folder；缩进块内的演示文件都放在这个隔离目录，退出块自动清理。"
          },
          {
            "from": 5,
            "to": 6,
            "explanation": "Path(folder)/\"notes.txt\"组合目录与文件名，不是数值除法；write_text以utf-8覆盖写入learn和换行，并自行关闭句柄，其字符数返回值此处未使用。"
          },
          {
            "from": 7,
            "to": 8,
            "explanation": "p.open(\"a\",encoding=\"utf-8\")用追加模式打开，with将句柄绑定为f。write把practice及换行追加在原内容后面，不清空learn；退出内层with关闭写句柄。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "read_text重新读取完整文本，splitlines按换行得到两项字符串，末尾换行不额外产生第三项。print显示['learn', 'practice']；读取时仍在外层with内，文件尚未清理。"
          }
        ]
      }
    ],
    "trace": [
      "w 模式先得到空文件，write 后内容为 learn\\npractice\\n，随后关闭写句柄。",
      "读取文本并 splitlines 得到两个元素，最终输出 2。"
    ],
    "theory": [
      "with 在异常路径也调用文件上下文的退出逻辑；它保证资源释放，但不自动撤销已经写入的数据。",
      "路径与内容都可能来自不可信输入：要限制允许的目录、防止路径穿越，并处理 OSError、权限不足和磁盘空间等环境失败。"
    ],
    "terms": [
      {
        "term": "Path / open(mode, encoding)",
        "explanation": "Path(folder)/\"notes.txt\" 用路径的 / 运算组合文件名；它不会创建文件。open 的默认模式r用于读；w打开时截断已有内容，a保留原内容并从末尾写，文本encoding应显式用utf-8。"
      },
      {
        "term": "with / TemporaryDirectory / splitlines",
        "explanation": "with 进入上下文并将值绑定到 as 名称，离开（包括异常）时收尾。TemporaryDirectory 创建临时目录，退出后自动清理；write_text写入后关闭，read_text读入后关闭，splitlines按换行拆成列表且不保留行尾。"
      }
    ]
  },
  {
    "overview": "import module 保留模块命名空间，from module import name 引入单个名称；可用 as 消除冲突。先查标准库可减少重复实现，数值统计与浮点比较应选符合数据模型的工具。",
    "walkthrough": [
      {
        "from": 1,
        "to": 2,
        "explanation": "import statistics 绑定模块对象，调用成员时需写 statistics.median；from math import isclose 只把所需函数名引入当前作用域，不需要写 math.isclose。"
      },
      {
        "from": 3,
        "to": 4,
        "explanation": "median 将三个数按值确定中间项，得到 3，并不需要输入事先排序。0.1 + 0.2 在二进制浮点里并非精确 0.3，isclose 按默认容差比较，返回 True。"
      }
    ],
    "variations": [
      {
        "title": "显式选择统计和容差规则",
        "code": "import statistics as stats\nfrom math import isclose\n\nvalues = [1, 2, 9, 10]\nprint(stats.median(values))\nprint(isclose(0.0, 1e-10, abs_tol=1e-9))\nprint(values)",
        "explanation": "偶数项中位数取中间两项平均，得到 5.5。比较接近零的数需提供绝对容差；median 不会把原列表重新排序或改值。",
        "expected": "5.5\nTrue\n[1, 2, 9, 10]",
        "walkthrough": [
          {
            "from": 1,
            "to": 2,
            "explanation": "statistics as stats给模块取别名，后续用stats.median；from math import isclose直接绑定函数名。两种写法都使用标准库，不需第三方安装。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "values有4项，按序中间两项为2和9，median返回(2+9)/2=5.5。它不需要事先排序，也不会原地修改values。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "abs_tol=1e-9是十亿分之一的绝对误差阈值；0和1e-10差值在阈值内，所以True。只用默认相对容差时与0比较不会通过。最后打印原列表证明median没有改动它。"
          }
        ]
      }
    ],
    "trace": [
      "导入后统计函数位于 statistics 下，isclose 单独位于当前模块命名空间。",
      "列表排序意义上的中间值为 3；浮点误差落在默认容差内，输出 3 和 True。"
    ],
    "theory": [
      "模块通常在首次导入时执行顶层代码并缓存于 sys.modules；导入文件不适合夹带意外的写文件或网络副作用。",
      "容差应来自业务精度，而非为了让测试通过任意放宽；金融十进制精确运算通常考虑 Decimal 或整数最小货币单位。"
    ],
    "terms": [
      {
        "term": "import / from...import / as",
        "explanation": "import statistics as stats 在当前作用域用 stats 引用模块；from math import isclose 直接引入函数。导入不是复制源码，也不是每次调用函数都重新导入；别名用于可读性和避免同名冲突。"
      },
      {
        "term": "median / isclose(rel_tol=1e-9, abs_tol=0.0)",
        "explanation": "median按数值排序意义取中位数，偶数个值取中间两项平均，输入空时抛StatisticsError。isclose用 max(rel_tol*max(abs(a),abs(b)),abs_tol) 比较差值；接近0时设置绝对容差，例如abs_tol=1e-9，且容差必须非负。"
      }
    ]
  },
  {
    "overview": "class 将状态与操作放在一起，实例通过 self 访问自己的属性。__init__ 初始化已有实例，方法维护对象不变量；实例属性与写在类体中的类属性具有不同共享范围。",
    "walkthrough": [
      {
        "from": 1,
        "to": 5,
        "explanation": "Counter 类定义构造初始化与 add 方法。self.value = 0 为每个实例建立自己的计数；add 被实例调用时自动接收该实例为 self，再将其 value 加 1。"
      },
      {
        "from": 7,
        "to": 9,
        "explanation": "Counter() 创建 c 并调用 __init__，所以 c.value 起初为 0。c.add() 将它改为 1；方法没写 return，返回 None，但最后打印的是属性 c.value，因此输出 1。"
      }
    ],
    "variations": [
      {
        "title": "验证两个实例状态独立",
        "code": "class Counter:\n    def __init__(self, start=0):\n        self.value = start\n    def add(self, amount=1):\n        self.value += amount\n        return self.value\n\na = Counter(5)\nb = Counter()\nprint(a.add(2))\nprint(b.value)",
        "explanation": "构造参数允许指定初始值，add 也显式返回更新后结果。改变 a 不会改变 b；两者都有自己的 value 属性。",
        "expected": "7\n0",
        "walkthrough": [
          {
            "from": 1,
            "to": 3,
            "explanation": "class声明Counter，__init__(self,start=0)接收默认起点并为当前self创建value属性。调用Counter(5)时self由Python自动传入，用户只提供start。"
          },
          {
            "from": 4,
            "to": 6,
            "explanation": "add(self,amount=1)允许省略增量；本例传2，+=把实例value更新，再return返回更新值。方法中的self决定修改哪个实例，不是所有Counter共用的变量。"
          },
          {
            "from": 8,
            "to": 11,
            "explanation": "a从5起步，b默认0；a.add(2)返回7并被打印。b没有调用add，value仍是0；最后一行读属性而不是调用方法，输出0。"
          }
        ]
      }
    ],
    "trace": [
      "构造 c 时 self 指向新实例，value 初始化为 0。",
      "调用 c.add 后 self.value 由 0 变成 1；读属性并输出 1。"
    ],
    "theory": [
      "类体中的可变类属性可能被所有实例共享；可变的实例状态通常应在 __init__ 内创建。",
      "方法应维护领域约束，例如计数不可负、金额不可溢出；仅把函数搬进类而没有明确状态责任，不一定提升设计。"
    ],
    "terms": [
      {
        "term": "class / self / __init__",
        "explanation": "class定义对象类型，调用 Counter(5) 创建实例并调用初始化方法；self由实例调用自动传入，不需要写 a.add(a,2)。__init__ 设置实例属性且必须返回None；默认start=0使 Counter()也可调用。"
      },
      {
        "term": "instance method / default amount",
        "explanation": "add(self, amount=1) 在省略amount时增加1，传2时增加2；self.value += amount更新当前实例，然后return返回更新值。读取 b.value 不会触发a的方法；每个实例有独立value。"
      }
    ]
  },
  {
    "overview": "dataclass 可依据字段生成 __init__、__repr__ 和 __eq__，适合记录与值对象。frozen 禁止常规字段重新绑定；default_factory 为每个实例创建独立可变默认值，字段注解本身不做运行时验证。",
    "walkthrough": [
      {
        "from": 1,
        "to": 5,
        "explanation": "导入装饰器后，@dataclass(frozen=True) 处理 Item 类。name: str 与 price: int 声明字段，生成可接受这两个参数的初始化方法及按字段比较的方法；frozen 限制构造完成后的常规字段赋值。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "两次 Item(\"pen\", 3) 创建不同实例，生成的 __eq__ 比较同类对象的字段值，姓名与价格均相同，得到 True；这里比较的不是对象身份 is。"
      }
    ],
    "variations": [
      {
        "title": "比较相等与验证业务约束",
        "code": "from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Item:\n    name: str\n    price: int\n    def __post_init__(self):\n        if self.price < 0:\n            raise ValueError(\"negative price\")\n\na = Item(\"pen\", 3)\nb = Item(\"pen\", 3)\nprint(a == b, a is b)\ntry:\n    Item(\"pen\", -1)\nexcept ValueError as error:\n    print(error)",
        "explanation": "__post_init__ 在生成的初始化后运行，补充字段注解未提供的价格校验。a/b 内容相等而身份不同，负价格被明确拒绝。",
        "expected": "True False\nnegative price",
        "walkthrough": [
          {
            "from": 1,
            "to": 6,
            "explanation": "导入dataclass并用frozen=True装饰Item，生成按name/price初始化和按字段相等比较的方法。类型注解标明预期str/int，但不会自动拒绝所有错误值，frozen限制的是初始化后的常规重绑。"
          },
          {
            "from": 7,
            "to": 9,
            "explanation": "__post_init__在生成的初始化完成后调用；price<0就raise ValueError，中止构造并携带negative price消息。价格=0合法；本示例只示范范围，真实外部输入还应校验类型。"
          },
          {
            "from": 11,
            "to": 13,
            "explanation": "a/b是分别创建的实例，字段相同使a==b为True；a is b比较身份为False。print以默认空格将两个布尔值显示为True False。"
          },
          {
            "from": 14,
            "to": 17,
            "explanation": "try构造负价格Item会进入__post_init__并抛错；except ValueError as error接住该异常对象，print(error)显示消息negative price。无效对象没有交回调用者。"
          }
        ]
      }
    ],
    "trace": [
      "装饰器根据两个字段生成方法；分别构造两个 Item 实例。",
      "== 依次比较 name 与 price，两个字段都相同，print 输出 True。"
    ],
    "theory": [
      "frozen 是浅层约束：字段若引用 list，仍可对该 list append；真正的值对象通常使用不可变字段组成。",
      "生成的相等与哈希规则影响 set/dict 使用；包含不可哈希字段的 frozen 实例仍可能无法哈希，不能仅凭 frozen 就假定可作键。"
    ],
    "terms": [
      {
        "term": "@dataclass(frozen=True) / field annotations",
        "explanation": "@ 是装饰器语法，将 dataclass 生成的方法加到类上；name:str和price:int描述字段，生成__init__与__eq__。默认 frozen=False，本例True禁止常规重绑字段；注解不强制验证运行时值。可变默认字段可用 field(default_factory=list) 为每个实例创建列表。"
      },
      {
        "term": "__post_init__ / raise / as",
        "explanation": "dataclass生成的__init__在字段赋值后调用__post_init__，适合检查非负价格。raise ValueError(message)中止无效构造，except ValueError as error绑定异常对象，print(error)显示message。内容相等 == 不表示同一实例 is。"
      }
    ]
  },
  {
    "overview": "yield 将函数变为生成器函数，调用后得到可迭代的生成器，执行体在 next 或遍历时推进。适合流式处理和提前停止；生成器耗尽后不会自动回到开头。",
    "walkthrough": [
      {
        "from": 1,
        "to": 4,
        "explanation": "countdown 的 while 检查 n>0，yield 暂停并交出当前 n；下一次请求值时从暂停位置继续执行 n -= 1。它不会一次创建整个倒计时列表。"
      },
      {
        "from": 6,
        "to": 8,
        "explanation": "countdown(3) 仅创建生成器 g。第一次 list(g) 驱动它依次产生 3、2、1，n=0 后结束；第二次 list(g) 面对已耗尽生成器，得到 []。"
      }
    ],
    "variations": [
      {
        "title": "手动推进与重新创建",
        "code": "def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\ng = countdown(3)\nprint(next(g))\nprint(list(g))\nprint(list(countdown(2)))",
        "explanation": "先用 next 消费首项 3，再把剩余项收集成 [2, 1]；重新调用 countdown(2) 创建新状态，因此可以重新得到倒计时。",
        "expected": "3\n[2, 1]\n[2, 1]",
        "walkthrough": [
          {
            "from": 1,
            "to": 4,
            "explanation": "调用countdown(n)得到生成器；while在请求下一项时检查n>0，yield先交出当前值并暂停，恢复后n-=1再检查下一轮。yield不是return，恢复时保留状态。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "g从3开始，但创建时尚未执行函数体。next(g)推进到第一次yield，得到3并打印，g停在yield后，剩余值为2和1。"
          },
          {
            "from": 8,
            "to": 9,
            "explanation": "list(g)只收集剩余值[2,1]并耗尽g。末行重新countdown(2)创建新生成器，再list完整消费得到[2,1]；它不是把旧g自动重置。"
          }
        ]
      }
    ],
    "trace": [
      "第一次 list 请求：yield 3 暂停；恢复后 n=2，再 yield 2；再恢复后 n=1、yield 1。",
      "最后恢复使 n=0，循环结束；第二次遍历没有任何剩余项。"
    ],
    "theory": [
      "生成器是一次性的迭代器，next 耗尽时抛出 StopIteration；for/list 会处理这个结束信号。",
      "惰性计算减少尚未消费结果的内存，但也延迟异常和副作用；持有打开文件的生成器需要明确关闭和生命周期。"
    ],
    "terms": [
      {
        "term": "yield / generator / next",
        "explanation": "函数含yield即为生成器函数；调用它只创建迭代器，next才执行到下一个yield并暂停，保留局部变量。耗尽后next默认抛StopIteration，next(g, default)可改为返回默认值。"
      },
      {
        "term": "list(iterator) / single pass",
        "explanation": "list(g)不断请求剩余元素直到结束，返回新列表并耗尽g。之后再list(g)是空列表；调用countdown(2)创建新的迭代器才可重新遍历，不能把同一个g当成可反复读取的list。"
      }
    ]
  },
  {
    "overview": "json.dumps 将受支持的 Python 数据编码为 JSON 文本，loads 从文本恢复数据。JSON 与 Python 的布尔、空值拼写不同；序列化是表示转换，不能替代结构、类型及业务校验。",
    "walkthrough": [
      {
        "from": 1,
        "to": 2,
        "explanation": "导入 json。dumps 把字典 {\"done\": True} 转成字符串，布尔值按 JSON 规范写为小写 true；sort_keys=True 排序键以稳定文本，本例只有一个键。"
      },
      {
        "from": 3,
        "to": 4,
        "explanation": "先输出 JSON 文本 {\"done\": true}。loads 再解析为字典，其中 done 变回 Python bool；下标取出 True 后 print 使用 Python 的大写形式显示。"
      }
    ],
    "variations": [
      {
        "title": "解析后严格校验布尔字段",
        "code": "import json\n\nfor raw in ['{\"done\":true}', '{\"done\":\"true\"}']:\n    data = json.loads(raw)\n    if not isinstance(data, dict) or type(data.get(\"done\")) is not bool:\n        print(\"invalid done\")\n    else:\n        print(data[\"done\"])",
        "explanation": "字符串 \"true\" 是合法 JSON 值，却不是布尔值；先保证根节点是字典，再检查字段实际类型，避免 truthy 字符串冒充完成状态。",
        "expected": "True\ninvalid done",
        "walkthrough": [
          {
            "from": 1,
            "to": 3,
            "explanation": "导入json；循环处理两份JSON文本，第一份done是true字面量，第二份done是带引号的字符串\"true\"。外层Python用单引号包住JSON文本，与JSON内部双引号分开。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "loads返回Python数据；先检查是否dict，若不是则or短路，避免调用不存在的get。是字典时get读取done，type(... ) is not bool拒绝非布尔字段，包括字符串\"true\"。"
          },
          {
            "from": 6,
            "to": 8,
            "explanation": "第二份数据进入invalid done分支；第一份通过检查后在else用下标读True并打印。JSON语法解析成功仅说明格式合法，不保证业务类型正确。"
          }
        ]
      }
    ],
    "trace": [
      "Python True 经 dumps 编码为 JSON true，raw 保存文本而非字典。",
      "loads(raw) 创建新字典，读取 done 得到布尔 True，第二次输出使用 Python 表示。"
    ],
    "theory": [
      "元组编码后通常变 JSON 数组，再解析得到 list；任意自定义类、set 等不能默认无损往返，需定义交换协议。",
      "外部 JSON 可有错误根结构、缺失字段或超大内容；语法解析成功后仍要限制大小与层级，并校验字段范围。"
    ],
    "terms": [
      {
        "term": "json.dumps / json.loads",
        "explanation": "dumps 将受支持Python值编码为JSON字符串；loads反向解析并返回Python数据。sort_keys默认False，True按键排序以稳定文本；布尔True编码成true，None编码成null。格式错误的JSON会抛JSONDecodeError。"
      },
      {
        "term": "isinstance / type / short circuit",
        "explanation": "isinstance(data,dict)先确定根结构；or在左侧为真时跳过右侧，防止对非字典调用get。type(data.get(\"done\")) is bool要求真正布尔值；字符串\"true\"或数字1虽然可能真值为真，却不能代替布尔字段。"
      }
    ]
  },
  {
    "overview": "csv 模块处理分隔符、引号和字段中的换行；DictReader 用首行作键逐条产生记录，DictWriter 用字段列表生成输出。文本列不会自动变成数字，需逐列转换与校验。",
    "walkthrough": [
      {
        "from": 1,
        "to": 2,
        "explanation": "csv 负责解析，io.StringIO 把内存字符串包装为文本流。表头 name,amount 定义字段名，后两行将按需产生 {name:pen, amount:3} 与 book/7 的字符串字典。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "生成器表达式每读一行就取 amount 字符串、调用 int 转整数，再交给 sum。累计 3+7=10；没有先把所有行复制到列表。"
      }
    ],
    "variations": [
      {
        "title": "字段里含逗号的合法 CSV",
        "code": "import csv\nimport io\n\ntext = 'name,amount\\n\"pen, blue\",3\\nbook,7\\n'\nrows = csv.DictReader(io.StringIO(text))\nfor row in rows:\n    print(row[\"name\"], int(row[\"amount\"]))",
        "explanation": "带引号的 \"pen, blue\" 是一个字段，解析器保留其中逗号。直接 split(\",\") 会误拆成三列，无法正确对应表头。",
        "expected": "pen, blue 3\nbook 7",
        "walkthrough": [
          {
            "from": 1,
            "to": 4,
            "explanation": "csv负责格式规则，io.StringIO提供内存文本流。text含表头和两行数据；双引号引用的pen, blue包含内嵌逗号，CSV解析仍把它看成一个name字段。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "DictReader以首行name/amount作字典键，默认逗号分隔、双引号引用，每条记录的字段值仍是字符串；本行只创建读取器，尚未遍历全部数据。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "for每次取一条记录，row[\"name\"]取名称，int(row[\"amount\"])把金额转整数，再由print以空格连接。第一行pen, blue 3，第二行book 7；直接split逗号会破坏第一条字段。"
          }
        ]
      }
    ],
    "trace": [
      "DictReader 首先读到表头，随后第一条记录的 amount 为字符串 \"3\"。",
      "int 转换后 sum 累计 3，再读取下一行加 7，输出 10；读取器此时耗尽。"
    ],
    "theory": [
      "CSV 没有内建的字段类型系统，缺列、多列、空金额和错误数值都需要输入契约与可定位到行的错误报告。",
      "实际文件配合 csv 通常以 newline=\"\" 打开，让 csv 模块处理换行规则；导出到电子表格还需按业务处理公式开头的非可信文本。"
    ],
    "terms": [
      {
        "term": "csv.DictReader / delimiter / quotechar",
        "explanation": "DictReader(file, fieldnames=None)默认把第一行作为键，逗号分隔、双引号引用字段。带引号的\"pen, blue\"是一个值而不是两列；默认各列仍是字符串。缺字段或多字段还要单独校验，不能以成功解析代替业务有效。"
      },
      {
        "term": "io.StringIO / iteration",
        "explanation": "StringIO(text)把字符串包装成可逐行读取的文本流，无需磁盘文件。for row in rows每次得到一个字典，row[\"amount\"]取字符串再int转换；生成器表达式交给sum时也是逐行消费，不先创建所有记录列表。"
      }
    ]
  },
  {
    "overview": "async def 声明协程，await 暂停当前协程等待结果；gather 并发等待多个任务且按传入顺序汇总。适合可协作的 I/O 等待，CPU 密集代码仍会占用执行线程。",
    "walkthrough": [
      {
        "from": 1,
        "to": 4,
        "explanation": "导入 asyncio 并定义 value。调用 value(n) 创建协程；执行到 sleep(0) 时主动让出一次事件循环，恢复后返回 n*2。这里并没有后台线程计算。"
      },
      {
        "from": 6,
        "to": 8,
        "explanation": "main 把 value(2) 和 value(3) 交给 gather 调度，await 等待它们都完成；结果按输入位置为 [4, 6]，然后打印列表。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "工作台支持顶层 await，因此 await main() 驱动整个过程。本地普通 .py 文件应把此行替换成 asyncio.run(main())；已有运行中的事件循环时不能再嵌套 asyncio.run。"
      }
    ],
    "variations": [
      {
        "title": "单个失败按位置收集",
        "code": "import asyncio\n\nasync def value(n):\n    await asyncio.sleep(0)\n    if n < 0:\n        raise ValueError(\"negative\")\n    return n * 2\n\nasync def main():\n    results = await asyncio.gather(value(2), value(-1), return_exceptions=True)\n    print([str(v) if isinstance(v, Exception) else v for v in results])\n\nawait main()",
        "explanation": "显式选用 return_exceptions=True，把失败作为对应位置的结果交给调用者处理，而不是把失败丢失。工作台直接运行；本地脚本把末行改为 asyncio.run(main())。",
        "expected": "[4, 'negative']",
        "walkthrough": [
          {
            "from": 1,
            "to": 4,
            "explanation": "导入asyncio并定义协程value；调用本身不立即返回数字，await sleep(0)在执行时让出一次控制权。协程适合等待而不是把所有工作自动变成多线程。"
          },
          {
            "from": 5,
            "to": 7,
            "explanation": "负n触发raise ValueError(\"negative\")；非负值继续return n*2。value(2)最后得到4，value(-1)得到异常，两条路径都保留明确的结果或失败原因。"
          },
          {
            "from": 9,
            "to": 11,
            "explanation": "main调用gather同时等待两个协程，显式return_exceptions=True把异常放进第二个结果槽。列表推导式用isinstance(v,Exception)识别它，str(v)取消息，其余数字保留，于是打印[4,'negative']。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "工作台顶层await main()驱动入口并等待完成；本地普通脚本把该行换成asyncio.run(main())。若不await而仅main()，只创建协程对象，不会完成演示。"
          }
        ]
      }
    ],
    "trace": [
      "main 启动两个协程；它们都在 sleep(0) 让出执行权，稍后各自恢复。",
      "value(2) 返回 4、value(3) 返回 6；gather 按输入次序组装列表后 main 打印。"
    ],
    "theory": [
      "协作式调度依赖 await 点；把阻塞文件/网络库或很长的纯计算直接放进协程仍会阻塞同一事件循环。",
      "并发失败要设计取消与收尾策略；默认 gather 抛出首个异常并不等于自动撤销所有外部操作，结构化并发可考虑 TaskGroup。"
    ],
    "terms": [
      {
        "term": "coroutine / await / asyncio.sleep",
        "explanation": "async def 定义协程函数，调用返回协程对象；await驱动它并在等待时让出事件循环。sleep(0)显式让出一次，实际I/O会在等待外部结果时让出；这不是创建线程，也不会把CPU计算自动并行。"
      },
      {
        "term": "asyncio.gather / return_exceptions=False",
        "explanation": "gather按参数顺序收集结果，顺序不等于完成顺序。默认False时遇错向调用者抛异常；True把异常对象放进对应位置，调用者必须判断并处理。顶层await由本工作台支持，本地.py以asyncio.run(main())进入事件循环。"
      }
    ]
  },
  {
    "overview": "测试用明确期望检验可观察行为；assert 适合开发期不变量与简短例题，unittest 适合组织测试用例、夹具和报告。平均值函数需先规定空输入行为，再覆盖普通值与边界。",
    "walkthrough": [
      {
        "from": 1,
        "to": 4,
        "explanation": "average 接收容器；not values 在空列表时为 True，直接返回约定值 0，避免除以零。非空时 sum/len 求算术平均；/ 返回浮点数。"
      },
      {
        "from": 6,
        "to": 8,
        "explanation": "第一条断言核对空输入结果，第二条核对 [2,4] 的 6/2=3.0，与整数 3 数值相等。两条都通过才会到达最后的成功输出；任一失败会抛出 AssertionError。"
      }
    ],
    "variations": [
      {
        "title": "用 unittest 覆盖空、单值与负值",
        "code": "import unittest\n\ndef average(values):\n    return sum(values) / len(values) if values else 0\n\nclass AverageTests(unittest.TestCase):\n    def test_empty(self):\n        self.assertEqual(average([]), 0)\n    def test_single(self):\n        self.assertEqual(average([7]), 7)\n    def test_mixed(self):\n        self.assertAlmostEqual(average([-2, 1]), -0.5)\n\nsuite = unittest.defaultTestLoader.loadTestsFromTestCase(AverageTests)\nresult = unittest.TestResult()\nsuite.run(result)\nprint(result.testsRun, result.wasSuccessful())",
        "explanation": "显式构造 suite，兼容工作台的执行环境。三个独立测试使失败可定位；TestResult 记录结果，最后只输出执行数和是否全部成功。",
        "expected": "3 True",
        "walkthrough": [
          {
            "from": 1,
            "to": 4,
            "explanation": "导入unittest；average使用条件表达式，非空时sum/len求平均，空时返回约定0，避免除零。/得到浮点值，但和相等整数比较时仍按数值判断。"
          },
          {
            "from": 6,
            "to": 10,
            "explanation": "AverageTests继承unittest.TestCase；每个test_方法是独立用例，self由框架传入。assertEqual分别检查空输入0和单值7，失败会记录对应测试名。"
          },
          {
            "from": 11,
            "to": 12,
            "explanation": "test_mixed检查[-2,1]平均为-0.5；assertAlmostEqual用于近似浮点比较，默认按7位小数判断差值，不应随意放宽容差掩盖错误。"
          },
          {
            "from": 14,
            "to": 17,
            "explanation": "加载器从AverageTests发现3个test_方法组成suite，TestResult收集结果。suite.run执行全部测试；testsRun为3，wasSuccessful()为True时没有失败/错误，故输出3 True而非把测试对象直接打印。"
          }
        ]
      }
    ],
    "trace": [
      "average([]) 走提前返回路径，得到 0，第一条 assert 继续执行。",
      "average([2,4]) 得到 3.0，比较 3 为 True，最后输出 2 tests passed。"
    ],
    "theory": [
      "assert 在 python -O 下可被移除，不能用来代替必须执行的外部输入校验或权限检查。",
      "测试应覆盖行为分支而不是照抄实现；空列表的 0 是本例的业务约定，统计领域也可能选择抛错或返回缺失值，需由契约决定。"
    ],
    "terms": [
      {
        "term": "unittest.TestCase / test_* / assertions",
        "explanation": "继承TestCase定义测试类，名字以test开头的方法由加载器发现。assertEqual检查相等；assertAlmostEqual默认按小数位近似比较，适合浮点数。每个self是测试实例，失败会被框架记录，便于定位具体用例。"
      },
      {
        "term": "TestSuite / TestResult / assert",
        "explanation": "defaultTestLoader.loadTestsFromTestCase从类加载suite，suite.run(result)把结果写入TestResult。testsRun是已执行数量，wasSuccessful()在无失败/错误时返回True。普通assert不等同于测试报告，python -O可移除它，不应用于必须执行的业务校验。"
      }
    ]
  }
];

export default guides;

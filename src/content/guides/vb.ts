import type { TopicGuide } from "../types";

const guides: TopicGuide[] = [
  {
    "overview": "VB 控制台程序由 Module 组织，Sub Main 是执行入口。WriteLine 输出并换行，Write 连续输出；字符串必须用双引号，源码中的引号不属于显示文字。",
    "variations": [
      {
        "title": "连续输出与数值表达式",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nConsole.Write(\"Hello, \")\nConsole.WriteLine(\"Ada!\")\nConsole.WriteLine(2 + 3)\nEnd Sub\nEnd Module\n",
        "explanation": "Write 不换行，下一次 WriteLine 完成问候这一行；数值加法先求值得到 5，再交给输出方法。",
        "expected": "Hello, Ada!\n5",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "Write先输出Hello和逗号空格，不换行，后续输出继续在同一行。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "WriteLine接着输出Ada!并换行，两次调用共同形成第一行。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "先求值整数加法2+3=5，再输出第二行；WriteLine本身没有可供继续计算的业务返回值。"
          },
          {
            "from": 13,
            "to": 14,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "程序进入 Main 后执行唯一一次 WriteLine，实参是文本对象。",
      "输出流收到 Hello, VB! 与换行，随后离开过程，不会自动输出额外返回值。"
    ],
    "theory": [
      "标准输出适合被终端、文件重定向和测试工具接收；调试说明混在输出中会影响精确结果比较。",
      "入口、过程调用和结果返回是不同概念；将来需要组合计算时用 Function 返回值，而非只在过程里打印。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "Console.WriteLine 接收字符串 Hello, VB!，写入标准输出并追加平台换行；它不要求把返回值再次输出。"
      },
      {
        "from": 11,
        "to": 12,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Module and Sub Main / console entry",
        "explanation": "Module组织无需实例化的成员，Sub Main是控制台入口；Sub不返回业务值，Function才可声明返回类型。"
      },
      {
        "term": "Console.Write versus WriteLine / output boundary",
        "explanation": "Write连续输出不换行，WriteLine追加平台换行；字符串双引号是语法，输出中不会保留。"
      }
    ]
  },
  {
    "overview": "Dim 声明变量，As Integer 明确静态类型，赋值右侧先计算。Option Strict On 仍允许显式、有效的类型转换，只是拒绝没有明确处理的信息丢失。",
    "variations": [
      {
        "title": "明确转换与类型检查",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nDim raw As String = \"12\"\nDim price As Integer = Integer.Parse(raw)\nprice += 3\nConsole.WriteLine(price)\nConsole.WriteLine(price.GetType().Name)\nEnd Sub\nEnd Module\n",
        "explanation": "Parse 显式把合法文本转为整数，非法文本会抛出异常；GetType 返回类型对象，Name 读取其短名称。",
        "expected": "15\nInt32",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "raw以双引号保存文本12，不是整数值；Option Strict不会隐式把任意文本当数字。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "Integer.Parse读取raw并返回32位整数12；本例格式合法，若无效则需要在调用边界处理异常。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "price += 3读取12、加3、写回15，仍为Integer。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "Console.WriteLine读取转换后再加三的price=15；raw仍是原字符串，输出行为不会改变输入变量。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "GetType返回类型描述对象，Name返回短名Int32，验证Integer对应运行时类型。"
          },
          {
            "from": 15,
            "to": 16,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "声明后 price=12；加法读取这个值并产生新的整数结果 15。",
      "赋值保存 15，WriteLine 随后才输出它；Option Strict 没有阻止这个合法的同类型运算。"
    ],
    "theory": [
      "静态类型检查与运行时业务校验互补：Integer 类型不能证明金额非负，也不能保证相加不会超出范围。",
      "外部输入宜优先使用 TryParse 表达预期的格式失败，再独立验证业务范围；不要依赖隐式字符串转数字。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "Dim price As Integer = 12 声明 32 位有符号整数变量，并把初始值 12 保存进去，之后仍需遵守 Integer 的赋值规则。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "price += 3 先读取旧值 12，进行整数加法得到 15，再写回 price；该语句本身不产生控制台输出。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "WriteLine 读取更新后的 price 并输出 15，变量的静态类型仍是 Integer，没有变成字符串。"
      },
      {
        "from": 13,
        "to": 14,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Option Strict On / compile-time checks",
        "explanation": "启用后拒绝隐式窄化、晚期绑定等不安全操作，但允许明确合法转换；它不能自动校验金额是否非负。"
      },
      {
        "term": "Integer.Parse / exceptional conversion",
        "explanation": "Parse将合法整数文本转换为Integer，格式错误或超出范围会抛异常；常见用户输入更适合TryParse。"
      }
    ]
  },
  {
    "overview": "/ 执行普通除法，反斜杠执行整数除法，Mod 求余数。对负数、零除数和小数操作数应分别确认语义，不能把其他语言的整除规则直接搬来。",
    "variations": [
      {
        "title": "负整数商与余数",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nConsole.WriteLine(-7 \\ 2)\nConsole.WriteLine(-7 Mod 2)\nConsole.WriteLine(7 Mod 2)\nEnd Sub\nEnd Module\n",
        "explanation": "负整数商朝零截断得到 -3，负被除数的余数为 -1；正数余数为 1。这里用整数案例避免小数操作数转换的额外规则。",
        "expected": "-3\n-1\n1",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "-7的整数商为-3，因为朝零截断；WriteLine在第一行输出该值。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "-7 Mod 2得到-1，与-7=(-3)*2+(-1)保持一致。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "7 Mod 2得到1，对照正负被除数的余数规则，而非假设余数必为非负。"
          },
          {
            "from": 13,
            "to": 14,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "先计算整数商 7÷2，移除小数部分得到 3，输出第一行。",
      "第二条独立表达式得到浮点 3.5；前一条语句不会改变除法操作符的后续行为。"
    ],
    "theory": [
      "VB 的整数除法与 Python 的向下取整不同，负数能暴露差异；跨语言移植分页或分组算法时应加负数测试。",
      "整数零除数会导致异常，而浮点除法可能产生 Infinity 或 NaN；校验除数必须遵守实际数值类型的契约。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "7 反斜杠 2 计算整数商，商的小数部分被截去，得到 3；WriteLine 将这一整数写到第一行。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "7 / 2 执行普通除法，得到 Double 值 3.5；它不会因为两个字面量都是整数而自动变为整数商。"
      },
      {
        "from": 12,
        "to": 13,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "integer division / backslash operator",
        "explanation": "反斜杠执行整数除法，整数商朝零截断；负数时与数学向下取整不同，小数操作数还有转换规则。"
      },
      {
        "term": "Mod / remainder",
        "explanation": "Mod取除法余数，本例余数符号随被除数；负数移植算法时需要明确商余关系。"
      }
    ]
  },
  {
    "overview": "& 明确连接字符串。ToUpperInvariant 返回不依赖当前区域的大写字符串，原对象保持不变；需要保留转换结果时另行赋值。",
    "variations": [
      {
        "title": "清洗并保存新值",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nDim raw As String = \"  Ada  \"\nDim cleaned As String = raw.Trim().ToLowerInvariant()\nConsole.WriteLine(cleaned)\nConsole.WriteLine(raw.Length)\nEnd Sub\nEnd Module\n",
        "explanation": "Trim 和 ToLowerInvariant 依次返回新值；cleaned 保存 ada，原 raw 仍含两侧空格，因此长度是 7。",
        "expected": "ada\n7",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "raw保存左右各两个空格的原始字符串，整体Length为7；后面清洗将生成另一个字符串而非原地改写。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "先Trim移除边缘空白，再对返回字符串调用ToLowerInvariant，cleaned保存ada；原raw没有被重写。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "Console.WriteLine读取cleaned保存的ada；若忽略Trim和ToLowerInvariant返回值，则不会得到这份清洗结果。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "读取原raw.Length仍为7，Length计UTF-16代码单元，证明转换没有原地改写输入。"
          },
          {
            "from": 14,
            "to": 15,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "name 最初为 Ada，转换产生独立值 ADA 供拼接使用。",
      "两次输出依次为 Hi, ADA 和 Ada，没有执行 name = 转换结果。"
    ],
    "theory": [
      "Invariant 大小写适合稳定的技术标识处理，但面向人的排序、比较与显示仍应明确文化区域规则。",
      "大量循环拼接可能重复分配字符串，批量构造文本可考虑 StringBuilder，并用实际输入规模衡量成本。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "name 保存字符串 Ada。String 是不可变引用类型，这个变量可以重新赋值，但字符串对象本身不会被方法原地改写。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "先调用 ToUpperInvariant 得到 ADA，再以 & 拼接 Hi, ，输出 Hi, ADA；这是计算新的字符串值。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "再次输出 name 仍得到 Ada，证明大写转换没有改变原绑定所引用的字符串内容。"
      },
      {
        "from": 13,
        "to": 14,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "String immutability / transformed value",
        "explanation": "String内容不可变，Trim与ToLowerInvariant返回新的值；只有重新赋值才改变变量引用的内容。"
      },
      {
        "term": "Invariant casing / culture-independent mapping",
        "explanation": "不依赖当前区域的大写或小写转换适合稳定技术标识；面向用户的语言规则和比较仍需明确区域策略。"
      }
    ]
  },
  {
    "overview": "AndAlso 是短路与；OrElse 是短路或。三参数 If 只求值被选中的分支，可先检查 Nothing 或范围再访问对象，避免无效路径仍被执行。",
    "variations": [
      {
        "title": "访问属性前排除 Nothing",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nDim name As String = Nothing\nConsole.WriteLine(If(name IsNot Nothing AndAlso name.Length > 0, \"present\", \"missing\"))\nEnd Sub\nEnd Module\n",
        "explanation": "左侧 Nothing 检查为假，AndAlso 跳过 Length 访问，防止空引用异常；If 随后选择 missing。",
        "expected": "missing",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "name被声明为String并设Nothing，代表没有字符串对象，而非空字符串。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "IsNot Nothing首先为False，AndAlso因此不读取name.Length；If选择missing并输出，避免空引用异常。"
          },
          {
            "from": 12,
            "to": 13,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "score=80，第一条件含等号，所以优秀分数的起点会被包含。",
      "第二条件也通过，结果为 excellent；如果 score=101，结果则为 other。"
    ],
    "theory": [
      "And 与 AndAlso、Or 与 OrElse 的求值策略不同；包含可能失败或昂贵操作的条件必须明确是否需要短路。",
      "分支测试应覆盖 79、80、100、101，测试普通中间值不能证明上下界的比较符号正确。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "score 被声明为 Integer，初始值 80；本例把 80 和 100 定义为有效优秀分数区间的闭合边界。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "先判断 score >= 80 为 True，再判断 <= 100 为 True，因此 If 返回 excellent 给 WriteLine，other 分支不求值。"
      },
      {
        "from": 12,
        "to": 13,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "AndAlso / short-circuit conjunction",
        "explanation": "左条件False时跳过右侧表达式，适合先检查Nothing再访问成员；And会有不同求值策略。"
      },
      {
        "term": "If operator / selected branch",
        "explanation": "三参数If先求条件，只计算被选中的结果分支；双参数形式则为可空值提供默认值。"
      }
    ]
  },
  {
    "overview": "For n = start To stop 默认包含终止值，Step 控制方向和步幅。累加器在循环外初始化，Next 触发推进，循环外输出用于观察最终汇总。",
    "variations": [
      {
        "title": "反向遍历",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nDim total As Integer = 0\nFor n As Integer = 3 To 1 Step -1\n total += n\nNext\nConsole.WriteLine(total)\nEnd Sub\nEnd Module\n",
        "explanation": "负步长使 n 经过 3、2、1，同样包含终止值；改变遍历方向不改变这组数的总和。",
        "expected": "6",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "total在循环外初始化为0，跨轮保留已经处理的n之和，而不是每次进入循环重新从零开始。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "For从3开始到1，Step -1令n依次为3、2、1，并包含终点1。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "total += n每轮读取旧总和并加当前n，依次得到3、5、6；复合赋值把结果写回循环外变量。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "Next按Step -1推进控制变量，处理n=1后变为0并越过包含终点的递减范围，因此结束循环。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "循环外只打印一次最终total=6，不显示每轮中间状态。"
          },
          {
            "from": 15,
            "to": 16,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "进入循环前 total=0，第一轮 n=1 后 total=1，第二轮变为 3。",
      "第三轮 n=3 后 total=6，下一次推进越过上界，退出并输出一次。"
    ],
    "theory": [
      "端点是否包含是循环契约的一部分，VB 的 To 与 Python range 的停止值不同，移植时需重新计算次数。",
      "初始化、保持不变量与终止条件可用于解释循环正确性；求和仍要考虑累加类型是否足以容纳极值。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "total 从加法单位元 0 开始；若放在循环里初始化，每轮都会抹掉先前的累计结果。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "For 将 n 依次设置为 1、2、3，默认 Step 为 1，包含终止值 3。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "每轮 total += n，累计值依次变为 1、3、6，这一行位于循环体中。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "Next 完成本轮并推进控制变量，超过停止边界后退出，随后执行循环外语句。"
      },
      {
        "from": 14,
        "to": 14,
        "explanation": "循环已结束，WriteLine 只执行一次，输出最终总和 6，而不是每轮的中间值。"
      },
      {
        "from": 15,
        "to": 16,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "For ... To ... Step / inclusive loop",
        "explanation": "To包含停止值，默认Step为1；负Step用于递减遍历，不能把其他语言的排除上界规则套进来。"
      },
      {
        "term": "Next / advancement",
        "explanation": "Next结束当前轮次并按Step推进控制变量，再决定是否继续；累加器必须在循环外保留状态。"
      }
    ]
  },
  {
    "overview": "VB 数组声明括号里通常写最大下标，而不是元素数量。索引从 0 开始，Length 是元素总数，GetUpperBound(0) 是第零维最大合法索引。",
    "variations": [
      {
        "title": "用长度遍历数组",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nDim values() As Integer = {2, 4, 6}\nFor index As Integer = 0 To values.Length - 1\n Console.WriteLine(values(index))\nNext\nEnd Sub\nEnd Module\n",
        "explanation": "使用 0 到 Length-1 避免访问越界；空数组时通常可优先使用 For Each，避免手动处理下标范围。",
        "expected": "2\n4\n6",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "数组初始器按顺序建立三个Integer元素，合法索引0、1、2分别对应数值2、4、6，Length因此为3。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "index从0到Length-1=2，VB的To包含上界，因此恰好访问三个有效位置。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "每轮读取当前values(index)并输出，依次为2、4、6。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "Next增加index，超过2后退出；不要把终点写成Length导致索引3越界。"
          },
          {
            "from": 14,
            "to": 15,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "数组分配三个默认零值，但本例没有逐项打印它们。",
      "Length 输出 3，上界查询输出 2，两者相差 1 是零基索引的结果。"
    ],
    "theory": [
      "数组长度固定而内容可变；ReDim 会重新分配数组，Preserve 对维度和保留数据有额外限制。",
      "多维数组的 Length 是所有元素总数，GetLength(dimension) 与 GetUpperBound(dimension) 则针对指定维度。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "Dim a(2) As Integer 创建索引为 0、1、2 的三个槽位；Integer 元素默认初始化为 0。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "a.Length 统计三个元素，输出 3；它不返回最大下标，也不反映容量之外的数据。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "GetUpperBound(0) 查询第一维上界，返回 2；参数 0 指维度编号，并非要读取索引为 0 的元素。"
      },
      {
        "from": 13,
        "to": 14,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "array upper bound / VB declaration",
        "explanation": "Dim a(2)指定最大下标2，因零基索引实际有3个元素；Length是数量，GetUpperBound(0)是第零维最大下标。"
      },
      {
        "term": "array index / valid range",
        "explanation": "values(index)按位置读取，最后合法索引为Length-1；空数组及多维数组需分别规划遍历方式。"
      }
    ]
  },
  {
    "overview": "List(Of T) 提供动态集合。Count 是实际元素数，Capacity 是已预留存储空间；Add 追加一个元素，AddRange 批量追加，Remove 与索引访问有不同失败语义。",
    "variations": [
      {
        "title": "批量追加与删除",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nDim values As New List(Of Integer) From {2, 4}\nvalues.AddRange({6, 8})\nConsole.WriteLine(values.Remove(4))\nConsole.WriteLine(String.Join(\",\", values))\nEnd Sub\nEnd Module\n",
        "explanation": "AddRange 添加两个元素；Remove 按值删除首个匹配项并返回是否成功，剩余顺序仍保持原次序。",
        "expected": "True\n2,6,8",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "创建List(Of Integer)，初始顺序为2、4。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "AddRange接收数组{6,8}并追加两项，列表变为2、4、6、8。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "Remove(4)按值删除首个4，返回True并输出；剩余元素顺序保持不变。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "String.Join枚举列表，把2、6、8转换成逗号分隔文本，再由WriteLine显示。"
          },
          {
            "from": 14,
            "to": 15,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "初始 Count=2，调用 Add 后内容为 {2,4,6}，Count=3。",
      "WriteLine 读取数量，不会将整个集合自动格式化成元素列表。"
    ],
    "theory": [
      "动态数组末尾追加通常具有摊销常数成本，中间插入和删除需要移动后续元素，算法选择应考虑访问模式。",
      "枚举 List 时修改其结构可能使枚举器失效；需要筛选删除时可用明确的副本或集合提供的批量方法。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "创建 List(Of Integer)，集合初始器 From {2,4} 依次加入两个整数；泛型参数限定合法的元素类型。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "Add(6) 在末尾追加一个整数，使集合内容成为 2、4、6，不需要手动扩大数组。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "读取 Count 得到 3 并输出；这与底层分配的 Capacity 不必相同，不应拿容量当业务记录数量。"
      },
      {
        "from": 13,
        "to": 14,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "List(Of T) / dynamic typed collection",
        "explanation": "泛型列表可动态增删同类型元素，Count是有效数量，Capacity是缓冲容量；二者不必相等。"
      },
      {
        "term": "AddRange and Remove / mutation contracts",
        "explanation": "AddRange枚举并追加多个元素；Remove按值删除首个匹配项，返回Boolean表示是否找到，不返回被删除项。"
      }
    ]
  },
  {
    "overview": "Dictionary(Of K,V) 按键保存唯一映射。TryGetValue 同时返回存在状态并通过 ByRef 写入值；缺失时输出参数是默认值，却不会自动插入键。",
    "variations": [
      {
        "title": "区分存在的零库存",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nDim stock As New Dictionary(Of String, Integer) From {{\"book\", 0}}\nDim count As Integer\nConsole.WriteLine(stock.TryGetValue(\"book\", count))\nConsole.WriteLine(count)\nConsole.WriteLine(stock.Count)\nEnd Sub\nEnd Module\n",
        "explanation": "book 的值虽然为 0，查询仍返回 True。Count 保持 1，说明结果值与存在性属于两个独立维度。",
        "expected": "True\n0\n1",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "字典初始器明确建立book键并保存整数0，零库存是真实值，后续TryGetValue应该返回True。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "声明count作为TryGetValue的ByRef输出变量，Integer默认初值也是0。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "查找book命中，返回True，同时将真实值0写入count。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "输出count为0，需结合上一行True理解其为存在的值。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "stock.Count返回1；TryGetValue仅查找并写出结果参数，没有自动插入新键，也没有删除零值条目。"
          },
          {
            "from": 15,
            "to": 16,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "字典只含 pen；查 book 失败，输出 False，count=0。",
      "读取 count 输出 0，字典没有新增 book，条目数量仍为 1。"
    ],
    "theory": [
      "字符串键的大小写策略由比较器决定；业务上大小写不敏感时应显式传入适当的 StringComparer。",
      "先 ContainsKey 再下标访问会重复查询；单线程读取可用 TryGetValue，同时明确并发写入时的同步责任。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "stock 初始仅含 pen→3；集合初始器里每一对花括号表示一个键值对，而非两个独立条目。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "count 声明为 Integer，缺省初值 0；后续 TryGetValue 会覆盖这个输出参数。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "查询 book 未命中，返回 False 给 WriteLine，同时将 count 设为 Integer 默认值 0。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "第二次输出 count 得到 0，这个零不能单独证明字典是否存在对应键，必须结合前面的布尔状态。"
      },
      {
        "from": 14,
        "to": 15,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Dictionary.TryGetValue / lookup result",
        "explanation": "返回Boolean并通过ByRef写入查找值；缺失得到默认值却不会插入键，因此必须同时检查状态。"
      },
      {
        "term": "default value / zero versus missing",
        "explanation": "Integer默认0与真实零库存相同，不能只根据输出参数判存在性；Count记录实际键数量。"
      }
    ]
  },
  {
    "overview": "Function 声明可返回结果的计算，Sub 表示不返回业务值的过程。形参定义输入类型，Return 把结果交给调用者；打印结果属于调用方的选择。",
    "variations": [
      {
        "title": "默认参数参与计算",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\nFunction Add(a As Integer, Optional b As Integer = 0) As Integer\n Return a + b\nEnd Function\nSub Main()\nConsole.WriteLine(Add(4))\nConsole.WriteLine(Add(4, 2))\nEnd Sub\nEnd Module\n",
        "explanation": "Optional 参数提供默认值；未传第二个实参时采用 0，显式传入时使用该值，调用方始终得到整数结果。",
        "expected": "4\n6",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "Add声明整数a和可选整数b，b缺省为0；Function返回Integer而非直接输出。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Return计算a+b；调用Add(4)时为4+0，调用Add(4,2)时为4+2。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "End Function结束函数定义，每次调用的形参独立；定义时不会执行计算。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "Main调用Add(4)时省略可选b，采用默认整数0，函数返回4+0=4后才由WriteLine输出。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "Add(4,2)明确传b=2，结果6返回后输出，默认值不再参与这一调用。"
          },
          {
            "from": 14,
            "to": 15,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "进入 Add，a=2、b=3，计算 a+b 得到 5。",
      "Return 结束当前函数调用，把 5 交给 Main 的 WriteLine，再输出一行。"
    ],
    "theory": [
      "返回类型是函数接口的一部分；函数内部的局部变量不等同于外部变量，调用边界应通过参数和结果交换数据。",
      "优先把计算与 IO 副作用分离，纯计算函数可以直接用输入输出测试，命令行交互则只负责读写。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 8,
        "to": 8,
        "explanation": "Function Add 声明两个默认 ByVal 的 Integer 参数，以及 Integer 返回类型；这里定义函数并不立刻执行加法。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Return a+b 将相加结果交回调用处，不会自行向标准输出写文字；本例实际调用时结果是 5。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "End Function 结束函数声明；下一步进入 Main，而非把定义时的参数视作已经有值。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "先调用 Add(2,3)，函数返回整数 5，再把 5 传给 WriteLine；若函数仅打印却不返回值，就不能维持这个调用契约。"
      },
      {
        "from": 13,
        "to": 14,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Function versus Sub / return contract",
        "explanation": "Function可声明并返回结果，Sub只执行过程；计算与Console输出分开有利于复用和测试。"
      },
      {
        "term": "Optional parameter / default argument",
        "explanation": "Optional b As Integer=0给调用者省略该实参时使用的默认值；显式传入会覆盖默认，本例参数仍按ByVal传递。"
      }
    ]
  },
  {
    "overview": "ByRef 让过程能更新调用方变量，ByVal 传递其值。对于引用类型，ByVal 复制的是引用而非整个对象，修改对象内容与替换调用方变量应分开考虑。",
    "variations": [
      {
        "title": "ByVal 不替换调用方的整数",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\nSub Increment(ByVal value As Integer)\n value += 1\nEnd Sub\nSub Main()\nDim value As Integer = 3\nIncrement(value)\nConsole.WriteLine(value)\nEnd Sub\nEnd Module\n",
        "explanation": "改用 ByVal 后，形参只拿到整数值 3 的副本；内部加一不会改写 Main 的变量，因此输出保持 3。",
        "expected": "3",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "Increment声明ByVal Integer形参，接收调用方数值的副本，而非变量位置。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "value += 1把局部副本3改为4，调用方Main中的value仍为3。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "End Sub结束过程，不返回数值，局部副本随调用结束而不再影响调用者。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "Main中的value初始化3，作为之后调用的实参。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "Increment按ByVal接收3的副本，过程内部递增不会替换Main变量。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "返回后读取Main.value仍为3，与原课ByRef得到4形成对照。"
          },
          {
            "from": 15,
            "to": 16,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "调用前 Main.value=3；ByRef 参数与它关联。",
      "过程执行 +=1 后调用方变量为 4，返回 Main 读取同一变量并输出。"
    ],
    "theory": [
      "ByRef 会增加调用方需要推理的可变状态，只有接口确实需要多个输出或原地更新时才使用，避免隐藏副作用。",
      "ByVal 传递 List 等引用类型时仍共享对象内容；深拷贝需要根据嵌套对象的实际结构另行实现。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 8,
        "to": 8,
        "explanation": "Sub Increment 的 ByRef 声明允许过程直接修改调用方提供的 Integer 变量，而不是仅接收数值副本。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "value += 1 读取当前值 3 并写入 4；由于参数按引用传递，更新会反映到调用者。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "End Sub 返回调用位置，不返回单独的数值；结果已经通过调用方变量的状态体现。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "Main 的 value 初始化为 3，是随后按引用传递的实际变量；辅助过程中的同名形参并非无关的副本。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "Increment(value) 使用 ByRef，把这个变量的位置交给过程，使过程中的更新写回 Main 的 value。"
      },
      {
        "from": 14,
        "to": 14,
        "explanation": "调用结束后 value 已为 4，WriteLine 输出更新后的值，证明更改跨越了调用边界。"
      },
      {
        "from": 15,
        "to": 16,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "ByRef / caller-variable update",
        "explanation": "ByRef允许过程更新调用方变量，返回后状态改变仍可见；应明确这种额外输出和副作用。"
      },
      {
        "term": "ByVal / copied value or reference",
        "explanation": "ByVal复制实参值，Integer修改仅作用于形参；若值是对象引用，内部对象状态仍可能共享，不是深复制。"
      }
    ]
  },
  {
    "overview": "Integer.TryParse 把预期的格式失败表达成布尔结果，ByRef 输出参数保存解析值。合法的 0 与失败后默认的 0 相同，必须依据返回状态判断成功。",
    "variations": [
      {
        "title": "正确区分合法零值",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nFor Each raw As String In {\"0\", \"bad\", \"-1\"}\n Dim value As Integer\n If Integer.TryParse(raw, value) AndAlso value >= 0 Then\n  Console.WriteLine(value)\n Else\n  Console.WriteLine(\"invalid\")\n End If\nNext\nEnd Sub\nEnd Module\n",
        "explanation": "格式解析与非负范围检查分两层；0 合法，bad 格式失败，-1 虽可解析但违反范围。",
        "expected": "0\ninvalid\ninvalid",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "For Each依次读取0、bad、-1三个字符串，覆盖合法零、坏格式和负数范围。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "每轮声明Integer输出参数value，供TryParse赋值。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "TryParse先验证格式；只有True才执行value>=0，避免把失败默认零当作合法业务值。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "只有TryParse成功并且value非负才进入这个Then分支；当前三个案例中只有文本0最终输出整数0。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "Else是If的另一条输出路径，接收格式解析失败的bad以及虽解析成功却超出非负范围的-1。"
          },
          {
            "from": 15,
            "to": 15,
            "explanation": "bad和-1分别因不同原因输出invalid，不继续参与计算。"
          },
          {
            "from": 16,
            "to": 16,
            "explanation": "End If结束当前raw的解析分类，每一轮只执行Then或Else之一，不会同时输出数值和invalid。"
          },
          {
            "from": 17,
            "to": 17,
            "explanation": "Next使For Each取得下一段原始文本，完成三轮后退出；每次都重新解析并产生对应的一行反馈。"
          },
          {
            "from": 18,
            "to": 19,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "输入字符串 bad 无法解析，布尔结果为 False。",
      "输出参数为 0，与 Integer.TryParse(\"0\", value) 成功后的值相同，但状态相反。"
    ],
    "theory": [
      "TryParse 也会拒绝超出 Integer 范围的数；格式、数值范围和业务范围并非同一类约束。",
      "默认解析规则受文化区域影响；协议或文件格式中的固定数值表示应显式选择 NumberStyles 与 CultureInfo。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "声明 value 作为解析结果的输出参数；Integer 的默认值为 0，不能把这个初值当作解析已成功的证据。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "TryParse 发现 bad 不是合法整数文本，返回 False 并把输出参数设为 0，因此第一行输出 False。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "读取失败后的输出参数打印 0；应避免继续把它当成真实输入数量参与业务计算。"
      },
      {
        "from": 13,
        "to": 14,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Integer.TryParse / nonexceptional parsing",
        "explanation": "格式合法且范围可表示时返回True并写出整数，否则返回False与默认0；合法零仍是成功。"
      },
      {
        "term": "AndAlso / layered validation",
        "explanation": "先解析成功再检查业务范围，左侧失败时短路；格式合法与非负属于两层不同约束。"
      }
    ]
  },
  {
    "overview": "Class 封装实例字段和行为，ReadOnly Property 可只提供 Get 访问器。外部不能直接赋值给只读属性，但对象内部仍能通过方法更新底层字段。",
    "variations": [
      {
        "title": "两个实例各自计数",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\nClass Counter\n Private count As Integer\n Public ReadOnly Property Value As Integer\n  Get\n   Return count\n  End Get\n End Property\n Public Sub Add()\n  count += 1\n End Sub\nEnd Class\nSub Main()\nDim a As New Counter()\nDim b As New Counter()\na.Add()\na.Add()\nConsole.WriteLine(a.Value)\nConsole.WriteLine(b.Value)\nEnd Sub\nEnd Module\n",
        "explanation": "a 和 b 拥有各自字段；对 a 调用两次 Add 不会修改 b，体现实例状态的隔离。",
        "expected": "2\n0",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "Class Counter 声明计数器类型，类型定义本身不会立即创建计数器对象或调用方法。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Private count 保存每个实例独立的 Integer 状态，Private 阻止外部代码直接绕过方法修改字段。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "Public ReadOnly Property Value 暴露可读的整数属性，ReadOnly 表示没有供外部调用的 Set 访问器。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "Get 开始属性读取逻辑；只有访问实例的 Value 时才运行这里的代码。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "Return count 返回当前实例的私有字段，不自动把结果打印到控制台或修改状态。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "End Get 结束读取访问器，Return 的结果回到属性访问表达式的调用处。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "End Property 结束 Value 声明；它不结束整个类，后面仍可声明方法。"
          },
          {
            "from": 15,
            "to": 15,
            "explanation": "Public Sub Add 定义可调用的更新过程，它不会返回新的计数作为业务结果。"
          },
          {
            "from": 16,
            "to": 16,
            "explanation": "count += 1 在当前实例内部将字段递增一次，因此读属性能观察到状态变化。"
          },
          {
            "from": 17,
            "to": 17,
            "explanation": "End Sub 结束 Add 的过程体，调用返回后实例字段的新值继续保留。"
          },
          {
            "from": 18,
            "to": 18,
            "explanation": "End Class 结束类型声明；随后 Main 才创建实例并调用其成员。"
          },
          {
            "from": 19,
            "to": 19,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 20,
            "to": 21,
            "explanation": "分别New两个Counter实例a和b，它们的私有count都默认0，引用指向不同对象。"
          },
          {
            "from": 22,
            "to": 23,
            "explanation": "对a连续调用两次Add，仅把a.count由0改1再改2，b.count保持0。"
          },
          {
            "from": 24,
            "to": 24,
            "explanation": "读取a.Value会执行Get，返回当前实例字段2并输出。"
          },
          {
            "from": 25,
            "to": 25,
            "explanation": "读取b.Value执行b的Get，返回它未改变的字段0，证明没有全局共享计数。"
          },
          {
            "from": 26,
            "to": 27,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "构造实例后 count=0，Add 把这一字段更新为 1。",
      "读取 Value 触发 Get 返回 1，外部仍不能执行 c.Value=其他值。"
    ],
    "theory": [
      "封装把可变状态的入口集中到方法，可以在更新处维护不变量；只读属性本身不代表对象深度不可变。",
      "对象身份与值相等应分别定义；两个计数相同的实例仍可能是不同对象，不能随意把引用相等当作业务相等。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 8,
        "to": 8,
        "explanation": "Class Counter 声明计数器类型，类型定义本身不会立即创建计数器对象或调用方法。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Private count 保存每个实例独立的 Integer 状态，Private 阻止外部代码直接绕过方法修改字段。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "Public ReadOnly Property Value 暴露可读的整数属性，ReadOnly 表示没有供外部调用的 Set 访问器。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "Get 开始属性读取逻辑；只有访问实例的 Value 时才运行这里的代码。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "Return count 返回当前实例的私有字段，不自动把结果打印到控制台或修改状态。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "End Get 结束读取访问器，Return 的结果回到属性访问表达式的调用处。"
      },
      {
        "from": 14,
        "to": 14,
        "explanation": "End Property 结束 Value 声明；它不结束整个类，后面仍可声明方法。"
      },
      {
        "from": 15,
        "to": 15,
        "explanation": "Public Sub Add 定义可调用的更新过程，它不会返回新的计数作为业务结果。"
      },
      {
        "from": 16,
        "to": 16,
        "explanation": "count += 1 在当前实例内部将字段递增一次，因此读属性能观察到状态变化。"
      },
      {
        "from": 17,
        "to": 17,
        "explanation": "End Sub 结束 Add 的过程体，调用返回后实例字段的新值继续保留。"
      },
      {
        "from": 18,
        "to": 18,
        "explanation": "End Class 结束类型声明；随后 Main 才创建实例并调用其成员。"
      },
      {
        "from": 19,
        "to": 19,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 20,
        "to": 20,
        "explanation": "New Counter 创建独立实例，私有 count 字段默认初始化为 0；变量 c 保存对实例的引用。"
      },
      {
        "from": 21,
        "to": 21,
        "explanation": "c.Add 调用该实例的方法，内部把 count 从 0 加到 1；其他独立实例不受影响。"
      },
      {
        "from": 22,
        "to": 22,
        "explanation": "读取 c.Value 进入属性 Get，返回当前 count=1，再由 WriteLine 输出；没有为属性直接赋值。"
      },
      {
        "from": 23,
        "to": 24,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "ReadOnly Property / controlled exposure",
        "explanation": "只提供Get的属性允许读取，但不能从外部任意赋值；底层字段仍可由对象方法更新。"
      },
      {
        "term": "instance field / independent state",
        "explanation": "Private count属于每个Counter实例，两个New创建两份独立状态，除非显式Shared才共享成员。"
      }
    ]
  },
  {
    "overview": "Sub New 是构造器，用于建立对象初始状态。ReadOnly 字段允许在声明或构造器内赋值；每个 New 表达式创建独立实例，除非明确使用共享成员。",
    "variations": [
      {
        "title": "不同构造参数形成不同实例",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\nClass Item\n Public ReadOnly Name As String\n Public Sub New(value As String)\n  Name = value\n End Sub\nEnd Class\nSub Main()\nDim a As New Item(\"pen\")\nDim b As New Item(\"book\")\nConsole.WriteLine(a.Name & \",\" & b.Name)\nEnd Sub\nEnd Module\n",
        "explanation": "两个构造调用分别保存自己的名称；创建第二个实例不会覆盖第一个实例字段。",
        "expected": "pen,book",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "Class Item 定义名称对象类型，实例字段将在每次创建对象时独立存在。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Public ReadOnly Name 允许外部读取字段，初始化后不能在普通外部赋值语句中替换它。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "Public Sub New 声明构造器，并接收明确的 String 参数 value 用于初始化。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "Name = value 将构造实参写入当前对象字段，这是 ReadOnly 字段允许赋值的位置。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "End Sub 结束构造器，成功完成后 New 表达式将对象引用交给调用方。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "End Class 结束 Item 类型声明，后续 Main 按具体参数创建实例。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 15,
            "to": 15,
            "explanation": "用pen调用Item构造器，写入a实例的Name字段。"
          },
          {
            "from": 16,
            "to": 16,
            "explanation": "再次New Item用book构造b对象，构造器初始化b.Name；该字段不共享，因此a.Name继续保持pen。"
          },
          {
            "from": 17,
            "to": 17,
            "explanation": "读取两实例Name并用&显式连接逗号，得到pen,book，展示参数与实例状态的对应关系。"
          },
          {
            "from": 18,
            "to": 19,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "调用构造器时 value=pen，写入新实例的 Name。",
      "Main 拿到初始化后的实例，读取 Name 输出 pen；没有共享的静态名称变量。"
    ],
    "theory": [
      "构造器应验证对象成立所需的基本约束，例如名称不能为空；只读字段并不能自动保证传入值符合业务规则。",
      "构造时抛出的异常表示实例没有成功交给调用者；涉及外部资源时应考虑部分初始化的清理责任。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 8,
        "to": 8,
        "explanation": "Class Item 定义名称对象类型，实例字段将在每次创建对象时独立存在。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Public ReadOnly Name 允许外部读取字段，初始化后不能在普通外部赋值语句中替换它。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "Public Sub New 声明构造器，并接收明确的 String 参数 value 用于初始化。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "Name = value 将构造实参写入当前对象字段，这是 ReadOnly 字段允许赋值的位置。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "End Sub 结束构造器，成功完成后 New 表达式将对象引用交给调用方。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "End Class 结束 Item 类型声明，后续 Main 按具体参数创建实例。"
      },
      {
        "from": 14,
        "to": 14,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 15,
        "to": 15,
        "explanation": "New Item(\"pen\") 分配实例并调用构造器，传入名称字符串 pen，然后将完成初始化的对象引用保存到 item。"
      },
      {
        "from": 16,
        "to": 16,
        "explanation": "读取公开只读字段 Name 得到构造时保存的 pen；WriteLine 输出字段值而非类型名称。"
      },
      {
        "from": 17,
        "to": 18,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Sub New / constructor",
        "explanation": "构造器在New表达式中接收实参并建立初始状态，成功后对象引用才交给调用者；业务约束应在此明确。"
      },
      {
        "term": "ReadOnly field / initialization boundary",
        "explanation": "只读字段可在声明或构造器内初始化，普通外部代码不能随后替换；并不自动验证名称非空。"
      }
    ]
  },
  {
    "overview": "Interface 定义行为契约；Class 通过 Implements 声明实现，并在成员上显式关联接口方法。调用方可持有接口变量，由运行时分派到实际实现。",
    "variations": [
      {
        "title": "同一接口替换实现",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\nInterface IFormatter\n Function Format(value As String) As String\nEnd Interface\nClass Lower\n Implements IFormatter\n Public Function Format(value As String) As String Implements IFormatter.Format\n  Return value.ToLowerInvariant()\n End Function\nEnd Class\nSub Main()\nDim f As IFormatter = New Lower()\nConsole.WriteLine(f.Format(\"ADA\"))\nEnd Sub\nEnd Module\n",
        "explanation": "Main 仍依赖 IFormatter，只把实际实现换为 Lower；相同调用契约现在返回小写结果。",
        "expected": "ada",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "Interface IFormatter开始字符串格式化行为契约，不可直接New接口。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Format声明String输入和String返回值；接口签名没有具体小写转换体。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "End Interface结束契约定义，后面声明实际实现类。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "Class Lower声明新的实现类型，替换原例Upper而不改变调用方契约。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "Implements IFormatter要求编译器检查此类提供所有接口成员。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "公开Format方法尾部Implements IFormatter.Format将成员显式绑定接口方法。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "ToLowerInvariant返回新的不变区域小写字符串，Return交给调用者，不原地修改参数。"
          },
          {
            "from": 15,
            "to": 15,
            "explanation": "End Function结束格式化实现，返回值由外层调用使用。"
          },
          {
            "from": 16,
            "to": 16,
            "explanation": "End Class结束Lower，入口随后构造该类并以接口引用持有。"
          },
          {
            "from": 17,
            "to": 17,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 18,
            "to": 18,
            "explanation": "创建Lower实例并赋给IFormatter变量f，调用者仍只依赖接口。"
          },
          {
            "from": 19,
            "to": 19,
            "explanation": "f.Format(\"ADA\")动态分派到Lower，返回ada再输出；更换实现改变结果，不修改接口签名。"
          },
          {
            "from": 20,
            "to": 21,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "构造 Upper 对象并以 IFormatter 引用保存。",
      "Format 接收 ada，调用 ToUpperInvariant 返回 ADA，外层输出结果。"
    ],
    "theory": [
      "依赖抽象可以替换实现和测试替身，但接口应表达稳定的业务能力，不能仅为每个类机械创建同名接口。",
      "接口契约不仅是参数与返回类型，还包含空值、异常和副作用约定；替换实现时应维持这些可观察行为。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 8,
        "to": 8,
        "explanation": "Interface IFormatter 开始行为契约声明，接口自身不是可以直接构造的具体实现对象。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Format 签名要求输入 String、返回 String，在接口内声明此处不提供方法体。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "End Interface 结束契约，后面的类型可通过 Implements 选择履行它。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "Class Upper 开始具体实现，实例可通过接口类型交给调用方使用。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "Implements IFormatter 表示这个类承诺提供接口要求的成员，编译器会检查完整性。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "方法末尾 Implements IFormatter.Format 将成员显式关联到接口方法，而不仅凭名称相似。"
      },
      {
        "from": 14,
        "to": 14,
        "explanation": "Return value.ToUpperInvariant() 计算新字符串返回，不原地修改传入的 String。"
      },
      {
        "from": 15,
        "to": 15,
        "explanation": "End Function 结束方法实现，返回值随后交给接口调用表达式。"
      },
      {
        "from": 16,
        "to": 16,
        "explanation": "End Class 结束 Upper 类型，Main 随后创建它并发起接口调用。"
      },
      {
        "from": 17,
        "to": 17,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 18,
        "to": 18,
        "explanation": "f 的静态类型为 IFormatter，实际对象是 New Upper；接口引用只承诺 Format 契约，不要求调用方依赖 Upper 的内部实现。"
      },
      {
        "from": 19,
        "to": 19,
        "explanation": "f.Format(\"ada\") 经接口分派到 Upper.Format，返回不变区域大写 ADA，然后 WriteLine 输出返回值。"
      },
      {
        "from": 20,
        "to": 21,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Interface / substitutable contract",
        "explanation": "接口规定调用者需要的方法，实际对象可不同；它不自动生成格式化业务逻辑。"
      },
      {
        "term": "Implements / explicit member mapping",
        "explanation": "类的Implements声明履行接口，成员尾部Implements IFormatter.Format明确关联契约方法；仅名字相同不足以实现。"
      }
    ]
  },
  {
    "overview": "Of T 声明类型参数，使函数保持输入集合元素类型与返回类型的一致关系。索引访问前必须定义空集合行为，泛型并不会替代运行时边界检查。",
    "variations": [
      {
        "title": "显式测试空集合失败",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\nFunction First(Of T)(values As IList(Of T)) As T\n If values.Count = 0 Then Throw New ArgumentException(\"empty\")\n Return values(0)\nEnd Function\nSub Main()\nTry\n Console.WriteLine(First(New List(Of String)()))\nCatch ex As ArgumentException\n Console.WriteLine(ex.Message)\nEnd Try\nEnd Sub\nEnd Module\n",
        "explanation": "传入空的字符串列表触发函数约定的 ArgumentException；捕获后输出明确的 empty，而不是发生下标越界。",
        "expected": "empty",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "First(Of T) 将输入 IList(Of T) 与返回 T 关联，既可服务字符串列表，也可复用到其他元素类型。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Count=0 时主动抛出 ArgumentException，先建立非空前提再执行后续索引访问。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "Return values(0) 读取索引 0 的首元素交给调用者，不复制整个集合或将其转换为 String。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "End Function 结束泛型函数声明，每次调用按具体类型参数检查接口关系。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "Try打开受保护区域，下一行将主动传空集合以触发First的参数异常，验证边界契约而非普通成功输出。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "创建空List(Of String)，First中Count=0抛ArgumentException，所以外层WriteLine没有取得首元素。"
          },
          {
            "from": 15,
            "to": 15,
            "explanation": "Catch只匹配约定的ArgumentException，把错误对象绑定ex。"
          },
          {
            "from": 16,
            "to": 16,
            "explanation": "ex.Message为函数提供的empty，输出它说明边界检查先于索引访问。"
          },
          {
            "from": 17,
            "to": 17,
            "explanation": "End Try结束处理；不会把缺失元素误当成默认字符串继续使用。"
          },
          {
            "from": 18,
            "to": 19,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "传入集合 Count=2，因此空集合检查不抛错。",
      "读取 values(0) 返回 Ada，类型仍是 String，不需要调用方进行不安全强制转换。"
    ],
    "theory": [
      "类型参数适合表达可复用的数据关系，若需调用 T 的特定能力，还要通过泛型约束明确允许的成员。",
      "空集合与 Nothing 不是同一情况；本示例仅定义空集合错误，生产接口还需决定是否拒绝 Nothing 参数。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 8,
        "to": 8,
        "explanation": "First(Of T) 将输入 IList(Of T) 与返回 T 关联，既可服务字符串列表，也可复用到其他元素类型。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Count=0 时主动抛出 ArgumentException，先建立非空前提再执行后续索引访问。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "Return values(0) 读取索引 0 的首元素交给调用者，不复制整个集合或将其转换为 String。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "End Function 结束泛型函数声明，每次调用按具体类型参数检查接口关系。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "构造 List(Of String) 包含 Ada、Lin，编译器推断 T 为 String；First 返回首个字符串 Ada，WriteLine 随后输出。"
      },
      {
        "from": 14,
        "to": 15,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Of T / generic type relationship",
        "explanation": "T把IList(Of T)的输入元素与返回值类型关联，编译器可从List(Of String)推断T为String。"
      },
      {
        "term": "ArgumentException / declared empty failure",
        "explanation": "空集合在读取索引前主动抛参数异常，避免偶然越界；Nothing与空集合不同，需要另行定义契约。"
      }
    ]
  },
  {
    "overview": "Lambda 用紧凑表达式创建函数值，Func(Of Integer,Integer) 表示整数到整数。闭包保留外层变量的访问关系，外层变量随后重新赋值会影响后续调用。",
    "variations": [
      {
        "title": "主动保存配置快照",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nDim factor As Integer = 3\nDim snapshot As Integer = factor\nDim multiply As Func(Of Integer, Integer) = Function(n) n * snapshot\nfactor = 4\nConsole.WriteLine(multiply(3))\nEnd Sub\nEnd Module\n",
        "explanation": "增加单独的 snapshot，并让 Lambda 捕获它；只修改 factor 不影响 snapshot，所以结果保持 9。",
        "expected": "9",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "factor初始化整数3，snapshot将在下一行读取此刻的值；之后修改factor不应自动改写另一个变量。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "snapshot保存factor此刻的整数值3，形成另一个独立变量。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "Lambda捕获snapshot而非factor，每次调用计算n*snapshot。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "factor后来变4，但代码没有更改snapshot，因此捕获值仍为3。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "multiply(3)计算3×3=9；输出证明显式保存快照与直接捕获可变配置不同。"
          },
          {
            "from": 15,
            "to": 16,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "建立 Lambda 时 factor=3；随后赋值将同一外层变量更新为 4。",
      "调用时 n=3，读取当前 factor，计算 3×4 得到 12。"
    ],
    "theory": [
      "闭包会延长所捕获状态的生命周期；长期保留的事件回调可能间接保留较大的对象图。",
      "共享闭包状态在并发回调中需要同步，闭包捕获本身不会自动提供线程安全或不可变快照。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "factor 初始化为 3，作为 Lambda 之后要读取的外层局部变量；它不被写成 Lambda 的形参。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "Function(n) n * factor 创建函数并捕获 factor；此刻保存的是函数行为，不会立刻计算任何乘法。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "将被捕获的外层变量 factor 改为 4，Lambda 随后读取时会看到更新后的值。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "multiply(3) 把 n 设为 3，再读取 factor=4，返回 12 交给 WriteLine 输出。"
      },
      {
        "from": 14,
        "to": 15,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Lambda and Func / function value",
        "explanation": "Function(n)...创建函数值，Func(Of Integer,Integer)表示整数输入和整数返回；声明时不立即执行函数体。"
      },
      {
        "term": "closure snapshot / captured variable",
        "explanation": "闭包读取被捕获变量的当前状态；另建snapshot并不再修改它，才能明确形成该配置值的快照。"
      }
    ]
  },
  {
    "overview": "LINQ 通过 Where 筛选、Select 转换可枚举数据。多数查询延迟到枚举时执行；ToArray、ToList 可将当前结果物化为独立快照。",
    "variations": [
      {
        "title": "延迟查询与物化快照",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nDim values As New List(Of Integer) From {1, 2}\nDim query = values.Where(Function(n) n Mod 2 = 0)\nDim snapshot = query.ToArray()\nvalues.Add(4)\nConsole.WriteLine(String.Join(\",\", query))\nConsole.WriteLine(String.Join(\",\", snapshot))\nEnd Sub\nEnd Module\n",
        "explanation": "ToArray 在添加 4 前保存结果 {2}；随后重新枚举 query 会看到新的 4，而快照不再查询源集合。",
        "expected": "2,4\n2",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "New List(Of Integer)建立可变列表1、2，后续Add(4)将修改同一源对象，用于对照延迟查询与快照。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "Where的Lambda用Mod判断偶数，query是延迟序列，此刻还没有复制结果。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "ToArray现在枚举query，只有2满足条件，所以snapshot为数组{2}。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "向源列表新增4，values变为1、2、4，已生成数组不变。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "String.Join此刻枚举query，看到2、4，因此输出2,4。"
          },
          {
            "from": 15,
            "to": 15,
            "explanation": "再次Join针对snapshot只读既有数组，输出2，明确物化时间影响结果。"
          },
          {
            "from": 16,
            "to": 17,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "枚举时 n=1 被跳过，n=2 生成 4，n=3 被跳过，n=4 生成 16。",
      "Join 消费完查询后形成文本 4,16，原 values 数组没有因此被修改。"
    ],
    "theory": [
      "延迟执行意味着重复枚举可能重复计算与副作用；昂贵或一次性数据源应明确是否需要物化。",
      "LINQ 的查询描述不等同于数据库 SQL；IEnumerable 与 IQueryable 的执行位置和可翻译操作存在区别。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "values 被推断为 Integer 数组，初始顺序为 1、2、3、4，后续查询将按这个枚举顺序处理。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "Where 保留 n Mod 2 = 0 的 2、4，Select 定义对通过筛选的数求平方；声明查询时通常尚未枚举源。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "String.Join 开始枚举 squares，计算得到 4、16，再用逗号连接并交给 WriteLine 输出。"
      },
      {
        "from": 13,
        "to": 14,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "LINQ deferred execution / enumeration",
        "explanation": "Where建立筛选描述，通常枚举时才读源；多次枚举可能看到不同时间的数据。"
      },
      {
        "term": "ToArray / materialized snapshot",
        "explanation": "ToArray立即执行当前查询并创建独立数组，后续源列表新增不会自动进入快照；保存的是当前结果。"
      }
    ]
  },
  {
    "overview": "Try 包围可能失败的操作，Catch 按异常类型恢复，Finally 进行清理。清理过程不应把原始错误静默吞掉，只有真正恢复后才能当作成功继续。",
    "variations": [
      {
        "title": "成功路径也执行 Finally",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nTry\n Console.WriteLine(\"work\")\nFinally\n Console.WriteLine(\"finished\")\nEnd Try\nEnd Sub\nEnd Module\n",
        "explanation": "不抛异常时仍执行收尾，说明 Finally 是生命周期机制，不是只在错误时触发的额外 Catch。",
        "expected": "work\nfinished",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "Try打开正常操作区域；本变体不抛异常，用于验证Finally在正常路径也会执行，而非只观察Catch。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "Console.WriteLine先输出work，表明当前正常路径已经运行；之后离开Try前仍必须进入Finally收尾。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "Finally开始离开Try前的共享收尾区域，无论成功与否都会尝试执行。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "输出finished，所以实际顺序为work再finished。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "End Try结束结构；如果work阶段抛异常，Finally后仍需由更外层处理。"
          },
          {
            "from": 15,
            "to": 16,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "Throw 产生 ArgumentException，Catch 类型匹配并先输出 bad input。",
      "离开异常处理路径前执行 Finally，输出 finished，然后结束 Try。"
    ],
    "theory": [
      "应仅捕获能恢复的异常；Catch Exception 后无条件忽略会掩盖缺陷，重新抛出可保留调用方定位问题的机会。",
      "Finally 在正常控制流和异常展开时运行，但不能保证进程被强制终止或系统断电时仍执行。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "Try 开始受保护的执行区域，异常发生后会查找匹配 Catch，不会从失败位置自动重试。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "Throw 主动抛出消息为 bad input 的 ArgumentException，立即中断正常路径并转向处理器。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "Catch ex As ArgumentException 匹配这个具体类型，把异常对象绑定给 ex，其他类型不由本分支恢复。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "读取 ex.Message 输出 bad input，让使用者知道失败原因；输出消息不代表原操作已经成功。"
      },
      {
        "from": 14,
        "to": 14,
        "explanation": "Finally 开始必需的收尾区域，即使前面的异常已被 Catch 处理，也仍会进入这里。"
      },
      {
        "from": 15,
        "to": 15,
        "explanation": "WriteLine 输出 finished，因此它跟在错误说明之后，用于观察收尾顺序。"
      },
      {
        "from": 16,
        "to": 16,
        "explanation": "End Try 结束整个异常处理结构，已处理的这次异常不再向调用方传播。"
      },
      {
        "from": 17,
        "to": 18,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Try and Finally / protected lifetime",
        "explanation": "Try包围正常操作，Finally在正常离开或异常展开时收尾；不要求必须出现Catch才可以使用。"
      },
      {
        "term": "exception propagation / recovery boundary",
        "explanation": "没有匹配Catch的异常在执行Finally后继续向上传播；收尾代码不应无意掩盖原错误。"
      }
    ]
  },
  {
    "overview": "Using 管理 IDisposable 资源的生命周期，在离开块时调用 Dispose。它保证正常控制流中的释放，不会替你保证输入格式、权限或文件存在。",
    "variations": [
      {
        "title": "消费全部行",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nUsing reader As New StringReader(\"learn\" & vbLf & \"practice\")\n Dim line As String = reader.ReadLine()\n While line IsNot Nothing\n  Console.WriteLine(line)\n  line = reader.ReadLine()\n End While\nEnd Using\nEnd Sub\nEnd Module\n",
        "explanation": "到达末尾时 ReadLine 返回 Nothing；空字符串是一条合法空行，不能用 line=空字符串作为通用终止条件。",
        "expected": "learn\npractice",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "构造含两行的StringReader并由Using管理；vbLf提供真实换行字符。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "先读取第一行learn保存到line，String变量也允许Nothing作末尾标记。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "While只检查line IsNot Nothing，因此空行不会被误当流结束。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "输出当前行，第一轮learn、第二轮practice。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "读取下一行更新line；末尾返回Nothing，下一轮条件失败。"
          },
          {
            "from": 15,
            "to": 15,
            "explanation": "End While在最后一次ReadLine得到Nothing后退出，全部两行已消费；接下来的End Using仍负责释放读取器。"
          },
          {
            "from": 16,
            "to": 16,
            "explanation": "End Using调用Dispose，即使循环中发生异常也安排资源释放。"
          },
          {
            "from": 17,
            "to": 18,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "读取器当前位置起初在文本开头，第一次 ReadLine 得到 learn。",
      "输出首行后离开 Using，释放读取器，practice 尚未被读取。"
    ],
    "theory": [
      "Dispose 与垃圾回收职责不同：前者及时释放外部资源，后者回收托管对象内存，不能只依赖 GC 关闭文件句柄。",
      "多个嵌套资源需要按生命周期释放，释放代码自身也可能失败；生产代码应保留最初失败的诊断信息。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "构造 StringReader 读取含 learn 与 practice 两行的内存字符串；Using 将资源绑定为 reader，并安排块退出时释放。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "ReadLine 读取第一行文本 learn，不包含换行符；WriteLine 再自行追加输出换行。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "End Using 调用 reader.Dispose，随后不应继续使用该读取器；本例没有读取第二行。"
      },
      {
        "from": 13,
        "to": 14,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Using / IDisposable lifetime",
        "explanation": "Using在块结束时调用Dispose，包括异常路径；这是及时释放资源，与GC回收托管内存不同。"
      },
      {
        "term": "ReadLine / Nothing sentinel",
        "explanation": "ReadLine返回不含换行的字符串，到流末尾返回Nothing；空字符串仍可表示合法空行，不应误判结束。"
      }
    ]
  },
  {
    "overview": "File 的便利方法适合小型文本文件。WriteAllText 覆盖写入，AppendAllText 追加，ReadAllLines 一次读成数组；路径、编码、权限与数据量都应明确。",
    "variations": [
      {
        "title": "使用内存文本验证行数",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nUsing reader As New StringReader(\"learn\" & vbLf & \"practice\" & vbLf)\n Dim count As Integer = 0\n While reader.ReadLine() IsNot Nothing\n  count += 1\n End While\n Console.WriteLine(count)\nEnd Using\nEnd Sub\nEnd Module\n",
        "explanation": "先用同样的两行文本演示逐行计数，无需覆盖磁盘文件；处理真实大文件时可用 File.ReadLines 保持流式枚举。",
        "expected": "2",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "在内存中建立与主例相同的两行文本，末尾含vbLf；Using确保读取器退出时释放。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "count在While外初始化整数0，每次成功读取后累加，空文本将保持0而不会凭空算出一行。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "每次条件调用ReadLine，返回非Nothing才执行循环；实际有learn、practice两次成功读取。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "每个成功读取只加1，状态依次1、2；第三次读取末尾不进入循环。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "End While退出，不把尾换行再计成第三条记录。"
          },
          {
            "from": 15,
            "to": 15,
            "explanation": "输出count=2，此时尚在Using范围内，读者资源仍可安全释放。"
          },
          {
            "from": 16,
            "to": 16,
            "explanation": "End Using关闭读取器；这个变体演示行数规则，没有覆盖磁盘文件。"
          },
          {
            "from": 17,
            "to": 18,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "覆盖写入后文件含 learn 与 practice 两条文本行。",
      "读取为数组后 Length=2，输出 2；路径相对于当前工作目录解析。"
    ],
    "theory": [
      "相对路径依赖当前工作目录，并不一定等于程序文件目录；应根据产品的数据位置策略构造明确路径。",
      "ReadAllLines 的内存使用随文件大小增长，大文件可用 ReadLines；写入重要数据还要考虑原子替换和失败恢复。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "WriteAllText 在相对路径 lesson-notes.txt 写入 learn、practice 两行，已有同名文件内容会被覆盖，末尾也含换行。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "ReadAllLines 读取整个文件并分割为两条记录，Length=2，再由 WriteLine 输出；行尾换行不会自动制造第三条业务记录。"
      },
      {
        "from": 12,
        "to": 13,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "File I/O / path and memory cost",
        "explanation": "WriteAllText默认覆盖，ReadAllLines一次读全部行；实际文件操作需明确相对目录、编码、权限与大文件内存开销。"
      },
      {
        "term": "streaming line count / incremental state",
        "explanation": "ReadLine逐条推进，累加器每个成功读取加一；尾换行不是额外一条业务记录，末尾Nothing才结束。"
      }
    ]
  },
  {
    "overview": "Async Function 返回 Task(Of T)，Await 等待异步结果并保留顺序逻辑。Task.Yield 展示让出后续执行；Async 关键字不会保证为每个调用创建新线程。",
    "variations": [
      {
        "title": "在异步函数中组合 Await",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\nAsync Function DoubleAsync(n As Integer) As Task(Of Integer)\n Await Task.Yield()\n Return n * 2\nEnd Function\nAsync Function CombinedAsync() As Task(Of Integer)\n Dim a As Integer = Await DoubleAsync(2)\n Dim b As Integer = Await DoubleAsync(3)\n Return a + b\nEnd Function\nSub Main()\nConsole.WriteLine(CombinedAsync().GetAwaiter().GetResult())\nEnd Sub\nEnd Module\n",
        "explanation": "异步函数依次 await 两个结果再组合，入口仅在最外层控制台边界等待；UI 程序不宜直接复制阻塞式入口写法。",
        "expected": "10",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "DoubleAsync声明整数参数和Task(Of Integer)结果，调用者需等待任务而非立即读取整数。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Await Task.Yield让出当前执行，恢复后的计算由续体继续，演示异步状态变化。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "Return n*2设定任务最终整数结果，不直接打印。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "End Function结束DoubleAsync定义，方法可被后面组合函数复用。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "CombinedAsync也是返回整数任务的异步函数，负责组合两次计算。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "Await DoubleAsync(2)取得完成后的4，再保存到局部a。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "上一句完成后Await DoubleAsync(3)取得6并保存b，语义上是顺序组合。"
          },
          {
            "from": 15,
            "to": 15,
            "explanation": "Return a+b把4+6=10设为CombinedAsync结果，仍不直接输出。"
          },
          {
            "from": 16,
            "to": 16,
            "explanation": "End Function结束组合定义，任务中的失败会传给等待者。"
          },
          {
            "from": 17,
            "to": 17,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 18,
            "to": 18,
            "explanation": "入口调用CombinedAsync取得任务，再在控制台边界同步等待最终10；WriteLine只在成功取得结果后执行。"
          },
          {
            "from": 19,
            "to": 20,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "DoubleAsync 接收 n=3，在 Yield 处将后续执行交给异步调度。",
      "恢复后计算并返回 6，控制台入口取得完成结果再调用 WriteLine。"
    ],
    "theory": [
      "Async/Await 编译为状态机，任务表达未来完成状态，异步 IO 等待不要求占用一个专属工作线程。",
      "GetResult 在此用于同步控制台边界，在 UI 同步上下文内随意阻塞可能导致卡顿或死锁，应优先让调用链保持 Await。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 8,
        "to": 8,
        "explanation": "Async Function DoubleAsync 声明最终产生 Integer 的任务，调用方拿到的是 Task(Of Integer) 而非立即得到整数。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Await Task.Yield 安排异步续体，让方法在完成前有机会把控制权交回调用者。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "Return n*2 设定任务的最终结果，本次 n=3 因此结果为 6，而不是打印它。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "End Function 结束异步方法声明；异常会通过任务结果传递，调用方仍需正确等待和处理。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "DoubleAsync(3) 返回承载整数结果的 Task；Main 在这个控制台演示里用 GetAwaiter().GetResult() 同步等待 6，再输出。"
      },
      {
        "from": 14,
        "to": 15,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Async Function / Task result",
        "explanation": "Async Function ... As Task(Of Integer)返回任务，最终结果由Return给出；Async不意味着每次创建专属线程。"
      },
      {
        "term": "Await versus GetResult / composition boundary",
        "explanation": "Await异步组合后续流程；GetAwaiter().GetResult同步等待，这里只放在控制台最外层，UI环境宜保持Await链。"
      }
    ]
  },
  {
    "overview": "Integer? 是 Nullable(Of Integer) 的简写，可以区分缺失与实际零。双参数 If 在第一个可空值为 Nothing 时采用默认值；不要用零代替所有缺失状态。",
    "variations": [
      {
        "title": "检查存在性而非数值",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\n\nSub Main()\nDim count As Integer? = Nothing\nConsole.WriteLine(count.HasValue)\ncount = 0\nConsole.WriteLine(count.HasValue)\nConsole.WriteLine(count.GetValueOrDefault(10))\nEnd Sub\nEnd Module\n",
        "explanation": "HasValue 判断是否存在；设置为 0 后仍存在，GetValueOrDefault 因此返回实际零值。",
        "expected": "False\nTrue\n0",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "Dim count As Integer?声明可空整数并设Nothing，目前没有整数值；不能将此状态直接等同于已保存0。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "HasValue此时False，安全观察存在性而不读取Value。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "把整数0赋给可空count后建立有值状态，HasValue应变True，默认值方法也应保留这个真实零。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "HasValue变True，说明零与缺失状态可区分。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "GetValueOrDefault(10)保留实际0而不采用10，输出第三行0。"
          },
          {
            "from": 15,
            "to": 16,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "初始 count 没有值，If(count,10) 返回 10，而 count 仍为 Nothing。",
      "赋值零后 count 包含 0，第二次 If 返回已存在的 0。"
    ],
    "theory": [
      "缺失值建模决定接口语义：库存未知与库存为零需要不同处理，不能通过默认值抹去这个信息。",
      "直接读取 Nullable.Value 在没有值时会抛出异常；应先检查 HasValue，或使用明确的缺省与失败策略。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "count 是可空整数，初始 Nothing 表示没有值，不是已经保存了整数 0。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "双参数 If 发现没有值，返回默认整数 10 并输出；这不会把默认值自动写回 count。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "count=0 保存一个真实存在的整数零，HasValue 此时为 True。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "再次使用 If 时保留已有的 0，所以输出 0 而不是默认值 10。"
      },
      {
        "from": 14,
        "to": 15,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "Nullable(Of Integer) / presence model",
        "explanation": "Integer?同时表达有值整数与Nothing；0是有效数值，HasValue直接观察是否存在。"
      },
      {
        "term": "GetValueOrDefault / fallback selection",
        "explanation": "有值时返回真实整数，无值时返回显式参数或类型默认；调用不把默认值写回变量。"
      }
    ]
  },
  {
    "overview": "测试用实际结果对照明确期望，空数组策略先在函数契约中定义。OrElse 在首个失败条件为真时短路，成功信息必须放在全部检查之后。",
    "variations": [
      {
        "title": "扩充平均值边界",
        "code": "Option Strict On\nImports System\nImports System.Collections.Generic\nImports System.Linq\nImports System.IO\nImports System.Threading.Tasks\nModule Program\nFunction Average(values As Integer()) As Double\n Return If(values.Length = 0, 0, values.Average())\nEnd Function\nSub Main()\nIf Average({}) <> 0 Then Throw New Exception(\"empty\")\nIf Average({7}) <> 7 Then Throw New Exception(\"single\")\nIf Average({-2, 2}) <> 0 Then Throw New Exception(\"mixed\")\nConsole.WriteLine(\"3 tests passed\")\nEnd Sub\nEnd Module\n",
        "explanation": "加入单元素和正负抵消，避免一个错误的恒定返回零函数也能蒙混过关；每个失败消息指向对应案例。",
        "expected": "3 tests passed",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "Option Strict On开启编译期严格检查，拒绝隐式窄化和晚期绑定；仍允许明确合法转换，不能代替业务范围校验。"
          },
          {
            "from": 2,
            "to": 5,
            "explanation": "Imports导入System、泛型集合、LINQ与IO命名空间，让Console、List、Where、StringReader等类型或扩展方法可用简名引用；导入本身不会执行I/O。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "Imports System.Threading.Tasks让Task可用简名；Module Program组织入口与辅助成员，模块方法无需先New Program实例。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "Average 接收 Integer 数组并返回 Double，允许平均值包含小数而不被整数返回类型截断。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "三参数 If 在长度为零时只返回 0，否则才调用 LINQ Average，避免对空集合调用聚合引发异常。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "End Function 结束函数声明；测试调用时仍需用显式期望判断结果是否符合契约。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "Sub Main是控制台入口，启动后执行其过程体；辅助函数和类声明先提供可调用定义，不会在声明时自动运行。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "Average({})应返回0，若不同则抛标有empty的异常；空数组不会调用会失败的LINQ Average。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "单元素7的平均值必须为7，排除错误的恒定返回0实现。"
          },
          {
            "from": 14,
            "to": 14,
            "explanation": "负2与正2抵消均值应为0，mixed消息便于定位失败场景。"
          },
          {
            "from": 15,
            "to": 15,
            "explanation": "只有前三条检查都通过才输出3 tests passed；helper中的Average返回Double并复用同一空集策略。"
          },
          {
            "from": 16,
            "to": 17,
            "explanation": "End Sub结束入口过程，End Module结束模块；正常退出后不自动输出函数返回值，Using等作用域资源按各自生命周期完成清理。"
          }
        ]
      }
    ],
    "trace": [
      "Average({}) 进入空数组分支返回 0，第一条失败判断为 False。",
      "Average({2,4}) 返回 3，第二条也为 False，所以最后输出成功说明。"
    ],
    "theory": [
      "有限测试无法证明所有输入正确，应按空集、单值、普通数据和极值划分等价类，并考虑 Nothing 的接口约定。",
      "一般浮点平均值应使用基于误差要求的容差比较；本课选择能够精确表示的结果以保持教学断言稳定。"
    ],
    "walkthrough": [
      {
        "from": 1,
        "to": 6,
        "explanation": "Option Strict On 禁止隐式窄化转换和晚期绑定；六行开头还导入 System、泛型集合、LINQ、IO 与 Task 命名空间，让后文能使用简短类型名。Imports 只影响名称解析，不会执行文件操作或创建任务。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "Module Program 开启模块，入口过程与本例的辅助声明写在其中；模块成员不需要先构造一个 Program 实例就能使用。"
      },
      {
        "from": 8,
        "to": 8,
        "explanation": "Average 接收 Integer 数组并返回 Double，允许平均值包含小数而不被整数返回类型截断。"
      },
      {
        "from": 9,
        "to": 9,
        "explanation": "三参数 If 在长度为零时只返回 0，否则才调用 LINQ Average，避免对空集合调用聚合引发异常。"
      },
      {
        "from": 10,
        "to": 10,
        "explanation": "End Function 结束函数声明；测试调用时仍需用显式期望判断结果是否符合契约。"
      },
      {
        "from": 11,
        "to": 11,
        "explanation": "Sub Main() 是控制台入口，启动后执行过程体中的语句；Sub 不返回业务值，与可以声明返回类型的 Function 区分。"
      },
      {
        "from": 12,
        "to": 12,
        "explanation": "先检查空数组平均值为 0，再检查 {2,4} 平均值为 3；只要任一结果不符就抛出异常，不能继续宣告成功。"
      },
      {
        "from": 13,
        "to": 13,
        "explanation": "只有前面的失败条件整体为 False，才输出 2 tests passed，表示这两个已选案例通过。"
      },
      {
        "from": 14,
        "to": 15,
        "explanation": "End Sub 结束入口过程，End Module 结束模块声明。辅助函数或类的声明在启动时不会自动逐项调用，只有实际调用路径中的操作才产生结果。"
      }
    ],
    "terms": [
      {
        "term": "OrElse / failure-condition short circuit",
        "explanation": "OrElse首项True时跳过后续判断，适合合并失败条件；失败抛错后不得继续显示成功信息。"
      },
      {
        "term": "test equivalence classes / selected evidence",
        "explanation": "空集、单值、普通数据和正负混合可形成不同输入类；有限用例提供证据，但还需明确Nothing与极值策略。"
      }
    ]
  }
];

export default guides;

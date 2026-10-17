import type { TopicGuide } from "../types";

const guides: TopicGuide[] = [
  {
    "overview": "先认识 PHP 文件入口、语句结束符和输出，再把 CLI 输出对应到网页响应。echo 适合输出文本；调试类型和值时可另用 var_dump。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "echo 把双引号字符串 Hello, PHP! 和其中的换行符写到标准输出；分号结束语句，源文件中的换行不自动等于输出换行。"
      }
    ],
    "variations": [
      {
        "title": "一行由多段内容组成",
        "code": "<?php\ndeclare(strict_types=1);\necho \"Hello\", \", \", \"Ada\", \"!\\n\";\necho 2 + 3, \"\\n\";\n",
        "explanation": "echo 可以接收逗号分隔的多段表达式；第二行先计算 2+3，再输出数字 5。",
        "expected": "Hello, Ada!\n5",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "第一条 echo 按顺序输出四个字符串片段，逗号是 echo 的多参数语法，不会额外插入分隔符；最后的字符串含换行。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "加法表达式先计算整数 2+3=5，echo 再把数字转为输出文本并写入下一行；语句本身不返回待打印值。"
          }
        ]
      }
    ],
    "trace": [
      "解析器先处理 PHP 标记和 strict_types；这两行本身不产生问候文字。",
      "执行 echo 后输出 Hello, PHP!，随后 \n 将光标移至下一行。"
    ],
    "theory": [
      "PHP 是由解释器执行的语言；文件扩展名和服务器路由配置共同决定 Web 环境是否调用 PHP。",
      "输出是可观察的副作用；函数若只返回字符串，可由调用者决定输出到 CLI、HTTP 响应还是日志。"
    ],
    "terms": [
      {
        "term": "echo / output",
        "explanation": "echo 是输出语句，可用逗号接收多段表达式，没有业务返回值；它不自动换行，双引号中的 \\n 才是换行。"
      },
      {
        "term": "strict_types / scalar type checking",
        "explanation": "declare(strict_types=1) 限制本文件的标量函数调用转换，不改变变量动态类型、echo 的输出转换或比较操作符语义。"
      }
    ]
  },
  {
    "overview": "变量名以 $ 开始；赋值建立名称与值的关联，复合赋值更新当前数值，gettype 用于观察运行时类型。需要约束函数边界时再使用参数和返回类型。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$price 绑定整数 12；变量本身没有在这里声明一个永久固定类型。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "$price += 3 等价于把当前整数值加 3 后重新赋给 $price，结果为 15。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "echo 依次输出价格、换行、gettype 返回的 integer 和换行；gettype 的结果是描述类型的字符串。"
      }
    ],
    "variations": [
      {
        "title": "检查整数与数值文本",
        "code": "<?php\ndeclare(strict_types=1);\n$quantity = \"12\";\necho gettype($quantity), \"\\n\";\n$quantity = (int) $quantity;\necho $quantity + 3, \"\\n\", gettype($quantity), \"\\n\";\n",
        "explanation": "显式转换把字符串变成整数；输入转换前仍应验证，不能把强制转换当作格式校验。",
        "expected": "string\n15\ninteger",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "$quantity 首先绑定字符串 \"12\"，引号保证它不是整数12。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "gettype 取得 string，echo 在第一行显示它；检查操作没有修改变量。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "(int) 把数值字符串转换为整数12，再重新赋给同一变量。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "先计算整数12+3得到15，再输出当前变量的类型 integer；这里并未把加法结果写回 $quantity。"
          }
        ]
      }
    ],
    "trace": [
      "初值 $price=12，执行 += 后变为 15。",
      "gettype(15) 返回 integer，最终两行分别是 15 与 integer。"
    ],
    "theory": [
      "PHP 的动态类型属于值；同一变量可以随后绑定别的类型，函数类型声明用于限制调用契约。",
      "is_int 判断真实类型；is_numeric 接受部分数值字符串，两者解决的问题不同。"
    ],
    "terms": [
      {
        "term": "gettype / runtime type",
        "explanation": "gettype($value) 返回类型名称字符串，例如整数对应 integer；它观察值，不为变量设置类型约束。"
      },
      {
        "term": "cast / explicit conversion",
        "explanation": "(int) 是显式整数转换，会生成转换后的值；对任意文本强制转换不能证明原始输入格式合法。"
      }
    ]
  },
  {
    "overview": "来自表单或 JSON 的数据可能看起来相同而类型不同。先识别来源类型；用 === 表达类型和值都必须相等，只有明确需要转换语义时才使用 ==。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "5 是整数而 \"5\" 是字符串，=== 为 false，三元表达式选择 different；括号让选择结果成为 echo 的一个参数。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "== 按数值比较规则把这组整数与数值字符串视为相等，所以选择 equal。"
      }
    ],
    "variations": [
      {
        "title": "转换后再严格比较",
        "code": "<?php\ndeclare(strict_types=1);\n$raw = \"5\";\n$value = filter_var($raw, FILTER_VALIDATE_INT);\necho $value !== false && $value === 5 ? \"five\\n\" : \"other\\n\";\n",
        "explanation": "先按整数输入规则验证，再对已验证的整数作严格比较；!== false 保留合法的零。",
        "expected": "five",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "$raw 保存外部文本形态的 \"5\"，引号使值保持字符串，后续必须经过整数验证才能按整数契约使用。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "filter_var 按整数格式验证文本；该例成功返回 int 5，失败才返回布尔 false。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "先用 !== false 确认解析成功，再用 && 短路执行 ===5；两项均真时三元表达式选择 five，否则 other。"
          }
        ]
      }
    ],
    "trace": [
      "第一行比较的操作数是 int(5) 与 string(\"5\")，严格比较失败，输出 different。",
      "第二行采用宽松数值比较，5 与 \"5\" 相等，输出 equal；strict_types 不改变这个操作符。"
    ],
    "theory": [
      "比较策略必须区分数据规范化与相等判断；过早宽松比较可能把输入格式错误隐藏掉。",
      "返回 int|false 的 API 需要严格检查 false，否则合法结果 0 也会进入失败分支。"
    ],
    "terms": [
      {
        "term": "=== / strict equality",
        "explanation": "严格相等同时要求类型和值一致；int 5 与 string \"5\" 不严格相等，适合在已规范化的数据边界比较。"
      },
      {
        "term": "FILTER_VALIDATE_INT / validation",
        "explanation": "filter_var 配合该过滤器验证整数文本，成功返回整数，失败返回 false；必须严格区分 false 与合法零。"
      }
    ]
  },
  {
    "overview": "点号拼接适合组合独立文本片段，双引号插值适合简单变量，复杂表达式可以先计算再拼接。字符串生成与 HTML 安全编码是两个独立步骤。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$name 保存三个 ASCII 字符 Ada；引号属于语法，不包含在字符串值中。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "点号从左到右把 Hi, 、Ada 和换行组成完整字符串，再交给 echo。"
      }
    ],
    "variations": [
      {
        "title": "双引号插值",
        "code": "<?php\ndeclare(strict_types=1);\n$name = \"Lin\";\n$greeting = \"Hi, {$name}!\";\necho $greeting, \"\\n\";\n",
        "explanation": "花括号清晰界定变量边界，避免相邻文字被当作变量名的一部分；插值创建结果字符串，不会修改 $name。",
        "expected": "Hi, Lin!",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "$name 绑定字符值 Lin，变量名外的双引号是字面量语法，不属于姓名本身的三个字符。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "双引号启用插值，{$name} 读取变量并替换为 Lin，感叹号是普通字符，结果保存为 $greeting。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "输出已经生成的完整问候和换行；此时无需再次拼接姓名。"
          }
        ]
      }
    ],
    "trace": [
      "赋值后 $name 的内容为 Ada。",
      "拼接结果为 Hi, Ada 加换行，输出一行问候。"
    ],
    "theory": [
      "PHP 的 + 是数值运算符，不能作为一般字符串连接符。",
      "PHP 字符串是字节序列；strlen 的字节数与 Unicode 字符数在中文输入中通常不同。"
    ],
    "terms": [
      {
        "term": "concatenation / dot operator",
        "explanation": ". 连接字符串片段，生成新字符串；+ 用于数值加法，不能承担一般文本拼接。"
      },
      {
        "term": "interpolation / string expansion",
        "explanation": "双引号字符串会展开变量，{$name} 明确变量名称的边界；单引号字符串通常保留美元符号字面量。"
      }
    ]
  },
  {
    "overview": "?? 同时处理未定义键和 null 值，常用于可选输入的默认值。需要区分键缺失、null、空串和零时，分别选择 array_key_exists、isset 或显式比较。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$data 是关联数组，count 键明确存在，值为整数 0。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "?? 只在左侧不存在或为 null 时取 10；0 被保留，所以输出 0。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "先换行；name 键不存在，?? 安全提供 guest，随后输出换行。"
      }
    ],
    "variations": [
      {
        "title": "比较四种输入状态",
        "code": "<?php\ndeclare(strict_types=1);\n$data = [\"zero\" => 0, \"empty\" => \"\", \"null\" => null];\nforeach ([\"zero\", \"empty\", \"null\", \"missing\"] as $key) {\n    echo $key, \":\", json_encode($data[$key] ?? \"default\", JSON_THROW_ON_ERROR), \"\\n\";\n}\n",
        "explanation": "JSON 表示法让空串也可见，确认 ?? 仅替换 null 与缺失键。",
        "expected": "zero:0\nempty:\"\"\nnull:\"default\"\nmissing:\"default\"",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "数组建立 zero=0、empty=\"\"、null=null 三个键；missing 刻意不创建。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "foreach 依次遍历四个键名，其中最后一个用于测试不存在键的默认值路径。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "?? 只把null与missing替换成default；json_encode用JSON字面量展示实际值，第三个echo参数是冒号而非语法的一部分。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "结束foreach循环体；四轮分别输出零、空字符串及两次默认字符串。"
          }
        ]
      }
    ],
    "trace": [
      "读取 count 时找到值 0，合并表达式返回 0。",
      "读取 name 时未找到键，返回 guest；输出两行 0、guest。"
    ],
    "theory": [
      "默认值策略属于业务规则：库存 0 代表缺货，不能误替换为默认库存。",
      "?? 具有短路求值语义；左侧有非 null 值时不会计算右侧的默认表达式。"
    ],
    "terms": [
      {
        "term": "?? / null coalescing",
        "explanation": "空值合并在左值缺失或为 null 时求右值；0、false 与空字符串都是非 null，因此被保留。"
      },
      {
        "term": "json_encode / visible value representation",
        "explanation": "JSON 编码把类型差异显示出来：零为0、空字符串为\"\"；JSON_THROW_ON_ERROR 让编码失败抛出 JsonException。"
      }
    ]
  },
  {
    "overview": "PHP array 可兼任列表和映射；本课用连续整数键表示列表。[] 追加、count 计数、array_sum 聚合；需要索引连续时应另外检查键的形状。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$items 建立键 0、1，分别映射整数 2、4；这是当前含两个元素的索引数组，后续追加从下一个整数键开始。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "空方括号选择下一个可用整数键，此处键 2 存入 6。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "count 为 3；array_sum 计算 2+4+6=12，两个结果分别占一行。"
      }
    ],
    "variations": [
      {
        "title": "有空洞的键与重新编号",
        "code": "<?php\ndeclare(strict_types=1);\n$items = [0 => 2, 5 => 4];\n$items[] = 6;\necho count($items), \"\\n\";\necho implode(\",\", array_keys($items)), \"\\n\";\necho implode(\",\", array_values($items)), \"\\n\";\n",
        "explanation": "追加键为 6，元素数仍是 3；array_values 提取值并重建从零起的列表键。",
        "expected": "3\n0,5,6\n2,4,6",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "显式创建键0和5，分别存2与4，所以数组只有两个元素而非六个。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "[] 追加使用现有最大整数键之后的键6，保存6；不会自动补齐1到4的空洞。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "count按实际映射项计数，返回3；它不把键0到6之间未存储的位置当成额外元素。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "array_keys依次返回0、5、6；implode把这些整数转换为文本并以逗号连接。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "array_values提取2、4、6并重新编号；此处只显示值，原数组键仍为0、5、6。"
          }
        ]
      }
    ],
    "trace": [
      "创建时两个元素，追加后为 [2,4,6]。",
      "遍历聚合得到 12；元素数量 3 与最后索引 2 是不同概念。"
    ],
    "theory": [
      "PHP array 是有序映射，整数键可以不连续；不能把 count 当作最大键。",
      "聚合输入应约束数值类型；动态数组里混入字符串、null 等会引入隐式转换或错误。"
    ],
    "terms": [
      {
        "term": "array / ordered map",
        "explanation": "PHP 数组是保持插入顺序的映射，键可以不连续；count 是元素数量，并非最大索引。"
      },
      {
        "term": "array_values / reindexing",
        "explanation": "array_values 返回按原顺序排列的值，并建立从零开始的连续整数键；array_keys 则返回原键列表。"
      }
    ]
  },
  {
    "overview": "映射读取先决定“键是否存在”还是“值是否可用”。array_key_exists 接受 null 值的存在性，isset 同时要求键存在且值非 null，?? 用于可选默认值。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$row 只有一个 name 键，其值明确为 null。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "array_key_exists 找到键名，返回 true，三元表达式输出 exists。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "isset 对 null 返回 false，所以输出 not set；它没有删除 name 键。"
      }
    ],
    "variations": [
      {
        "title": "同时观察缺失、null 与零",
        "code": "<?php\ndeclare(strict_types=1);\n$row = [\"name\" => null, \"count\" => 0];\nforeach ([\"name\", \"count\", \"missing\"] as $key) {\n    echo $key, \":\", (array_key_exists($key, $row) ? \"key\" : \"no key\"), \":\", (isset($row[$key]) ? \"set\" : \"unset\"), \"\\n\";\n}\n",
        "explanation": "三种状态并排显示；count=0 同时满足键存在和值非 null。",
        "expected": "name:key:unset\ncount:key:set\nmissing:no key:unset",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "创建name为null、count为0的数组，不创建missing。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "逐个测试name、count和missing，覆盖三种不同输入状态。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "第一个三元表达式报告键存在性，第二个报告非null状态；name得到key:unset，count得到key:set，missing得到no key:unset。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "结束foreach的四个状态查询，name仍为null、count仍为0，missing仍不存在，查询没有改变映射内容。"
          }
        ]
      }
    ],
    "trace": [
      "name 的键已创建，所以第一项判断为 true。",
      "name 的值为 null，所以第二项判断为 false；两项输出并不矛盾。"
    ],
    "theory": [
      "数据接口可能把 null 表示清空、缺失键表示不修改；合并更新时不能随意混为一谈。",
      "直接读取缺失键可能产生警告；存在性函数与 ?? 可以明确处理这种边界。"
    ],
    "terms": [
      {
        "term": "array_key_exists / key presence",
        "explanation": "array_key_exists($key,$array) 只检查键是否存在，即使该键的值为 null 也返回 true。"
      },
      {
        "term": "isset / non-null presence",
        "explanation": "isset($array[$key]) 在缺失或值为 null 时为 false，值为0仍为 true；与键存在性是不同问题。"
      }
    ]
  },
  {
    "overview": "foreach 用于按插入顺序遍历有序数组；as $key => $value 同时拿到键值。只读展示用普通值变量，需要修改元素时可显式按键赋值。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$stock 按顺序记录 pen=3、book=2。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "每次循环把当前键和值绑定到 $name、$count；双引号插值后输出 name:count，默认不引用原元素。"
      }
    ],
    "variations": [
      {
        "title": "按键更新库存",
        "code": "<?php\ndeclare(strict_types=1);\n$stock = [\"pen\" => 3, \"book\" => 2];\nforeach ($stock as $name => $count) {\n    $stock[$name] = $count + 1;\n}\nforeach ($stock as $name => $count) { echo \"$name:$count\\n\"; }\n",
        "explanation": "通过明确的键赋值更新原数组，再用第二轮展示更新结果，不依赖引用变量。",
        "expected": "pen:4\nbook:3",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "库存映射最初为pen=3、book=2，按这个插入顺序遍历。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "foreach把当前商品名与数量绑定给两个变量，循环值没有使用&引用。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "通过商品名定位原数组项，把当前数量加一后写回；pen变4，book变3。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "完成更新循环后两个数量已经写回原数组；pen与book的键和插入顺序保持不变，下一轮可直接展示。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "第二轮读取更新后的映射并格式化为name:count；输出pen:4和book:3。"
          }
        ]
      }
    ],
    "trace": [
      "第一次迭代 $name=pen、$count=3，输出 pen:3。",
      "第二次迭代 $name=book、$count=2，输出 book:2；循环结束库存没有改变。"
    ],
    "theory": [
      "foreach 的值绑定与按引用绑定不同；引用循环结束后仍保留绑定，继续复用变量可能意外改动最后元素。",
      "迭代时修改集合结构会增加推理难度；筛选或生成新数组往往更容易测试。"
    ],
    "terms": [
      {
        "term": "foreach / iteration",
        "explanation": "foreach($array as $key=>$value) 每轮绑定当前键值；普通值变量不按引用关联原元素。"
      },
      {
        "term": "indexed assignment / explicit mutation",
        "explanation": "$array[$key]=$newValue 明确修改对应键的值；只修改循环变量本身不会完成同样的更新。"
      }
    ]
  },
  {
    "overview": "函数将输入、计算与结果契约放在一个位置；int 参数与 int 返回值在运行时检查。调用者负责准备合法输入，函数负责按约定产生结果。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "total 接收两个整数，在局部参数 $a、$b 上相加并返回整数；函数声明本身不输出。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "调用 total(2,3) 得到 5，echo 输出结果并换行。"
      }
    ],
    "variations": [
      {
        "title": "捕获严格类型错误",
        "code": "<?php\ndeclare(strict_types=1);\nfunction total(int $a, int $b): int { return $a + $b; }\ntry { echo total(\"2\", 3), \"\\n\"; }\ncatch (TypeError $e) { echo \"integer required\\n\"; }\n",
        "explanation": "同一 strict_types 文件传入字符串 \"2\" 时抛 TypeError，展示类型契约与输入转换的边界。",
        "expected": "integer required",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "声明total的两个int参数及int结果，函数体只返回加法，不执行输出。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "try内尝试total(\"2\",3)；第一个实参是字符串，严格调用在执行函数体前抛TypeError，echo无法得到结果。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "catch只匹配TypeError，把异常绑定到$e并输出integer required；这里只演示恢复反馈，没有把错误输入强行转换。"
          }
        ]
      }
    ],
    "trace": [
      "函数声明登记 total；此时没有执行 2+3。",
      "调用时绑定 $a=2、$b=3，返回 5；调用方再把 5 输出。"
    ],
    "theory": [
      "strict_types 的标量参数行为由调用所在文件决定；不能仅靠被调用文件的一行声明假设所有调用者都严格。",
      "类型声明不等于业务校验；int 仍可能为负数、超出允许范围，整数溢出也需要策略。"
    ],
    "terms": [
      {
        "term": "function type declaration / contract",
        "explanation": "参数int与返回类型int在运行时检查；strict_types文件传入数值字符串时也会触发不匹配。"
      },
      {
        "term": "TypeError / type failure",
        "explanation": "TypeError 表达类型契约失败，可在边界捕获并转换反馈；它不同于业务范围不合法的异常。"
      }
    ]
  },
  {
    "overview": "输入流程通常是读取、规范化、验证、使用。本课 trim 去掉边缘空白，strlen 观察字节长度；长度、字符集与业务格式需分别选择规则。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "trim 去掉字符串两端默认空白，内部空白不会被压缩，$name 变为 Ada。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "echo 输出 Ada；strlen 返回三个 ASCII 字节，因而下一行是 3。"
      }
    ],
    "variations": [
      {
        "title": "拒绝只有空白的姓名",
        "code": "<?php\ndeclare(strict_types=1);\n$name = trim(\"   \");\nif ($name === \"\") { echo \"name required\\n\"; }\nelse { echo \"Hi, \", $name, \"\\n\"; }\n",
        "explanation": "清理后必须再检查非空，trim 不会自行拒绝不符合约束的输入。",
        "expected": "name required",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "三个空格经过trim变成空字符串，保存在$name中。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "=== \"\" 精确检查清理后的空值；本例进入if输出name required。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "else只在姓名非空时执行，echo可用逗号拼接输出片段；当前路径不会生成空姓名问候。"
          }
        ]
      }
    ],
    "trace": [
      "原输入左右各两个空格，trim 后仅剩 Ada。",
      "三个字符均为 ASCII，strlen=3，输出 Ada 与 3。"
    ],
    "theory": [
      "字节长度、Unicode 码点数与用户看到的字形数可能不同；国际化输入必须明确长度口径。",
      "规范化可能改变标识符；密码等敏感字段是否允许 trim 必须由接口契约决定。"
    ],
    "terms": [
      {
        "term": "trim / normalization",
        "explanation": "trim 默认移除字符串首尾的一组ASCII空白字节，不移除中间空格，也不证明输入满足业务格式。"
      },
      {
        "term": "strlen / byte length",
        "explanation": "strlen 返回字节数；Ada是三个ASCII字节，中文或表情的字节数与用户看到的字符数不同。"
      }
    ]
  },
  {
    "overview": "filter_var 对外部字符串做明确格式校验；成功值与 false 要严格区分。邮箱格式、邮箱可投递性和用户拥有权是三个独立验证目标。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$email 绑定测试地址 ada@example.com；它只是一段字符串。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "FILTER_VALIDATE_EMAIL 检查格式，成功时结果不是 false，所以三元表达式输出 valid 与换行。"
      }
    ],
    "variations": [
      {
        "title": "规范化并处理非法地址",
        "code": "<?php\ndeclare(strict_types=1);\n$email = trim(\"  not-an-email  \");\n$validated = filter_var($email, FILTER_VALIDATE_EMAIL);\necho $validated === false ? \"invalid\\n\" : \"valid\\n\";\n",
        "explanation": "trim 只处理边缘空白；缺少合法邮箱结构仍会明确失败。",
        "expected": "invalid",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "trim将带空格输入规范化成not-an-email，但该文本仍没有合法邮箱结构。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "FILTER_VALIDATE_EMAIL检查格式，返回false并保存到$validated，没有自动修复地址。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "===false只判真正失败；三元表达式因此输出invalid，不会把结果继续用于发送邮件。"
          }
        ]
      }
    ],
    "trace": [
      "输入包含本地部分 ada、@ 和域名 example.com。",
      "格式验证成功，!== false 得到 true，输出 valid；没有发送任何邮件。"
    ],
    "theory": [
      "客户端校验改善反馈，服务端仍需验证，因为调用者可以绕过网页表单。",
      "格式校验无法证明所有权；实际产品通常另用限时验证流程，并为 Unicode 邮箱制定策略。"
    ],
    "terms": [
      {
        "term": "filter_var / validation API",
        "explanation": "filter_var接受待验证的值和过滤器常量；邮箱验证成功返回地址字符串，失败返回false。"
      },
      {
        "term": "validation versus ownership / separate claims",
        "explanation": "格式校验检查字符串结构，无法证明地址可投递或用户拥有邮箱；拥有权需要独立验证流程。"
      }
    ]
  },
  {
    "overview": "把不可信文本插入 HTML 前按输出上下文编码。htmlspecialchars 适用于 HTML 文本及带引号属性；JavaScript、URL、CSS 和 SQL 各有不同规则。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$text 包含真实的尖括号字符，但这里还没有浏览器解析它。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "htmlspecialchars 用 UTF-8 解释输入，编码 HTML 特殊字符；ENT_QUOTES 处理两类引号，ENT_SUBSTITUTE 替换非法编码序列。"
      }
    ],
    "variations": [
      {
        "title": "编码带引号属性值",
        "code": "<?php\ndeclare(strict_types=1);\n$name = \"Ada \\\"A\\\" & Lin\";\necho '<input value=\"', htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, \"UTF-8\"), '\">', \"\\n\";\n",
        "explanation": "完整 HTML 属性值用双引号包围，并把用户引号、& 编码，防止文本越出该属性。",
        "expected": "<input value=\"Ada &quot;A&quot; &amp; Lin\">",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "$name的值含真实双引号与&；反斜杠只用于在PHP双引号字面量里表达引号。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "输出静态<input value=\"前缀，再用UTF-8和两项flags编码属性内容，最后补齐\">；用户引号变&quot;、&变&amp;，无法结束属性。"
          }
        ]
      }
    ],
    "trace": [
      "输入 <b>Ada</b> 原本能表示一个加粗标签。",
      "尖括号变为 &lt; 与 &gt; 后，响应中的文本为 &lt;b&gt;Ada&lt;/b&gt;，浏览器按文字显示标签。"
    ],
    "theory": [
      "输出编码应尽量靠近输出点；过早编码可能造成重复编码并丢失原始数据语义。",
      "XSS 防护与 SQL 参数绑定针对不同解释器；HTML 编码不能替代 SQL 预处理或 JavaScript 专用序列化。"
    ],
    "terms": [
      {
        "term": "htmlspecialchars / HTML encoding",
        "explanation": "该函数返回编码后的字符串，适用于HTML文本和带引号属性；默认不改原变量，也不提供SQL或JavaScript上下文安全。"
      },
      {
        "term": "ENT_QUOTES | ENT_SUBSTITUTE / encoding flags",
        "explanation": "位或组合两项选项：编码单引号与双引号，并以替代字符处理无效UTF-8；第三参数明确字符编码。"
      }
    ]
  },
  {
    "overview": "$_SERVER 由运行环境填充，Web 请求与 CLI 的可用字段不同。读取可选字段用 ??；路由还应结合方法、状态码和具体业务约束设计。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "读取 REQUEST_METHOD；本课命令行没有该键，因此使用字符串 CLI，不产生缺失键警告。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "输出所选方法和换行；在 Web GET 请求中这行通常会显示 GET。"
      }
    ],
    "variations": [
      {
        "title": "显式分派模拟请求",
        "code": "<?php\ndeclare(strict_types=1);\n$server = [\"REQUEST_METHOD\" => \"POST\"];\n$method = $server[\"REQUEST_METHOD\"] ?? \"CLI\";\necho match ($method) { \"GET\" => \"read\", \"POST\" => \"submit\", default => \"unsupported\" }, \"\\n\";\n",
        "explanation": "用本地数组模拟 POST，不依赖真实服务器；match 也明确处理不支持的方法。",
        "expected": "submit",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "本地数组人为提供REQUEST_METHOD=POST，示例不需要启动HTTP服务器或发送请求。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "??在字段缺失时才采用CLI；本例字段存在，因此$method保存POST。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "match严格匹配POST分支并返回submit；GET会返回read，其他值由default返回unsupported，再统一输出。"
          }
        ]
      }
    ],
    "trace": [
      "CLI 中查找不到 REQUEST_METHOD，$method 被赋值 CLI。",
      "echo 输出 CLI；若相同脚本经 HTTP 执行，结果由实际请求环境决定。"
    ],
    "theory": [
      "HTTP 方法表达请求语义；GET 应避免引起业务状态变更，POST 本身并不提供访问控制。",
      "请求字段来自运行环境或外部用户，不能据此跳过输入校验、授权或 CSRF 策略。"
    ],
    "terms": [
      {
        "term": "$_SERVER / execution environment",
        "explanation": "PHP预定义数组保存当前SAPI提供的环境信息；CLI不保证拥有HTTP的REQUEST_METHOD键。"
      },
      {
        "term": "match / exhaustive selection",
        "explanation": "match按严格相等选择表达式结果，default负责未匹配值；它与使用宽松比较的switch存在语义差异。"
      }
    ]
  },
  {
    "overview": "json_encode 将 PHP 数据转成交换文本，json_decode 将文本解析成数据。启用 JSON_THROW_ON_ERROR 让失败成为显式异常；解析成功后仍要校验结构与字段类型。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "关联数组 done=>true 被编码为 JSON 对象 {\"done\":true}，失败时抛 JsonException 而不是悄悄返回 false。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "输出原始 JSON 文本，保留 JSON 的小写布尔值 true。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "第二参数 true 要求对象解析为关联数组，512 是最大嵌套深度，最后参数启用抛错。"
      },
      {
        "from": 6,
        "to": 6,
        "explanation": "$data[\"done\"] 为布尔 true，三元表达式输出 yes。"
      }
    ],
    "variations": [
      {
        "title": "处理 JSON 语法错误",
        "code": "<?php\ndeclare(strict_types=1);\ntry {\n    json_decode(\"{broken}\", true, 512, JSON_THROW_ON_ERROR);\n} catch (JsonException $e) {\n    echo \"invalid JSON\\n\";\n}\n",
        "explanation": "非法对象文本会进入 JsonException 分支；真实 API 可在这一层转换成明确的输入错误。",
        "expected": "invalid JSON",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "try开始保护JSON解析操作，失败时查找匹配的异常处理器。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "传入{broken}缺少合法JSON字段语法；关联数组选项true、深度512与抛错flag明确规定解析行为，因而抛JsonException。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "catch接收具体JsonException，正常解析返回路径已经被中断。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "处理器输出invalid JSON作为明确反馈，没有假装获得可用数据。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "结束异常处理块；此例没有持久化或继续使用损坏的JSON。"
          }
        ]
      }
    ],
    "trace": [
      "编码前 done 为 PHP 布尔 true，编码后 $raw 是包含 JSON 对象的字符串。",
      "解码恢复关联数组与布尔类型，读取 done 选择 yes，最终两行是 JSON 和 yes。"
    ],
    "theory": [
      "JSON 语法合法不代表符合 schema；字段缺失、null、错误类型和超大输入均需单独限制。",
      "序列化边界可能丢失语言特有信息，例如对象行为、资源和部分数字精度；接口应定义稳定数据格式。"
    ],
    "terms": [
      {
        "term": "JSON_THROW_ON_ERROR / explicit failure",
        "explanation": "将编码或解码失败转成JsonException，避免把false或null误当成功数据；解析合法null仍可返回null。"
      },
      {
        "term": "json_decode / decoding options",
        "explanation": "第二参数true要求对象变关联数组，第三参数512限制嵌套深度，第四参数提供错误处理flags；成功后仍需校验schema。"
      }
    ]
  },
  {
    "overview": "文件写入返回字节数或 false，必须严格检查失败；读回同样需要处理 false。相对路径基于当前工作目录，教学示例只应在独立目录运行。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "file_put_contents 默认覆盖 lesson-data.txt，并尝试写入五个 ASCII 字节 learn；成功时 $bytes=5。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "=== false 只捕获真正失败，不会把空文件成功写入的 0 字节当失败；此处不会抛异常。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "读回文件得到 learn，再输出换行；实际工程也要检查读取是否返回 false。"
      }
    ],
    "variations": [
      {
        "title": "成功写入空文件",
        "code": "<?php\ndeclare(strict_types=1);\n$path = \"lesson-empty.txt\";\n$bytes = file_put_contents($path, \"\");\nif ($bytes === false) { throw new RuntimeException(\"write failed\"); }\n$content = file_get_contents($path);\nif ($content === false) { throw new RuntimeException(\"read failed\"); }\necho $bytes, \"\\n\", strlen($content), \"\\n\";\n",
        "explanation": "完整检查写入与读取，证明零字节写入是成功状态；会在独立练习目录生成空文件。",
        "expected": "0\n0",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "$path指定独立教学空文件名称，相对当前工作目录解析。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "覆盖写入空字符串，成功生成长度零的文件并返回整数0。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "严格检查false而不误判0；真正失败才抛RuntimeException。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "file_get_contents读回整个文件；空文件成功时得到空字符串，失败才得到false，不能只按真假判断。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "再次用===false严格检查读取失败；有效空字符串不等于false，因此不会进入RuntimeException分支。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "输出写入字节数0与读回字符串字节长度0，证明零长度操作成功。"
          }
        ]
      }
    ],
    "trace": [
      "写入成功时文件内容为 learn，返回值为 5，不满足 === false。",
      "读取相同路径得到 learn，输出这一行；工作目录或权限变化可能让操作失败。"
    ],
    "theory": [
      "文件操作涉及权限、磁盘空间和并发；检查存在性不能保证紧随其后的读写一定成功。",
      "覆盖写入与原子替换不同；重要配置通常先写临时文件，再在同一文件系统内替换，并制定并发策略。"
    ],
    "terms": [
      {
        "term": "file_put_contents / byte-count result",
        "explanation": "该API默认覆盖文件，成功返回写入字节数（可为0），失败返回false；必须用===false判断失败。"
      },
      {
        "term": "file_get_contents / read result",
        "explanation": "成功返回完整文件字符串，失败返回false；空文件返回\"\"，不是失败，路径相对当前工作目录。"
      }
    ]
  },
  {
    "overview": "异常把失败从正常返回值中分离；catch 仅处理能恢复或转换的异常，finally 处理两条路径共享的清理。理解执行顺序有助于避免资源泄漏与重复输出。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "try 内立即抛 InvalidArgumentException；抛出点后面的普通语句将被跳过。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "匹配具体异常类型，$e 保存异常对象；getMessage 返回 bad input 并输出。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "catch 完成后仍执行 finally，输出 finished；此处未重新抛异常。"
      }
    ],
    "variations": [
      {
        "title": "正常路径也执行 finally",
        "code": "<?php\ndeclare(strict_types=1);\ntry { echo \"valid\\n\"; }\ncatch (InvalidArgumentException $e) { echo \"invalid\\n\"; }\nfinally { echo \"finished\\n\"; }\n",
        "explanation": "没有抛异常时 catch 被跳过，但 finally 依然执行。",
        "expected": "valid\nfinished",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "try直接输出valid，没有抛异常，因此维持正常控制流。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "catch只处理InvalidArgumentException；当前没有这种异常，所以整段输出invalid被跳过。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "finally仍执行并输出finished，证明收尾并不依赖catch是否触发。"
          }
        ]
      }
    ],
    "trace": [
      "throw 立即从 try 跳转到类型匹配的 catch，先输出 bad input。",
      "之后进入 finally 输出 finished，形成固定的清理顺序。"
    ],
    "theory": [
      "捕获范围应服务于恢复策略；捕获所有 Throwable 后直接忽略会掩盖程序缺陷。",
      "finally 内抛异常或返回值可能覆盖原来的控制流；清理逻辑应保持简单，并注意进程被强制结束时的限制。"
    ],
    "terms": [
      {
        "term": "catch / selective recovery",
        "explanation": "catch按异常类型捕获失败，只有能恢复或转换的错误才应在此处理；不匹配的异常继续传播。"
      },
      {
        "term": "finally / cleanup path",
        "explanation": "finally在正常控制流离开try或catch后执行；它适合释放资源，不应无意覆盖原始异常或返回值。"
      }
    ]
  },
  {
    "overview": "类把数据与行为封装为对象，构造器负责建立初始状态。构造器属性提升减少重复声明；readonly 限制初始化后的重新赋值，不等于任意深度不可变。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "class Item 开始类定义；此时还没有商品实例。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "构造器参数提升同时声明公开只读 string 属性 name，构造时由传入值初始化；空函数体仍完成属性提升赋值。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "结束 Item 类的定义区域，后面回到脚本语句；类定义本身没有创建实例，接下来的 new 才触发构造。"
      },
      {
        "from": 6,
        "to": 6,
        "explanation": "new Item(\"pen\") 创建一个实例，name 初始化为 pen，$item 保存对象引用。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "-> 从 $item 实例读取公开的 name 属性，取得构造时保存的 pen，再交给 echo 输出并换行。"
      }
    ],
    "variations": [
      {
        "title": "两个实例各自初始化",
        "code": "<?php\ndeclare(strict_types=1);\nclass Item { public function __construct(public readonly string $name) {} }\n$pen = new Item(\"pen\");\n$book = new Item(\"book\");\necho $pen->name, \",\", $book->name, \"\\n\";\n",
        "explanation": "同一类可创建独立实例，readonly 并不让所有实例共用相同名称。",
        "expected": "pen,book",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "定义Item及提升的公开只读string属性name；每次new由构造器实参分别初始化。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "构造pen实例，$pen引用的对象name为pen。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "另建book实例，$book引用不同对象，其字段为book，不覆盖$pen。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "分别读取两实例的公开属性，以逗号展示pen,book，体现实例状态独立。"
          }
        ]
      }
    ],
    "trace": [
      "定义类后 new 执行构造器，将 pen 写入新对象的 name。",
      "$item->name 读取已初始化属性，得到 pen；没有对属性作第二次赋值。"
    ],
    "theory": [
      "构造器应建立有效对象；string 只保证类型，空名称等业务限制仍需验证。",
      "readonly 属性保存对象时，属性引用不能换成别的对象，但所引用对象内部仍可能可变。"
    ],
    "terms": [
      {
        "term": "constructor property promotion / initialization",
        "explanation": "构造器参数前的public readonly同时声明并初始化属性；new调用时先按string契约检查输入。"
      },
      {
        "term": "readonly / assignment restriction",
        "explanation": "readonly限制属性初始化后的重新赋值；若属性指向可变对象，不会自动冻结其内部成员。"
      }
    ]
  },
  {
    "overview": "接口声明调用者需要的行为；实现类提供兼容方法，函数参数依赖接口获得可替换性。本课把格式化与输出分开，便于替换策略和单独测试。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "Formatter 接口要求公开 format(string):string 方法，仅声明契约，没有方法体。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "Upper 实现接口；format 调用 strtoupper 将本课 ASCII 字符串变成大写并返回。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "show 参数只要求 Formatter，调用 format(\"ada\")，然后输出返回值；void 表示不返回业务结果。"
      },
      {
        "from": 6,
        "to": 6,
        "explanation": "创建 Upper 并传给 show，动态分派到该实例的 format 实现。"
      }
    ],
    "variations": [
      {
        "title": "替换为前缀格式化器",
        "code": "<?php\ndeclare(strict_types=1);\ninterface Formatter { public function format(string $s): string; }\nclass Prefix implements Formatter { public function format(string $s): string { return \"user:\" . $s; } }\nfunction show(Formatter $f): void { echo $f->format(\"ada\"), \"\\n\"; }\nshow(new Prefix());\n",
        "explanation": "show 的代码保持一致，新的接口实现改变输出策略。",
        "expected": "user:ada",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "Formatter声明format(string):string契约；接口只规定行为签名，不做前缀处理。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "Prefix实现相同方法，返回\"user:\"与实参拼接的新字符串，而非大写转换。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "show只依赖Formatter，调用format(\"ada\")取得结果，再echo；返回类型void表示没有额外结果。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "new Prefix建立实现对象，传入show后分派到Prefix.format，返回并输出user:ada。"
          }
        ]
      }
    ],
    "trace": [
      "show 收到 Upper 实例，但其参数契约仅暴露 Formatter 行为。",
      "format 把 ada 转为 ADA，show 输出 ADA 与换行。"
    ],
    "theory": [
      "接口兼容除了签名还包括行为约定；实现不应偷偷改变调用者依赖的错误或副作用策略。",
      "strtoupper 面向 ASCII 的大小写转换；需要多语言大小写时应选择合适的 Unicode 工具与区域策略。"
    ],
    "terms": [
      {
        "term": "interface / behavioral contract",
        "explanation": "接口规定公开方法的输入输出，不能直接实例化；实现类必须提供兼容的方法，调用者可仅依赖接口类型。"
      },
      {
        "term": "void / no business return",
        "explanation": "void声明函数不返回业务值；show通过echo产生输出副作用，format则返回string让调用方组合。"
      }
    ]
  },
  {
    "overview": "PHP 闭包通过 use 显式接入外部变量。按值捕获适合固定配置快照，use (&$x) 适合共享可变状态；两者的时间语义不同。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$factor 首先保存整数 3，接下来创建的闭包将根据 use 的捕获方式决定读取这个值的快照还是变量引用。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "创建闭包时 use ($factor) 保存当前值 3；参数 $n 每次调用再绑定，函数返回 n 与捕获值的乘积。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "外层 $factor 改为 9，但按值捕获的闭包仍持有原来的 3。"
      },
      {
        "from": 6,
        "to": 6,
        "explanation": "$triple(4) 计算 4×3=12，再由 echo 输出。"
      }
    ],
    "variations": [
      {
        "title": "改成按引用捕获",
        "code": "<?php\ndeclare(strict_types=1);\n$factor = 3;\n$multiply = function(int $n) use (&$factor): int { return $n * $factor; };\n$factor = 9;\necho $multiply(4), \"\\n\";\n",
        "explanation": "唯一关键差异是 use 中的 &；闭包读取同一个外层变量，所以得到更新后的 9。",
        "expected": "36",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "$factor最初绑定整数3，下一行闭包将显式引用这个变量，而不是把3保存为独立不可变快照。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "匿名函数接收int并返回int，use(&$factor)捕获变量的引用；声明时不会执行乘法。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "外部把同一个factor变量从3改为9；闭包通过引用访问它，所以后续调用将读取新的9。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "调用$multiply(4)时n=4、factor=9，返回36再输出；与原例按值捕获的12形成对照。"
          }
        ]
      }
    ],
    "trace": [
      "闭包创建时捕获值为 3，形成相当于乘三的函数。",
      "外层变为 9 后调用闭包，仍返回 4×3=12，证明不是实时读取外层新绑定。"
    ],
    "theory": [
      "闭包携带代码与环境；捕获越多共享可变状态，调用结果越依赖执行时机。",
      "箭头函数 fn 自动按值捕获外层变量；对象按值捕获保存的仍是对象标识，不能等同于深复制对象。"
    ],
    "terms": [
      {
        "term": "closure use / explicit capture",
        "explanation": "普通匿名函数通过use导入外部变量；use($x)保存创建时值，use(&$x)与外层变量共享可变绑定。"
      },
      {
        "term": "reference capture / shared state",
        "explanation": "引用捕获在调用时读取当前外层状态，外部重新赋值会影响结果；它不是深度复制或自动同步机制。"
      }
    ]
  },
  {
    "overview": "筛选决定保留哪些元素，映射决定每个元素变成什么。array_filter 保留键，array_values 明确恢复列表索引，array_map 负责平方，implode 负责展示。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$values 是四元素整数列表 [1,2,3,4]。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "谓词 n%2===0 保留原键 1、3 对应的 2、4；array_values 把结果重新编号为 [2,4]。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "array_map 对偶数逐个平方得到 [4,16]，implode 用逗号连接成文本输出。"
      }
    ],
    "variations": [
      {
        "title": "展示过滤保留的原键",
        "code": "<?php\ndeclare(strict_types=1);\n$values = [1, 2, 3, 4];\n$even = array_filter($values, fn(int $n): bool => $n % 2 === 0);\necho json_encode($even, JSON_THROW_ON_ERROR), \"\\n\";\necho json_encode(array_values($even), JSON_THROW_ON_ERROR), \"\\n\";\n",
        "explanation": "不连续整数键会编码成 JSON 对象；重新编号后才得到 JSON 数组。",
        "expected": "{\"1\":2,\"3\":4}\n[2,4]",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "建立值1、2、3、4和连续整数键0到3的输入数组；后续过滤只保留偶数，但默认不会重排这些键。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "fn(int $n):bool声明类型化箭头谓词，余数为0时保留；结果键仍是1、3，对应2、4。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "json_encode发现非连续键，生成{\"1\":2,\"3\":4}；抛错flag使失败显式化。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "array_values返回重新编号的[2,4]，再次编码得到JSON数组，未修改原$even键。"
          }
        ]
      }
    ],
    "trace": [
      "筛选时 1、3 被拒绝，2、4 被保留并重新编号。",
      "平方依次得到 4、16，最终只输出一行 4,16。"
    ],
    "theory": [
      "filter 与 map 通常各遍历一次；连续处理大数据时可以考虑生成器，避免多个完整中间数组。",
      "无回调的 array_filter 会过滤所有假值，包含 0 和 \"0\"；业务筛选应提供明确谓词。"
    ],
    "terms": [
      {
        "term": "array_filter / predicate selection",
        "explanation": "回调返回真时保留该元素及原键；无回调会移除所有假值，包含0，因此业务条件宜显式书写。"
      },
      {
        "term": "array_values / JSON list shape",
        "explanation": "重新编号为连续整数键后JSON编码才采用数组形式；有空洞的键可能编码为JSON对象。"
      }
    ]
  },
  {
    "overview": "PDO 连接、建表、预处理、绑定执行、读取组成最小数据库流程。数据值放占位符，SQL 结构由程序控制；本课 sqlite::memory: 只在当前连接期间存在。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "创建 SQLite 内存连接并显式设置异常模式；连接失败或 SQL 错误会抛 PDOException，需要安装 pdo_sqlite。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "exec 执行不返回结果集的 DDL，建立 title 非 null 的 tasks 表。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "prepare 固定 SQL 结构，? 是一个待绑定的数据值，不是字符串拼接位置。"
      },
      {
        "from": 6,
        "to": 6,
        "explanation": "execute 把 learn 作为参数传入并插入一行。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "query 查询标题，fetchColumn 取结果首行首列，echo 输出 learn。"
      }
    ],
    "variations": [
      {
        "title": "带引号的数据仍作为参数",
        "code": "<?php\ndeclare(strict_types=1);\n$db = new PDO(\"sqlite::memory:\", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);\n$db->exec(\"CREATE TABLE tasks(title TEXT NOT NULL)\");\n$q = $db->prepare(\"INSERT INTO tasks(title) VALUES (:title)\");\n$q->execute([\"title\" => \"Ada's task\"]);\necho $db->query(\"SELECT title FROM tasks\")->fetchColumn(), \"\\n\";\n",
        "explanation": "命名参数绑定包含单引号的标题；数据不会变成 SQL 语法。",
        "expected": "Ada's task",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "连接当前进程专用的SQLite内存库；显式异常模式使连接和语句错误抛出PDOException。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "exec执行建表DDL，title非NULL；表最初没有记录。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "prepare编译含:title占位符的INSERT并返回语句对象，不在此处拼接用户文本。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "execute用数组键title绑定含单引号的Ada's task，驱动把整段作为字符串插入。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "查询首行title，fetchColumn取首列字符串，echo原样输出；参数绑定不改写数据内容。"
          }
        ]
      }
    ],
    "trace": [
      "连接中建表后为空；execute 成功后恰有一行，title=learn。",
      "SELECT 得到该行，fetchColumn 返回 learn 字符串；连接结束后内存库消失。"
    ],
    "theory": [
      "占位符仅用于数据值；表名、列名与排序方向必须通过白名单构建 SQL。",
      "参数绑定防止数据改变语句结构，但不验证标题长度、权限或数据库约束是否满足业务。"
    ],
    "terms": [
      {
        "term": "PDO::prepare / fixed SQL structure",
        "explanation": "prepare返回PDOStatement，先固定语句中的结构再绑定数据；参数不能替代表名、列名或排序方向。"
      },
      {
        "term": "named parameter / bound value",
        "explanation": ":title是命名占位符，execute的关联数组把title绑定为一个完整数据值，即使内容含引号也不会变成SQL语法。"
      }
    ]
  },
  {
    "overview": "事务把多次变更组成一个提交单元。beginTransaction 开始，commit 保留，rollBack 撤销；错误路径应检查是否仍在事务内再回滚。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "建立当前 PDO 连接专用的 SQLite 内存数据库；连接结束后数据不再保留，其他独立连接不会共享它。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "创建单列 n 表；此操作在后续显式事务之前完成，所以回滚不会移除表。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "开始事务，将随后的插入归入同一个工作单元；需要 commit 才能确认变更，本例会以回滚方式撤销它。"
      },
      {
        "from": 6,
        "to": 6,
        "explanation": "插入一条 value=1 的记录，当前事务能看到它；此时尚未提交，后续回滚会让插入结果消失。"
      },
      {
        "from": 7,
        "to": 7,
        "explanation": "回滚撤销本次事务中的插入；n 表是在事务开始前建立的，因此表结构仍存在，只是记录数量重新为零。"
      },
      {
        "from": 8,
        "to": 8,
        "explanation": "COUNT(*) 查询结果为 0，fetchColumn 取得该计数并输出。"
      }
    ],
    "variations": [
      {
        "title": "提交成功路径",
        "code": "<?php\ndeclare(strict_types=1);\n$db = new PDO(\"sqlite::memory:\", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);\n$db->exec(\"CREATE TABLE n(value INTEGER)\");\ntry {\n    $db->beginTransaction();\n    $db->exec(\"INSERT INTO n VALUES(1),(2)\");\n    $db->commit();\n} catch (Throwable $e) {\n    if ($db->inTransaction()) { $db->rollBack(); }\n    throw $e;\n}\necho $db->query(\"SELECT SUM(value) FROM n\")->fetchColumn(), \"\\n\";\n",
        "explanation": "改用 commit 保存两行；异常路径回滚并继续抛错，不把失败伪装为成功。",
        "expected": "3",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "创建启用异常模式的SQLite内存连接，便于catch可靠处理数据库错误。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "exec在显式事务开始前创建n表；后续回滚若发生，只撤销事务内插入，不会移除已建立的表。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "try涵盖整个事务生命周期，准备将失败变更作为一个单元回滚。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "beginTransaction开始事务，后续插入尚未提交。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "单条INSERT写value=1和2两行，事务内总和为3。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "commit把当前事务的两条插入作为一个单元保留并结束事务；后续catch的回滚分支在成功路径被跳过。"
          },
          {
            "from": 9,
            "to": 9,
            "explanation": "若try出现Throwable则进入catch；成功路径会跳过该分支。"
          },
          {
            "from": 10,
            "to": 10,
            "explanation": "先查inTransaction，再回滚仍活动的事务，防止清理操作掩盖原始错误。"
          },
          {
            "from": 11,
            "to": 11,
            "explanation": "throw $e把原错误继续传给调用方，未把失败伪装为成功。"
          },
          {
            "from": 12,
            "to": 12,
            "explanation": "结束try/catch结构；成功时接着查询已提交的数据。"
          },
          {
            "from": 13,
            "to": 13,
            "explanation": "SELECT SUM取得1+2=3，fetchColumn返回该列并输出。"
          }
        ]
      }
    ],
    "trace": [
      "beginTransaction 后插入使事务内行数暂时为 1。",
      "rollBack 撤销插入，再查询得到 0，证明事务变更与表的存在性分别管理。"
    ],
    "theory": [
      "原子性保证事务整体保留或撤销，隔离性决定并发连接如何观察变更；两者不是同一个属性。",
      "事务不能自动撤销已发送邮件或远程请求；跨系统副作用需要额外的一致性设计。"
    ],
    "terms": [
      {
        "term": "transaction / atomic commit",
        "explanation": "beginTransaction开始变更单元，commit保留、rollBack撤销未提交变更；事务不会自动撤销远程或文件副作用。"
      },
      {
        "term": "inTransaction / active-state check",
        "explanation": "inTransaction返回当前连接是否仍处于事务，用于异常清理前避免对已结束事务重复回滚。"
      }
    ]
  },
  {
    "overview": "DateTimeImmutable 适合复用日期基准而不被后续计算改写。modify 返回新对象；format 控制展示，实际应用还必须明确时区及日历运算语义。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "$day 构造 2026-01-01 的日期对象；未传时区时使用当前 PHP 默认时区。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "modify(\"+1 day\") 生成下一天的新对象并赋给 $next，$day 本身未被修改。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "分别格式化旧对象与新对象为年-月-日，输出 2026-01-01 与 2026-01-02。"
      }
    ],
    "variations": [
      {
        "title": "跨月计算并固定时区",
        "code": "<?php\ndeclare(strict_types=1);\n$day = new DateTimeImmutable(\"2026-01-31\", new DateTimeZone(\"UTC\"));\n$next = $day->modify(\"+1 day\");\necho $day->format(\"Y-m-d\"), \"\\n\", $next->format(\"Y-m-d\"), \"\\n\";\n",
        "explanation": "增加一天跨入二月，显式 UTC 避免运行机器默认时区改变解析环境。",
        "expected": "2026-01-31\n2026-02-01",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "用UTC时区解释2026-01-31的日期，避免依赖系统默认时区。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "modify(\"+1 day\")执行日历加一天，返回2026-02-01的新对象；$day保持一月三十一日。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "format(\"Y-m-d\")分别读取两对象的年月日，先输出原日期，再输出跨月的新日期。"
          }
        ]
      }
    ],
    "trace": [
      "$day 指向一月一日，modify 返回另一个表示一月二日的对象。",
      "输出时读取两份状态，原对象仍为 2026-01-01，新对象为 2026-01-02。"
    ],
    "theory": [
      "“一个日历日”与“86400 秒”在夏令时边界不一定等价；日期规则必须依业务选择。",
      "不可变对象减少共享引用产生的隐式改动，但仍需保存返回值；忽略 modify 的结果不会推进日期。"
    ],
    "terms": [
      {
        "term": "DateTimeImmutable / immutable date",
        "explanation": "表示不可变的日期时间对象；modify返回新实例，必须保存其结果，原对象继续表示原来的时刻。"
      },
      {
        "term": "DateTimeZone / explicit timezone",
        "explanation": "未指定时区时使用PHP默认时区；显式UTC可使机器间日期解析的环境保持一致，日历天与固定秒数仍需区分。"
      }
    ]
  },
  {
    "overview": "把平均值写成可独立调用的函数，再用显式比较验证普通与空输入。测试与输入验证作用不同；测试检查实现，生产校验约束调用者数据。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "average 接收数组并返回 float；空数组返回 0.0，其他数组以总和除以数量，避免除零。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "先检查空数组，再检查 [2,4]；任一结果不严格等于对应 float 就抛 RuntimeException，|| 短路避免无用检查。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "只有前面的检查均通过才输出 2 tests passed；不依赖可能关闭的 assert。"
      }
    ],
    "variations": [
      {
        "title": "增加单元素与负数用例",
        "code": "<?php\ndeclare(strict_types=1);\nfunction average(array $xs): float { return count($xs) === 0 ? 0.0 : array_sum($xs) / count($xs); }\n$cases = [[[], 0.0], [[7], 7.0], [[-2, 2], 0.0], [[2, 4], 3.0]];\nforeach ($cases as [$input, $expected]) {\n    if (average($input) !== $expected) { throw new RuntimeException(\"test failed\"); }\n}\necho count($cases), \" tests passed\\n\";\n",
        "explanation": "数据驱动测试覆盖空、单元素、负数抵消和普通均值，失败时立即抛出。",
        "expected": "4 tests passed",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "<?php 将后面的文本交给 PHP 解析器；命令行需使用 php 执行此文件，普通静态服务器不会因此自动执行 PHP。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "declare(strict_types=1) 为本文件的标量函数调用启用严格类型检查；它不是静态类型声明，也不会关闭 == 的宽松比较。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "定义平均值函数：空数组直接返回0.0，否则array_sum/count；float返回契约保持结果类型。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "四组测试各含输入数组和float期望，覆盖空、单值、正负抵消与普通数据。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "逐组拆包成$input、$expected，不将整个二元组传给average。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "实际结果与该组期望做严格不等比较；任何失败抛异常，后续成功信息不会执行。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "foreach结束时四个案例都已检查；任一断言抛错都会提前中止，因此只有全部满足预期才继续显示成功。"
          },
          {
            "from": 8,
            "to": 8,
            "explanation": "count($cases)=4，输出4 tests passed；这只证明当前四个断言通过，不是穷尽所有输入。"
          }
        ]
      }
    ],
    "trace": [
      "average([]) 走空分支返回 0.0，第一项严格比较通过。",
      "average([2,4]) 得到 6/2，返回类型保证 float 3.0，第二项通过后才输出成功。"
    ],
    "theory": [
      "array 类型未限制元素类型；生产统计函数还应规定非数值、非有限数与精度的处理。",
      "浮点一般应按误差容限比较；本课 0 和 3 可精确表示，因此严格相等用例具有确定性。"
    ],
    "terms": [
      {
        "term": "array destructuring / test case tuple",
        "explanation": "foreach($cases as [$input,$expected])按位置把每组两项拆到变量；它让测试数据与函数实现分离。"
      },
      {
        "term": "explicit assertion / deterministic failure",
        "explanation": "用if与throw检查结果不依赖assert配置；只有所有已选案例均满足期望，才执行末尾成功输出。"
      }
    ]
  }
];

export default guides;

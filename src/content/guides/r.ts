import type { TopicGuide } from "../types";

const guides: TopicGuide[] = [
  {
    "overview": "R 以对象和表达式组织计算，cat 适合精确控制文本输出，print 更适合交互检查对象。脚本中的换行要由输出内容明确给出。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "cat 输出字符串Hello, R!，其中\\n被解释成换行；与print不同，不添加[1]索引标签或字符串外层引号。"
      }
    ],
    "variations": [
      {
        "title": "组合文本与计算结果",
        "code": "cat(\"total:\", 2 + 3, \"\\n\", sep=\"\")",
        "explanation": "cat可接收多个对象，sep=\"\"取消默认分隔空格；2+3先求值。",
        "expected": "total:5",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "cat接收前缀、2+3的数值结果与换行；sep=\"\"连接为total:5，没有默认分隔空格，数值对象本身仍是5。"
          }
        ]
      }
    ],
    "trace": [
      "字符串表达式产生Hello, R!加换行的字符值。",
      "cat将内容写到当前输出连接，终端看到一行Hello, R!。"
    ],
    "theory": [
      "R脚本与交互式控制台的自动打印行为不同；明确cat或print才能保证脚本输出。",
      "展示格式与数值对象应分开；过早把数字格式化成字符串会妨碍后续统计运算。"
    ],
    "terms": [
      {
        "term": "cat / concatenated output",
        "explanation": "cat按顺序向当前输出连接写入对象，适合精确格式；默认sep为空格，需要显式换行，不添加print的向量索引。"
      },
      {
        "term": "sep / separator argument",
        "explanation": "sep规定多个输出元素之间的分隔符；sep=\"\"取消额外空格，sep=\",\"可展示紧凑向量，均不改变原对象。"
      }
    ]
  },
  {
    "overview": "向量是base R的基本计算单位，标量通常也是长度1的向量。c组合元素，<-绑定名称，length观察元素数而非矩阵行列数。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "c(2,4,6)创建长度3的double向量并绑定给values；数值字面量默认不是integer。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "length返回3；sep=\"\"使数值与换行之间不插入空格。"
      }
    ],
    "variations": [
      {
        "title": "标量也是长度一向量",
        "code": "one <- 5\nvalues <- c(one, 7, 9)\ncat(length(one), \"\\n\", length(values), \"\\n\", sep=\"\")",
        "explanation": "先把长度为 1 的 one 加入新向量生成更长结果，分别观察两者长度，证明构造新结果没有改写 one 的长度。",
        "expected": "1\n3",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "one绑定普通数值5，R将它视为长度1的double向量，无需额外数组包装即可参与向量运算。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "c把one当前值与7、9依次组合，values成为长度3的新向量，不改变one。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "分别计算两个length为1和3；sep=\"\"避免数字和换行之间的额外空格。"
          }
        ]
      }
    ],
    "trace": [
      "c构建三个数值元素，values绑定整个向量。",
      "length(values)得到3，cat输出3并换行。"
    ],
    "theory": [
      "原子向量元素共享基本类型；混入字符可能把全部元素转换成字符，而list可以保留异构成员。",
      "赋值建立对象绑定；R采用按需复制等内部优化，不能据此假定所有对象修改都会原地共享。"
    ],
    "terms": [
      {
        "term": "vector / atomic collection",
        "explanation": "R基本标量也是长度1向量；c把元素组合成向量，原子向量会把元素提升到兼容的共同类型。"
      },
      {
        "term": "length / element count",
        "explanation": "length返回对象元素数，向量5的长度是1；数据框的length通常是列数，行数应使用nrow。"
      }
    ]
  },
  {
    "overview": "向量算术对对应元素求值，可直接表达整列计算。标量按回收规则扩展到每一项；还需检查长度、类型及NA传播。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "长度3向量与长度1的2相乘，2被回收用于每个位置，产生2、4、6；cat用逗号连接。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "cat 单独输出换行符，结束前一行数值展示；它不再执行除法，也不改变已计算的商和余数。"
      }
    ],
    "variations": [
      {
        "title": "逐元素乘法与点积",
        "code": "a <- c(1,2,3)\nb <- c(4,5,6)\ncat(a*b, sep=\",\")\ncat(\"\\n\", sum(a*b), \"\\n\", sep=\"\")",
        "explanation": "a*b得到向量，sum(a*b)才把各位置乘积聚合成点积32。",
        "expected": "4,10,18\n32",
        "walkthrough": [
          {
            "from": 1,
            "to": 2,
            "explanation": "建立等长向量a=(1,2,3)、b=(4,5,6)，位置配对用于之后的逐元素乘法。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "a*b得到(4,10,18)，cat用逗号展示各位置乘积，没有把它们聚合。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "先换行，再用sum聚合乘积为32并换行；这一步才形成点积，sep=\"\"固定输出边界。"
          }
        ]
      }
    ],
    "trace": [
      "每个位置分别计算1×2、2×2、3×2。",
      "结果向量为c(2,4,6)，先输出2,4,6，再换行。"
    ],
    "theory": [
      "向量化减少R层的循环开销，但表达式可能分配中间向量，仍需要评估内存规模。",
      "向量化运算通常传播NA；缺失数据不能仅通过改写为向量表达式自动解决。"
    ],
    "terms": [
      {
        "term": "vectorized arithmetic / elementwise operation",
        "explanation": "a*b按对应位置相乘，不是矩阵乘法或点积；长度不同还会应用回收规则。"
      },
      {
        "term": "sum / reduction",
        "explanation": "sum把多个数值缩减为单个总和，默认遇NA会传播NA；点积可由sum(a*b)表达。"
      }
    ]
  },
  {
    "overview": "typeof检查底层类型，as.integer执行转换而不是四舍五入。转换前明确输入范围和失败策略，NA与警告应作为数据质量信号处理。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "普通数值3的底层类型为double，cat输出double。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "as.integer(3.9)朝零截断得到3，而不是四舍五入后的4；随后输出整数3。"
      }
    ],
    "variations": [
      {
        "title": "负数截断与显式取整",
        "code": "x <- c(3.9,-3.9)\ncat(as.integer(x), sep=\",\")\ncat(\"\\n\")\ncat(floor(x), sep=\",\")\ncat(\"\\n\")",
        "explanation": "as.integer朝零截断，floor朝负无穷取整；负数情形揭示差别。",
        "expected": "3,-3\n3,-4",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "x同时保存3.9与-3.9两个double值；保留负数使下一步能观察朝零截断与向下取整的差别。"
          },
          {
            "from": 2,
            "to": 3,
            "explanation": "as.integer逐元素朝零截断为3、-3，再换行；原double向量x没有被覆盖。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "floor按负无穷方向取整为3、-4；cat展示后换行，负数第二项揭示语义差异。"
          }
        ]
      }
    ],
    "trace": [
      "typeof(3)读取数值存储类型double。",
      "转换3.9丢弃小数部分得到整数3，输出与原值类型查询分别占一行。"
    ],
    "theory": [
      "3L才是integer字面量；integer和double的范围、缺失表示及运算提升规则不同。",
      "无法解析的文本或超出整数范围的值可能产生NA和警告；批量清洗应统计失败位置。"
    ],
    "terms": [
      {
        "term": "as.integer / truncating conversion",
        "explanation": "as.integer将有限可表示数值朝零截断；无效文本或越界可能生成NA并警告，需要显式审查转换失败。"
      },
      {
        "term": "floor / rounding toward minus infinity",
        "explanation": "floor返回不大于原值的最大整数值，-3.9变-4；与朝零截断在负数时不同。"
      }
    ]
  },
  {
    "overview": "R普通向量以1为首项索引；0选择零个元素，负索引排除位置，逻辑索引用于条件筛选。不同索引模式不应凭其他语言经验混用。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "x 依次存放 10、20、30，对应 R 从 1 开始的正索引 1、2、3；不能照搬零基语言的首元素下标。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "x[1]返回10，x[0]返回长度0的同类型向量；cat分别输出10与0。"
      }
    ],
    "variations": [
      {
        "title": "选取与排除",
        "code": "x <- c(10,20,30)\ncat(x[c(1,3)], sep=\",\")\ncat(\"\\n\")\ncat(x[-2], sep=\",\")\ncat(\"\\n\")",
        "explanation": "显式选择位置1、3与排除位置2在本例得到同一组值，但表达的意图不同。",
        "expected": "10,30\n10,30",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "x把10、20、30依次放在正索引1、2、3；后续位置选择与负索引排除均基于这三个位置。"
          },
          {
            "from": 2,
            "to": 3,
            "explanation": "c(1,3)作为位置索引依次取10、30，cat显示并显式换行。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "负索引-2排除20，保留其他位置的原顺序，因此也显示10、30，但表达的是排除意图。"
          }
        ]
      }
    ],
    "trace": [
      "正索引 1 命中首项 10；R 这里的索引 0 不代表第一个元素。",
      "索引0不命中任何项，length为0；它并不返回数字0。"
    ],
    "theory": [
      "越界正索引在普通向量上可能产生NA，而不是其他语言常见的索引异常。",
      "一般不能混合正负索引；需要清楚区分“选择这些位置”和“排除这些位置”。"
    ],
    "terms": [
      {
        "term": "positive index / one-based position",
        "explanation": "普通向量正索引从1开始，索引0选取零项，越界索引可能产生NA；不要套用零基数组经验。"
      },
      {
        "term": "negative index / exclusion",
        "explanation": "负索引表达排除位置，例如x[-2]去掉第二项；一般不能混用正负位置选择。"
      }
    ]
  },
  {
    "overview": "逻辑索引将条件向量映射到相同位置，TRUE保留、FALSE排除、NA产生未知结果位置。输入可能缺失时，应把非缺失条件明确合入筛选。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "x 是四项数值向量 1、2、3、4，后面的比较会逐元素产生同长度的逻辑向量供筛选使用。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "x%%2计算余数1、0、1、0，再==0形成FALSE、TRUE、FALSE、TRUE；索引后为2、4。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "cat 输出换行结束本次展示，不改变之前得到的筛选结果；数值向量与输出排版是两个不同层次。"
      }
    ],
    "variations": [
      {
        "title": "显式排除缺失条件",
        "code": "x <- c(1,NA,2,4)\nkeep <- !is.na(x) & x %% 2 == 0\ncat(x[keep], sep=\",\")\ncat(\"\\n\")",
        "explanation": "!is.na让缺失位置变为FALSE，避免NA作为未知索引进入结果。",
        "expected": "2,4",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "x在第二位置放NA，其余为1、2、4，模拟带缺失的输入列。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "!is.na(x)给出TRUE、FALSE、TRUE、TRUE，偶数比较在缺失处为NA；FALSE & NA为FALSE，因此最终只保留2、4。"
          },
          {
            "from": 3,
            "to": 4,
            "explanation": "用keep索引x并逗号输出，再显式换行；缺失项不会因未知索引进入结果。"
          }
        ]
      }
    ],
    "trace": [
      "余数比较为c(FALSE,TRUE,FALSE,TRUE)。",
      "只保留第二与第四项，cat输出2,4。"
    ],
    "theory": [
      "&逐元素运算，&&用于标量短路条件，不能随意交换两者。",
      "逻辑索引长度不一致也可能回收；数据清洗应确保条件与数据对齐，避免静默选错行。"
    ],
    "terms": [
      {
        "term": "logical indexing / position mask",
        "explanation": "与数据对齐的逻辑向量用TRUE保留位置、FALSE丢弃、NA生成未知位置；条件长度不符还可能回收。"
      },
      {
        "term": "& versus && / vector versus scalar",
        "explanation": "&逐元素组合逻辑条件，&&用于长度1的短路判断；向量筛选应使用前者并明确NA策略。"
      }
    ]
  },
  {
    "overview": "短向量按位置循环回收参与算术；长度整除时不会警告，但不代表符合业务对齐。需要按键匹配的资料应使用连接或显式match。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "长度2的c(10,20)回收成10、20、10、20，与长向量逐项相加得到11、22、13、24。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "输出换行，结束已经按逗号连接的结果行；这里没有重新排序或再次拼接向量，仅控制显示排版。"
      }
    ],
    "variations": [
      {
        "title": "用长度检查约束逐项计算",
        "code": "a <- c(1,2,3,4)\nb <- c(10,20,30,40)\nstopifnot(length(a)==length(b))\ncat(a+b,sep=\",\")\ncat(\"\\n\")",
        "explanation": "在业务要求一一对应时先验证长度，使用等长数据得到11、22、33、44。",
        "expected": "11,22,33,44",
        "walkthrough": [
          {
            "from": 1,
            "to": 2,
            "explanation": "建立各长4的a、b，第二个向量明确逐项提供10、20、30、40，不依靠回收补齐。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "stopifnot先验证两长度相等；失败将停止后续计算，本例4==4为真。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "逐位置相加得到11、22、33、44并输出换行；长度检查不能证明业务键对应，键对齐仍需另验。"
          }
        ]
      }
    ],
    "trace": [
      "第1、2项分别计算1+10=11、2+20=22。",
      "短向量重新从首项开始，第3、4项计算3+10=13、4+20=24。"
    ],
    "theory": [
      "长度不成倍数时通常产生回收警告；长度成倍数则可能静默，因此不能把没有警告等同于正确。",
      "普通向量运算按位置而非名称自动连接；按学生id等业务键计算必须先验证顺序或显式匹配。"
    ],
    "terms": [
      {
        "term": "recycling / positional repetition",
        "explanation": "较短向量循环重复到较长长度，长度不是整数倍时通常警告；整除无警告也不保证业务对齐正确。"
      },
      {
        "term": "stopifnot / explicit condition check",
        "explanation": "所有条件都必须为TRUE才继续，否则抛错终止；可在计算前检查长度等输入契约，避免静默回收。"
      }
    ]
  },
  {
    "overview": "NA表示未知值，is.na生成确定的缺失标记。聚合默认传播缺失；na.rm=TRUE明确忽略它们，但分析报告仍需记录忽略了多少数据。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "x 含三个位置，第二项保存缺失标记 NA；它仍占据一个向量位置，并非自动从输入数据中消失。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "is.na得到FALSE、TRUE、FALSE，sum计为1；sum(x,na.rm=TRUE)跳过NA后算1+3=4。"
      }
    ],
    "variations": [
      {
        "title": "全缺失时保留未知均值",
        "code": "x <- c(NA_real_,NA_real_)\nresult <- if (all(is.na(x))) NA_real_ else mean(x,na.rm=TRUE)\ncat(sum(is.na(x)), \"\\n\", is.na(result), \"\\n\", sep=\"\")",
        "explanation": "先处理全缺失边界，避免把没有有效观测解释成真实均值；结果保留NA。",
        "expected": "2\nTRUE",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "NA_real_明确创建double缺失值，x长度2且没有任何有效观测。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "all(is.na(x))为TRUE，标量if选择NA_real_，不调用mean；这保留了“无法估计”状态，而非把它解释为真实0。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "sum(is.na(x))计出两项缺失，is.na(result)为TRUE；cat输出缺失数与结果状态。"
          }
        ]
      }
    ],
    "trace": [
      "缺失标记向量只有一个TRUE，数值化计数为1。",
      "去掉缺失后只剩1、3，求和为4，原x并未被修改。"
    ],
    "theory": [
      "与NA做普通相等比较通常仍得到NA；is.na才是检测缺失的接口。",
      "忽略缺失可能引入选择偏差；缺失机制和有效样本量都是统计解释的一部分。"
    ],
    "terms": [
      {
        "term": "NA / missing observation",
        "explanation": "NA表达未知值，==NA不能得到可靠缺失标记；is.na返回确定的逻辑检测结果。"
      },
      {
        "term": "na.rm / missing-data policy",
        "explanation": "mean或sum的na.rm=TRUE忽略缺失观测，全缺失时不同统计量可能返回NaN或0；必须明确业务策略。"
      }
    ]
  },
  {
    "overview": "list保存不同类型的成员；单方括号保留列表结构，双方括号提取成员本体，$适合已知名称。编程时动态字段名可用[[name]]。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "建立命名列表，name成员为字符pen，price成员为数值3，没有强制统一为同一种原子类型。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "[[\"name\"]]取出字符串本身，$price取出数值本身；cat分别输出pen与3。"
      }
    ],
    "variations": [
      {
        "title": "对比子列表与成员",
        "code": "item <- list(name=\"pen\",price=3)\ncat(is.list(item[\"name\"]), \"\\n\", is.character(item[[\"name\"]]), \"\\n\", sep=\"\")",
        "explanation": "同样索引name，[返回list，[[返回character成员。",
        "expected": "TRUE\nTRUE",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "建立name为字符pen、price为数值3的命名列表，保留各自类型。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "单方括号得到一项子列表，所以is.list为TRUE；双方括号提取pen字符串，所以is.character为TRUE，验证结构而非只打印表面值。"
          }
        ]
      }
    ],
    "trace": [
      "item有两个命名成员，结构分别保留字符与数值。",
      "提取name得到pen、提取price得到3，cat无需展示列表容器。"
    ],
    "theory": [
      "异构记录适合list；需要同列向量化统计时，data.frame的列结构更便于使用。",
      "列表成员可能本身还是列表或向量；接口应验证形状，不能只检查最外层is.list。"
    ],
    "terms": [
      {
        "term": "list / heterogeneous members",
        "explanation": "list可保存不同类型或不同长度成员，适合复合记录；原子向量则会统一基本类型。"
      },
      {
        "term": "[ versus [[ / container versus member",
        "explanation": "item[\"name\"]保留子列表容器，item[[\"name\"]]取出成员本体；$适合字面名称，动态名用[[变量]]。"
      }
    ]
  },
  {
    "overview": "data.frame以等长列组织记录，列内是向量，不同列可有不同类型。nrow统计记录，$提取列，再把该列交给mean等统计函数。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "建立两行数据框，name列为Ada、Lin，score列为80、90，列位置按同一行配对。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "nrow为2；d$score提取数值向量c(80,90)，mean计算170/2=85。"
      }
    ],
    "variations": [
      {
        "title": "筛选行并保持数据框",
        "code": "d <- data.frame(name=c(\"Ada\",\"Lin\"),score=c(80,90))\npassed <- d[d$score>=85,,drop=FALSE]\ncat(nrow(passed), \"\\n\", passed$name, \"\\n\", sep=\"\")",
        "explanation": "使用行条件与空列选择保留全部列；drop=FALSE明确维持数据框形状。",
        "expected": "1\nLin",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "两列按位置配对形成Ada/80、Lin/90两条记录。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "d$score>=85得到FALSE、TRUE作为行索引，逗号后留空表示选全部列；drop=FALSE保持一行数据框而非简化对象。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "nrow为1、passed$name为Lin，cat分别展示数量与保留姓名，原d仍含两行。"
          }
        ]
      }
    ],
    "trace": [
      "两列各长2，形成Ada/80和Lin/90两条记录。",
      "数据框行数输出 2；再提取分数列求均值，80 与 90 的平均结果为 85。"
    ],
    "theory": [
      "数据框列可为字符、数值、因子等；因子编码不能直接当成原始数值统计。",
      "子集操作可能改变对象维度；函数契约依赖表结构时应显式控制drop和空结果。"
    ],
    "terms": [
      {
        "term": "data.frame / column-oriented records",
        "explanation": "数据框由等长列组成，行表示记录；不同列可有不同类型，$提取一列向量。"
      },
      {
        "term": "drop=FALSE / shape preservation",
        "explanation": "子集默认可能简化维度，drop=FALSE要求保持数据框形状，适合后续仍依赖列名或表接口的代码。"
      }
    ]
  },
  {
    "overview": "if用于一个确定的标量条件，ifelse对逻辑向量逐元素选择结果。条件缺失会产生NA，结果类型可能因分支内容发生提升。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "先比较c(50,80)>=60得到FALSE、TRUE，ifelse分别选择retry、pass；cat以逗号输出。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "cat 输出换行结束当前结果行，不额外生成一个统计观测值；最终向量的长度与显示行数需要分开理解。"
      }
    ],
    "variations": [
      {
        "title": "为缺失分数指定标签",
        "code": "score <- c(50,80,NA)\nlabel <- ifelse(is.na(score), \"missing\", ifelse(score>=60,\"pass\",\"retry\"))\ncat(label,sep=\",\")\ncat(\"\\n\")",
        "explanation": "外层条件先给缺失值一个明确分类，只有非缺失的分数进入内层通过判断，避免 NA 在比较中继续传播。",
        "expected": "retry,pass,missing",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "score包含不通过50、通过80和缺失NA三种状态。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "外层ifelse先按is.na标出missing，其余位置使用内层>=60选择pass/retry；缺失策略在分类规则中显式定义。"
          },
          {
            "from": 3,
            "to": 4,
            "explanation": "cat按逗号输出三个标签，再独立换行；ifelse生成标签但不修改score原数据。"
          }
        ]
      }
    ],
    "trace": [
      "50>=60为FALSE，第一项选择retry。",
      "80>=60为TRUE，第二项选择pass，输出retry,pass。"
    ],
    "theory": [
      "ifelse返回形状随test决定的向量，不适合把有副作用的复杂流程当作普通if分支替代。",
      "if的条件必须是长度1且非NA的逻辑值；向量条件应先明确all、any或逐元素策略。"
    ],
    "terms": [
      {
        "term": "ifelse / vectorized selection",
        "explanation": "ifelse按test每个位置选yes或no，返回形状与test相关的向量；条件NA通常产生NA，不是自动判失败。"
      },
      {
        "term": "if / scalar control flow",
        "explanation": "if要求长度1、非NA的条件，适合控制整个计算流程；all或any可把向量命题归约为一个条件。"
      }
    ]
  },
  {
    "overview": "函数把分析策略封装成可测试单元，先处理空输入，再执行统计。R默认返回最后求值表达式，return可提前结束函数。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "定义average并绑定到名称；函数体尚未对数据求值。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "若length(x)==0就return(0)，提前结束，避免mean(numeric(0))产生NaN。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "非空路径最后求值mean(x)，该值自动作为返回结果。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "右花括号结束函数体定义；函数尚未因为被定义就运行，实际调用时才会读取参数并执行其中的控制流。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "调用average(c(2,4))得到3，cat不加额外空格地输出。"
      }
    ],
    "variations": [
      {
        "title": "明确缺失数据策略",
        "code": "average <- function(x) {\n  valid <- x[!is.na(x)]\n  if (length(valid)==0) return(NA_real_)\n  mean(valid)\n}\ncat(average(c(2,NA,4)), \"\\n\", is.na(average(c(NA_real_))), \"\\n\", sep=\"\")",
        "explanation": "变体选择忽略部分缺失、全缺失保留NA；这与原课空输入返回0是不同的业务约定。",
        "expected": "3\nTRUE",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "声明average函数，参数x由每次实际调用绑定，定义时没有执行数据处理。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "逻辑索引!is.na(x)选取有效观测，并保存为局部向量valid。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "有效长度0时提前返回double缺失NA_real_，既处理空输入，也处理全缺失输入。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "其余路径对valid求mean作为最后表达式返回；右花括号结束函数，结果不自动变成控制台输出。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "首个调用忽略一个NA得到3，第二个全缺失调用返回NA，is.na检测为TRUE；cat依次输出。"
          }
        ]
      }
    ],
    "trace": [
      "传入向量长度2，因此不执行return(0)。",
      "mean计算(2+4)/2=3，作为最后表达式返回并输出。"
    ],
    "theory": [
      "空集均值没有普遍唯一的业务值；返回0、NA或抛错应写进函数契约。",
      "函数拥有局部环境，R使用词法作用域查找自由变量；减少隐式外部依赖有助于可重复分析。"
    ],
    "terms": [
      {
        "term": "function environment / lexical scope",
        "explanation": "函数调用有局部环境，局部赋值不会普通地改写调用方变量；自由变量按词法作用域查找，隐式依赖应保持可控。"
      },
      {
        "term": "return / final expression",
        "explanation": "return可提前结束函数，未写return时最后求值表达式成为返回值；这与是否执行cat输出无关。"
      }
    ]
  },
  {
    "overview": "可能为空的向量应使用seq_along生成位置序列，或直接遍历值。1:length(x)在长度0时反而产生1、0，容易让空输入执行错误循环。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "numeric(0)建立长度0的double向量，不包含数值0。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "seq_along(x)生成integer(0)，其长度为0，因此输出0。"
      }
    ],
    "variations": [
      {
        "title": "统一处理空与非空循环",
        "code": "total <- function(x) {\n  result <- 0\n  for (i in seq_along(x)) result <- result + x[i]\n  result\n}\ncat(total(numeric(0)), \"\\n\", total(c(2,4)), \"\\n\", sep=\"\")",
        "explanation": "空输入不进入循环，保持累积初值0；非空输入按安全索引逐项累加。",
        "expected": "0\n6",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "声明total函数接受数值向量，后面的局部result不会跨调用共享。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "每次调用先设result=0，明确零元素时的累积值。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "seq_along空时不执行for；对c(2,4)依次i=1、2，累计2再6。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "最后表达式result返回计算值，花括号结束函数定义。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "分别传入numeric(0)和c(2,4)，cat展示空集总和0与普通总和6。"
          }
        ]
      }
    ],
    "trace": [
      "x没有元素，所以seq_along不会产生任何索引。",
      "length(integer(0))为0，cat输出0；没有读取不存在的x[1]。"
    ],
    "theory": [
      "空集合是常见合法边界，循环应维护“处理零个元素”的明确结果。",
      "seq_len(n)适合已知计数，seq_along(x)适合已有对象；两者都可安全表示长度0。"
    ],
    "terms": [
      {
        "term": "seq_along / safe index sequence",
        "explanation": "seq_along(x)生成1到length(x)的合法索引，空对象时返回integer(0)；1:length(x)在空时产生1:0。"
      },
      {
        "term": "loop invariant / accumulated prefix",
        "explanation": "累积循环可保持“result为已处理前缀的总和”这一不变量，初始化0使空输入也有明确结果。"
      }
    ]
  },
  {
    "overview": "apply家族把函数应用到多个成员；vapply额外指定每次结果的类型和长度。类型契约能在统计流程中尽早发现意外结构变化。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "values是包含c(1,2)与c(3,4)两个成员的列表。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "vapply对每个成员调用sum；numeric(1)要求每次产生一个double兼容数值，得到c(3,7)，cat用逗号展示。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "cat 输出一个换行符完成结果展示，前面的向量计算已经结束；换行不会追加一个额外的数据元素。"
      }
    ],
    "variations": [
      {
        "title": "为每组返回固定两项统计",
        "code": "values <- list(a=c(1,2),b=c(3,4))\nr <- vapply(values,function(x) c(total=sum(x),count=length(x)),numeric(2))\ncat(r[\"total\",],sep=\",\")\ncat(\"\\n\")\ncat(r[\"count\",],sep=\",\")\ncat(\"\\n\")",
        "explanation": "约定每次返回长度2，结果简化为两行矩阵；名称方便选择总和或计数。",
        "expected": "3,7\n2,2",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "values是命名列表，a包含1、2，b包含3、4。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "回调为每个成员返回sum与length两项；numeric(2)限制长度和数值类型，vapply按列组合为2×2矩阵。"
          },
          {
            "from": 3,
            "to": 4,
            "explanation": "r[\"total\",]读取total这一行的两组值3、7，逗号输出后换行。"
          },
          {
            "from": 5,
            "to": 6,
            "explanation": "r[\"count\",]读取各组数量2、2；相同长度契约让统计结果结构稳定。"
          }
        ]
      }
    ],
    "trace": [
      "第一次回调sum(c(1,2))返回3，符合长度1的数值契约。",
      "第二次返回7，vapply组合成数值向量，输出3,7。"
    ],
    "theory": [
      "sapply可能随数据形状简化成不同类型，vapply更适合需要稳定输出契约的函数。",
      "apply家族并不自动意味着并行；性能和内存仍取决于回调、数据结构及分配。"
    ],
    "terms": [
      {
        "term": "vapply / checked return prototype",
        "explanation": "vapply要求回调返回与FUN.VALUE兼容的类型和长度，可防止结果随输入形状意外变化；numeric(2)约定两项数值。"
      },
      {
        "term": "named vector / dimension labels",
        "explanation": "回调返回c(total=...,count=...)命名向量，简化后的矩阵可按行名读取，避免依赖未说明的位置含义。"
      }
    ]
  },
  {
    "overview": "aggregate按分组字段对数值列执行统计。公式左侧是待聚合变量，右侧是分组变量；分析前确认分组层级和缺失处理。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "建立包含三行记录的数据框：a 组的 value 为 1、3，b 组为 5；分组列与数值列逐行对应，后续按组聚合。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "公式value~group要求按group分组，再对value调用mean，结果为a/2、b/5。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "r$value提取聚合后的均值列，输出2、5，以逗号分隔。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "cat 结束当前输出行，只追加换行符；前面的分组或连接结果仍保持原有内容，不会因此重新计算。"
      }
    ],
    "variations": [
      {
        "title": "明确统计函数与结果顺序",
        "code": "d <- data.frame(group=c(\"a\",\"a\",\"b\"),value=c(1,3,5))\nr <- aggregate(value~group,d,sum)\nr <- r[order(r$group),]\ncat(paste(r$group,r$value,sep=\":\"),sep=\",\")\ncat(\"\\n\")",
        "explanation": "改用sum统计组总量，并显式按组键排序后连同标签展示。",
        "expected": "a:4,b:5",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "数据框按行建立a/1、a/3、b/5，a组拥有两个观测，b组只有一个，聚合应按组键而非位置进行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "aggregate把mean替换为sum，得到a组4、b组5，公式明确数值与分组角色。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "order(r$group)生成按组名排序的行索引，再同步重排整张结果表。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "paste用冒号把同一行组名与总和组合，cat用逗号连接各组，输出a:4,b:5。"
          }
        ]
      }
    ],
    "trace": [
      "a组把1与3合并，均值为2；b组只有5，均值为5。",
      "聚合结果两行，提取value列得到c(2,5)。"
    ],
    "theory": [
      "公式方法会按na.action处理缺失，默认行为可能排除相关行；应验证有效样本数。",
      "不同组样本量不等时，组均值再简单平均不等于整体均值；合并统计应保存计数或权重。"
    ],
    "terms": [
      {
        "term": "aggregate / grouped reduction",
        "explanation": "aggregate按公式右侧键对左侧数值应用FUN，value~group表示每个group分别统计value；缺失处理取决于方法及na.action。"
      },
      {
        "term": "group summary / population size",
        "explanation": "分组总和与分组均值不同；组均值再平均时若样本数不等必须考虑权重，不能当作整体均值。"
      }
    ]
  },
  {
    "overview": "order返回排序置换索引，sort返回值。对整张表排序时先算索引再同步重排行，避免各列单独排序破坏记录对应关系。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "x 依次保存 30、10、20，因此值 30、10、20 的原始位置分别是 1、2、3，供 order 返回排序索引。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "升序应先取位置2，再位置3，最后位置1，order返回c(2,3,1)。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "输出换行结束排序索引这一行；order 返回的是位置序列，不能因为排版完成就把它视为已排序的原值。"
      }
    ],
    "variations": [
      {
        "title": "用同一索引重排关联字段",
        "code": "name <- c(\"A\",\"B\",\"C\")\nscore <- c(30,10,20)\ni <- order(score,name)\ncat(name[i],sep=\",\")\ncat(\"\\n\")\ncat(score[i],sep=\",\")\ncat(\"\\n\")",
        "explanation": "共同索引保持姓名与分数配对；第二排序键name明确同分时的次序。",
        "expected": "B,C,A\n10,20,30",
        "walkthrough": [
          {
            "from": 1,
            "to": 2,
            "explanation": "name与score按位置关联为A/30、B/10、C/20，不能单独打乱一列。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "order依次使用分数和姓名生成索引2、3、1；本例无同分，第二键作为明确兜底。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "name[i]按同一置换得到B、C、A，输出并换行。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "score[i]对应10、20、30，保持姓名和分数仍配对。"
          }
        ]
      }
    ],
    "trace": [
      "最小值10原位置2，因此返回索引首项2。",
      "接下来20在位置3，30在位置1，输出2,3,1。"
    ],
    "theory": [
      "稳定报表需要明确并列值排序键；仅凭某次实现的默认稳定性不够表达业务顺序。",
      "NA的位置可通过na.last控制；统计缺失值与排序缺失值应采用一致的解释策略。"
    ],
    "terms": [
      {
        "term": "order / permutation index",
        "explanation": "order返回按排序键重排所需的原位置，sort返回排序后的值；关联字段应共享同一个索引，保持记录配对。"
      },
      {
        "term": "secondary key / deterministic ties",
        "explanation": "order(score,name)先按score排序，同分时用name排序；完整排序键使报表并列行为明确。"
      }
    ]
  },
  {
    "overview": "merge按指定键连接两份数据框，而非按当前行号拼接。重复键会产生匹配组合；连接之前检查唯一性和未匹配记录，才能判断结果行数。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "数据框 a 按 id=1、2 分别记录 Ada、Lin；姓名与 id 通过行保持关联，而不是独立的无序列表。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "b 故意按 id=2、1 分别记录分数 90、80，行顺序与 a 不同，说明连接必须依据键值而非直接按位置拼接。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "merge按id匹配并默认排序键，得到id1/Ada/80和id2/Lin/90。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "r$score依结果顺序为80、90，cat输出80,90。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "cat 结束当前输出行，只追加换行符；前面的分组或连接结果仍保持原有内容，不会因此重新计算。"
      }
    ],
    "variations": [
      {
        "title": "左连接保留未匹配记录",
        "code": "a <- data.frame(id=c(1,2),name=c(\"Ada\",\"Lin\"))\nb <- data.frame(id=2,score=90)\nr <- merge(a,b,by=\"id\",all.x=TRUE,sort=TRUE)\ncat(r$name,sep=\",\")\ncat(\"\\n\")\ncat(is.na(r$score),sep=\",\")\ncat(\"\\n\")",
        "explanation": "all.x保留a两行；Ada没有分数匹配，生成NA而非删除这行。",
        "expected": "Ada,Lin\nTRUE,FALSE",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "左表有id1/Ada与id2/Lin，两条都必须保留。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "右表只有id2对应score90，id1刻意缺少匹配。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "merge按id连接，all.x=TRUE留下id1并以NA补score，sort=TRUE把id1排前。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "输出r$name为Ada、Lin，确认无匹配的Ada未丢失。"
          },
          {
            "from": 6,
            "to": 7,
            "explanation": "is.na(r$score)为TRUE、FALSE，展示缺失是补齐状态而非真实零分。"
          }
        ]
      }
    ],
    "trace": [
      "id1在b的第二行找到80，id2在b的第一行找到90。",
      "merge结果按id排列，输出80,90；它没有按原行号错误配对。"
    ],
    "theory": [
      "两侧重复键可造成多对多行数扩张；重要连接应检查唯一性和结果基数。",
      "缺失键是否允许匹配需要明确规则；base R merge的NA匹配行为与常见SQL NULL连接语义不同。"
    ],
    "terms": [
      {
        "term": "merge / keyed join",
        "explanation": "merge按by指定的键组合行，默认内连接且默认排序键；重复键可能扩展为多对多组合。"
      },
      {
        "term": "all.x=TRUE / left preservation",
        "explanation": "该参数保留全部左表记录，右表缺失匹配用NA补齐；sort=TRUE明确按连接键排序。"
      }
    ]
  },
  {
    "overview": "CSV包含引用、分隔符与类型推断规则，应使用解析器而非直接split。读入后检查列类型和缺失标记，统计前确保数值列可用于计算。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "read.csv从text字符串解析表头name、amount及两行记录；stringsAsFactors=FALSE要求文本列不自动转因子，amount推断为数值列。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "从读取的数据框提取 amount 列得到数值 3、7，sum 汇总为 10；cat 输出结果时不包含字段名或表头。"
      }
    ],
    "variations": [
      {
        "title": "正确解析带逗号的引用字段",
        "code": "raw <- 'name,amount\\n\"pen, blue\",3\\nbook,7'\nd <- read.csv(text=raw,stringsAsFactors=FALSE,colClasses=c(\"character\",\"numeric\"))\ncat(d$name[1], \"\\n\", sum(d$amount), \"\\n\", sep=\"\")",
        "explanation": "引用字段中的逗号属于名称内容，解析器保持其为一个字段；colClasses明确列契约。",
        "expected": "pen, blue\n10",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "raw包含表头和两条数据，第一条name用双引号包围pen, blue，因此内部逗号不是列分隔。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "text参数读取内存字符串，指定第一列character、第二列numeric；解析后每行仍是两列。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "d$name[1]取得完整名称pen, blue，sum对amount的3和7求和10；验证解析与计算两部分。"
          }
        ]
      }
    ],
    "trace": [
      "表头建立两列，后续两行amount分别解析成3与7。",
      "sum(d$amount)求值为10，不把CSV原文本直接当数字。"
    ],
    "theory": [
      "类型推断可能因一条坏记录把整列变成字符；生产导入应验证类型并报告失败行。",
      "空串、NA文本和缺失字段的规则要明确；na.strings与编码配置会影响最终分析数据。"
    ],
    "terms": [
      {
        "term": "read.csv / quoted-field parser",
        "explanation": "read.csv支持CSV引用字段，逗号在双引号内可作为字段内容；普通字符串split不能正确实现这些规则。"
      },
      {
        "term": "colClasses / declared import types",
        "explanation": "colClasses按列指定目标类型，减少类型推断漂移；不合法数值仍需报错或清洗，stringsAsFactors=FALSE保留字符列。"
      }
    ]
  },
  {
    "overview": "write.csv把数据框序列化为CSV；row.names=FALSE避免额外索引列。读回验证应检查字段与数值，而不只检查文件存在。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "建立仅有 value 一列的数据框，两行数值分别为 2 和 4；后面的 CSV 往返应保留这两个业务观测值。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "在当前工作目录写lesson-data.csv，默认覆盖，row.names=FALSE禁止输出额外行名列。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "read.csv 读取刚写入的 CSV 文件，依据表头恢复 value 列，并将两行内容解析到新的数据框 r。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "通过 r$value 提取从文件恢复的两行数值，sum 计算 2+4=6 后输出；这验证读取结果可以继续参与数值运算。"
      }
    ],
    "variations": [
      {
        "title": "用临时路径并验证列结构",
        "code": "path <- tempfile(fileext=\".csv\")\nd <- data.frame(value=c(2,4))\nwrite.csv(d,path,row.names=FALSE)\nr <- read.csv(path)\nstopifnot(identical(names(r),\"value\"),nrow(r)==2)\ncat(sum(r$value),\"\\n\",sep=\"\")",
        "explanation": "临时文件不覆盖命名教材文件；显式验证只有value列且有两行，再检查总和。",
        "expected": "6",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "tempfile(fileext=\".csv\")生成带CSV后缀的临时路径，path只是字符串。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "建立名为value的单列数据框，按行存放2和4；后续验证导出时没有意外增加行名字段。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "write.csv写到临时路径，row.names=FALSE使表头只有value。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "read.csv从同一路径读回为数据框，准备验证导出契约。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "identical严格检查列名恰为value，nrow检查2条记录；stopifnot任一失败会中止成功路径。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "sum对实际读回的value列求和2+4=6，再输出；前面的结构断言一起验证了内容而非仅确认文件存在。"
          }
        ]
      }
    ],
    "trace": [
      "导出文件有表头value与两行数据，没有额外的行号字段。",
      "重新导入得到2、4，求和6，验证了这组数据的往返。"
    ],
    "theory": [
      "CSV不保存所有R类型元数据，例如时区、因子水平和某些精度，需要交换格式契约。",
      "文件路径、编码和错误处理会影响可重复性；重要结果应记录来源与参数，而不是只留输出文件。"
    ],
    "terms": [
      {
        "term": "row.names=FALSE / export schema",
        "explanation": "write.csv默认可能写出行名列，显式FALSE避免交换文件多出意外字段；CSV仍不能保存全部R类型元数据。"
      },
      {
        "term": "tempfile / isolated output path",
        "explanation": "tempfile生成临时路径名而不自动写入文件，write.csv随后创建内容；临时路径减少覆盖已有命名文件的风险。"
      }
    ]
  },
  {
    "overview": "均值聚合所有数值，中位数取排序中心，标准差描述离散程度。异常值会以不同方式影响它们，分析应根据分布与目标共同选择统计量。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "x 保存 1、2 和明显较大的 30，使用这个固定样本比较均值与中位数对极端观测值的不同反应。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "均值为33/3=11；排序后的中间值为2，median返回2，两者依次输出。"
      }
    ],
    "variations": [
      {
        "title": "计算样本标准差",
        "code": "x <- c(1,2,3)\ncat(mean(x), \"\\n\", median(x), \"\\n\", sd(x), \"\\n\", sep=\"\")",
        "explanation": "对称数据均值与中位数同为2；sd按样本公式除以n-1，结果为1。",
        "expected": "2\n2\n1",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "x=(1,2,3)是以2为中心的对称数据，总和6、样本量3。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "mean=2、median=2；离均差平方为1、0、1，总和2除以n-1=2再开方得到sd=1，三项依次输出。"
          }
        ]
      }
    ],
    "trace": [
      "加入30后总和33，均值被拉到11。",
      "排序仍是1、2、30，中间位置为2，所以中位数保持2。"
    ],
    "theory": [
      "sd使用样本标准差，只有一个有效观测时返回NA；有效样本量必须纳入解释。",
      "稳健性不代表中位数总是更合适；目标若是总量分摊或期望值，均值仍有明确意义。"
    ],
    "terms": [
      {
        "term": "mean and median / central tendency",
        "explanation": "mean是总和除数量，median是排序中心位置的统计量；极端值对前者通常更敏感，选择取决于分析目标。"
      },
      {
        "term": "sd / sample standard deviation",
        "explanation": "sd以n-1为分母估计样本标准差，长度不足或缺失需明确处理；离散程度与中心位置是不同信息。"
      }
    ]
  },
  {
    "overview": "绘图写入当前图形设备；脚本输出文件应显式打开和关闭设备。plot指定数据与显示形式，设备关闭才能完成文件内容写入。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "打开lesson-plot.pdf作为当前PDF设备，随后图形命令写入该文件而不是交互窗口。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "x=1、2、3对应y=2、4、6；type=\"b\"同时画点和连接线，xlab、ylab设置坐标轴标签。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "dev.off关闭当前文件设备，invisible抑制其返回设备状态的自动打印。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "只有绘图与关闭执行完成后，cat才输出plot saved。"
      }
    ],
    "variations": [
      {
        "title": "在函数中保证关闭设备",
        "code": "save_plot <- function(path) {\n  pdf(path)\n  on.exit(dev.off(),add=TRUE)\n  plot(c(1,2,3),c(1,4,9),type=\"b\",xlab=\"x\",ylab=\"x squared\")\n}\nsave_plot(tempfile(fileext=\".pdf\"))\ncat(\"plot saved\\n\")",
        "explanation": "on.exit在函数退出时关闭设备，也覆盖plot报错路径；曲线改为平方关系，文件写入临时路径。",
        "expected": "plot saved",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "save_plot声明path参数，把设备生命周期限制在函数调用内。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "pdf(path)打开目标文件设备，后续plot默认写入它。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "立即注册on.exit(dev.off(),add=TRUE)，保证稍后绘图失败也尝试关闭设备。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "plot对应x=1、2、3与y=1、4、9，type=\"b\"同时显示点和线，轴标签明确平方关系。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "函数结束触发注册清理，dev.off完成文件；不同于只在正常末尾手动关闭。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "以临时PDF路径调用函数，写图不会覆盖教材固定文件。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "调用成功返回后才输出plot saved，图像数据本身不在标准输出中。"
          }
        ]
      }
    ],
    "trace": [
      "pdf打开设备后，plot把三点(1,2)、(2,4)、(3,6)写入该设备。",
      "dev.off完成文件，随后终端输出plot saved；图形本身不会出现在标准输出文字中。"
    ],
    "theory": [
      "设备是需要管理的外部资源；异常路径没有关闭会造成文件未完成或后续图误写入同一设备。",
      "图像生成成功不保证分析结论正确；比例、坐标范围和标签都需要视觉检查与数据验证。"
    ],
    "terms": [
      {
        "term": "graphics device / output target",
        "explanation": "pdf打开文件图形设备，plot向当前设备写图而非返回图像文件；dev.off关闭设备以完成输出。"
      },
      {
        "term": "on.exit / function cleanup",
        "explanation": "在函数内部注册退出时执行的表达式，正常返回或错误退出均触发；add=TRUE追加清理而不覆盖已有清理动作。"
      }
    ]
  },
  {
    "overview": "lm按公式估计线性关系，coef提取模型参数。检查系数之外，还应理解数据范围、残差和假设；拟合优度不能代替因果识别。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "建立x=1到4、y=3、5、7、9的数据，恰好符合y=1+2x。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "lm(y ~ x, d) 用数据框 d 中的 x 解释 y，拟合默认包含截距的一元线性模型；公式左侧是响应变量。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "coef取截距和斜率，unname去名称，round消除微小浮点误差，cat输出1、2。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "cat 输出换行结束模型系数的展示；系数已经由 coef 提取和舍入，这一行不再参与拟合或改变模型。"
      }
    ],
    "variations": [
      {
        "title": "用拟合模型预测",
        "code": "d <- data.frame(x=1:4,y=c(3,5,7,9))\nfit <- lm(y~x,d)\np <- predict(fit,newdata=data.frame(x=c(2,5)))\ncat(round(unname(p)),sep=\",\")\ncat(\"\\n\")",
        "explanation": "x=2为训练范围内预测，x=5为范围外外推；即使本例直线得到5、11，外推仍需额外谨慎。",
        "expected": "5,11",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "训练数据x=1到4，对应y=3、5、7、9，恰好满足y=1+2x；后续可对照范围内与外推预测。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "lm(y~x,d)估计截距1和斜率2，fit保存模型对象。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "newdata必须有名为x的列，x=2预测5，x=5预测11；后者超出训练范围。"
          },
          {
            "from": 4,
            "to": 5,
            "explanation": "unname去预测结果名称，round移除微小浮点误差，cat输出5,11并换行；格式处理不改善外推可信度。"
          }
        ]
      }
    ],
    "trace": [
      "四个点每增加1个x，y增加2，所以拟合斜率为2。",
      "代入任一点得到截距1，coef按截距、斜率顺序输出1,2。"
    ],
    "theory": [
      "最小二乘估计使残差平方和最小；残差诊断用于检查模型遗漏、异方差等问题。",
      "观察数据的线性关系可能由混杂变量产生；因果结论依赖研究设计与识别假设。"
    ],
    "terms": [
      {
        "term": "lm / linear model formula",
        "explanation": "lm(y~x,data)默认带截距，最小化残差平方和估计参数；拟合关系不自动具有因果含义。"
      },
      {
        "term": "predict / newdata contract",
        "explanation": "predict使用已拟合模型对newdata计算结果，列名必须符合公式；范围外外推需要额外假设。"
      }
    ]
  },
  {
    "overview": "stop明确拒绝无法继续的输入，tryCatch在能恢复或转换错误的层处理。处理器可以返回替代值，但不应把所有错误静默变成成功。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "tryCatch执行表达式时stop抛出bad input错误，error处理函数接收条件对象e并返回字符invalid，绑定给r。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "cat输出处理器的返回值invalid并换行，原失败计算没有继续执行。"
      }
    ],
    "variations": [
      {
        "title": "校验有效输入并保留错误信息",
        "code": "positive <- function(x) {\n  if (length(x)!=1 || is.na(x) || x<0) stop(\"one nonnegative value required\")\n  sqrt(x)\n}\nr <- tryCatch(positive(-1),error=function(e) paste(\"invalid:\",conditionMessage(e)))\ncat(r,\"\\n\",sep=\"\")",
        "explanation": "在sqrt前拒绝负值，并把具体约束反馈给调用者；短路||先检查长度再读取标量条件。",
        "expected": "invalid: one nonnegative value required",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "positive声明一个接受输入x的函数，后续先验证再开平方。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "||从左到右短路：先要求长度1，才检查is.na和x<0；任一无效就stop并给出具体约束。"
          },
          {
            "from": 3,
            "to": 4,
            "explanation": "验证通过时sqrt(x)是最后表达式返回值；结束函数体，不把负数留给sqrt产生NaN警告。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "调用positive(-1)触发stop，error处理器用conditionMessage提取原因，再paste加invalid:前缀。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "cat输出处理器返回的明确反馈；它没有产生合法平方根或修改-1。"
          }
        ]
      }
    ],
    "trace": [
      "stop中断正常路径，控制权转入error处理器。",
      "处理器返回invalid，tryCatch以该字符串结束，r被赋值后输出。"
    ],
    "theory": [
      "错误、警告与普通返回值是不同机制；捕获error不会自动消除所有warning或修复数据。",
      "异常边界应保留足够诊断信息；不区分输入错误与内部程序错误会让缺陷难以发现。"
    ],
    "terms": [
      {
        "term": "stop / explicit invalid input",
        "explanation": "stop抛出错误条件并中断当前正常路径；适合在统计前拒绝无法接受的长度、缺失或范围。"
      },
      {
        "term": "tryCatch and conditionMessage / boundary feedback",
        "explanation": "tryCatch的error函数可接收错误对象并返回替代结果，conditionMessage提取消息；错误处理不自动修复原数据。"
      }
    ]
  },
  {
    "overview": "可重复分析需要明确数据、参数和函数策略，并用stopifnot验证关键行为。测试应覆盖空输入与普通输入，还要逐步加入缺失和类型边界。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "定义average：length为0返回0，否则mean；这条条件表达式也成为函数返回值。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "stopifnot分别检查空向量结果0与c(2,4)均值3；任一失败立即抛错。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "只有两个检查都通过才输出2 tests passed。"
      }
    ],
    "variations": [
      {
        "title": "扩展边界测试",
        "code": "average <- function(x) if(length(x)==0) 0 else mean(x)\nstopifnot(average(numeric(0))==0,average(c(2,4))==3,average(7)==7,average(c(-2,2))==0)\ncat(\"4 tests passed\\n\")",
        "explanation": "增加单观测与正负抵消场景，全部用固定输入获得确定结果。",
        "expected": "4 tests passed",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "定义空输入返回0、非空调用mean的平均值策略，所有测试复用同一个函数。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "四个断言分别检查空集、普通均值、单值7和正负抵消；任一失败会中断，不输出成功。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "只有四项均为TRUE才显示4 tests passed；这反映已执行用例，而不声称覆盖所有数值边界。"
          }
        ]
      }
    ],
    "trace": [
      "空向量走if真分支返回0，首项检查通过。",
      "c(2,4)走mean分支得到3，第二项通过，才显示成功消息。"
    ],
    "theory": [
      "使用随机数的分析还需记录set.seed、R版本和依赖版本；固定种子不能替代固定数据处理流程。",
      "一般浮点结果可用isTRUE(all.equal(actual,expected))等容差判断；本课整数均值可精确表示。"
    ],
    "terms": [
      {
        "term": "reproducibility / recorded conditions",
        "explanation": "可重复分析需要固定数据、参数、执行环境；随机过程还需记录种子，单独设置种子无法修复流程和版本漂移。"
      },
      {
        "term": "stopifnot / result assertion",
        "explanation": "stopifnot对所有逻辑条件要求TRUE，失败立即抛错；成功信息必须在检查之后，不能只根据程序启动判断正确。"
      }
    ]
  }
];

export default guides;

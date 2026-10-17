import type { TopicGuide } from "../types";

const guides: TopicGuide[] = [
  {
    "overview": "SELECT 描述结果列，每个表达式生成一列；常量查询不需要 FROM。SQLite 命令行默认以竖线分隔多列，本路线据此展示预期结果。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "字符串常量表达式生成一行一列，值为 Hello, SQL!；分号结束语句，单引号属于 SQL 字符串语法，不进入结果。"
      }
    ],
    "variations": [
      {
        "title": "多列常量与表达式",
        "code": "SELECT 'Hello' AS greeting, 2+3 AS total;",
        "explanation": "同一行生成文本和计算值两列；AS 给结果列命名，但不会把表达式结果变成其他类型或额外插入表记录。",
        "expected": "Hello|5",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "两个SELECT表达式分别是字符串Hello和数值2+3=5；AS把列命名为greeting与total，产生一行两列而不是两行。"
          }
        ]
      }
    ],
    "trace": [
      "没有 FROM，因此无需读取表，直接求值字符串常量。",
      "结果集有一行一列，客户端显示 Hello, SQL!。"
    ],
    "theory": [
      "SQL 是声明式语言：语句描述结果，优化器选择物理执行方式，不是逐行打印指令。",
      "结果列名与数据显示方式不同；命令行是否显示表头由客户端配置决定，不改变结果数据。"
    ],
    "terms": [
      {
        "term": "SELECT / projection",
        "explanation": "SELECT表达每个结果列的值，可以查询常量而无需FROM；一条语句返回结果集，由客户端决定如何展示。"
      },
      {
        "term": "AS / result alias",
        "explanation": "AS给结果列指定别名，帮助消费者理解列含义；它只影响当前结果元数据，不修改表结构。"
      }
    ]
  },
  {
    "overview": "先定义数据结构和约束，再写入记录，最后通过查询验证。SQLite 普通表使用类型亲和性；强约束需要 NOT NULL、CHECK 或适用版本的 STRICT 表。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "COUNT(*) 统计 items 全部行；逻辑上先从表取得三行，再把整组聚合成单个计数 3。"
      }
    ],
    "variations": [
      {
        "title": "增加明确的数量约束",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nCREATE TABLE counts(qty INTEGER NOT NULL CHECK(qty>=0));\nINSERT INTO counts(qty) VALUES(0),(2);\nSELECT COUNT(*),SUM(qty) FROM counts;",
        "explanation": "新增独立教学表，显式禁止缺失和负数；合法零可以写入。",
        "expected": "2|2",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "新建counts表，qty必须非NULL并满足非负约束；INTEGER提供数值亲和性，不代替范围规则。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "明确指定qty列后插入0和2两行，0符合非负约束，没有被当作缺失。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "FROM counts读取两行，COUNT(*)得到2，SUM(qty)得到2；两个聚合列组合成一行。"
          }
        ]
      }
    ],
    "trace": [
      "建表后 items 为空，seed 插入三条主键不同的记录。",
      "COUNT(*) 每行计一次，最终只返回一行数字 3。"
    ],
    "theory": [
      "SQLite INTEGER PRIMARY KEY 在普通 rowid 表中有特殊语义，不等同于任意数据库的整数主键声明。",
      "应用校验提供反馈，数据库约束保护所有写入入口；两层职责不能互相替代。"
    ],
    "terms": [
      {
        "term": "type affinity / SQLite storage",
        "explanation": "SQLite普通表的INTEGER声明提供类型亲和性，而非自动拒绝所有其他类型；需要结合STRICT或CHECK实现所需约束。"
      },
      {
        "term": "CHECK / invariant",
        "explanation": "CHECK在写入时计算约束表达式；CHECK(qty>=0)限制数量非负，NOT NULL另行禁止缺失，因为NULL的CHECK结果本身不等同于false。"
      }
    ]
  },
  {
    "overview": "列投影控制输出接口，别名解释结果含义；WHERE 控制参与结果的行。明确列名比 SELECT * 更便于维护稳定的调用契约。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "逻辑上先 FROM items，再 WHERE id=1 保留 pen，最后 SELECT name 并将结果列标为 product；AS 没有重命名原表列。"
      }
    ],
    "variations": [
      {
        "title": "为计算列命名",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nSELECT name AS product,price*qty AS inventory_value FROM items WHERE id=2;",
        "explanation": "仍只选择第二条商品，同时计算库存价值 7×1；别名只影响结果列元数据。",
        "expected": "book|7",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "逻辑上FROM items后WHERE id=2保留book，再计算price*qty=7，投影名称与库存价值两列并赋结果别名；源表字段名保持不变。"
          }
        ]
      }
    ],
    "trace": [
      "WHERE 通过主键保留 id=1，其 name=pen。",
      "投影只输出 name，对应结果列名 product，数据值仍是 pen。"
    ],
    "theory": [
      "投影减少返回数据量，并避免表结构新增字段意外改变 API 结果。",
      "SELECT 的逻辑次序不等于源码书写次序；WHERE 通常不应依赖同层 SELECT 别名，以保持可移植性。"
    ],
    "terms": [
      {
        "term": "projection / output contract",
        "explanation": "投影选择需要的列和表达式，可避免SELECT *因表结构新增列而改变调用接口。"
      },
      {
        "term": "computed column / expression result",
        "explanation": "price*qty在查询时计算每行库存价值，AS只为结果命名，未建立持久化字段。"
      }
    ]
  },
  {
    "overview": "WHERE 在聚合前筛选单行，ORDER BY 决定最后显示顺序。范围筛选要明确包含边界，并考虑 NULL 不会自动满足普通比较。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "FROM 读取三行，WHERE price>=7 保留 book 与 bag；SELECT 取 name，ORDER BY id 升序使 book 在 bag 前。"
      }
    ],
    "variations": [
      {
        "title": "组合价格与库存条件",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nSELECT name FROM items WHERE price>=7 AND qty>0 ORDER BY id;",
        "explanation": "增加有库存条件，bag 的 qty=0 被排除；保留下界单价恰为7的 book。",
        "expected": "book",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "先读取items，price>=7保留book/bag，再由AND qty>0排除bag；投影book的名称，最后按id排序，只有一行。"
          }
        ]
      }
    ],
    "trace": [
      "pen 的 3>=7 为假；book 的 7>=7 为真；bag 的 20>=7 为真。",
      "保留行 id 为 2、3，按 id 排序后输出 book、bag。"
    ],
    "theory": [
      "WHERE 只保留条件结果为 TRUE 的行，FALSE 与 UNKNOWN 都被筛掉。",
      "包含或排除边界属于业务规则，测试应覆盖恰等于阈值以及阈值两侧的数据。"
    ],
    "terms": [
      {
        "term": "WHERE / pre-aggregation filter",
        "explanation": "WHERE在逻辑查询阶段筛选单行，只保留条件为TRUE的记录；FALSE和UNKNOWN都不会通过。"
      },
      {
        "term": "AND / combined predicate",
        "explanation": "AND要求多个条件同时成立；NULL参与比较时遵循三值逻辑，不会自动当成普通零。"
      }
    ]
  },
  {
    "overview": "结果顺序必须由 ORDER BY 声明；多个排序键依次打破并列。唯一次键可让分页、报表和重复运行得到可解释的稳定顺序。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "先读取商品并投影 name，再按 price 降序排序，价格相同时按 id 默认升序；本例价格20、7、3分别对应 bag、book、pen。"
      }
    ],
    "variations": [
      {
        "title": "增加同价商品观察次键",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nINSERT INTO items(id,name,price,qty) VALUES(4,'pencil',7,1);\nSELECT name FROM items ORDER BY price DESC,id;",
        "explanation": "book 和 pencil 同价7，id=2 先于 id=4；排序规则仍能唯一确定顺序。",
        "expected": "bag\nbook\npencil\npen",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "新增id=4、价格7的pencil，故意制造与book相同的首排序键。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "ORDER BY先按price降序，bag最高；两条价格7的行按id升序排列book在前、pencil在后，再是pen。"
          }
        ]
      }
    ],
    "trace": [
      "按价格降序，20 排第一，7 第二，3 第三。",
      "SELECT 输出对应名称 bag、book、pen；seed 的插入顺序不决定此排序。"
    ],
    "theory": [
      "没有 ORDER BY 的结果顺序不受保证，即使当前查询看起来总按主键排列。",
      "稳定排序可降低分页重复或遗漏，但并发数据变化仍需快照或游标策略。"
    ],
    "terms": [
      {
        "term": "ORDER BY / declared result order",
        "explanation": "只有ORDER BY声明查询结果顺序，不能依赖主键、插入顺序或当前索引访问方式。"
      },
      {
        "term": "tie-breaker / unique secondary key",
        "explanation": "价格相同时使用id作为次排序键，才能为重复运行和分页提供完整确定的顺序。"
      }
    ]
  },
  {
    "overview": "LIMIT 限制条数，OFFSET 跳过已排序结果的指定行数。小型分页便于理解；大数据可考虑基于唯一排序键的游标分页。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "逻辑上 FROM 后投影名称，按 id 升序得到 pen、book、bag；OFFSET 1 跳过 pen，LIMIT 1 返回 book。"
      }
    ],
    "variations": [
      {
        "title": "使用主键游标取下一页",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nSELECT id,name FROM items WHERE id>1 ORDER BY id LIMIT 2;",
        "explanation": "以已见主键1作为游标，取后面两行；无需表示要跳过多少行。",
        "expected": "2|book\n3|bag",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "FROM后WHERE id>1限定游标之后的候选行，ORDER BY id确定顺序，最后LIMIT 2取id=2和3；结果投影id与name两列。"
          }
        ]
      }
    ],
    "trace": [
      "按价格升序得到 id=1、2、3，因为对应价格依次为 3、7、20。",
      "跳过一行后剩 id=2、3，只取第一行，因此结果为 book。"
    ],
    "theory": [
      "OFFSET 基于结果位置而不是主键值；OFFSET 1 不等于 WHERE id>1 的一般语义。",
      "大偏移量往往需要扫描或跳过很多记录；游标分页要求完整记录排序键并处理并列值。"
    ],
    "terms": [
      {
        "term": "LIMIT and OFFSET / positional page",
        "explanation": "LIMIT限制最终结果数，OFFSET跳过排序结果中的行数；它们基于结果位置，不是主键数值。"
      },
      {
        "term": "keyset pagination / cursor",
        "explanation": "以已见排序键作为WHERE边界再LIMIT可避免大OFFSET；必须保留完整排序键并处理并列和并发变化。"
      }
    ]
  },
  {
    "overview": "NULL 表示未知或缺失，比较结果可能是第三种逻辑值 UNKNOWN。判断缺失使用 IS NULL；不能把客户端显示的空白误认为空字符串。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "NULL IS NULL 得到 SQLite 真值1；NULL = NULL 结果仍是 NULL。默认命令行把 NULL 显示为空，因此两列显示为 1|。"
      }
    ],
    "variations": [
      {
        "title": "把三值结果显示清楚",
        "code": "SELECT NULL IS NOT NULL,COALESCE(CAST(NULL=NULL AS TEXT),'unknown'),'' IS NULL;",
        "explanation": "COALESCE 将未知比较转换成可见标签，同时证明空字符串不是 NULL。",
        "expected": "0|unknown|0",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "首列NULL IS NOT NULL为0；第二列NULL=NULL先得到NULL，CAST仍为NULL，再COALESCE返回unknown；第三列空字符串IS NULL为0，显示三种状态的区别。"
          }
        ]
      }
    ],
    "trace": [
      "IS NULL 是专门的缺失判断，所以第一个表达式为1。",
      "等号不能证明两个未知值相等，第二列表达式为 NULL，客户端留下空白。"
    ],
    "theory": [
      "SQL 使用三值逻辑；TRUE AND UNKNOWN 为 UNKNOWN，FALSE AND UNKNOWN 为 FALSE。",
      "NULL、空字符串和零表示不同状态；聚合、连接及唯一约束对 NULL 的行为也需要分别理解。"
    ],
    "terms": [
      {
        "term": "NULL / unknown value",
        "explanation": "NULL表达缺失或未知，普通等号比较可能返回UNKNOWN；IS NULL与IS NOT NULL用于确定的缺失判断。"
      },
      {
        "term": "CAST / representation conversion",
        "explanation": "CAST(expr AS TEXT)把已知值转成文本，但NULL转换后仍为NULL；可再用COALESCE生成可见标签。"
      }
    ]
  },
  {
    "overview": "COALESCE 从左向右选择第一个非 NULL 值，常用于展示默认值和空集聚合处理。它保留零与空字符串，不能代替完整输入校验。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "第一列表达式跳过 NULL 后取10；第二列首项0已非 NULL，立即返回0，不再使用10。"
      }
    ],
    "variations": [
      {
        "title": "空字符串也会保留",
        "code": "SELECT COALESCE(NULL,NULL,'guest'), '['||COALESCE('', 'guest')||']';",
        "explanation": "COALESCE 依次跳过 NULL，遇到空字符串就保留它；外层方括号让这个合法空字符串在输出中可见。",
        "expected": "guest|[]",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "第一列依次跳过两个NULL再选择guest；第二列COALESCE保留合法空串，再用||在两端加方括号，使空内容显示为[]。"
          }
        ]
      }
    ],
    "trace": [
      "COALESCE(NULL,10) 检查首项缺失，选择第二项10。",
      "COALESCE(0,10) 在首项结束，输出0，因此一行结果为10|0。"
    ],
    "theory": [
      "默认值是业务决定；用0替代未知收入可能改变后续统计解释，不能只为消除 NULL。",
      "COALESCE 返回一个值而不修改源数据；持久化默认值与查询展示默认值应分开设计。"
    ],
    "terms": [
      {
        "term": "COALESCE / first known value",
        "explanation": "从左向右选择首个非NULL表达式，全部缺失时返回NULL；数字0与空字符串不会被跳过。"
      },
      {
        "term": "|| / string concatenation",
        "explanation": "SQLite的||连接文本，任一侧为NULL时结果可能为NULL；先COALESCE可明确默认表示。"
      }
    ]
  },
  {
    "overview": "聚合把多行压成统计结果；COUNT(*) 统计行，COUNT(column) 忽略该列缺失，SUM 对表达式求和。空集的 COUNT 与 SUM 有不同返回约定。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "FROM 取得三行；每行计算 price*qty 为6、7、0，整组 COUNT(*)=3，SUM=13，输出一行两列。"
      }
    ],
    "variations": [
      {
        "title": "观察空集聚合",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nSELECT COUNT(*),SUM(price),COALESCE(SUM(price),0) FROM items WHERE id<0;",
        "explanation": "WHERE 先产生空集，COUNT 返回0而 SUM 返回 NULL；第三列显式规定空和为0。",
        "expected": "0||0",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "WHERE id<0产生空集；COUNT(*)为0，SUM(price)为NULL，第三列COALESCE把空和替换为0，客户端中间空白代表NULL而非空字符串。"
          }
        ]
      }
    ],
    "trace": [
      "pen 的库存价值3×2=6，book 为7×1=7，bag 为20×0=0。",
      "三行合计数量3、价值13，输出3|13。"
    ],
    "theory": [
      "COUNT(*) 与 COUNT(column) 在存在 NULL 时不同；必须根据统计口径选择。",
      "聚合不自动保留原行明细；需要每行附带汇总时应考虑窗口函数。"
    ],
    "terms": [
      {
        "term": "COUNT(*) versus COUNT(column) / population",
        "explanation": "COUNT(*)统计行，COUNT(column)只统计该列非NULL的行；空集的COUNT为0。"
      },
      {
        "term": "SUM / missing empty aggregate",
        "explanation": "SUM忽略NULL输入，但没有有效输入时返回NULL；COALESCE(SUM(...),0)是显式设定的业务空集策略。"
      }
    ]
  },
  {
    "overview": "GROUP BY 以键形成分组，每组再计算聚合。输出列应是分组键或明确聚合，ORDER BY 独立控制各组的显示顺序。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "FROM 后按 qty 分为0、1、2三组，每组一行；SELECT 输出组键与行数，ORDER BY qty 升序得到0|1、1|1、2|1。"
      }
    ],
    "variations": [
      {
        "title": "按可用状态分组",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nSELECT CASE WHEN qty>0 THEN 'available' ELSE 'empty' END AS status,COUNT(*) FROM items GROUP BY CASE WHEN qty>0 THEN 'available' ELSE 'empty' END ORDER BY status;",
        "explanation": "改用明确的分类表达式作为分组键，有库存两行归入同一组。",
        "expected": "available|2\nempty|1",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "先对每行计算CASE分类：qty>0为available，否则empty；GROUP BY相同表达式形成两组，再COUNT得到2与1，ORDER BY status按标签排序。"
          }
        ]
      }
    ],
    "trace": [
      "qty=2 的 pen、qty=1 的 book、qty=0 的 bag 各自形成一个组。",
      "每组 COUNT(*) 都为1，按 qty 排序输出0、1、2。"
    ],
    "theory": [
      "SQLite 允许某些未分组的裸列，但其取值可能没有业务确定性；不要用这种宽松语法代替明确聚合。",
      "分组基数决定结果大小与内存需求；按用户、日期等高基数字段分组需关注实际数据量。"
    ],
    "terms": [
      {
        "term": "GROUP BY / grouping key",
        "explanation": "按相同键把行分组，每组生成聚合结果；选择未分组又未聚合的列可能没有确定业务含义。"
      },
      {
        "term": "CASE / classified grouping",
        "explanation": "CASE逐行生成分类值，可作为分组键；WHEN按顺序选择第一个TRUE分支，ELSE提供兜底。"
      }
    ]
  },
  {
    "overview": "WHERE 先筛原始行，GROUP BY/聚合形成组，HAVING 再筛统计结果。本课未写 GROUP BY，所有输入行作为一个聚合组。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "将三行作为一个组算 COUNT=3、SUM(price)=30；HAVING 30>20 成立，最后 SELECT 返回这组的3|30。"
      }
    ],
    "variations": [
      {
        "title": "先筛行再筛组",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nSELECT COUNT(*),SUM(price) FROM items WHERE qty>0 HAVING SUM(price)>=10;",
        "explanation": "先排除无库存 bag，只剩价格3和7；随后聚合和为10，通过包含下界的 HAVING。",
        "expected": "2|10",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "WHERE qty>0先保留pen与book，再聚合COUNT=2、SUM(price)=10；HAVING>=10包含边界，因此保留一行2|10，而非先把bag价格算入。"
          }
        ]
      }
    ],
    "trace": [
      "聚合前有三行，单价相加3+7+20=30。",
      "HAVING 检查30>20为真，因此保留一行统计；若改成>30则不返回行。"
    ],
    "theory": [
      "WHERE 不能直接使用本层尚未完成的聚合结果；需要 HAVING 或外层查询。",
      "HAVING 删除的是结果组，不是源表行；查询筛选不会持久化修改数据。"
    ],
    "terms": [
      {
        "term": "HAVING / group-level filter",
        "explanation": "HAVING在聚合后筛结果组，WHERE在聚合前筛原始行；未写GROUP BY时全部输入可形成一个聚合组。"
      },
      {
        "term": "logical query order / meaning",
        "explanation": "本课顺序为FROM→WHERE→聚合→HAVING→SELECT投影；优化器可重排物理执行，但不能改变查询语义。"
      }
    ]
  },
  {
    "overview": "CASE 是每行求值的条件表达式，可用于分类、计算和排序。按 WHEN 书写顺序选择第一个满足条件的结果，ELSE 明确兜底。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "FROM 逐行读取；qty=0 的 bag 选择 empty，其余选择 available；SELECT 输出名称与状态，最后按 id 排序。"
      }
    ],
    "variations": [
      {
        "title": "细分库存状态",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nSELECT name,CASE WHEN qty=0 THEN 'empty' WHEN qty=1 THEN 'low' ELSE 'ready' END FROM items ORDER BY id;",
        "explanation": "增加库存1的分支；分支按顺序检查，每行只返回一个状态。",
        "expected": "pen|ready\nbook|low\nbag|empty",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "逐行先检查qty=0，其次qty=1；pen的2落入ready，book的1命中low，bag的0先命中empty；最后按id显示名称和各自状态。"
          }
        ]
      }
    ],
    "trace": [
      "pen 的qty=2不满足0，得到available；book 的1也得到available。",
      "bag 的qty=0满足 WHEN，得到empty，三行按id展示。"
    ],
    "theory": [
      "CASE 是值表达式，不是过程式流程块；可以把结果用作 SELECT 列或聚合函数的输入。",
      "如果没有 ELSE 且条件都不满足，CASE 返回 NULL；缺失条件也必须明确处理。"
    ],
    "terms": [
      {
        "term": "searched CASE / ordered conditions",
        "explanation": "CASE WHEN条件按书写顺序测试，第一个TRUE决定这一行的返回值；不会为多个匹配条件产生额外行。"
      },
      {
        "term": "ELSE / unmatched value",
        "explanation": "ELSE为所有WHEN都未成立的行提供值；省略ELSE则未命中结果为NULL。"
      }
    ]
  },
  {
    "overview": "INSERT 显式列出目标列，再提供对应值；约束保障写入不变量。省略 INTEGER PRIMARY KEY 时 SQLite 为新行生成键，但业务不能假设所有数据库都采用相同规则。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "新增 pencil、单价2、库存5；省略id后生成可用整数主键，本例为4，原三行仍在。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "插入完成后 FROM 取得四行，COUNT(*) 返回4。"
      }
    ],
    "variations": [
      {
        "title": "验证新记录的各列",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nINSERT INTO items(name,price,qty) VALUES('pencil',2,5);\nSELECT id,name,price*qty FROM items WHERE name='pencil' ORDER BY id;",
        "explanation": "通过刚插入行的键查询其价格与数量，再计算库存价值；这样既检查记录存在，也检查具体字段写入是否正确。",
        "expected": "4|pencil|10",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "只指定name、price、qty，插入pencil/2/5，SQLite在该新库生成id=4。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "WHERE按商品名定位新行，再投影id、name和2×5的库存价值；ORDER BY id明确同名多行时的次序。"
          }
        ]
      }
    ],
    "trace": [
      "写入之前id为1、2、3，新行获得id=4并保存三个指定字段。",
      "写入后行数从3变成4，COUNT 返回4。"
    ],
    "theory": [
      "明确列名可以避免表列顺序变化导致值写错位置；仍需同步必填列和默认值的接口变化。",
      "NOT NULL 只拒绝NULL，不拒绝空串；长度、范围和唯一性需要额外约束。"
    ],
    "terms": [
      {
        "term": "INSERT column list / schema resilience",
        "explanation": "明确目标列使值与字段的对应关系不依赖完整表列顺序；遗漏字段必须有可接受默认值或允许自动生成。"
      },
      {
        "term": "INTEGER PRIMARY KEY / generated key",
        "explanation": "SQLite普通表中的INTEGER PRIMARY KEY与rowid关联，省略时可自动生成可用整数键；这是方言语义，不能直接泛化。"
      }
    ]
  },
  {
    "overview": "UPDATE 的 WHERE 决定影响范围，SET 表达式基于匹配行计算新值。教学变更在独立内存库执行；工程中应先确认目标并验证影响行数。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "WHERE id=1 只匹配pen，SET以旧qty=2计算2+1并保存3；其余行不变。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "再次按主键 id=1 定位 pen，投影更新后的 qty 列并返回 3；SELECT 本身不会再次递增库存。"
      }
    ],
    "variations": [
      {
        "title": "带库存上限的条件更新",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nUPDATE items SET qty=qty+1 WHERE id=1 AND qty<3;\nSELECT changes(),qty FROM items WHERE id=1;",
        "explanation": "把更新资格放进同一语句，changes() 显示最近 UPDATE 实际修改一行；本变体也只在内存库运行。",
        "expected": "1|3",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "同一条UPDATE中同时要求id=1、qty<3；初始qty=2符合，两条件保护下加一成为3。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "读取changes()得到最近更新影响1行，同时SELECT当前qty=3；FROM/WHERE定位目标商品，不重复执行更新。"
          }
        ]
      }
    ],
    "trace": [
      "更新目标集合只有id=1，原qty=2。",
      "执行SET后qty=3，后续SELECT读取更新后的3。"
    ],
    "theory": [
      "读出旧值再在应用里写回可能丢失并发更新；数据库内 qty=qty+1 可减少这种读改写窗口。",
      "缺少WHERE会匹配所有行；事务、约束和影响行数检查帮助控制错误范围，但不替代明确条件。"
    ],
    "terms": [
      {
        "term": "UPDATE SET / state transition",
        "explanation": "SET表达式以匹配行当前字段为基础生成新值，WHERE限定哪些行能变更；无WHERE会匹配全部行。"
      },
      {
        "term": "changes() / affected rows",
        "explanation": "SQLite的changes()返回当前连接最近一条INSERT/UPDATE/DELETE直接影响的行数；它是验证更新范围的证据，不是事务回滚机制。"
      }
    ]
  },
  {
    "overview": "DELETE 删除匹配的数据行，保留表结构；DROP 才移除表。先明确目标集合，并在独立教学数据库中观察删除后的结果。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "WHERE id=3 只匹配bag，从items移除这条行记录；没有删除items表。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "删除条件只匹配原先数量为零的 bag，表内剩余 pen 和 book 两行；COUNT(*) 聚合剩余记录得到 2。"
      }
    ],
    "variations": [
      {
        "title": "在事务中观察并回滚删除",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nBEGIN;\nDELETE FROM items WHERE id=3;\nSELECT COUNT(*) FROM items;\nROLLBACK;\nSELECT COUNT(*) FROM items;",
        "explanation": "只修改新建内存库；事务内看到两行，回滚后恢复三行，展示可撤销变更的边界。",
        "expected": "2\n3",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "BEGIN开始新事务，教学数据此前已在当前内存库建立。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "DELETE只匹配id=3的bag，暂时移除一行，表本身仍存在。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "同一事务内COUNT(*)看见剩余两行，所以返回2。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "ROLLBACK撤销当前事务的删除，恢复bag并结束事务。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "再次COUNT(*)看到三行，返回3，形成删除前后恢复的对照。"
          }
        ]
      }
    ],
    "trace": [
      "原先三行中只有bag的id为3，因此删除影响一行。",
      "表结构仍可查询，COUNT得到2。"
    ],
    "theory": [
      "DELETE可能触发外键动作和触发器；实际影响范围不一定只限当前语句显式列出的表。",
      "回滚只适用于未提交事务；已提交删除需要备份或审计恢复策略，不能依赖之后随意ROLLBACK。"
    ],
    "terms": [
      {
        "term": "DELETE / row removal",
        "explanation": "DELETE按WHERE移除数据行，表结构仍存在；DROP TABLE才移除表。删除可能还触发关联动作，范围要事先明确。"
      },
      {
        "term": "ROLLBACK / uncommitted undo",
        "explanation": "ROLLBACK只撤销当前未提交事务内的变更；不能随意恢复早已提交的历史删除。"
      }
    ]
  },
  {
    "overview": "INNER JOIN 按 ON 条件形成匹配行组合，再投影结果；无匹配的行不出现。先了解键的唯一性和基数，再判断连接结果是否会扩张。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "建立sales表，item_id表示商品标识，amount记录销售数量；本示例没有声明外键约束。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "向 sales 写入商品 1 销售 2、商品 2 销售 1 的两条记录；商品编号用于后续连接，不应按表的物理行序配对。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "FROM/JOIN以s.item_id=i.id匹配，只有pen、book有销售记录；SELECT名称和销售量，最后按商品id排序。"
      }
    ],
    "variations": [
      {
        "title": "一对多连接扩展行数",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nCREATE TABLE sales(item_id INTEGER,amount INTEGER);\nINSERT INTO sales VALUES(1,2),(1,1),(2,1);\nSELECT i.name,s.amount FROM items i JOIN sales s ON s.item_id=i.id ORDER BY i.id,s.amount;",
        "explanation": "pen 有两条销售，因此连接中出现两行；不是由JOIN自动合并为总销售3。",
        "expected": "pen|1\npen|2\nbook|1",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "创建sales教学表，item_id关联商品id，amount记录本次销售数量；此处未声明外键。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "写入两条商品1的销售和一条商品2的销售，刻意产生一对多关系。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "JOIN按商品id匹配，pen组合两条sales记录；ORDER BY商品id、销售量使pen|1在pen|2之前，再输出book|1。"
          }
        ]
      }
    ],
    "trace": [
      "pen id=1匹配sales(1,2)，book id=2匹配sales(2,1)。",
      "bag id=3没有匹配，被内连接排除；结果两行为pen|2和book|1。"
    ],
    "theory": [
      "重复键会形成所有匹配组合，多对多连接可能大幅放大行数并重复聚合金额。",
      "连接表达关系但不自动验证关系；外键、唯一约束与适当索引分别处理完整性和访问成本。"
    ],
    "terms": [
      {
        "term": "INNER JOIN / matching combinations",
        "explanation": "ON条件为TRUE的行组合才进入内连接结果；一个左键有多个匹配时会出现多行，而不是自动汇总。"
      },
      {
        "term": "join cardinality / multiplicity",
        "explanation": "连接基数取决于两侧键的唯一性；重复键可能让聚合被重复计入，需先检查关系。"
      }
    ]
  },
  {
    "overview": "LEFT JOIN 先保留左表所有行，再以NULL补齐未匹配的右表列。WHERE 位于连接之后，可用右侧非空键的 IS NULL 表达反连接。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "建立仅有 item_id 一列的 sold 教学表，用于表达商品曾售出的存在性；此处没有唯一约束，所以允许重复编号。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "插入商品1有销售这一条记录；商品2和3没有对应记录。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "左连接后pen匹配1，book/bag右列为NULL；WHERE s.item_id IS NULL只保留未匹配者，再按id输出book、bag。"
      }
    ],
    "variations": [
      {
        "title": "把右侧筛选放在ON保留全部商品",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nCREATE TABLE sold(item_id INTEGER);\nINSERT INTO sold VALUES(1);\nSELECT i.name,COALESCE(CAST(s.item_id AS TEXT),'none') FROM items i LEFT JOIN sold s ON s.item_id=i.id AND s.item_id=1 ORDER BY i.id;",
        "explanation": "ON 约束哪些右行可匹配，却仍保留全部左行；COALESCE 把补齐的NULL显示为none。",
        "expected": "pen|1\nbook|none\nbag|none",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "建立只有item_id字段的sold教学表，此刻为空；它用于验证左连接对没有销售记录商品的补NULL行为。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "INSERT只写入item_id=1，表示pen有销售；book和bag仍无匹配右行，后面由左连接保留它们。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "ON同时要求id匹配和右侧item_id=1，左侧三行仍保留；CAST把匹配id转文本，COALESCE将未匹配NULL显示none，最后按商品id排序。"
          }
        ]
      }
    ],
    "trace": [
      "LEFT JOIN形成pen/1、book/NULL、bag/NULL三行。",
      "WHERE去掉右侧非NULL的pen，剩book和bag。"
    ],
    "theory": [
      "WHERE s.item_id=1 会排除NULL补齐行，从而丢失左连接原本保留的未匹配项。",
      "反连接检查应选择能证明匹配的非NULL键；若检查允许NULL的普通右列，匹配行也可能被误判为未匹配。"
    ],
    "terms": [
      {
        "term": "LEFT JOIN / preserved side",
        "explanation": "左连接保留每条左行；无匹配时右列补NULL。右表条件放WHERE可能随后把补齐行过滤掉。"
      },
      {
        "term": "ON versus WHERE / filtering stage",
        "explanation": "ON决定右行是否匹配，WHERE筛连接后的结果；两处移动条件可能改变结果，不能机械互换。"
      }
    ]
  },
  {
    "overview": "子查询将一个查询结果用于另一个查询；本课聚合保证得到一个平均值，再由外层逐行比较。集合子查询则应使用 IN、EXISTS 等合适运算符。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "内层FROM items聚合平均价(3+7+20)/3=10；外层WHERE price>10只保留bag，投影name并按id排序。"
      }
    ],
    "variations": [
      {
        "title": "用集合子查询筛选有库存商品",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nSELECT name FROM items WHERE id IN (SELECT id FROM items WHERE qty>0) ORDER BY id;",
        "explanation": "子查询返回id集合{1,2}，IN表达成员关系，不把多行当单一标量。",
        "expected": "pen\nbook",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "内层先WHERE qty>0生成id集合{1,2}；外层WHERE id IN该集合保留pen、book，投影name后按id排序。"
          }
        ]
      }
    ],
    "trace": [
      "内层 AVG 读取三行价格 3、7、20，计算 (3+7+20)/3 得到 10。",
      "外层单价3和7不大于10，20大于10，最终返回bag。"
    ],
    "theory": [
      "SQLite 标量子查询多行时取首行，其他数据库常报错；应主动保证唯一性，不能依赖这一差异隐藏数据错误。",
      "相关子查询可能依赖外层每一行；优化器可能改写执行，逻辑说明不代表必须逐行物理扫描。"
    ],
    "terms": [
      {
        "term": "subquery / nested result",
        "explanation": "子查询可产生标量、行或集合，外层运算符必须匹配该结果形状；AVG是保证一行的聚合示例。"
      },
      {
        "term": "IN / set membership",
        "explanation": "IN检查当前值是否属于子查询结果集合，适合多行id；包含NULL时仍需理解三值逻辑。"
      }
    ]
  },
  {
    "overview": "EXISTS 表达相关记录是否存在，子查询 SELECT 的值并非返回给外层的业务数据。相关别名 i、j 区分当前外层商品与内层查找。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "外层逐行考虑items i；内层在items j寻找同id且qty=0的行。EXISTS有任意匹配即为真，只有bag满足，SELECT输出其name。"
      }
    ],
    "variations": [
      {
        "title": "NOT EXISTS 表达不存在",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nSELECT i.name FROM items i WHERE NOT EXISTS(SELECT 1 FROM items j WHERE j.id=i.id AND j.qty=0) ORDER BY i.id;",
        "explanation": "否定相同存在性条件，返回不存在零库存对应行的pen和book。",
        "expected": "pen\nbook",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "对每个外层i查找同id且库存0的j；bag能找到所以NOT EXISTS为假，pen/book找不到所以保留，最后按i.id排序输出。"
          }
        ]
      }
    ],
    "trace": [
      "i.id=1和2时内层同id行库存非零，不产生结果。",
      "i.id=3时内层找到qty=0的bag，EXISTS为真，外层返回bag。"
    ],
    "theory": [
      "EXISTS只看有无行，SELECT 1表达这个意图；不能据此断言优化器必定采用某个固定短路计划。",
      "NOT IN与NOT EXISTS遇到NULL可能有不同结果；使用成员排除时要明确缺失值语义。"
    ],
    "terms": [
      {
        "term": "EXISTS / row existence",
        "explanation": "EXISTS仅关心子查询是否返回至少一行，SELECT 1表达不需要传回实际列值的意图。"
      },
      {
        "term": "correlated subquery / outer reference",
        "explanation": "内层j.id=i.id引用当前外层商品i，存在性随外层行改变；这是逻辑依赖，不意味着固定的物理逐行执行计划。"
      }
    ]
  },
  {
    "overview": "WITH 给语句内部的中间查询命名，便于分步骤阅读。CTE 的有效范围是当前语句；它是否被物化由数据库版本、提示与优化器决定。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "CTE available逻辑上读取items并WHERE qty>0保留pen、book；外层FROM available计算SUM(price*qty)=6+7=13，返回一个汇总值。"
      }
    ],
    "variations": [
      {
        "title": "组合两个有名称的计算步骤",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nWITH available AS (SELECT name,price*qty AS value FROM items WHERE qty>0), expensive AS (SELECT * FROM available WHERE value>=7) SELECT name,value FROM expensive ORDER BY name;",
        "explanation": "第一层命名库存价值，第二层筛选价值至少7的记录；显式分解依赖关系。",
        "expected": "book|7",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "available先筛qty>0并计算value，得到pen/6、book/7；expensive引用该结果筛value>=7只剩book；外层投影name/value并按name排序，返回book|7。"
          }
        ]
      }
    ],
    "trace": [
      "available包含pen(3,2)与book(7,1)，不包含bag。",
      "外层对6和7求和得到13；语句结束后available不成为永久表。"
    ],
    "theory": [
      "CTE有助于组织查询，但可读性提升不保证更快；性能应结合查询计划与数据规模验证。",
      "需要跨语句保存结果时应选择临时表、视图或实体表，不能假设CTE会一直存在。"
    ],
    "terms": [
      {
        "term": "CTE / named intermediate query",
        "explanation": "WITH为当前语句中的查询结果命名，不永久建表；是否物化由优化器和方言选项决定。"
      },
      {
        "term": "query composition / explicit dependency",
        "explanation": "后一CTE可引用前一CTE的列名与计算结果，把多阶段筛选写成可阅读的依赖链。"
      }
    ]
  },
  {
    "overview": "ROW_NUMBER 为窗口内每行编号，保留行级明细。窗口 ORDER BY 决定编号，外层 ORDER BY 决定显示；两者应分别写清楚。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "FROM取得三行；OVER按price降序、id升序给bag编号1、book编号2、pen编号3；外层同样排序后输出名称与编号。"
      }
    ],
    "variations": [
      {
        "title": "组内重新编号",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nSELECT name,ROW_NUMBER() OVER(PARTITION BY CASE WHEN qty>0 THEN 'available' ELSE 'empty' END ORDER BY price DESC,id) FROM items ORDER BY id;",
        "explanation": "按有无库存分区编号；book在available组为1、pen为2，bag在empty组单独为1。",
        "expected": "pen|2\nbook|1\nbag|1",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "CASE先把pen/book归available、bag归empty；每个分区按price降序再id排序，book为1、pen为2、bag单独为1；外层按id显示，故输出pen|2在首行。"
          }
        ]
      }
    ],
    "trace": [
      "窗口排序先看到bag，分配1；再book分配2；最后pen分配3。",
      "外层排序与窗口顺序一致，因此显示bag|1、book|2、pen|3。"
    ],
    "theory": [
      "ROW_NUMBER对每行分配不同序号；RANK与DENSE_RANK对并列排序值的处理不同。",
      "窗口函数通常在WHERE及分组之后求值；筛选窗口结果需要外层查询或CTE，而非同层WHERE直接使用。"
    ],
    "terms": [
      {
        "term": "ROW_NUMBER / unique ordinal",
        "explanation": "窗口内每行分配从1开始的不同序号，不压缩组内行；排序并列时应补唯一键使编号确定。"
      },
      {
        "term": "PARTITION BY / independent windows",
        "explanation": "PARTITION BY将窗口计算分区，每个分区独立从1编号；它与GROUP BY把多行聚成一行不同。"
      }
    ]
  },
  {
    "overview": "窗口范围决定每行统计哪些邻近行。ROWS 基于物理行位置；UNBOUNDED PRECEDING 到 CURRENT ROW 表达从首行到当前行的累计。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "按id排序窗口；pen范围含自己得到3，book范围含pen/book得到10，bag范围含全部得到30；外层按id展示三行。"
      }
    ],
    "variations": [
      {
        "title": "比较同价时RANGE与ROWS",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nWITH prices(id,price) AS (VALUES(1,7),(2,7),(3,20)) SELECT id,SUM(price) OVER(ORDER BY price RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW),SUM(price) OVER(ORDER BY price,id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) FROM prices ORDER BY id;",
        "explanation": "RANGE把同价7的同伴一并纳入，首行累计14；ROWS加唯一id后逐行累计7、14。",
        "expected": "1|14|7\n2|14|14\n3|34|34",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "VALUES在CTE构造三行(1,7)、(2,7)、(3,20)；RANGE按price把两个7同时纳入，累计14、14、34；ROWS按price,id逐行纳入得到7、14、34，外层按id将两列并排显示。"
          }
        ]
      }
    ],
    "trace": [
      "第一行累计3，第二行在前项基础上加入7得到10。",
      "第三行再加入20得到30，仍保留bag这条明细行。"
    ],
    "theory": [
      "累计结果需要确定的排序；ROWS配合非唯一排序键时，并列行的先后可能不稳定。",
      "窗口排序顺序与输出顺序是两个契约；省略外层ORDER BY不能保证用户按累计顺序看到记录。"
    ],
    "terms": [
      {
        "term": "ROWS / positional frame",
        "explanation": "ROWS以已排序行的位置决定范围，从首行到当前行可表达逐行累计；同值顺序仍需唯一排序键。"
      },
      {
        "term": "RANGE / peer-aware frame",
        "explanation": "RANGE按排序值定义范围，CURRENT ROW包含排序值相同的同伴；重复价格会使首个同价行已纳入其他同价行。"
      }
    ]
  },
  {
    "overview": "BEGIN 开始显式事务，ROLLBACK 撤销其尚未提交的变更。事务前已完成的seed仍保留；教学脚本只在新建内存数据库运行。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "BEGIN 开始事务，把随后的更新放进同一个可提交或回滚的工作单元；本例接下来会故意撤销变更观察结果。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "只把id=1的qty从2改为99；此时当前事务能读取99。"
      },
      {
        "from": 5,
        "to": 5,
        "explanation": "ROLLBACK撤销这次更新，恢复qty=2，结束事务。"
      },
      {
        "from": 6,
        "to": 6,
        "explanation": "回滚后再查询 id=1 并投影 qty，结果恢复为初始值 2；这一步验证的是事务撤销后的数据，而非更新中的临时值。"
      }
    ],
    "variations": [
      {
        "title": "对照事务内外可见状态",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nBEGIN;\nUPDATE items SET qty=99 WHERE id=1;\nSELECT qty FROM items WHERE id=1;\nROLLBACK;\nSELECT qty FROM items WHERE id=1;",
        "explanation": "在同一连接中先观察未提交的新值，再观察回滚后的旧值。",
        "expected": "99\n2",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "BEGIN开始显式事务，后续UPDATE属于该未提交单元；seed已在此前完成，不会随这次回滚全部消失。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "WHERE id=1仅把pen库存2更新为99，其他商品不变。"
          },
          {
            "from": 5,
            "to": 5,
            "explanation": "当前连接在事务内查询id=1，能观察到自己尚未提交的UPDATE，故SELECT投影qty得到99而非旧值2。"
          },
          {
            "from": 6,
            "to": 6,
            "explanation": "ROLLBACK撤销本事务UPDATE，恢复qty=2并结束事务。"
          },
          {
            "from": 7,
            "to": 7,
            "explanation": "再按主键读取同一商品，得到2，证明回滚的是变更而非原表。"
          }
        ]
      }
    ],
    "trace": [
      "事务内UPDATE后，pen的qty暂为99。",
      "ROLLBACK后qty恢复为seed的2，后续SELECT输出2。"
    ],
    "theory": [
      "原子性限制一个事务的结果，隔离性限制其他连接如何观察过程；并发行为需结合数据库实现。",
      "ROLLBACK不撤销已提交历史，也无法自动撤销数据库外的文件或网络副作用。"
    ],
    "terms": [
      {
        "term": "BEGIN / transaction boundary",
        "explanation": "显式BEGIN把后续修改放进同一事务，直到COMMIT或ROLLBACK；本课seed在此之前完成。"
      },
      {
        "term": "atomicity / all-or-nothing changes",
        "explanation": "事务原子性使当前单元整体保存或撤销，隔离性则规定其他连接如何观察；两者不同。"
      }
    ]
  },
  {
    "overview": "索引是辅助访问结构，以额外空间和写入维护换取特定查询效率。先验证查询语义，再用 EXPLAIN QUERY PLAN 与实际规模判断访问路径。",
    "walkthrough": [
      {
        "from": 1,
        "to": 1,
        "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
      },
      {
        "from": 2,
        "to": 2,
        "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
      },
      {
        "from": 3,
        "to": 3,
        "explanation": "在price列建立items_price索引，已有数据进入索引；它不改变表内容，也不保证所有查询都会采用它。"
      },
      {
        "from": 4,
        "to": 4,
        "explanation": "FROM读取候选行，WHERE price=7保留book，投影name；优化器可用价格索引定位，但结果语义不依赖访问方式。"
      }
    ],
    "variations": [
      {
        "title": "验证复合索引与稳定排序",
        "code": "CREATE TABLE items(id INTEGER PRIMARY KEY,name TEXT NOT NULL,price INTEGER,qty INTEGER);\nINSERT INTO items VALUES(1,'pen',3,2),(2,'book',7,1),(3,'bag',20,0);\nCREATE INDEX items_price_id ON items(price,id);\nSELECT id,name FROM items WHERE price>=7 ORDER BY price,id;",
        "explanation": "价格范围与排序键匹配复合索引结构；输出仍由ORDER BY明确规定，不把计划文本当成固定预期。",
        "expected": "2|book\n3|bag",
        "walkthrough": [
          {
            "from": 1,
            "to": 1,
            "explanation": "CREATE TABLE 建立 items；id INTEGER PRIMARY KEY 是整数主键，name TEXT NOT NULL 禁止空值，price、qty 具有整数亲和性但仍允许 NULL。本脚本应在全新的 SQLite 内存数据库运行。"
          },
          {
            "from": 2,
            "to": 2,
            "explanation": "INSERT 一次写入三行：id=1 的 pen 单价3、库存2，id=2 的 book 单价7、库存1，id=3 的 bag 单价20、库存0；后续计算均以这三行作为起点。"
          },
          {
            "from": 3,
            "to": 3,
            "explanation": "在price,id建立复合索引；索引创建会读取已有三行，但不修改商品数据。"
          },
          {
            "from": 4,
            "to": 4,
            "explanation": "WHERE筛价格至少7的book/bag，再ORDER BY price,id保证显示顺序；即使优化器选择扫描而非索引，结果仍为2|book、3|bag。"
          }
        ]
      }
    ],
    "trace": [
      "创建索引前后表仍为三行，price=7仅匹配id=2。",
      "查询返回book；可另执行EXPLAIN QUERY PLAN观察本机SQLite选择的计划。"
    ],
    "theory": [
      "索引选择性、列顺序、覆盖能力与数据分布都会影响收益；小表扫描可能比走索引更便宜。",
      "新增索引会增加INSERT、UPDATE、DELETE维护成本；不能为每列无差别建立索引。"
    ],
    "terms": [
      {
        "term": "index / auxiliary access structure",
        "explanation": "索引保存可用于定位行的排序键，额外占用存储并增加写入维护；不会改变查询所定义的结果。"
      },
      {
        "term": "composite index / column order",
        "explanation": "复合索引按列次序组织键，items(price,id)可服务某些价格范围和同价id排序；实际收益仍需查询计划及规模验证。"
      }
    ]
  }
];

export default guides;

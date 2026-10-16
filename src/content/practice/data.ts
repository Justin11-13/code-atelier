import { practiceTrack } from "./types";
export const rPractice = practiceTrack(
  "r",
  "https://cran.r-project.org/doc/manuals/r-release/R-intro.html",
  [
    {
      term: "Missingness / 缺失机制",
      explanation:
        "NA 表示未知或缺失，删除缺失值会改变样本；必须报告有效人数与缺失人数，不能把 na.rm=TRUE 当作无需解释的数据清洗。",
    },
    {
      term: "Vectorisation / 向量化与回收",
      explanation:
        "R 的向量运算可能回收较短向量。长度不是整数倍时通常警告，但不是所有维度错误都会自动失败，关键计算应显式检查长度与类型。",
    },
    {
      term: "Data frame contract / 表格契约",
      explanation:
        "列名、类型、取值范围和行数属于分析接口的一部分。因子转数值可能得到内部编码，不能不检查列类型就做 as.numeric。",
    },
    {
      term: "Reproducibility / 可重复分析",
      explanation:
        "固定随机种子只控制随机数流的一部分，仍需记录输入、版本、缺失规则和排序约定。描述统计不能自动支持因果结论。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 25,
      title: "缺失处理会如何改变统计结论",
      prerequisites: [3, 7, 12, 14],
      prompt:
        "成绩向量 c(80, NA, 0) 中，mean(x)、mean(x,na.rm=TRUE) 与把 NA 替换成 0 后的均值分别表示什么？报告应同时提供哪些信息？说明只删除缺失样本可能产生偏差的一个场景。",
      answer: [
        "mean(x) 返回 NA，表示存在未处理的未知值；忽略 NA 后为 40，分母是 2；把 NA 当 0 后为 80/3，分母是 3。",
        "报告应说明缺失规则、有效人数 2、缺失人数 1，并保留零分作为合法观察值；全缺失时均值没有可解释的有效样本。",
        "如果缺考与准备不足相关，删除缺考者可能高估总体表现。应区分描述当前有效样本与推断所有学生，不能凭一个平均数断言教学效果。",
      ],
      checks: [
        "空向量与全 NA 的结果需要怎样显示。",
        "说明零值不等于缺失。",
        "为缺失规则编写数据字典与测试。",
      ],
      criteria: [
        "正确解释三种计算",
        "报告分母与缺失人数",
        "提出具体偏差情景",
        "区分描述统计与推断范围",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 25,
      title: "修复 NA 传播并保留有效零分",
      prerequisites: [7, 9, 12, 24],
      prompt:
        "实现 score_summary(x)：接受数值向量，NA/NaN 视作缺失，其余必须为 0–100 有限值。返回 n_valid、n_missing、mean；没有有效样本时 mean 为 NA_real_。不能用 x > 0 过滤，因为 0 是有效成绩。",
      starter: "x <- c(80, NA, 0)\nprint(mean(x))\nprint(mean(x[x > 0]))",
      solution:
        "score_summary <- function(x) {\n  if (!is.numeric(x) || is.complex(x)) stop('numeric scores required')\n  missing <- is.na(x)\n  if (any(!missing & (!is.finite(x) | x < 0 | x > 100))) stop('score outside range')\n  valid <- x[!missing]\n  list(n_valid = length(valid), n_missing = sum(missing),\n       mean = if (length(valid)) mean(valid) else NA_real_)\n}\na <- score_summary(c(80, NA, 0))\nstopifnot(a$n_valid == 2, a$n_missing == 1, a$mean == 40)\nstopifnot(is.na(score_summary(c(NA_real_, NA_real_))$mean))\nstopifnot(score_summary(numeric())$n_valid == 0)\nstopifnot(inherits(try(score_summary(c(80, Inf)), silent=TRUE), 'try-error'))\ncat('summary checks passed\\n')",
      expected: "summary checks passed",
      answer: [
        "is.na 明确区分缺失与有效数值，0 必须保留。先检查非缺失值的范围和有限性，避免 Inf 被带入均值。",
        "长度为 0 或全缺失时明确返回 NA_real_，同时报告有效人数 0，而不是把 NaN 或除零结果当正常成绩。",
        "本题把 NaN 归入缺失是明确约定；其他分析任务可能需要把计算产生的 NaN 单独作为错误追查。",
      ],
      checks: [
        "80、NA、0 的均值为 40。",
        "空输入、全缺失、100、负数、101 和 Inf。",
        "字符向量与因子输入被拒绝。",
      ],
      criteria: [
        "正确识别缺失并保留零分",
        "验证类型与有限范围",
        "处理空样本并报告人数",
        "覆盖边界及缺失约定",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 50,
      title: "生成可复测的门店销售汇总",
      prerequisites: [5, 9, 12, 16, 24],
      prompt:
        "实现 sales_summary(data)：要求 shop 为非空字符，cents 为有限非负整数值，单项及门店合计不得超过 2^53-1。按总金额降序、店名升序输出 shop,total_cents,n。使用 base R，不静默删掉坏行，说明为什么金额单位与数值精度需要记录。",
      starter:
        "data <- data.frame(shop=c('A','A','B'), cents=c(100,20,NA))\nprint(aggregate(cents ~ shop, data, sum))",
      solution:
        "sales_summary <- function(data) {\n  if (!is.data.frame(data) || !all(c('shop','cents') %in% names(data))) stop('missing columns')\n  if (!is.character(data$shop) || (!is.numeric(data$cents) || is.complex(data$cents))) stop('invalid column types')\n  shop <- trimws(data$shop); cents <- data$cents\n  maximum <- 2^53 - 1\n  if (anyNA(shop) || any(!nzchar(shop)) || anyNA(cents) || any(!is.finite(cents) | cents < 0 | cents != floor(cents) | cents > maximum)) stop('invalid sale')\n  if (!length(cents)) return(data.frame(shop=character(),total_cents=numeric(),n=integer()))\n  groups <- split(cents, shop)\n  totals <- vapply(groups, function(values) {\n    total <- sum(values)\n    if (total > maximum) stop('total exceeds exact integer range')\n    total\n  }, numeric(1))\n  result <- data.frame(shop=names(totals), total_cents=unname(totals), n=unname(vapply(groups,length,integer(1))), stringsAsFactors=FALSE)\n  result[order(-result$total_cents, result$shop, method='radix'), , drop=FALSE]\n}\nrows <- data.frame(shop=c('B',' A ','A'),cents=c(120,100,20))\nresult <- sales_summary(rows)\nstopifnot(identical(result$shop,c('A','B')), all(result$total_cents == 120), identical(result$n,c(2L,1L)))\nstopifnot(inherits(try(sales_summary(data.frame(shop='A',cents=NA_real_)),silent=TRUE),'try-error'))\ncat(paste(result$shop,result$total_cents,result$n,sep=':'),sep='\\n')\ncat('\\n')",
      expected: "A:120:2\nB:120:1",
      answer: [
        "明确列类型和完整业务校验，避免公式 aggregate 默认的缺失处理悄悄改变输入样本。失败时报告问题而不是给出看似完整的报表。",
        "R 的常用 numeric 为双精度，精确表示整数有范围限制。这里以分为单位并限制在 2^53-1；跨币种和精确十进制计算需要额外方案。",
        "排序明确并列规则。使用不依赖输入行顺序的聚合与测试，另外记录数据来源、货币单位、时间范围及版本。",
      ],
      checks: [
        "空表、重复门店、并列金额、空白店名。",
        "缺失值、负数、浮点金额、Inf 与超大合计。",
        "重排行顺序后，汇总内容和排序不变。",
      ],
      criteria: [
        "严格验证表格与金额契约",
        "正确分组统计并稳定排序",
        "覆盖坏数据和精度边界",
        "说明可重复分析与业务单位",
      ],
    },
  ],
);
export const sqlPractice = practiceTrack(
  "sql",
  "https://www.sqlite.org/lang_select.html",
  [
    {
      term: "NULL / 三值逻辑",
      explanation:
        "SQL 的 NULL 不等于空字符串或 0。与 NULL 的普通比较得到 UNKNOWN；WHERE 只保留 TRUE。COUNT(*) 计行，COUNT(column) 忽略该列为 NULL 的行。",
    },
    {
      term: "Join cardinality / 连接基数",
      explanation:
        "一对多连接会增加行数，连接两个一对多关系可能把金额重复放大。需要先确认每行代表什么，必要时先聚合再连接。",
    },
    {
      term: "Outer join / 外连接过滤",
      explanation:
        "LEFT JOIN 的 ON 决定如何匹配，WHERE 在连接之后筛选。把右表条件放到 WHERE 可能排除补出的 NULL 行，失去保留无匹配对象的目的。",
    },
    {
      term: "Window function / 窗口与排名",
      explanation:
        "窗口函数对已有结果行计算，不自动减少行数。ROW_NUMBER、RANK、DENSE_RANK 的并列规则不同；最终展示顺序还需要最外层 ORDER BY。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 25,
      title: "NULL 与 COUNT 的统计口径",
      prerequisites: [4, 8, 10, 14],
      prompt:
        "表 results(score) 的三行分别是 80、NULL、0。说明 COUNT(*)、COUNT(score)、AVG(score) 和 WHERE score = NULL 的结果。再解释为什么把 NULL 一律 COALESCE 为 0 会改变分析含义。",
      answer: [
        "COUNT(*) 为 3，COUNT(score) 为 2，AVG(score) 为 40；聚合 AVG 忽略 NULL，但保留 0。",
        "score = NULL 不能得到 TRUE，因此 WHERE 不返回行。检测缺失使用 score IS NULL，不能依赖 =。",
        "COALESCE(score,0) 后平均为 80/3，把未知值改成确定零值改变了分母与业务假设；需要根据缺失原因决定处理规则。",
      ],
      checks: [
        "空表时 COUNT 与 AVG 的行为。",
        "NULL、空字符串与 0 的差别。",
        "报告平均值时同时返回有效数量与总行数。",
      ],
      criteria: [
        "正确计算各聚合结果",
        "解释 UNKNOWN 与 IS NULL",
        "说明填零改变业务假设",
        "覆盖空表和统计口径",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 30,
      title: "修复 LEFT JOIN 丢失零订单客户",
      prerequisites: [8, 9, 10, 14],
      prompt:
        "报表必须包含所有客户及已支付订单数。下面 WHERE o.status='paid' 让无订单客户消失。修复过滤位置，并正确区分 COUNT(*) 与 COUNT(o.id)。脚本只在新的内存 SQLite 数据库运行。",
      starter:
        "CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT);\nINSERT INTO customers VALUES(1,'Ada'),(2,'Bob');\nINSERT INTO orders VALUES(10,1,'paid'),(11,1,'cancelled');\nSELECT c.id,c.name,COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id=c.id WHERE o.status='paid' GROUP BY c.id,c.name;",
      solution:
        "CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT);\nINSERT INTO customers VALUES(1,'Ada'),(2,'Bob');\nINSERT INTO orders VALUES(10,1,'paid'),(11,1,'cancelled');\nSELECT c.id,c.name,COUNT(o.id) AS paid_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id=c.id AND o.status='paid'\nGROUP BY c.id,c.name\nORDER BY c.id;",
      expected: "1|Ada|1\n2|Bob|0",
      answer: [
        "把状态条件放入 ON，只允许 paid 订单匹配，但仍为没有匹配订单的客户补出 NULL 行。",
        "COUNT(*) 会把外连接补出的一行也计入；COUNT(o.id) 只统计真正匹配且主键非 NULL 的订单。",
        "再连接订单明细会改变一行的含义，可能重复计数；不能在不了解基数时随意添加 DISTINCT 掩盖问题。",
      ],
      checks: [
        "无订单、只有取消订单、有多个支付订单的客户。",
        "每个客户恰好一行且零订单显示 0。",
        "确认最外层排序，不依赖数据库偶然输出顺序。",
      ],
      criteria: [
        "定位 WHERE 排除 NULL 行",
        "正确使用 ON 与 COUNT(o.id)",
        "覆盖零匹配及多匹配",
        "解释连接基数和稳定排序",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 50,
      title: "含并列与零消费的地区客户排名",
      prerequisites: [9, 10, 16, 18, 20, 24],
      prompt:
        "按地区统计所有客户的 paid 订单金额，并保留每地区前 2 个不同金额名次；同额同名次、无消费客户总额为 0。先聚合订单再连接客户，防止以后增加明细表时重复累加。输出 region,id,total_cents,rank。说明索引和验收方法。",
      starter:
        "CREATE TABLE customers(id INTEGER PRIMARY KEY, region TEXT NOT NULL);\nCREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, amount_cents INTEGER NOT NULL, status TEXT NOT NULL);\nINSERT INTO customers VALUES(1,'N'),(2,'N'),(3,'N'),(4,'S');\nINSERT INTO orders VALUES(10,1,100,'paid'),(11,2,100,'paid'),(12,3,40,'paid'),(13,1,900,'cancelled');\nSELECT customer_id,SUM(amount_cents) FROM orders GROUP BY customer_id;",
      solution:
        "CREATE TABLE customers(id INTEGER PRIMARY KEY, region TEXT NOT NULL);\nCREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, amount_cents INTEGER NOT NULL, status TEXT NOT NULL);\nINSERT INTO customers VALUES(1,'N'),(2,'N'),(3,'N'),(4,'S');\nINSERT INTO orders VALUES(10,1,100,'paid'),(11,2,100,'paid'),(12,3,40,'paid'),(13,1,900,'cancelled');\nWITH paid AS (\n  SELECT customer_id,SUM(amount_cents) AS total_cents\n  FROM orders WHERE status='paid' GROUP BY customer_id\n), totals AS (\n  SELECT c.region,c.id,COALESCE(p.total_cents,0) AS total_cents\n  FROM customers c LEFT JOIN paid p ON p.customer_id=c.id\n), ranked AS (\n  SELECT region,id,total_cents,\n    DENSE_RANK() OVER (PARTITION BY region ORDER BY total_cents DESC) AS rank\n  FROM totals\n)\nSELECT region,id,total_cents,rank FROM ranked\nWHERE rank <= 2 ORDER BY region,rank,id;",
      expected: "N|1|100|1\nN|2|100|1\nN|3|40|2\nS|4|0|1",
      answer: [
        "先把订单聚合到 customer_id 粒度，再 LEFT JOIN 到客户，保证每名客户一行并包含零消费客户；取消订单不计入。",
        "DENSE_RANK 让并列后下一名次连续。本题保留前两个不同金额名次，所以结果可能超过两名客户；ROW_NUMBER 会改变这一契约。",
        "可从 orders(status,customer_id) 等索引候选开始，用 EXPLAIN QUERY PLAN 和代表性数据验证，不能只凭小夹具断言性能提升；还要明确金额上限防止 SUM 整数溢出。",
      ],
      checks: [
        "并列第一、并列第二、仅一个客户与零消费地区。",
        "取消订单、同客户多笔支付与空订单表。",
        "比较完整期望行集合、排序与执行计划。",
      ],
      criteria: [
        "正确聚合且保留零消费客户",
        "按明确并列规则选择窗口函数",
        "稳定输出并覆盖业务边界",
        "提出基于执行计划的性能验证",
      ],
    },
  ],
);

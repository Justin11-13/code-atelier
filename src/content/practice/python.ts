import { practiceTrack } from "./types";
export const pythonPractice = practiceTrack(
  "python",
  "https://docs.python.org/3/tutorial/classes.html",
  [
    {
      term: "Aliasing / 可变对象别名",
      explanation:
        "赋值复制对象引用，浅复制只创建最外层容器。嵌套字典、列表仍可能共享；应先明确数据所有权，再决定是否复制，不能靠到处 deepcopy 掩盖契约不清。",
    },
    {
      term: "Contract / 设计契约",
      explanation:
        "函数要说明输入域、返回值和失败方式。bool 是 int 的子类，isinstance(True, int) 为真；金额应采用整数最小货币单位或 Decimal，并明确舍入规则。",
    },
    {
      term: "Complexity / 复杂度",
      explanation:
        "字典查找平均为 O(1)，不能当作所有输入下的最坏情况承诺。一次扫描聚合 n 条记录通常为 O(n) 时间、O(k) 附加空间，k 是不同键的数量。",
    },
    {
      term: "Test isolation / 测试隔离",
      explanation:
        "单元测试应覆盖边界、异常和不变式。每次调用必须有独立状态；测试通过不能证明所有输入正确，但能记录可重复的行为证据。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 20,
      title: "赋值、浅复制与函数副作用",
      prerequisites: [6, 9, 18],
      prompt:
        "a = [{'score': 1}]; b = list(a); b[0]['score'] = 9; b.append({'score': 2})。不运行代码，说明 a、b 的内容与两个容器及元素的身份关系。再提出一个不修改调用方数据的接口设计，说明何时不应该使用 deepcopy。",
      answer: [
        "a 为 [{'score': 9}]，b 为 [{'score': 9}, {'score': 2}]。a is b 为假，a[0] is b[0] 为真；追加只改变 b 的外层容器。",
        "可以把统计函数设计成只读遍历并返回新值；若确实要修改每个记录，构造新字典或明确要求调用方传入独立副本。",
        "deepcopy 对文件、连接或拥有特殊共享语义的对象未必适合，还增加成本；应先规定谁拥有修改权。",
      ],
      checks: [
        "画出两个列表到同一字典的引用图。",
        "区分重新绑定、外层结构修改与内层对象修改。",
        "用一个嵌套列表反例验证你的解释。",
      ],
      criteria: [
        "正确写出两个结果及长度",
        "解释外层独立与内层共享",
        "提出明确无副作用契约",
        "讨论复制成本与资源限制",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 25,
      title: "修复跨请求共享的默认列表",
      prerequisites: [9, 14, 24],
      prompt:
        "下面的收集器在没有传入 items 时，会把前一个请求的数据带到下一个请求。修复它，同时约定：调用方明确传入列表时就在该列表上追加。给出两种调用方式的测试，不要用全局变量。",
      starter:
        "def collect(value, items=[]):\n    items.append(value)\n    return items\n\nprint(collect(1))\nprint(collect(2))",
      solution:
        "def collect(value, items=None):\n    if items is None:\n        items = []\n    items.append(value)\n    return items\n\nassert collect(1) == [1]\nassert collect(2) == [2]\nexisting = [7]\nassert collect(8, existing) is existing\nassert existing == [7, 8]\nprint('4 checks passed')",
      expected: "4 checks passed",
      answer: [
        "默认参数在函数定义时求值一次，列表对象会被后续未提供该参数的调用共享。",
        "使用 None 作为缺省标记，并用 is None 判断；if not items 会把调用方明确提供的空列表也替换掉。",
        "第二组测试需要验证对象身份，单纯比较返回值无法证明保留了调用方的列表。",
      ],
      checks: [
        "连续两次省略 items 的调用互不污染。",
        "传入非空和空列表都保留同一对象。",
        "说明这个修复与线程安全的区别。",
      ],
      criteria: [
        "正确解释默认值求值时机",
        "使用 None 修复并保留显式列表",
        "测试独立调用与对象身份",
        "清楚说明副作用契约",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 45,
      title: "为报销记录实现可测试的金额聚合",
      prerequisites: [7, 9, 14, 24],
      prompt:
        "实现 totals(rows)：每行包含 category 非空字符串和 cents 非负整数，返回每类总分金额。拒绝 bool 金额、负数、缺字段与空分类；异常使用 ValueError。不得修改输入，输出分类去掉首尾空白。说明验证属于业务边界的原因。",
      starter:
        "def totals(rows):\n    result = {}\n    for row in rows:\n        result[row['category']] = row['cents']\n    return result\n\nprint(totals([{'category': 'food', 'cents': 100}, {'category': 'food', 'cents': 20}]))",
      solution:
        "def totals(rows):\n    result = {}\n    for row in rows:\n        if not isinstance(row, dict):\n            raise ValueError('row must be a dict')\n        category = row.get('category')\n        cents = row.get('cents')\n        if not isinstance(category, str) or not category.strip():\n            raise ValueError('category is required')\n        if type(cents) is not int or cents < 0:\n            raise ValueError('cents must be a non-negative integer')\n        key = category.strip()\n        result[key] = result.get(key, 0) + cents\n    return result\n\nrows = [{'category': ' food ', 'cents': 100}, {'category': 'food', 'cents': 20}]\nassert totals(rows) == {'food': 120}\nassert rows[0]['category'] == ' food '\nassert totals([]) == {}\nfor bad in [True, -1, 1.2, None]:\n    try:\n        totals([{'category': 'food', 'cents': bad}])\n    except ValueError:\n        pass\n    else:\n        raise AssertionError('invalid amount accepted')\nprint('aggregation checks passed')",
      expected: "aggregation checks passed",
      answer: [
        "采用整数分避免二进制浮点累加导致的金额误差；若存在换币或税额，应另定义精度和舍入规则。",
        "type(cents) is int 有意排除 bool；函数验证分类和金额，错误数据不会静默变成 0。",
        "单次扫描为 O(n) 平均时间，O(k) 空间；此函数只处理内存聚合，持久化、并发和幂等要在服务边界另行设计。",
      ],
      checks: [
        "重复分类、空输入、零金额与空白分类。",
        "缺失 cents、bool、负数、浮点和非字典行。",
        "输入在成功和失败后均未被修改。",
      ],
      criteria: [
        "聚合重复分类并正确规范化键",
        "严格验证业务输入并处理异常",
        "测试边界与不修改输入",
        "解释复杂度及金额表示选择",
      ],
    },
  ],
);

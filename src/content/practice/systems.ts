import { practiceTrack } from "./types";
export const cPractice = practiceTrack(
  "c",
  "https://www.gnu.org/software/libc/manual/html_node/Memory.html",
  [
    {
      term: "Lifetime / 存储期",
      explanation:
        "指针值与其所指对象的存储期是两件事。返回局部数组地址不会延长数组生命；释放堆对象后仍保存地址，也不能继续解引用。",
    },
    {
      term: "Bounds / 容量契约",
      explanation:
        "指针参数本身不携带数组容量。字符串复制应传入目标容量，并为终止 NUL 留空间；sizeof(pointer) 不是目标缓冲区长度。",
    },
    {
      term: "Undefined behavior / 未定义行为",
      explanation:
        "越界、使用已释放对象和某些整数溢出不是可依赖的错误返回。测试碰巧成功不代表正确，应使用编译警告、Sanitizer 和明确契约辅助检查。",
    },
    {
      term: "Byte vs text / 字节与文本",
      explanation:
        "fgetc 返回 int 以同时表示 unsigned char 值和 EOF。UTF-8 字节数、Unicode 码点和用户感知字符不同，ASCII 空白分词也不能宣称是通用自然语言分词。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 25,
      title: "指针、数组与所有权边界",
      prerequisites: [5, 8, 10, 14],
      prompt:
        '为什么 char* make_name(void) { char name[8] = "Ada"; return name; } 不能安全返回字符串？分别设计调用方提供缓冲区、返回堆内存、只读静态字符串三个接口，并说明释放责任与限制。',
      answer: [
        "name 是自动存储期数组，函数返回后其生命周期结束，返回的地址不能再合法访问；地址值还在并不表示对象还活着。",
        "调用方缓冲区方案应携带容量并报告失败；堆分配方案应清楚约定由调用方 free，失败可能返回 NULL。",
        "返回 const char* 静态字面量不由调用方释放，也不可修改；共享可变静态缓冲区还有重入和并发风险。",
      ],
      checks: [
        "区分数组对象、首元素地址与指针变量。",
        "解释 sizeof 参数中的 char* 与局部数组的差异。",
        "为每个方案写明失败行为及所有权。",
      ],
      criteria: [
        "定位自动对象生命周期结束",
        "正确设计缓冲区与容量契约",
        "规定堆分配的释放责任",
        "说明静态共享与只读限制",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 30,
      title: "安全复制有明确长度的标签",
      prerequisites: [8, 9, 10, 14],
      prompt:
        "下面错误地对目标指针使用 sizeof。改为 copy_label(dst, capacity, src, length)：空间不足返回 false 且不改变 dst；成功后追加 NUL。允许 length 为 0 时 src 为 NULL，允许源和目标重叠。避免 length + 1 溢出。",
      starter:
        '#include <stdio.h>\n#include <string.h>\nvoid copy_label(char *dst, const char *src) { snprintf(dst, sizeof(dst), "%s", src); }\nint main(void) { char label[16]; copy_label(label, "programming"); puts(label); return 0; }',
      solution:
        '#include <stdio.h>\n#include <string.h>\n#include <stdbool.h>\n#include <assert.h>\nbool copy_label(char *dst, size_t capacity, const char *src, size_t length) {\n    if (dst == NULL || capacity == 0 || length >= capacity || (length > 0 && src == NULL)) return false;\n    if (length > 0) memmove(dst, src, length);\n    dst[length] = \'\\0\';\n    return true;\n}\nint main(void) {\n    char label[16] = "keep";\n    assert(!copy_label(label, 4, "long", 4));\n    assert(strcmp(label, "keep") == 0);\n    assert(copy_label(label, sizeof label, "Ada", 3));\n    assert(strcmp(label, "Ada") == 0);\n    assert(copy_label(label, sizeof label, label + 1, 2));\n    assert(strcmp(label, "da") == 0);\n    assert(copy_label(label, sizeof label, NULL, 0));\n    assert(label[0] == \'\\0\');\n    puts("buffer checks passed");\n    return 0;\n}',
      expected: "buffer checks passed",
      answer: [
        "数组作为指针参数后没有容量信息，sizeof(dst) 得到指针本身大小。容量必须由拥有缓冲区的调用方传入。",
        "length >= capacity 同时给 NUL 留一字节并避免 length + 1 的整数溢出；所有校验先于写入，失败时原缓冲区不变。",
        "memmove 支持重叠。本函数仍要求 src 至少有 length 个可读字节、dst 确实有 capacity 字节，运行时无法凭裸指针自动证明这一点。",
      ],
      checks: [
        "刚好够放文本与 NUL、刚好少一字节。",
        "空数据、NULL、零容量与重叠复制。",
        "使用 -Wall -Wextra 与可用的 AddressSanitizer 验证参考实现。",
      ],
      criteria: [
        "改成显式容量与长度接口",
        "校验在写入前且不会溢出",
        "正确处理重叠和 NUL",
        "测试边界并说明调用方责任",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 50,
      title: "流式统计文本并处理最终半行",
      prerequisites: [7, 9, 13, 16, 24],
      prompt:
        "编写 stdin 文本统计器：输出行数、由 C locale 空白分隔的词数和字节数。非空且没有结尾换行的最后一行仍计入。区分 EOF 与字节，检查读取错误和计数溢出；不要一次读入整个文件。用 one two\\nthree 验证。",
      starter:
        "#include <stdio.h>\nint main(void) {\n    char c; int lines = 0;\n    while ((c = getchar()) != EOF) if (c == '\\n') lines++;\n    printf(\"%d\\n\", lines);\n    return 0;\n}",
      solution:
        "#include <stdio.h>\n#include <ctype.h>\n#include <stdbool.h>\n#include <stdint.h>\nint main(void) {\n    size_t bytes = 0, lines = 0, words = 0;\n    bool in_word = false;\n    int c, last = '\\n';\n    while ((c = fgetc(stdin)) != EOF) {\n        if (bytes == SIZE_MAX) { fputs(\"input too large\\n\", stderr); return 1; }\n        bytes++; last = c;\n        if (c == '\\n') lines++;\n        if (isspace((unsigned char)c)) in_word = false;\n        else if (!in_word) { words++; in_word = true; }\n    }\n    if (ferror(stdin)) { fputs(\"read failed\\n\", stderr); return 1; }\n    if (bytes > 0 && last != '\\n') lines++;\n    printf(\"%zu %zu %zu\\n\", lines, words, bytes);\n    return 0;\n}",
      stdin: "one two\nthree",
      expected: "2 3 13",
      answer: [
        "使用 int 接收 fgetc，才能无歧义地区分所有字节与 EOF；char 的有符号性依赖实现。",
        "有限状态 in_word 只在从空白切换为非空白时增加词数。按流处理 O(n) 时间、O(1) 额外空间。",
        "这是字节和 C locale 空白统计，不是 Unicode 字素或语言分词。0 字节输入有 0 行；CRLF 的 CR 计入字节但只有 LF 计入行数。",
      ],
      checks: [
        "空输入、一个换行、只有空白、末尾有/无换行。",
        "CRLF、多个连续空白与非 ASCII UTF-8。",
        "读取失败走非零退出路径，不把部分结果当作成功。",
      ],
      criteria: [
        "正确区分 EOF 与字节并流式处理",
        "正确统计词与最后半行",
        "检查错误和计数边界",
        "解释时间空间及文本语义",
      ],
    },
  ],
);
export const cppPractice = practiceTrack(
  "cpp",
  "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines",
  [
    {
      term: "RAII / 资源即初始化",
      explanation:
        "资源由对象生命周期管理，析构负责释放，异常路径也能清理。标准容器、unique_ptr 与锁守卫通常优于裸 new/delete 配对。",
    },
    {
      term: "Iterator invalidation / 迭代器失效",
      explanation:
        "vector 扩容可能让旧引用、指针和迭代器失效。reserve 能减少扩容但不能成为长期保存内部地址的通用正确性依据。",
    },
    {
      term: "Value return / 按值返回",
      explanation:
        "返回局部对象的引用会悬空，按值返回允许复制消除或移动。string_view 不拥有内容，使用时必须证明底层字符串仍存活。",
    },
    {
      term: "Strong guarantee / 强异常保证",
      explanation:
        "失败后保留调用方原状态是一种明确契约。可以先在局部构建结果，再在成功时返回；数值解析要校验完整消费与范围，不能静默截取合法前缀。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 25,
      title: "扩容之后旧引用为何失效",
      prerequisites: [4, 6, 9, 14],
      prompt:
        'std::vector<std::string> names{"Ada"}; const auto& first = names[0]; names.push_back("Bob"); 随后使用 first 为什么可能不安全？说明 size、capacity、reserve 和稳定业务标识的区别，并给出设计替代方案。',
      answer: [
        "push_back 超出 capacity 时会分配新存储并移动/复制元素，旧存储释放，first 可能成为悬空引用；size 只表示元素个数。",
        "reserve 可以提前增加容量，但后续插入超过保留量仍可能失效，而且删除等操作也有自己的失效规则。",
        "可保存索引并在使用前重新访问、保存独立字符串值，或选择符合稳定性需求的所有权结构；索引也可能因删除和重排改变，应区分容器位置与业务 ID。",
      ],
      checks: [
        "明确本段代码是可能失效，不能保证每次都会扩容。",
        "不要通过读取悬空引用的偶然结果证明安全。",
        "讨论 vector<unique_ptr<T>> 的对象地址与容器元素地址不同。",
      ],
      criteria: [
        "解释容量与重新分配",
        "说明失效的引用范围",
        "给出符合生命周期的替代方案",
        "区分索引、地址与业务身份",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 25,
      title: "修复返回局部字符串引用",
      prerequisites: [4, 8, 9, 24],
      prompt:
        "下面返回局部 std::string 的引用。修复为清晰的所有权接口，并用不同参数连续调用验证结果独立。不要改成共享 static 缓冲区或返回 string_view。",
      starter:
        '#include <iostream>\n#include <string>\nconst std::string& greeting(const std::string& name) {\n    std::string result = "Hi, " + name;\n    return result;\n}\nint main() { std::cout << greeting("Ada") << \'\\n\'; }',
      solution:
        '#include <iostream>\n#include <string>\n#include <cassert>\nstd::string greeting(const std::string& name) {\n    return "Hi, " + name;\n}\nint main() {\n    auto first = greeting("Ada");\n    auto second = greeting("Bob");\n    assert(first == "Hi, Ada");\n    assert(second == "Hi, Bob");\n    assert(greeting("") == "Hi, ");\n    std::cout << first << \'\\n\' << second << \'\\n\';\n}',
      expected: "Hi, Ada\nHi, Bob",
      answer: [
        "局部 result 在函数退出后销毁，返回其引用不延长生命周期。const 只限制通过该引用修改，并不提供所有权。",
        "按值返回把结果所有权交给调用方，现代 C++ 可使用复制消除或移动，不能为回避一次假想复制制造悬空对象。",
        "static 会引入共享状态、重入与并发问题；string_view 指向局部对象仍会悬空。",
      ],
      checks: [
        "连续调用后，第一个结果仍然保持不变。",
        "空姓名与包含空格的姓名。",
        "开启编译警告并说明为什么原实现属于未定义行为。",
      ],
      criteria: [
        "正确定位局部生命周期",
        "按值返回明确所有权",
        "测试连续与空调用",
        "解释 const、static 与 view 的限制",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 50,
      title: "严格解析并聚合库存数量",
      prerequisites: [5, 10, 14, 16, 24],
      prompt:
        "输入是 vector<pair<string,string>>，依次为 SKU 与十进制数量文本。SKU 非空，数量必须完整解析为非负 long long；重复 SKU 累加时检查溢出。返回按 SKU 排序的 map，失败抛异常且不修改输入。",
      starter:
        "#include <iostream>\n#include <string>\nint main() { std::cout << std::stoll(\"12units\") << '\\n'; }",
      solution:
        '#include <charconv>\n#include <iostream>\n#include <limits>\n#include <map>\n#include <stdexcept>\n#include <string>\n#include <vector>\n#include <cassert>\nusing Rows = std::vector<std::pair<std::string,std::string>>;\nstd::map<std::string,long long> aggregate(const Rows& rows) {\n    std::map<std::string,long long> result;\n    for (const auto& [sku,text] : rows) {\n        if (sku.empty()) throw std::invalid_argument("empty SKU");\n        long long value = 0;\n        const auto [end,error] = std::from_chars(text.data(),text.data()+text.size(),value);\n        if (error != std::errc{} || end != text.data()+text.size() || value < 0) throw std::invalid_argument("invalid quantity");\n        auto& total = result[sku];\n        if (value > std::numeric_limits<long long>::max()-total) throw std::overflow_error("quantity overflow");\n        total += value;\n    }\n    return result;\n}\nint main() {\n    Rows rows{{"pen","12"},{"pen","3"},{"book","0"}};\n    auto result = aggregate(rows);\n    assert(result.at("pen") == 15 && result.at("book") == 0);\n    assert(aggregate({}).empty());\n    bool rejected = false;\n    try { aggregate({{"pen","12units"}}); } catch (const std::invalid_argument&) { rejected = true; }\n    assert(rejected);\n    for (const auto& [sku,total] : result) std::cout << sku << ":" << total << \'\\n\';\n}',
      expected: "book:0\npen:15",
      answer: [
        "from_chars 返回结束位置与错误码，必须同时检查才能拒绝 12units 这类合法前缀。其格式不依赖当前 locale。",
        "在加法前比较 max-total，避免有符号溢出；所有累加值非负使这一检查成立。",
        "结果只在局部 map 中构建，失败时输入保持原样。n 行、k 个 SKU 时，映射操作 O(n log k)，附加空间 O(k)。",
      ],
      checks: [
        "重复 SKU、0、空输入与空 SKU。",
        "负数、空数量、前后杂字符与超出 long long。",
        "两次合法数量相加溢出。",
      ],
      criteria: [
        "完整消费并验证数值输入",
        "正确聚合及排序",
        "在加法前检测溢出并保留输入",
        "覆盖边界并说明复杂度",
      ],
    },
  ],
);
export const rustPractice = practiceTrack(
  "rust",
  "https://doc.rust-lang.org/book/",
  [
    {
      term: "Ownership / 所有权",
      explanation:
        "值有明确拥有者，移动转移所有权；共享借用与可变借用的约束帮助阻止无效引用和数据竞争，但不替你证明业务算法正确。",
    },
    {
      term: "Result / 可恢复错误",
      explanation:
        "Result 把成功或失败体现在类型中，? 沿调用链传播错误。对外部输入随意 unwrap 会把可恢复问题变成 panic，错误应带足够定位上下文。",
    },
    {
      term: "UTF-8 / 标量与字素",
      explanation:
        "String 长度按字节计，chars 遍历 Unicode 标量值，不是扩展字素簇。直接按字节切片可能落在 UTF-8 序列中部而 panic。",
    },
    {
      term: "Determinism / 可重复输出",
      explanation:
        "HashMap 的遍历顺序不应作为报表契约。BTreeMap 按键排序；整数聚合应使用 checked_add 等方法明确溢出策略。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 25,
      title: "借用规则与数据竞争解决了什么",
      prerequisites: [5, 6, 14, 18],
      prompt:
        "为什么在仍要使用 &items[0] 时，不能随意调用 items.push(...)？解释 Vec 扩容与引用有效性的关系。再说明 Rust 的借用规则为什么不能保证金额计算、权限判断或死锁逻辑一定正确。",
      answer: [
        "push 需要可变借用，并可能重新分配 Vec 存储；旧元素引用若仍在使用，扩容后可能失效。借用检查器在编译阶段阻止这一冲突。",
        "可以在修改前复制所需的小值、缩短共享借用使用范围，或保存索引后重新访问；克隆所有数据并不是默认最佳答案。",
        "内存安全与无数据竞争不等于业务正确。错误税率、遗漏授权检查、锁顺序形成死锁等仍要依靠设计审查与测试。",
      ],
      checks: [
        "区分共享借用、可变借用和 move。",
        "说明非词法生命周期按引用最后使用点分析。",
        "给出一个编译通过但业务结果错误的反例。",
      ],
      criteria: [
        "解释扩容与借用冲突",
        "提出不滥用 clone 的设计",
        "区分内存安全和业务正确",
        "提供反例与验证办法",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 25,
      title: "修复 UTF-8 字节切片 panic",
      prerequisites: [3, 6, 9, 24],
      prompt:
        "prefix 使用 &text[..n] 截取字符串，对中文和 emoji 可能 panic。把契约改为前 n 个 Unicode 标量值，返回拥有所有权的 String。测试中文、emoji、空文本与超长 n，并解释仍不等于按用户感知字符截断。",
      starter:
        'fn prefix(text: &str, n: usize) -> &str { &text[..n] }\nfn main() { println!("{}", prefix("你好Rust", 1)); }',
      solution:
        'fn prefix(text: &str, n: usize) -> String {\n    text.chars().take(n).collect()\n}\nfn main() {\n    assert_eq!(prefix("你好Rust", 2), "你好");\n    assert_eq!(prefix("😀ab", 1), "😀");\n    assert_eq!(prefix("", 10), "");\n    assert_eq!(prefix("ab", 9), "ab");\n    assert_eq!(prefix("e\\u{301}", 1), "e");\n    println!("unicode checks passed");\n}',
      expected: "unicode checks passed",
      answer: [
        "str 的索引以 UTF-8 字节边界为约束，n 不一定正好处在字符边界。chars().take(n) 不会截断编码序列。",
        "返回 String 让结果独立拥有数据，代价是分配与复制选中的字符；可按需求设计返回合法子切片的版本，但要正确计算字节边界。",
        "组合音标和某些 emoji 序列包含多个标量值。真正面向用户的截断可能需要 Unicode 字素分割库，本题并未声称解决这一需求。",
      ],
      checks: [
        "中文、四字节 emoji、n=0 与 n 超出长度。",
        "组合字符 e + U+0301 的结果与限制。",
        "说明时间成本与输出分配。",
      ],
      criteria: [
        "消除非法 UTF-8 切片",
        "按明确标量契约返回 String",
        "覆盖多字节和边界",
        "解释字素差异及成本",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 50,
      title: "带错误行号的库存导入器",
      prerequisites: [9, 10, 12, 16, 24],
      prompt:
        "实现 parse(lines)：每行 SKU,quantity，SKU 去掉首尾空白且非空，quantity 为 u64。重复 SKU 使用 checked_add；非法记录返回带行号的 Err，不用 unwrap 处理用户输入。成功结果用 BTreeMap 保持顺序，输入不变。",
      starter:
        'use std::collections::HashMap;\nfn main() {\n    let line = "pen,bad";\n    let parts: Vec<_> = line.split(\',\').collect();\n    let mut stock = HashMap::new();\n    stock.insert(parts[0], parts[1].parse::<u64>().unwrap());\n    println!("{:?}", stock);\n}',
      solution:
        'use std::collections::BTreeMap;\nfn parse(lines: &[&str]) -> Result<BTreeMap<String,u64>,String> {\n    let mut stock: BTreeMap<String,u64> = BTreeMap::new();\n    for (index,line) in lines.iter().enumerate() {\n        let fail = |message: &str| format!("line {}: {}", index+1, message);\n        let (sku,raw) = line.split_once(\',\').ok_or_else(|| fail("expected SKU,quantity"))?;\n        let sku = sku.trim();\n        if sku.is_empty() { return Err(fail("empty SKU")); }\n        let quantity = raw.trim().parse::<u64>().map_err(|_| fail("invalid quantity"))?;\n        let entry = stock.entry(sku.to_owned()).or_insert(0);\n        *entry = entry.checked_add(quantity).ok_or_else(|| fail("quantity overflow"))?;\n    }\n    Ok(stock)\n}\nfn main() {\n    let result = parse(&["pen,2"," book ,0","pen,3"]).expect("valid fixture");\n    assert_eq!(result.get("pen"), Some(&5));\n    assert!(parse(&[]).expect("empty fixture").is_empty());\n    assert_eq!(parse(&["pen,2","book,bad"]).unwrap_err(), "line 2: invalid quantity");\n    assert!(parse(&["pen,18446744073709551615","pen,1"]).is_err());\n    for (sku,quantity) in result { println!("{}:{}",sku,quantity); }\n}',
      expected: "book:0\npen:5",
      answer: [
        "split_once 与 parse 的失败被转成带行号的 Result 错误，? 传播错误，不把坏输入当作程序不可恢复故障。",
        "checked_add 定义溢出为失败。局部结果在 Err 时被丢弃，不会修改调用方输入或留下部分持久化结果。",
        "参考测试对已知合法夹具使用 expect，对未知外部输入不 unwrap；这是可信测试前置条件与生产输入边界的差别。",
      ],
      checks: [
        "重复 SKU、空列表、空键与缺逗号。",
        "负数、非数字、超出 u64、聚合溢出与额外逗号。",
        "检查错误行号和成功输出顺序。",
      ],
      criteria: [
        "正确解析与有序聚合",
        "传播带上下文的可恢复错误",
        "显式检测溢出且不改输入",
        "覆盖边界并解释测试中的 expect",
      ],
    },
  ],
);

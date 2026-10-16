import { practiceTrack } from "./types";
export const csharpPractice = practiceTrack(
  "csharp",
  "https://learn.microsoft.com/en-us/dotnet/csharp/",
  [
    {
      term: "Value and reference / 值与引用",
      explanation:
        "class 实例通常通过引用访问，struct 具有值复制语义，但 struct 内的引用字段仍指向同一对象。记录类型的值相等也不代表内部集合自动不可变。",
    },
    {
      term: "Deferred execution / 延迟执行",
      explanation:
        "许多 LINQ 查询在枚举时执行。ToList 创建当时的快照，反复枚举可能重复查询或读取变化后的数据；修改正在枚举的 List 通常会抛异常。",
    },
    {
      term: "Cancellation / 协作式取消",
      explanation:
        "CancellationToken 需要被被调用操作观察。取消不是随意中止线程；OperationCanceledException 应按取消语义传播，而不是被包装成一个成功的空结果。",
    },
    {
      term: "Dispose / 确定性释放",
      explanation:
        "GC 管理托管对象内存，不能替代及时释放文件句柄等资源。using 与 await using 对应同步或异步的资源生命周期，失败和取消路径也要覆盖。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 20,
      title: "LINQ 查询何时读取数据",
      prerequisites: [6, 15, 16],
      prompt:
        "numbers = new List<int>{1,2,3}; query = numbers.Where(x => x > 1); snapshot = query.ToList(); numbers.Add(4)。分别说明随后枚举 query 和 snapshot 的结果，解释为什么在数据库查询中重复枚举可能有额外成本。",
      answer: [
        "query 枚举时读取当前 numbers，因此得到 2、3、4；snapshot 已在添加 4 前创建，包含 2、3。",
        "IEnumerable 并不承诺数据已经物化。数据库提供程序通常在实际枚举时执行查询，重复枚举可能多次访问数据库，并可能读到不同状态。",
        "需要稳定快照时可在明确边界物化，但大数据集也要考虑分页、内存和数据一致性；ToList 不是所有性能问题的通用修复。",
      ],
      checks: [
        "区分查询定义、枚举和物化三个时刻。",
        "说明空源集合、重复枚举和外部数据变化。",
        "提出测量查询次数的方法。",
      ],
      criteria: [
        "正确推演两个序列",
        "解释延迟执行与物化",
        "讨论重复 I/O 和内存成本",
        "提出可验证的查询边界",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 25,
      title: "修复枚举时修改原列表",
      prerequisites: [6, 15, 16, 24],
      prompt:
        "把每个正数的负值追加到原列表，下面在 foreach 中 Add 会失效。修复后保持原正数顺序，再按同序追加负数；0 不应被追加。覆盖空列表，不要捕获并忽略 InvalidOperationException。",
      starter:
        'var values = new List<int> { 1, 0, 2 };\nforeach (var value in values.Where(x => x > 0)) values.Add(-value);\nConsole.WriteLine(string.Join(",", values));',
      solution:
        'var values = new List<int> { 1, 0, 2 };\nvar positives = values.Where(x => x > 0).ToList();\nvalues.AddRange(positives.Select(x => -x));\nif (!values.SequenceEqual(new[] { 1, 0, 2, -1, -2 })) throw new Exception("wrong result");\nvar empty = new List<int>();\nempty.AddRange(empty.Where(x => x > 0).ToList().Select(x => -x));\nif (empty.Count != 0) throw new Exception("empty failed");\nConsole.WriteLine(string.Join(",", values));',
      expected: "1,0,2,-1,-2",
      answer: [
        "查询依然枚举原 List，Add 会改变其版本，使现有枚举器失效；catch 后继续会隐藏未完成的工作。",
        "先把需要追加的输入物化成独立列表，再修改目标。该任务 O(n) 时间与 O(k) 附加空间，k 为正数数量。",
        "若改用索引循环，应固定初始长度，否则新追加元素可能再次被处理；还需考虑整数溢出，不过正 int 取负在本题输入域内安全。",
      ],
      checks: [
        "混合正数、负数和零。",
        "空列表与全非正数均不追加元素。",
        "确认最终顺序和原始数据都符合契约。",
      ],
      criteria: [
        "定位枚举器失效原因",
        "隔离枚举输入后再修改",
        "验证顺序与边界",
        "说明空间复杂度和替代方案",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 50,
      title: "可取消的异步文件行数统计",
      prerequisites: [14, 18, 20, 24],
      prompt:
        "实现 CountLinesAsync(paths, token)：逐个读取 UTF-8 文本，返回每个路径的行数；空文件是 0。相同路径按输入字符串去重，空白路径拒绝；I/O 错误和取消向上传播。不能用 ReadAllText 把所有大文件同时读进内存。",
      starter:
        'static Dictionary<string,int> CountLines(IEnumerable<string> paths) {\n    return paths.ToDictionary(path => path, path => File.ReadAllLines(path).Length);\n}\nConsole.WriteLine("Replace synchronous whole-file reading with an async contract.");',
      solution:
        'using System.Text;\nstatic async Task<Dictionary<string,int>> CountLinesAsync(IEnumerable<string> paths, CancellationToken token) {\n    ArgumentNullException.ThrowIfNull(paths);\n    var result = new Dictionary<string,int>(StringComparer.Ordinal);\n    foreach (var path in paths) {\n        token.ThrowIfCancellationRequested();\n        if (string.IsNullOrWhiteSpace(path)) throw new ArgumentException("blank path");\n        if (result.ContainsKey(path)) continue;\n        using var reader = new StreamReader(path, Encoding.UTF8);\n        int count = 0;\n        while (await reader.ReadLineAsync(token) is not null) count = checked(count + 1);\n        result.Add(path, count);\n    }\n    return result;\n}\nDirectory.CreateDirectory("fixture");\nawait File.WriteAllTextAsync("fixture/a.txt", "first\\nsecond");\nawait File.WriteAllTextAsync("fixture/empty.txt", "");\nvar counts = await CountLinesAsync(new[]{"fixture/a.txt","fixture/empty.txt","fixture/a.txt"}, CancellationToken.None);\nif (counts.Count != 2 || counts["fixture/a.txt"] != 2 || counts["fixture/empty.txt"] != 0) throw new Exception("counts failed");\nusing var cancelled = new CancellationTokenSource();\ncancelled.Cancel();\ntry { await CountLinesAsync(new[]{"fixture/a.txt"}, cancelled.Token); throw new Exception("cancel ignored"); }\ncatch (OperationCanceledException) {}\nConsole.WriteLine("file checks passed");',
      expected: "file checks passed",
      answer: [
        "StreamReader 按行读取，内存与单行长度有关，不需要把全部文件内容物化；这里只采用顺序 I/O，没有声称并行加速。",
        "using 确保成功、异常和取消时关闭文件。检查 token 并传入异步读取，取消会作为取消传播。",
        "路径按 Ordinal 字符串去重是显式契约，不代表处理了文件系统别名、大小写、符号链接和访问控制；服务接收外部路径时应另限制允许目录。",
      ],
      checks: [
        "空输入、空文件、最后一行没有换行、重复路径。",
        "不存在文件、空白路径与预先取消 token。",
        "读取中取消时确认文件句柄可释放。",
      ],
      criteria: [
        "实现按行异步统计与去重",
        "正确释放资源并传播取消",
        "覆盖文件与输入边界",
        "解释内存、路径和并发限制",
      ],
    },
  ],
);
export const vbPractice = practiceTrack(
  "vb",
  "https://learn.microsoft.com/en-us/dotnet/visual-basic/",
  [
    {
      term: "Option Strict / 显式转换",
      explanation:
        "Option Strict On 禁止隐式窄化转换和晚绑定，帮助把部分错误提前到编译期；外部文本仍需 TryParse 等运行时校验。",
    },
    {
      term: "Nothing / 默认值",
      explanation:
        "Nothing 对引用类型表示无对象，对非 Nullable 值类型表示默认值。Integer? 能区分缺失与 0，业务上不能把缺失成绩自动当作零分。",
    },
    {
      term: "LINQ / 集合查询",
      explanation:
        "查询通常延迟到枚举时执行；对 IEnumerable 计算 Count 后再遍历可能重复工作。需要单次流式处理时可在同一次循环累加并计数。",
    },
    {
      term: "Invariant culture / 数据交换格式",
      explanation:
        "CSV、日志等机器格式不应依赖当前地区的数字分隔符。应规定分隔符、引用、编码和数值 CultureInfo，完整 CSV 还需要处理带逗号与换行的引号字段。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 20,
      title: "缺失值与零分为什么不同",
      prerequisites: [3, 6, 13, 16],
      prompt:
        "成绩系统用 List(Of Integer?) 保存 80、Nothing、0。说明直接忽略缺失值时的平均分与把缺失当作零分的平均分；设计一个返回平均值和有效人数的契约，解释 Option Strict On 能防止什么、不能防止什么。",
      answer: [
        "忽略缺失时有效值为 80 和 0，平均分 40，有效人数 2；缺失当零时平均分为 80/3，二者回答了不同业务问题。",
        "无有效值时应返回 Nullable 平均值 Nothing 和人数 0，或清楚约定异常，不能静默除以 0。",
        "Option Strict On 可阻止部分隐式窄化和晚绑定，但不会自动验证成绩范围、CSV 格式或缺失值的业务规则。",
      ],
      checks: [
        "全缺失、空列表和有效零分。",
        "解释 Integer 与 Integer? 的 Nothing 语义。",
        "给出调用方如何显示未知平均分。",
      ],
      criteria: [
        "正确计算两种平均与人数",
        "设计缺失值返回契约",
        "解释严格类型检查边界",
        "覆盖空数据与全缺失",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 25,
      title: "修复整数除法造成的平均值截断",
      prerequisites: [3, 6, 9, 24],
      prompt:
        "VB 的反斜线是整数除法，下面把 3、4 的平均数算成 3。修复为 Double，并明确空输入应抛 ArgumentException。保留 Option Strict On，不能通过关闭严格检查掩盖问题。",
      starter:
        "Option Strict On\nModule Program\n    Sub Main()\n        Dim values = New Integer() {3, 4}\n        Console.WriteLine(values.Sum() \\ values.Length)\n    End Sub\nEnd Module",
      solution:
        'Option Strict On\nImports System.Globalization\nModule Program\n    Function Mean(values As Integer()) As Double\n        If values Is Nothing OrElse values.Length = 0 Then Throw New ArgumentException("values required")\n        Dim total As Double = 0\n        For Each value In values\n            total += value\n        Next\n        Return total / values.Length\n    End Function\n    Sub Main()\n        If Mean(New Integer() {3, 4}) <> 3.5 Then Throw New Exception("mean failed")\n        Try\n            Mean(Array.Empty(Of Integer)())\n            Throw New Exception("empty accepted")\n        Catch ex As ArgumentException\n        End Try\n        Console.WriteLine(Mean(New Integer() {3, 4}).ToString(CultureInfo.InvariantCulture))\n    End Sub\nEnd Module',
      expected: "3.5",
      answer: [
        "反斜线执行整数除法；本题需要真除法 /，并让累加器与返回值使用 Double。",
        "Double 累加避免 Integer 总和先溢出的路径，但浮点仍有限精度；精确金额应另选 Decimal 和舍入规则。",
        "验证空数组和 Nothing 后再除法，错误输入不会返回一个误导性结果。",
      ],
      checks: [
        "3、4 返回 3.5；负数和单元素。",
        "空数组和 Nothing 明确失败。",
        "使用 InvariantCulture 生成测试所需的稳定文本。",
      ],
      criteria: [
        "识别整数除法运算符",
        "保留严格类型并正确返回 Double",
        "处理空输入并测试",
        "解释溢出和显示格式",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 45,
      title: "设计带行号的成绩导入校验",
      prerequisites: [9, 13, 18, 24],
      prompt:
        "本题是受限格式 name,score：每行恰好一个逗号，不支持引号字段。姓名非空、分数为 0–100 的整数。实现解析器，返回所有有效成绩与带行号的错误，不能因为一行失败丢弃前面成功记录。说明何时必须改用完整 CSV 解析器。",
      starter:
        'Option Strict On\nModule Program\n    Sub Main()\n        Dim line = "Ada,90"\n        Dim parts = line.Split(","c)\n        Console.WriteLine(Integer.Parse(parts(1)))\n    End Sub\nEnd Module',
      solution:
        'Option Strict On\nImports System.Globalization\nModule Program\n    Function ParseRows(lines As IEnumerable(Of String)) As (Scores As List(Of Integer), Errors As List(Of String))\n        Dim scores As New List(Of Integer)\n        Dim errors As New List(Of String)\n        Dim number = 0\n        For Each line In lines\n            number += 1\n            Dim parts = If(line, "").Split(","c)\n            Dim score As Integer\n            If parts.Length <> 2 OrElse parts(0).Trim() = "" OrElse Not Integer.TryParse(parts(1), NumberStyles.Integer, CultureInfo.InvariantCulture, score) OrElse score < 0 OrElse score > 100 Then\n                errors.Add($"line {number}: invalid record")\n            Else\n                scores.Add(score)\n            End If\n        Next\n        Return (scores, errors)\n    End Function\n    Sub Main()\n        Dim result = ParseRows(New String() {"Ada,90", "Bob,bad", "Cara,0", " ,20", "Dan,101"})\n        If Not result.Scores.SequenceEqual(New Integer() {90, 0}) OrElse result.Errors.Count <> 3 Then Throw New Exception("validation failed")\n        Console.WriteLine(String.Join(",", result.Scores))\n        Console.WriteLine(String.Join(";", result.Errors))\n    End Sub\nEnd Module',
      expected:
        "90,0\nline 2: invalid record;line 4: invalid record;line 5: invalid record",
      answer: [
        "TryParse 将预期的坏数据转为可处理的分支，错误带输入行号便于用户修复；不能用 Catch 后返回 0 混淆合法零分。",
        "格式限制必须公开。如果姓名允许逗号、引号或换行，Split 已不满足 CSV 语法，应使用成熟解析器而不是增加临时替换。",
        "一次扫描 O(n) 行，错误与成绩结果占 O(n) 空间；大文件可以分批报告并设置最大行长与记录数量。",
      ],
      checks: [
        "0、100、负数、101、空姓名和非数字。",
        "额外逗号、空行与空输入。",
        "成功行顺序与错误行号可重复验证。",
      ],
      criteria: [
        "正确解析并分离成功与失败",
        "严格验证范围并保留合法零分",
        "保留行号且不中断整批",
        "说明受限格式和完整 CSV 差别",
      ],
    },
  ],
);
export const javaPractice = practiceTrack(
  "java",
  "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/module-summary.html",
  [
    {
      term: "equals / hashCode 契约",
      explanation:
        "equals 相等的对象必须有相同 hashCode。用作 HashMap 键的字段若插入后改变，可能导致检索失败；不可变键或 record 通常更易维护。",
    },
    {
      term: "Exception boundary / 异常边界",
      explanation:
        "异常表示失败语义，不应被空 catch 吞掉。业务拒绝、无效输入与基础设施失败应按接口契约区分，try-with-resources 负责可关闭资源的生命周期。",
    },
    {
      term: "Collection iteration / 集合枚举",
      explanation:
        "增强 for 底层使用迭代器，直接改变 ArrayList 结构可能触发 ConcurrentModificationException。需要删除时用受支持的迭代器操作或 removeIf。",
    },
    {
      term: "Deterministic output / 确定性输出",
      explanation:
        "HashMap 不保证适合报表的遍历顺序。排名必须明确排序主键及并列规则，才能获得稳定测试和一致的用户体验。",
    },
  ],
  [
    {
      kind: "theory",
      level: "Degree",
      minutes: 20,
      title: "可变对象为什么不适合做哈希键",
      prerequisites: [8, 9, 14, 15],
      prompt:
        "User 的 equals/hashCode 都依据 email。把 User 放入 HashMap 后修改 email，为什么 get(user) 可能找不到原值？说明引用相同并不能挽救这个设计，给出不可变键方案与测试思路。",
      answer: [
        "插入时根据旧 hashCode 选择桶；修改后检索按新 hashCode 查找，可能根本不会访问原来的桶。相同引用不保证跨桶定位。",
        "使用不可变 email 字符串或 record UserKey(String email)，规范化规则应在创建键时确定，不能在存储期间变化。",
        "测试相等对象的 hashCode 一致、不同对象同 email 可检索、插入后键无法被业务方法修改。哈希碰撞允许存在，不能要求不同对象一定有不同哈希。",
      ],
      checks: [
        "区分 equals 相等、引用相同和哈希相同。",
        "解释为什么某些输入碰巧仍能检索不是设计正确。",
        "讨论大小写规范化是否符合产品业务规则。",
      ],
      criteria: [
        "解释桶定位与可变哈希",
        "给出不可变键及规范化边界",
        "正确描述 equals/hashCode 关系",
        "设计可重复的契约测试",
      ],
    },
    {
      kind: "debug",
      level: "Degree",
      minutes: 25,
      title: "安全移除连续不合格记录",
      prerequisites: [6, 9, 14],
      prompt:
        "下面用增强 for 删除小于 60 的成绩，可能抛异常或漏掉连续记录。保留合格记录的原顺序并修复；测试连续失败、边界 60 与空输入。",
      starter:
        "import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    List<Integer> scores = new ArrayList<>(List.of(10,20,60,80));\n    for (int score : scores) if (score < 60) scores.remove(Integer.valueOf(score));\n    System.out.println(scores);\n  }\n}",
      solution:
        'import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    List<Integer> scores = new ArrayList<>(List.of(10,20,60,80));\n    scores.removeIf(score -> score < 60);\n    if (!scores.equals(List.of(60,80))) throw new AssertionError("wrong result");\n    List<Integer> empty = new ArrayList<>();\n    empty.removeIf(score -> score < 60);\n    if (!empty.isEmpty()) throw new AssertionError("empty failed");\n    System.out.println(scores);\n  }\n}',
      expected: "[60, 80]",
      answer: [
        "增强 for 使用枚举器，直接调用列表的结构删除不符合该枚举器的修改协议。",
        "removeIf 表达筛选意图，并保留剩余元素的相对顺序；若业务不允许修改输入，应构建新的结果列表。",
        "下标正向删除后索引变化可能跳过相邻元素；不是捕获异常就能修复数据完整性。",
      ],
      checks: [
        "10、20 连续不合格都被删除。",
        "60 保留，空输入正常。",
        "说明传入 List.of 的不可变列表与 ArrayList 的区别。",
      ],
      criteria: [
        "定位结构修改问题",
        "使用正确集合操作并保序",
        "验证连续项和边界",
        "说明可变性契约与复杂度",
      ],
    },
    {
      kind: "intern",
      level: "Intern",
      minutes: 45,
      title: "生成稳定的词频 Top K",
      prerequisites: [6, 7, 14, 16, 24],
      prompt:
        "实现 topK(text,k)：以非英文字母分隔单词，使用 Locale.ROOT 转小写；先按频率降序，再按单词升序打破并列。k 不得为负；空文本返回空列表。说明为什么语言范围与排序规则必须出现在接口契约中。",
      starter:
        'import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Map<String,Integer> counts = new HashMap<>();\n    for (String word : "pear apple pear banana".split(" ")) counts.merge(word,1,Integer::sum);\n    System.out.println(counts);\n  }\n}',
      solution:
        'import java.util.*;\npublic class Main {\n  static List<String> topK(String text, int k) {\n    Objects.requireNonNull(text);\n    if (k < 0) throw new IllegalArgumentException("k must be non-negative");\n    Map<String,Integer> counts = new HashMap<>();\n    for (String word : text.toLowerCase(Locale.ROOT).split("[^a-z]+")) {\n      if (!word.isEmpty()) counts.merge(word,1,Math::addExact);\n    }\n    return counts.entrySet().stream()\n      .sorted(Comparator.<Map.Entry<String,Integer>>comparingInt(Map.Entry::getValue).reversed().thenComparing(Map.Entry::getKey))\n      .limit(k).map(entry -> entry.getKey() + ":" + entry.getValue()).toList();\n  }\n  public static void main(String[] args) {\n    var result = topK("Pear apple pear banana BANANA",3);\n    if (!result.equals(List.of("banana:2","pear:2","apple:1"))) throw new AssertionError("ranking failed");\n    if (!topK("",3).isEmpty() || !topK("x",0).isEmpty()) throw new AssertionError("empty failed");\n    System.out.println(String.join(",",result));\n  }\n}',
      expected: "banana:2,pear:2,apple:1",
      answer: [
        "Map 负责聚合，比较器明确主排序和并列规则，不依赖 HashMap 的偶然遍历顺序。",
        "n 个字符、m 个不同词时，聚合平均 O(n)，完整排序 O(m log m)，结果占 O(m) 统计空间；当 m 很大且 k 小时可考虑有界堆。",
        "本题只处理英文 ASCII 单词；真实多语言分词、Unicode 规范化和地区排序是额外需求，不能把非英文字母简单丢弃后声称支持所有语言。",
      ],
      checks: [
        "重复大小写、标点、并列频率。",
        "k 为 0、超过词数、负数与空文本。",
        "重复运行的顺序稳定，输入文本不被改动。",
      ],
      criteria: [
        "正确规范化并聚合",
        "稳定双重排序并限制数量",
        "覆盖边界和非法 k",
        "解释复杂度与国际化范围",
      ],
    },
  ],
);

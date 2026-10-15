import { project as p } from "./builder";
import { f } from "./projects";
export const cProjects = [
  p(
    "c",
    "guided",
    "通讯录",
    true,
    "实现可追加和列出记录的本地通讯录，显式检查缓冲区和文件错误。",
    [
      "定义 add/list 命令",
      "限制姓名与电话号码字符",
      "追加 TSV 记录",
      "读取并显示原有记录",
    ],
    [
      "add Ada 12345 后 list 显示该记录",
      "换行和制表符输入被拒绝",
      "文件无法打开时返回失败状态",
    ],
    [
      f(
        "contacts.c",
        `#include <stdio.h>
#include <string.h>
static int valid(const char *s){return *s&&strlen(s)<=64&&!strpbrk(s,"\\t\\r\\n");}
int main(int argc,char **argv){
 if(argc<2){fputs("Usage: contacts add NAME PHONE | list\\n",stderr);return 1;}
 if(strcmp(argv[1],"add")==0){
  if(argc!=4||!valid(argv[2])||!valid(argv[3])){fputs("Invalid name or phone\\n",stderr);return 1;}
  FILE *f=fopen("contacts.tsv","a");if(!f){perror("open");return 1;}
  int failed=fprintf(f,"%s\\t%s\\n",argv[2],argv[3])<0;failed|=fclose(f)!=0;if(failed)return 1;
 }else if(strcmp(argv[1],"list")!=0||argc!=2){fputs("Unknown command\\n",stderr);return 1;}
 FILE *f=fopen("contacts.tsv","r");if(!f){perror("open; add a record first");return 1;}
 char line[140];while(fgets(line,sizeof line,f))fputs(line,stdout);int failed=ferror(f);fclose(f);return failed?1:0;
}`,
      ),
    ],
    "gcc -std=c17 -Wall -Wextra contacts.c -o contacts\n./contacts add Ada 12345\n./contacts list",
  ),
  p(
    "c",
    "independent",
    "文本统计工具",
    false,
    "逐字节读取文件，统计字节、单词与行数，不把大文件一次性载入内存。",
    [
      "验证文件参数",
      "用 fgetc 流式读取",
      "使用 unsigned char 范围进行字符分类",
      "处理末行没有换行的文件",
    ],
    [
      "sample.txt 输出 26 bytes、4 words、2 lines",
      "空文件输出全部零",
      "不存在文件报告错误",
    ],
    [
      f(
        "stats.c",
        `#include <stdio.h>
#include <ctype.h>
int main(int argc,char **argv){
 if(argc!=2){fputs("Usage: stats FILE\\n",stderr);return 1;}
 FILE *file=fopen(argv[1],"rb");if(!file){perror("open");return 1;}
 unsigned long long bytes=0,words=0,lines=0;int ch,last='\\n',inside=0;
 while((ch=fgetc(file))!=EOF){bytes++;if(ch=='\\n')lines++;if(isspace((unsigned char)ch))inside=0;else if(!inside){words++;inside=1;}last=ch;}
 int failed=ferror(file);fclose(file);if(failed){fputs("Read failed\\n",stderr);return 1;}
 if(bytes&&last!='\\n')lines++;
 printf("%llu bytes, %llu words, %llu lines\\n",bytes,words,lines);return 0;
}`,
      ),
      f("sample.txt", "learn code\npractice daily\n"),
    ],
    "gcc -std=c17 -Wall -Wextra stats.c -o stats\n./stats sample.txt",
  ),
];
export const cppProjects = [
  p(
    "cpp",
    "guided",
    "库存管理器",
    true,
    "用 map、文件流和明确的数值约束实现持久化库存。",
    [
      "读取 TSV 到 map",
      "实现 add NAME COUNT 与 list",
      "验证数量非负且不会溢出",
      "保存全部商品并稳定输出",
    ],
    [
      "add pen 3 后 list 显示 pen:3",
      "重复添加正确累加",
      "非法数量和损坏文件拒绝",
    ],
    [
      f(
        "inventory.cpp",
        `#include <iostream>
#include <fstream>
#include <map>
#include <string>
#include <limits>
#include <stdexcept>
int number(const std::string& text){size_t pos;int value=std::stoi(text,&pos);if(pos!=text.size()||value<0)throw std::runtime_error("invalid count");return value;}
int main(int argc,char**argv){try{
 std::map<std::string,int> stock;std::ifstream input("inventory.tsv");std::string name,count;
 while(std::getline(input,name,'\\t')){if(!std::getline(input,count)||name.empty())throw std::runtime_error("invalid data");stock[name]=number(count);}
 if(argc==4&&std::string(argv[1])=="add"){
  name=argv[2];if(name.empty()||name.find_first_of("\\t\\r\\n")!=std::string::npos)throw std::runtime_error("invalid name");int n=number(argv[3]);if(stock[name]>std::numeric_limits<int>::max()-n)throw std::runtime_error("count overflow");stock[name]+=n;
  std::ofstream output("inventory.tsv");if(!output)throw std::runtime_error("write failed");for(const auto&[key,value]:stock)output<<key<<'\\t'<<value<<'\\n';if(!output)throw std::runtime_error("write failed");
 }else if(argc!=2||std::string(argv[1])!="list")throw std::runtime_error("Usage: add NAME COUNT | list");
 for(const auto&[key,value]:stock)std::cout<<key<<':'<<value<<'\\n';
}catch(const std::exception&e){std::cerr<<e.what()<<'\\n';return 1;}}`,
      ),
    ],
    "g++ -std=c++20 -Wall -Wextra inventory.cpp -o inventory\n./inventory add pen 3\n./inventory list",
  ),
  p(
    "cpp",
    "independent",
    "文件检索工具",
    false,
    "递归查找文件名中包含关键字的文件，并按路径排序输出。",
    [
      "校验根目录和关键词",
      "递归遍历并处理权限",
      "只匹配普通文件",
      "排序后显示相对路径",
    ],
    ["关键字匹配文件名子串", "目录不被当作文件输出", "根目录不存在时返回错误"],
    [
      f(
        "find.cpp",
        `#include <filesystem>
#include <iostream>
#include <vector>
#include <algorithm>
#include <string>
namespace fs=std::filesystem;
int main(int argc,char**argv){try{
 if(argc!=3||std::string(argv[2]).empty())throw std::runtime_error("Usage: find ROOT KEYWORD");
 fs::path root=argv[1];if(!fs::is_directory(root))throw std::runtime_error("Root is not a directory");
 std::vector<std::string> results;
 for(const auto& entry:fs::recursive_directory_iterator(root,fs::directory_options::skip_permission_denied)){
  std::error_code error;if(entry.is_regular_file(error)&&!error&&entry.path().filename().string().find(argv[2])!=std::string::npos)results.push_back(fs::relative(entry.path(),root).generic_string());
 }
 std::sort(results.begin(),results.end());for(const auto& path:results)std::cout<<path<<'\\n';
}catch(const std::exception&e){std::cerr<<e.what()<<'\\n';return 1;}}`,
      ),
    ],
    "g++ -std=c++20 -Wall -Wextra find.cpp -o find\n./find . cpp",
  ),
];
export const javaProjects = [
  p(
    "java",
    "guided",
    "成绩管理器",
    true,
    "从本地 TSV 文件读取成绩，验证范围后生成班级汇总。",
    [
      "定义姓名与成绩输入",
      "检查每行字段数量",
      "计算平均、最高与通过数",
      "处理空数据及错误行",
    ],
    [
      "示例平均分 75.00、最高分 90",
      "成绩不在 0–100 时报告行号",
      "空文件显示 No records",
    ],
    [
      f(
        "Main.java",
        `import java.nio.file.*;
import java.util.*;
public class Main{
 public static void main(String[] args){try{
  if(args.length!=1)throw new IllegalArgumentException("Usage: java Main.java grades.tsv");
  var lines=Files.readAllLines(Path.of(args[0]));var scores=new ArrayList<Integer>();int line=0;
  for(String raw:lines){line++;if(raw.isBlank())continue;String[] fields=raw.split("\\t",-1);if(fields.length!=2||fields[0].isBlank())throw new IllegalArgumentException("Invalid row "+line);int score=Integer.parseInt(fields[1]);if(score<0||score>100)throw new IllegalArgumentException("Invalid score at "+line);scores.add(score);}
  if(scores.isEmpty()){System.out.println("No records");return;}
  System.out.printf(Locale.ROOT,"Average: %.2f%n",scores.stream().mapToInt(Integer::intValue).average().orElse(0));
  System.out.println("Max: "+Collections.max(scores));System.out.println("Passed: "+scores.stream().filter(n->n>=60).count());
 }catch(Exception e){System.err.println(e.getMessage());System.exit(1);}}
}`,
      ),
      f("grades.tsv", "Ada\t90\nLin\t60"),
    ],
    "java Main.java grades.tsv",
  ),
  p(
    "java",
    "independent",
    "日志分析工具",
    false,
    "逐行流式分析 INFO、WARN、ERROR 日志，保留非法行数量。",
    [
      "定义 LEVEL message 日志格式",
      "流式读取每一行",
      "按等级聚合并计数非法行",
      "固定顺序输出结果",
    ],
    [
      "示例 INFO=1、WARN=1、ERROR=1",
      "未知等级记入 INVALID",
      "缺失文件以非零状态退出",
    ],
    [
      f(
        "Main.java",
        `import java.nio.file.*;
import java.util.*;
public class Main{
 public static void main(String[]args){try{
  if(args.length!=1)throw new IllegalArgumentException("Usage: java Main.java app.log");
  Map<String,Long> counts=new LinkedHashMap<>();for(String level:List.of("INFO","WARN","ERROR","INVALID"))counts.put(level,0L);
  try(var reader=Files.newBufferedReader(Path.of(args[0]))){String line;while((line=reader.readLine())!=null){int space=line.indexOf(' ');String level=space>0?line.substring(0,space):"INVALID";if(!counts.containsKey(level)||space==line.length()-1)level="INVALID";counts.put(level,counts.get(level)+1);}}
  counts.forEach((key,value)->System.out.println(key+": "+value));
 }catch(Exception e){System.err.println(e.getMessage());System.exit(1);}}
}`,
      ),
      f("app.log", "INFO started\nWARN low cache\nERROR bad input"),
    ],
    "java Main.java app.log",
  ),
];
const vbproj =
  '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net10.0</TargetFramework><RootNamespace>Practice</RootNamespace><OptionStrict>On</OptionStrict></PropertyGroup></Project>';
export const vbProjects = [
  p(
    "vb",
    "guided",
    "成绩管理器",
    true,
    "使用 TextFieldParser 正确解析 CSV，以明确类型计算统计结果。",
    [
      "读取表头并验证两列格式",
      "使用 Integer.TryParse 验证成绩",
      "计算平均与通过人数",
      "报告空文件和非法行",
    ],
    ["示例平均分为 75.00", "支持引号包围的姓名字段", "成绩超出范围时失败"],
    [
      f("Practice.vbproj", vbproj),
      f(
        "Program.vb",
        `Option Strict On
Imports System
Imports System.Collections.Generic
Imports System.Linq
Imports System.Globalization
Imports Microsoft.VisualBasic.FileIO
Module Program
Sub Main(args As String())
Try
 If args.Length <> 1 Then Throw New ArgumentException("Pass grades.csv")
 Dim scores As New List(Of Integer)
 Using reader As New TextFieldParser(args(0))
  reader.TextFieldType = FieldType.Delimited
  reader.SetDelimiters(",")
  Dim header = reader.ReadFields()
  If header Is Nothing OrElse String.Join(",", header) <> "name,score" Then Throw New Exception("Invalid header")
  While Not reader.EndOfData
   Dim fields = reader.ReadFields()
   Dim score As Integer
   If fields Is Nothing OrElse fields.Length <> 2 OrElse String.IsNullOrWhiteSpace(fields(0)) OrElse Not Integer.TryParse(fields(1), score) OrElse score < 0 OrElse score > 100 Then Throw New Exception("Invalid score row")
   scores.Add(score)
  End While
 End Using
 If scores.Count = 0 Then
  Console.WriteLine("No records")
 Else
  Console.WriteLine("Average: " & scores.Average().ToString("F2", CultureInfo.InvariantCulture))
  Console.WriteLine("Passed: " & scores.Where(Function(n) n >= 60).Count())
 End If
Catch ex As Exception
 Console.Error.WriteLine(ex.Message)
 Environment.ExitCode = 1
End Try
End Sub
End Module`,
      ),
      f("grades.csv", "name,score\nAda,90\nLin,60"),
    ],
    "dotnet run --project Practice.vbproj -- grades.csv",
  ),
  p(
    "vb",
    "independent",
    "CSV 报表工具",
    false,
    "按商品类别聚合销售额，使用 Decimal 与文化无关解析保护数值语义。",
    [
      "验证 category/amount 表头",
      "解析非负 Decimal",
      "按类别累加并排序",
      "输出两位小数报表",
    ],
    [
      "示例 book=10.00、pen=2.00",
      "非法金额不进入统计",
      "字段中的逗号由 CSV 解析器处理",
    ],
    [
      f("Practice.vbproj", vbproj),
      f(
        "Program.vb",
        `Option Strict On
Imports System
Imports System.Collections.Generic
Imports System.Globalization
Imports Microsoft.VisualBasic.FileIO
Module Program
Sub Main(args As String())
Try
 If args.Length <> 1 Then Throw New ArgumentException("Pass sales.csv")
 Dim totals As New SortedDictionary(Of String, Decimal)
 Using reader As New TextFieldParser(args(0))
  reader.TextFieldType = FieldType.Delimited
  reader.SetDelimiters(",")
  Dim header = reader.ReadFields()
  If header Is Nothing OrElse String.Join(",", header) <> "category,amount" Then Throw New Exception("Invalid header")
  While Not reader.EndOfData
   Dim row = reader.ReadFields()
   Dim amount As Decimal
   If row Is Nothing OrElse row.Length <> 2 OrElse String.IsNullOrWhiteSpace(row(0)) OrElse Not Decimal.TryParse(row(1), NumberStyles.Number, CultureInfo.InvariantCulture, amount) OrElse amount < 0 Then Throw New Exception("Invalid row")
   Dim key = row(0).Trim()
   If Not totals.ContainsKey(key) Then totals(key) = 0
   totals(key) += amount
  End While
 End Using
 For Each pair In totals
  Console.WriteLine(pair.Key & ": " & pair.Value.ToString("F2", CultureInfo.InvariantCulture))
 Next
Catch ex As Exception
 Console.Error.WriteLine(ex.Message)
 Environment.ExitCode = 1
End Try
End Sub
End Module`,
      ),
      f("sales.csv", "category,amount\nbook,7\nbook,3\npen,2"),
    ],
    "dotnet run --project Practice.vbproj -- sales.csv",
  ),
];
export const rProjects = [
  p(
    "r",
    "guided",
    "成绩统计报告",
    true,
    "清理并验证成绩数据，输出总体统计与逐条通过状态。",
    [
      "读取 name/score CSV",
      "拒绝缺失姓名和非法成绩",
      "计算均值、中位数与通过数",
      "输出带状态的 CSV",
    ],
    [
      "示例平均分 75、中位数 75",
      "空数据输出 No records",
      "生成 grades-report.csv 且无额外行名列",
    ],
    [
      f(
        "grades.R",
        `args <- commandArgs(trailingOnly=TRUE)
tryCatch({
 if(length(args)!=1) stop("Pass grades.csv")
 d <- read.csv(args[1], stringsAsFactors=FALSE)
 if(!all(c("name","score") %in% names(d))) stop("name/score required")
 if(anyNA(d$name)||any(!nzchar(trimws(d$name)))) stop("invalid name")
 d$score <- suppressWarnings(as.numeric(d$score))
 if(any(!is.finite(d$score))||any(d$score<0|d$score>100)) stop("invalid score")
 if(nrow(d)==0) {cat("No records\\n")} else {
  cat("Average:",mean(d$score),"\\nMedian:",median(d$score),"\\nPassed:",sum(d$score>=60),"\\n")
  d$status <- ifelse(d$score>=60,"pass","retry")
  write.csv(d,"grades-report.csv",row.names=FALSE)
 }
},error=function(e){message(conditionMessage(e));quit(status=1)})`,
      ),
      f("grades.csv", "name,score\nAda,90\nLin,60"),
    ],
    "Rscript grades.R grades.csv",
  ),
  p(
    "r",
    "independent",
    "销售数据分析",
    false,
    "按类别汇总销售并生成 CSV 报表与柱状图，明确空数据和非法金额处理。",
    [
      "验证 CSV 列和金额",
      "按 category 聚合",
      "导出汇总数据",
      "打开并关闭图形设备",
    ],
    [
      "book 总额为 10，pen 为 2",
      "生成 sales-report.csv 和 sales-plot.pdf",
      "空数据给出提示且不尝试绘图",
    ],
    [
      f(
        "sales.R",
        `args <- commandArgs(trailingOnly=TRUE)
tryCatch({
 if(length(args)!=1) stop("Pass sales.csv")
 d <- read.csv(args[1], stringsAsFactors=FALSE)
 if(!all(c("category","amount") %in% names(d))) stop("category/amount required")
 d$amount <- suppressWarnings(as.numeric(d$amount))
 if(anyNA(d$category)||any(!nzchar(trimws(d$category)))||any(!is.finite(d$amount))||any(d$amount<0)) stop("invalid sales row")
 if(nrow(d)==0) {cat("No records\\n")} else {
  summary <- aggregate(amount ~ category,d,sum)
  summary <- summary[order(summary$category),]
  write.csv(summary,"sales-report.csv",row.names=FALSE)
  pdf("sales-plot.pdf")
  tryCatch(barplot(summary$amount,names.arg=summary$category,ylab="Amount",col="#367fc6"),finally=invisible(dev.off()))
  for(i in seq_len(nrow(summary))) cat(summary$category[i],summary$amount[i],sep=": ",fill=TRUE)
 }
},error=function(e){message(conditionMessage(e));quit(status=1)})`,
      ),
      f("sales.csv", "category,amount\nbook,7\nbook,3\npen,2"),
    ],
    "Rscript sales.R sales.csv",
  ),
];
export const sqlProjects = [
  p(
    "sql",
    "guided",
    "图书借阅分析",
    true,
    "建立图书与借阅关系，查询借阅次数、未归还记录和逾期情况。",
    [
      "创建主外键约束",
      "插入固定教学数据",
      "用左连接统计所有图书",
      "以固定日期计算逾期",
    ],
    [
      "Book A 借阅 2 次、Book B 借阅 1 次",
      "未归还记录共 2 条",
      "以 2026-01-10 为基准，逾期记录为 1 条",
    ],
    [
      f(
        "library.sql",
        `PRAGMA foreign_keys=ON;
CREATE TABLE books(id INTEGER PRIMARY KEY,title TEXT NOT NULL);
CREATE TABLE loans(id INTEGER PRIMARY KEY,book_id INTEGER NOT NULL REFERENCES books(id),due TEXT NOT NULL,returned TEXT);
INSERT INTO books VALUES(1,'Book A'),(2,'Book B');
INSERT INTO loans VALUES(1,1,'2026-01-05',NULL),(2,1,'2026-01-20',NULL),(3,2,'2026-01-02','2026-01-01');
SELECT b.title,COUNT(l.id) AS borrow_count FROM books b LEFT JOIN loans l ON l.book_id=b.id GROUP BY b.id,b.title ORDER BY b.id;
SELECT COUNT(*) AS unreturned FROM loans WHERE returned IS NULL;
SELECT COUNT(*) AS overdue FROM loans WHERE returned IS NULL AND due<'2026-01-10';`,
      ),
    ],
    'sqlite3 :memory: ".read library.sql"',
  ),
  p(
    "sql",
    "independent",
    "订单统计报表",
    false,
    "使用交易明细、CTE 和窗口函数计算订单金额与累计收入。",
    [
      "建立订单与明细表",
      "通过约束验证数量和单价",
      "先聚合明细再按月汇总",
      "使用明确行窗口计算累计收入",
    ],
    [
      "订单金额为 13、20、5",
      "一月 33、二月 5，累计为 33、38",
      "外键开启且非法数量无法插入",
    ],
    [
      f(
        "orders.sql",
        `PRAGMA foreign_keys=ON;
CREATE TABLE orders(id INTEGER PRIMARY KEY,ordered_at TEXT NOT NULL);
CREATE TABLE lines(order_id INTEGER REFERENCES orders(id),product TEXT NOT NULL,qty INTEGER CHECK(qty>0),price INTEGER CHECK(price>=0));
BEGIN;
INSERT INTO orders VALUES(1,'2026-01-02'),(2,'2026-01-20'),(3,'2026-02-03');
INSERT INTO lines VALUES(1,'pen',2,3),(1,'book',1,7),(2,'bag',1,20),(3,'pencil',5,1);
COMMIT;
SELECT o.id,SUM(l.qty*l.price) AS total FROM orders o JOIN lines l ON l.order_id=o.id GROUP BY o.id ORDER BY o.id;
WITH monthly AS (
 SELECT substr(o.ordered_at,1,7) AS month,SUM(l.qty*l.price) AS revenue FROM orders o JOIN lines l ON l.order_id=o.id GROUP BY substr(o.ordered_at,1,7)
)
SELECT month,revenue,SUM(revenue) OVER(ORDER BY month ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cumulative FROM monthly ORDER BY month;`,
      ),
    ],
    'sqlite3 :memory: ".read orders.sql"',
  ),
];
export const rustProjects = [
  p(
    "rust",
    "guided",
    "命令行待办工具",
    true,
    "用枚举式命令分支、Result 与 TSV 持久化管理待办状态。",
    [
      "实现 add/list/done 命令",
      "验证标题和任务编号",
      "读取并校验 TSV",
      "用 Result 传播文件错误",
    ],
    [
      "add learn 后 list 显示待完成任务",
      "done 1 后状态变为完成",
      "非法编号及损坏记录失败并保留原文件",
    ],
    [
      f(
        "tasks.rs",
        `use std::{env,fs,io,path::Path};
fn run()->Result<(),Box<dyn std::error::Error>>{
 let args:Vec<String>=env::args().skip(1).collect();let path=Path::new("tasks.tsv");let mut tasks:Vec<(bool,String)>=Vec::new();
 if path.exists(){for line in fs::read_to_string(path)?.lines(){let (state,title)=line.split_once('\\t').ok_or("invalid data")?;if !["0","1"].contains(&state)||title.is_empty(){return Err("invalid record".into());}tasks.push((state=="1",title.to_string()));}}
 match args.first().map(String::as_str){
  Some("add") if args.len()==2=>{let title=args[1].trim();if title.is_empty()||title.contains(['\\t','\\r','\\n']){return Err("invalid title".into());}tasks.push((false,title.to_string()));},
  Some("done") if args.len()==2=>{let id=args[1].parse::<usize>()?;let task=tasks.get_mut(id.checked_sub(1).ok_or("invalid id")?).ok_or("invalid id")?;task.0=true;},
  Some("list") if args.len()==1=>{},_=>return Err("Usage: tasks add TITLE | done ID | list".into())
 }
 if args[0]!="list"{let text=tasks.iter().map(|(done,title)|format!("{}\\t{}\\n",if *done{1}else{0},title)).collect::<String>();fs::write(path,text)?;}
 for(i,(done,title))in tasks.iter().enumerate(){println!("{} [{}] {}",i+1,if *done{"x"}else{" "},title);}Ok(())
}
fn main()->io::Result<()>{if let Err(e)=run(){eprintln!("{}",e);std::process::exit(1);}Ok(())}`,
      ),
    ],
    "rustc --edition 2021 tasks.rs -o tasks\n./tasks add learn\n./tasks done 1\n./tasks list",
  ),
  p(
    "rust",
    "independent",
    "文本检索工具",
    false,
    "逐行读取 UTF-8 文件，显示包含关键字的行与行号，保留错误上下文。",
    [
      "校验两个命令行参数",
      "使用 BufReader 逐行读取",
      "输出一基行号和匹配文本",
      "处理文件和 UTF-8 读取错误",
    ],
    [
      "搜索 code 只返回匹配行",
      "无匹配时输出为空并成功结束",
      "空关键词拒绝，缺失文件报告错误",
    ],
    [
      f(
        "search.rs",
        `use std::{env,fs::File,io::{BufRead,BufReader}};
fn run()->Result<(),Box<dyn std::error::Error>>{
 let args:Vec<String>=env::args().skip(1).collect();if args.len()!=2||args[0].is_empty(){return Err("Usage: search KEYWORD FILE".into());}
 let file=File::open(&args[1])?;for(index,line)in BufReader::new(file).lines().enumerate(){let line=line?;if line.contains(&args[0]){println!("{}:{}",index+1,line);}}Ok(())
}
fn main(){if let Err(error)=run(){eprintln!("{}",error);std::process::exit(1);}}`,
      ),
      f("sample.txt", "learn code\npractice daily\ncode again"),
    ],
    "rustc --edition 2021 search.rs -o search\n./search code sample.txt",
  ),
];

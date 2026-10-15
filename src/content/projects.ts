import { project as p } from "./builder";
import type { ProjectFile } from "./types";
export function f(
  name: string,
  solution: string,
  starter?: string,
): ProjectFile {
  const ext = name.split(".").at(-1);
  const starts: Record<string, string> = {
    py: 'print("Project workspace ready")\n',
    php: '<?php\necho "Project workspace ready";\n',
    js: 'console.log("Project workspace ready");\n',
    cs: 'Console.WriteLine("Project workspace ready");\n',
    c: '#include <stdio.h>\nint main(void){puts("Project workspace ready");return 0;}\n',
    cpp: '#include <iostream>\nint main(){std::cout<<"Project workspace ready\\n";}\n',
    java: 'public class Main { public static void main(String[] args){System.out.println("Project workspace ready");} }\n',
    vb: 'Imports System\nModule Program\nSub Main()\nConsole.WriteLine("Project workspace ready")\nEnd Sub\nEnd Module\n',
    R: 'cat("Project workspace ready\\n")\n',
    rs: 'fn main(){println!("Project workspace ready");}\n',
    sql: "SELECT 'Project workspace ready';\n",
    html: '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Practice</title><main><h1>Practice</h1></main></html>',
  };
  return {
    name,
    solution: solution.trim() + "\n",
    starter: starter ?? starts[ext ?? ""] ?? solution,
  };
}
const csproj =
  '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net10.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable></PropertyGroup></Project>';
export const pythonProjects = [
  p(
    "python",
    "guided",
    "命令行记账本",
    true,
    "把输入校验、JSON 持久化与命令行参数连接成一个可重复使用的小工具。",
    [
      "先完成 add 与 list 两个子命令",
      "用 Decimal 校验正数金额",
      "从 JSON 读取记录，写入前验证结构",
      "列出条目并输出总额",
    ],
    [
      "python ledger.py add book 7.50 后列出一条记录",
      "零值、负值、NaN 与损坏 JSON 都报告错误",
      "重新运行 list 后原记录仍存在",
    ],
    [
      f(
        "ledger.py",
        `import argparse, json
from decimal import Decimal, InvalidOperation
from pathlib import Path

def load(path):
    if not path.exists(): return []
    rows = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(rows, list): raise ValueError("data must be a list")
    for row in rows:
        if not isinstance(row, dict) or not isinstance(row.get("name"), str): raise ValueError("invalid record")
        amount = Decimal(row["amount"])
        if not amount.is_finite() or amount <= 0: raise ValueError("invalid amount")
    return rows

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["add", "list"])
    parser.add_argument("name", nargs="?")
    parser.add_argument("amount", nargs="?")
    parser.add_argument("--file", default="ledger.json")
    args = parser.parse_args()
    try:
        path = Path(args.file)
        rows = load(path)
        if args.command == "add":
            if not args.name or not args.name.strip() or args.amount is None: raise ValueError("name and amount required")
            amount = Decimal(args.amount)
            if not amount.is_finite() or amount <= 0: raise ValueError("amount must be finite and positive")
            rows.append({"name": args.name.strip(), "amount": str(amount)})
            path.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
        for row in rows: print(f'{row["name"]}: {Decimal(row["amount"]):.2f}')
        print(f'Total: {sum((Decimal(r["amount"]) for r in rows), Decimal(0)):.2f}')
    except (OSError, ValueError, KeyError, TypeError, InvalidOperation) as error:
        parser.exit(1, f"Error: {error}\\n")

if __name__ == "__main__": main()`,
      ),
    ],
    "python ledger.py add book 7.50\npython ledger.py list",
  ),
  p(
    "python",
    "independent",
    "CSV 数据分析工具",
    false,
    "读取有表头的销售数据，验证每一行后按类别统计金额。",
    [
      "定义 category、amount 两列的数据契约",
      "用 DictReader 解析并报告错误行号",
      "按类别聚合 Decimal 金额",
      "稳定排序后输出报表",
    ],
    [
      "示例 book 总额为 10.00，pen 为 2.00",
      "空文件、缺失列、非数值金额均清晰报错",
      "带引号字段由 CSV 解析器正确处理",
    ],
    [
      f(
        "analyze.py",
        `import argparse, csv
from collections import defaultdict
from decimal import Decimal, InvalidOperation

def analyze(path):
    totals = defaultdict(Decimal)
    with open(path, encoding="utf-8", newline="") as file:
        reader = csv.DictReader(file)
        if not reader.fieldnames or not {"category", "amount"} <= set(reader.fieldnames): raise ValueError("category and amount columns required")
        for line, row in enumerate(reader, 2):
            try:
                category = row["category"].strip()
                amount = Decimal(row["amount"])
                if not category or not amount.is_finite() or amount < 0: raise ValueError("invalid category or amount")
                totals[category] += amount
            except (ValueError, TypeError, AttributeError, InvalidOperation) as error: raise ValueError(f"line {line}: invalid row") from error
    return totals

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("file")
    args = parser.parse_args()
    try:
        for category, amount in sorted(analyze(args.file).items()): print(f"{category}: {amount:.2f}")
    except (OSError, ValueError) as error: parser.exit(1, f"Error: {error}\\n")`,
      ),
      f("sales.csv", "category,amount\nbook,7\nbook,3\npen,2"),
    ],
    "python analyze.py sales.csv",
  ),
];
export const phpProjects = [
  p(
    "php",
    "guided",
    "表单与数据校验工具",
    true,
    "通过一个本地网页练习请求读取、服务端验证与 HTML 转义。",
    [
      "建立姓名、邮箱、年龄表单",
      "仅在 POST 时处理数据",
      "逐字段验证并显示错误",
      "成功时安全显示结果",
    ],
    [
      "合法输入显示姓名及邮箱",
      "非法邮箱和超范围年龄均拒绝",
      "输入 HTML 标签时作为文字显示",
    ],
    [
      f(
        "index.php",
        `<?php
declare(strict_types=1);
function escape(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
$errors = []; $values = ['name'=>'', 'email'=>'', 'age'=>''];
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    foreach ($values as $key => $_) {
        $raw = $_POST[$key] ?? '';
        if (!is_string($raw)) { $errors[] = "Invalid $key"; continue; }
        $values[$key] = trim($raw);
    }
    if ($values['name'] === '' || strlen($values['name']) > 100) $errors[] = 'Name must have 1–100 bytes';
    if (filter_var($values['email'], FILTER_VALIDATE_EMAIL) === false) $errors[] = 'Invalid email';
    if (filter_var($values['age'], FILTER_VALIDATE_INT, ['options'=>['min_range'=>1,'max_range'=>120]]) === false) $errors[] = 'Age must be 1–120';
}
?>
<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>输入校验</title>
<style>body{font:18px system-ui;max-width:40rem;margin:3rem auto;padding:1rem}label{display:block;margin:1rem 0}input,button{font:inherit;padding:.5rem}</style>
<h1>表单校验练习</h1>
<?php foreach ($errors as $error): ?><p role="alert"><?=escape($error)?></p><?php endforeach ?>
<form method="post"><?php foreach ($values as $key=>$value): ?><label><?=escape($key)?><input name="<?=escape($key)?>" value="<?=escape($value)?>" required></label><?php endforeach ?><button>验证输入</button></form>
<?php if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && !$errors): ?><p>已验证：<?=escape($values['name'])?> / <?=escape($values['email'])?></p><?php endif ?></html>`,
      ),
    ],
    "php -S 127.0.0.1:8080\n浏览器访问 http://127.0.0.1:8080/index.php",
  ),
  p(
    "php",
    "independent",
    "SQLite 任务管理网站",
    false,
    "在本机完成任务新增、完成状态切换和持久化，练习预处理语句。",
    [
      "创建 SQLite 表和页面",
      "实现 POST 输入验证",
      "使用参数绑定新增或切换任务",
      "输出转义并刷新后确认持久化",
    ],
    [
      "新增任务在刷新后保留",
      "空标题与超过 120 字节的标题拒绝",
      "完成状态可切换，所有 SQL 数据参数都绑定",
    ],
    [
      f(
        "index.php",
        `<?php
declare(strict_types=1);
session_start();
$_SESSION['token'] ??= bin2hex(random_bytes(24));
function e(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
$error = '';
try {
    $db = new PDO('sqlite:' . __DIR__ . '/tasks.sqlite', null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $db->exec('CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY,title TEXT NOT NULL,done INTEGER NOT NULL DEFAULT 0 CHECK(done IN(0,1)))');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        if (!is_string($_POST['token'] ?? null) || !hash_equals($_SESSION['token'], $_POST['token'])) throw new RuntimeException('Invalid form token');
        if (($_POST['action'] ?? '') === 'add') {
            if (!is_string($_POST['title'] ?? null)) throw new InvalidArgumentException('Title required');
            $title = trim($_POST['title']);
            if ($title === '' || strlen($title) > 120) throw new InvalidArgumentException('Title must have 1–120 bytes');
            $db->prepare('INSERT INTO tasks(title) VALUES(?)')->execute([$title]);
        } elseif (($_POST['action'] ?? '') === 'toggle') {
            $id = filter_var($_POST['id'] ?? '', FILTER_VALIDATE_INT, ['options'=>['min_range'=>1]]);
            if ($id === false) throw new InvalidArgumentException('Invalid id');
            $db->prepare('UPDATE tasks SET done=1-done WHERE id=?')->execute([$id]);
        } else throw new InvalidArgumentException('Unknown action');
        header('Location: ./index.php', true, 303); exit;
    }
    $tasks = $db->query('SELECT id,title,done FROM tasks ORDER BY id')->fetchAll(PDO::FETCH_ASSOC);
} catch (Throwable $exception) { http_response_code(400); $error='Request or storage failed'; $tasks=[]; }
?>
<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Tasks</title><style>body{font:18px system-ui;max-width:40rem;margin:3rem auto;padding:1rem}li{margin:1rem 0}button,input{font:inherit}</style><h1>我的任务</h1><p role="alert"><?=e($error)?></p>
<form method="post"><input type="hidden" name="token" value="<?=e($_SESSION['token'])?>"><input type="hidden" name="action" value="add"><input name="title" maxlength="120" aria-label="任务标题" required><button>新增</button></form><ul>
<?php foreach ($tasks as $task): ?><li><form method="post"><input type="hidden" name="token" value="<?=e($_SESSION['token'])?>"><input type="hidden" name="action" value="toggle"><input type="hidden" name="id" value="<?=e((string)$task['id'])?>"><button><?= $task['done'] ? '已完成' : '待完成' ?></button> <?=e($task['title'])?></form></li><?php endforeach ?></ul></html>`,
      ),
    ],
    "php -S 127.0.0.1:8080\n浏览器访问 http://127.0.0.1:8080/index.php（仅限本机教学使用）",
  ),
];
export const javascriptProjects = [
  p(
    "javascript",
    "guided",
    "待办事项应用",
    true,
    "用 DOM 事件与 localStorage 构建可新增、切换和保留状态的任务列表。",
    [
      "构建可访问的表单和列表",
      "验证非空标题",
      "使用事件监听器切换状态",
      "持久化并处理损坏记录",
    ],
    [
      "刷新后任务保留",
      "文字使用 textContent 输出",
      "空标题拒绝，任务按钮可用键盘操作",
    ],
    [
      f(
        "index.html",
        '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Tasks</title><style>body{font:18px system-ui;max-width:40rem;margin:3rem auto;padding:1rem}li{margin:1rem 0}input,button{font:inherit;padding:.5rem}</style><h1>我的任务</h1><form id="form"><input id="title" aria-label="任务标题" maxlength="120" required><button>新增</button></form><p id="error" role="alert"></p><ul id="list"></ul><script src="app.js"></script></html>',
      ),
      f(
        "app.js",
        `const form=document.querySelector('#form'), input=document.querySelector('#title'), list=document.querySelector('#list'), error=document.querySelector('#error');
let tasks=[];
try { const stored=JSON.parse(localStorage.getItem('practice-tasks')??'[]'); if(!Array.isArray(stored)||stored.some(t=>typeof t.title!=='string'||typeof t.done!=='boolean'))throw new Error('format');tasks=stored; }
catch { error.textContent='旧记录无法读取；请先导出浏览器记录，当前以空列表工作。'; }
function save(){try{localStorage.setItem('practice-tasks',JSON.stringify(tasks));}catch{error.textContent='保存失败，存储空间可能不足。';}}
function render(){list.replaceChildren();for(const task of tasks){const li=document.createElement('li'),button=document.createElement('button');button.textContent=(task.done?'✓ ':'○ ')+task.title;button.setAttribute('aria-pressed',String(task.done));button.addEventListener('click',()=>{task.done=!task.done;save();render();});li.append(button);list.append(li);}}
form.addEventListener('submit',event=>{event.preventDefault();const title=input.value.trim();if(!title||title.length>120){error.textContent='请输入 1–120 个字符';return;}tasks.push({title,done:false});input.value='';save();render();});
render();`,
      ),
    ],
    "在项目目录执行 python -m http.server 8080 --bind 127.0.0.1\n打开 http://127.0.0.1:8080",
  ),
  p(
    "javascript",
    "independent",
    "本地数据可视化看板",
    false,
    "读取用户选择的 JSON 文件，验证数据后用 SVG 绘制有标签的柱状图。",
    [
      "定义 name/value 数组输入",
      "处理文件与 JSON 解析失败",
      "绘制带名称、数值的 SVG 条形",
      "支持空数据和全零数据",
    ],
    [
      "示例显示 book 10 与 pen 2",
      "非数值、负数、超大文件拒绝",
      "全零数据不会除以零，名称不会被作为 HTML 执行",
    ],
    [
      f(
        "index.html",
        '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Data board</title><style>body{font:18px system-ui;max-width:50rem;margin:3rem auto;padding:1rem}svg{width:100%;height:auto}rect{fill:#367fc6}</style><h1>本地数据看板</h1><label>选择数据 JSON <input id="file" type="file" accept=".json"></label><p id="error" role="alert"></p><svg id="chart" role="img" aria-label="数据柱状图"></svg><script src="app.js"></script></html>',
      ),
      f(
        "app.js",
        `const chart=document.querySelector('#chart'), error=document.querySelector('#error');
function draw(rows){if(!Array.isArray(rows)||rows.length>100||rows.some(r=>typeof r.name!=='string'||r.name.length>80||!Number.isFinite(r.value)||r.value<0))throw new Error('需要至多 100 个 name/value 记录，value 必须非负');chart.replaceChildren();chart.setAttribute('viewBox','0 0 600 '+Math.max(60,rows.length*45));const max=Math.max(1,...rows.map(r=>r.value));rows.forEach((row,index)=>{const ns='http://www.w3.org/2000/svg',rect=document.createElementNS(ns,'rect'),label=document.createElementNS(ns,'text');rect.setAttribute('x','120');rect.setAttribute('y',String(index*45+8));rect.setAttribute('width',String(row.value/max*350));rect.setAttribute('height','26');label.setAttribute('x','4');label.setAttribute('y',String(index*45+27));label.textContent=row.name+': '+row.value;chart.append(rect,label);});}
document.querySelector('#file').addEventListener('change',async event=>{try{const file=event.target.files[0];if(!file)return;if(file.size>1000000)throw new Error('文件超过 1MB');draw(JSON.parse(await file.text()));error.textContent='';}catch(e){error.textContent=e.message;}});
draw([{name:'book',value:10},{name:'pen',value:2}]);`,
      ),
      f("sales.json", '[{"name":"book","value":10},{"name":"pen","value":2}]'),
    ],
    "python -m http.server 8080 --bind 127.0.0.1\n打开页面，选择 sales.json",
  ),
];
export const csharpProjects = [
  p(
    "csharp",
    "guided",
    "命令行记账本",
    true,
    "用强类型记录、decimal、命令行参数和 JSON 建立持久化工具。",
    [
      "定义 Entry 记录",
      "实现 add 与 list 参数分支",
      "校验金额并持久化",
      "读取后列出总额",
    ],
    [
      "dotnet run -- add book 7.50 后总额为 7.50",
      "负金额和非法参数拒绝",
      "损坏 JSON 报告错误，记录保持不变",
    ],
    [
      f("Practice.csproj", csproj),
      f(
        "Program.cs",
        `using System.Globalization;
using System.Text.Json;
try {
    const string path="ledger.json";
    var rows=File.Exists(path)?JsonSerializer.Deserialize<List<Entry>>(File.ReadAllText(path))??throw new Exception("Invalid data"):new List<Entry>();
    if(rows.Any(r=>string.IsNullOrWhiteSpace(r.Name)||r.Amount<=0))throw new Exception("Invalid record");
    if(args.Length==3&&args[0]=="add"){
        if(string.IsNullOrWhiteSpace(args[1])||!decimal.TryParse(args[2],NumberStyles.Number,CultureInfo.InvariantCulture,out var amount)||amount<=0)throw new Exception("Name and positive amount required");
        rows.Add(new Entry(args[1].Trim(),amount));
        File.WriteAllText(path,JsonSerializer.Serialize(rows));
    }else if(args.Length!=1||args[0]!="list")throw new Exception("Usage: add NAME AMOUNT | list");
    foreach(var row in rows)Console.WriteLine($"{row.Name}: {row.Amount.ToString("F2",CultureInfo.InvariantCulture)}");
    Console.WriteLine($"Total: {rows.Sum(r=>r.Amount).ToString("F2",CultureInfo.InvariantCulture)}");
}catch(Exception error){Console.Error.WriteLine(error.Message);Environment.ExitCode=1;}
record Entry(string Name,decimal Amount);`,
      ),
    ],
    "dotnet run --project Practice.csproj -- add book 7.50\ndotnet run --project Practice.csproj -- list",
  ),
  p(
    "csharp",
    "independent",
    "异步文件分析工具",
    false,
    "并发读取给定文本文件，输出行数与单词数，支持协作取消。",
    [
      "异步读取传入文件",
      "按空白统计单词与行数",
      "并发等待并保持输入顺序",
      "处理取消和缺失文件",
    ],
    [
      "两个输入文件各输出独立结果",
      "Ctrl+C 发出取消请求",
      "文件不存在时给出错误并返回失败状态",
    ],
    [
      f("Practice.csproj", csproj),
      f(
        "Program.cs",
        `using System.Text.RegularExpressions;
using var cancel=new CancellationTokenSource();
Console.CancelKeyPress+=(sender,e)=>{e.Cancel=true;cancel.Cancel();};
try{
    if(args.Length==0)throw new ArgumentException("Pass one or more text file paths");
    var tasks=args.Select(async path=>{
        var text=await File.ReadAllTextAsync(path,cancel.Token);
        int lines=text.Length==0?0:text.Count(c=>c=='\\n')+(text.EndsWith('\\n')?0:1);
        int words=Regex.Matches(text,@"\\S+").Count;
        return $"{Path.GetFileName(path)}: {lines} lines, {words} words";
    });
    foreach(var result in await Task.WhenAll(tasks))Console.WriteLine(result);
}catch(OperationCanceledException){Console.Error.WriteLine("Cancelled");Environment.ExitCode=1;}
catch(Exception e){Console.Error.WriteLine(e.Message);Environment.ExitCode=1;}`,
      ),
      f("sample.txt", "learn code\npractice daily\n"),
    ],
    "dotnet run --project Practice.csproj -- sample.txt",
  ),
];
const threePackage =
  '{"private":true,"type":"module","scripts":{"dev":"vite --host 127.0.0.1","build":"vite build"},"dependencies":{"three":"0.186.1","vite":"8.3.4"}}';
const threeHTML =
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>3D Practice</title><style>body{margin:0;background:#172c48}canvas{display:block}p{position:absolute;color:white;font:16px system-ui;padding:1rem}</style><p>拖动指针探索场景</p><canvas id="scene"></canvas><script type="module" src="main.js"></script></html>';
const threeStart = `import * as THREE from 'three';
const canvas=document.querySelector('#scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new THREE.Scene();scene.background=new THREE.Color('#172c48');
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,0.1,100);camera.position.set(0,3,7);camera.lookAt(0,0,0);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}addEventListener('resize',resize);resize();
`;
export const threeProjects = [
  p(
    "three",
    "guided",
    "太阳系场景",
    true,
    "用对象层级区分自转与公转，创建无外部模型依赖的三维系统。",
    [
      "建立相机、渲染器和光照",
      "创建太阳与两个行星",
      "用 Group 表达轨道层级",
      "按经过时间更新公转并处理缩放",
    ],
    [
      "太阳和两个不同尺寸的行星可见",
      "公转以时间为基础，不依赖固定帧率",
      "缩放窗口后画面保持比例",
    ],
    [
      f("package.json", threePackage),
      f("index.html", threeHTML),
      f(
        "main.js",
        threeStart +
          `const sun=new THREE.Mesh(new THREE.SphereGeometry(0.7,32,16),new THREE.MeshBasicMaterial({color:0xf3c567}));scene.add(sun,new THREE.AmbientLight(0xffffff,0.4),new THREE.PointLight(0xffffff,80));
const orbits=[];
for(const [distance,size,color,speed] of [[1.8,0.25,0x91bce8,0.7],[3,0.4,0x7996d7,0.4]]){
 const orbit=new THREE.Group();const planet=new THREE.Mesh(new THREE.SphereGeometry(size,32,16),new THREE.MeshStandardMaterial({color}));planet.position.x=distance;orbit.add(planet);scene.add(orbit);orbits.push({orbit,planet,speed});
}
renderer.setAnimationLoop(time=>{for(const item of orbits){item.orbit.rotation.y=time/1000*item.speed;item.planet.rotation.y=time/1000;}renderer.render(scene,camera);});
addEventListener('pagehide',()=>{renderer.setAnimationLoop(null);scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose();});renderer.dispose();});`,
      ),
    ],
    "pnpm install\npnpm dev",
  ),
  p(
    "three",
    "independent",
    "交互式 3D 产品展示",
    false,
    "用程序化模型、灯光、射线拾取和指针交互实现一个独立展示页。",
    [
      "组合产品模型与展示台",
      "建立柔和灯光和材质",
      "将指针转换为设备坐标",
      "命中时高亮并清理资源",
    ],
    [
      "产品持续缓慢旋转",
      "指针命中时产品颜色改变",
      "离开页面时释放几何体、材质和渲染器",
    ],
    [
      f("package.json", threePackage),
      f("index.html", threeHTML),
      f(
        "main.js",
        threeStart +
          `scene.add(new THREE.AmbientLight(0xffffff,1.5));const light=new THREE.DirectionalLight(0xffffff,4);light.position.set(3,5,4);scene.add(light);
const material=new THREE.MeshStandardMaterial({color:0x95beea,metalness:0.3,roughness:0.25});
const product=new THREE.Mesh(new THREE.TorusKnotGeometry(0.8,0.25,100,16),material);scene.add(product);
const stand=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.4,0.25,48),new THREE.MeshStandardMaterial({color:0x3c5776}));stand.position.y=-1.4;scene.add(stand);
const pointer=new THREE.Vector2(10,10),ray=new THREE.Raycaster();
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);});canvas.addEventListener('pointerleave',()=>pointer.set(10,10));
renderer.setAnimationLoop(time=>{product.rotation.y=time/1000*0.3;ray.setFromCamera(pointer,camera);material.color.set(ray.intersectObject(product).length?0xe1d48b:0x95beea);renderer.render(scene,camera);});
addEventListener('pagehide',()=>{renderer.setAnimationLoop(null);scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose();});renderer.dispose();});`,
      ),
    ],
    "pnpm install\npnpm dev",
  ),
];

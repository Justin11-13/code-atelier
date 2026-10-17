import type { ProjectGuide, PracticeGuide } from './types';
import type { CodeStep } from '../types';

const threePackage: ProjectGuide['files'][string] = [
  { from: 1, to: 1, explanation: 'package.json 是 npm/pnpm 读取的 JSON 配置：private:true 防止意外发布包，type:"module" 让 .js 使用 ES module 语法。scripts.dev 启动 vite 并绑定127.0.0.1，scripts.build 调用 vite build 生成静态构建；dependencies 将 three 固定为0.186.1、vite固定为8.3.4。版本字符串不是 ^ 范围，依赖安装仍需联网及兼容的Node/pnpm环境。' },
];

const threeHTML: ProjectGuide['files'][string] = [
  { from: 1, to: 1, explanation: '<!doctype html> 选择标准模式；lang="zh-CN" 与UTF-8声明文本语言和编码，title命名浏览器标签。body去掉默认边距，canvas设display:block去除行内基线空隙；提示p绝对定位并使用白字。canvas#scene 是渲染目标，末尾type="module"的script加载main.js并允许import。提示文字说“拖动指针”，当前参考代码实际没有按住拖动逻辑，需按main.js已实现的行为验收。' },
];

const nativeThreeSetup: ProjectGuide['files'][string] = [
  { from: 1, to: 2, explanation: 'import * as THREE from "three" 把模块所有导出放入命名空间对象，Vite负责解析npm包；不同于课程Worker，这里有真实document，也必须自行导入THREE。querySelector("#scene")获取HTML里已有canvas；节点不存在会返回null，因此集成到其他页面前需保证挂载契约。' },
  { from: 3, to: 4, explanation: 'WebGLRenderer使用该canvas，antialias:true请求抗锯齿，构造时可能因WebGL能力不足失败。setPixelRatio(Math.min(devicePixelRatio,2))把设备像素比限制到最多2，避免宽高各乘高DPR导致像素面积暴增；这不是修改相机宽高比。' },
  { from: 5, to: 6, explanation: 'Scene用深蓝Color作背景，不自动提供照明。PerspectiveCamera(50,innerWidth/innerHeight,0.1,100)指定垂直视角50度、窗口宽高比、近0.1远100世界单位；位置(0,3,7)，lookAt(0,0,0)只改变朝向，使相机从稍高处看原点。' },
  { from: 7, to: 7, explanation: 'resize函数用窗口CSS像素尺寸更新renderer；setSize省略第三参数时默认更新canvas的style宽高。同步设置camera.aspect后updateProjectionMatrix，避免拉伸。全局addEventListener("resize",resize)传函数引用而非调用结果；末尾resize()立即完成首帧前尺寸初始化。当前页面布局占满窗口，嵌入容器时应改读容器大小。' },
];

const threeCommands: ProjectGuide['commandWalkthrough'] = [
  { from: 1, to: 1, explanation: '在包含参考package.json的独立项目目录运行pnpm install，按dependencies下载并安装three与vite，生成/使用锁文件；需要本地Node/pnpm及网络。此步骤准备依赖，还没有启动服务器，也不是在课程Worker内运行命令。' },
  { from: 2, to: 2, explanation: 'pnpm dev执行package.json的dev脚本vite --host 127.0.0.1，按终端给出的本机地址打开页面。Vite处理ES module包导入并提供开发服务；本机绑定只供当前设备访问，结束终端进程会停止该服务。' },
];

export const webProjectGuides: Record<string, ProjectGuide> = {
  'javascript-guided': {
    overview: '这是可在普通浏览器运行的本地待办应用：HTML负责表单与可访问标记，app.js用tasks数组维护内存状态，以render派生DOM，以save尝试持久化。学习重点是提交事件、输入校验、数据到视图映射和存储失败后的诚实反馈；当前参考没有删除、编辑、账户或跨设备同步。',
    terms: [
      { term: 'form submit / preventDefault', explanation: '表单submit可由按钮或Enter触发；event.preventDefault阻止默认导航/提交，让JavaScript完成本地操作。HTML required只检查非空，trim后的业务长度还需JS验证。' },
      { term: 'localStorage / JSON serialization', explanation: 'localStorage按origin保存字符串，getItem缺失返回null，setItem可能因配额或访问限制抛错；JSON.stringify/parse在数组对象与文本间转换，解析后仍要校验结构。' },
      { term: 'render / replaceChildren / textContent', explanation: 'render把当前tasks重建为DOM；replaceChildren()不传参数时清空子节点，createElement创建节点，textContent把任务标题当文字，避免把输入当HTML解析。' },
      { term: 'closure / aria-pressed', explanation: '每个点击回调闭包引用当前task对象，用!反转done；aria-pressed以字符串true/false把切换状态传给辅助技术，视觉符号不能替代这个状态。' },
    ],
    files: {
      'index.html': [
        { from: 1, to: 1, explanation: '标准模式、中文语言和UTF-8之后，CSS把阅读宽度限制40rem，body外边距3rem、内边距1rem；font让表单继承18px系统字体。form#form包含input#title与默认submit按钮；aria-label命名输入框，maxlength=120限制UTF-16长度，required启用浏览器非空约束。p#error的role=alert报告错误，ul#list承载任务。app.js在这些节点后以普通script加载，因此运行查询时节点已存在。' },
      ],
      'app.js': [
        { from: 1, to: 2, explanation: 'querySelector分别查找表单、输入、列表和错误段落，保存在const引用里。let tasks=[]建立可被恢复数据重新绑定的状态数组；DOM不是事实来源，后续render从tasks重新生成页面。' },
        { from: 3, to: 3, explanation: 'getItem读取practice-tasks；缺失null经??回退文本[]，再JSON.parse。Array.isArray先要求数组，some检查是否有title非字符串或done非布尔的成员；||短路避免在非数组上调用some，任一失败throw。只有全部通过才tasks=stored；本段尚不验证恢复标题长度，也不要求其他字段。' },
        { from: 4, to: 4, explanation: '无参数catch不使用异常对象，覆盖解析、存储访问或结构检查错误，向role=alert写入旧记录无法读取说明。tasks仍是原先空数组；catch没有立即删除存储键，但用户随后新增任务并成功save会覆盖原值，需按提示先导出有价值的旧记录。' },
        { from: 5, to: 5, explanation: 'save函数把当前tasks编码成JSON并setItem到相同键。写入失败时catch显示保存失败；它没有把内存变更回滚，因此用户可继续看到新状态，但刷新后未必恢复。save未显式return，调用者不能把undefined当作已保存成功证明。' },
        { from: 6, to: 6, explanation: 'render先清空list；for...of逐项创建li与button。按钮文字为done选择的✓/○前缀加标题，textContent不解析用户标签；aria-pressed用String(done)写true/false。监听器在点击时反转该task.done，再save和render。li.append(button)、list.append(li)依次建立DOM父子关系；重建后旧按钮及其监听器随旧树被替换。' },
        { from: 7, to: 7, explanation: 'submit回调先preventDefault防止页面跳走，input.value.trim清理两端空白。空标题或长度>120时写错误并return，不新增。合法时push({title,done:false})追加未完成记录，清空输入，再保存并重绘。title属性简写等同title:title；这条路径没有清空旧错误信息，不能把仍显示的旧错误理解成当前新增一定失败。' },
        { from: 8, to: 8, explanation: '初始化最后调用render()，将恢复后的tasks或失败时的空数组显示出来。函数定义本身不绘制，必须有这次调用；后续只有用户提交或点击任务才触发更新。' },
      ],
    },
    commandWalkthrough: [
      { from: 1, to: 1, explanation: '“在项目目录执行”是操作说明，真正命令是python -m http.server 8080 --bind 127.0.0.1。-m运行Python标准库模块，8080指定端口，--bind限制仅本机；服务器根目录是当前目录，所以须先放好index.html和app.js，且不要将含敏感文件的目录作为教学根目录。' },
      { from: 2, to: 2, explanation: '在浏览器打开http://127.0.0.1:8080，服务器会默认返回index.html，它再请求app.js。同一origin才能读回同一localStorage；换端口、主机名或浏览器不是自动共享记录。无需在工作台粘贴这行地址当JavaScript执行。' },
    ],
    trace: ['首次访问键不存在，null??"[]"解析为空数组，render后无任务。输入"  learn  "提交，trim得learn，tasks变为[{title:"learn",done:false}]，写入存储并显示○ learn。', '点击该按钮，闭包引用同一个task，done变true，保存JSON后重建按钮为✓ learn且aria-pressed="true"。重新加载时解析并恢复该布尔状态。', '若setItem抛错，内存数组和当前DOM仍更新，错误段落提示保存失败；再次刷新不能保证保留这次修改。'],
    theory: ['状态数组是模型、render是从模型到视图的投影，事件处理器负责转移状态。小应用可重建整表；规模变大需关注焦点保持、增量更新与性能，而不是让DOM反过来成为隐式数据库。', '本地持久化不是事务式业务服务：存储可被用户清理或修改，parse成功仍需校验；应分别设计损坏数据恢复、导出和写入失败反馈。当前参考只提供基础错误提示，没有完整备份流程。'],
  },
  'javascript-independent': {
    overview: '看板通过文件选择器读取用户主动选择的本地JSON，验证至多100条非负name/value记录，再以SVG生成水平柱图。它没有上传服务器，也不依赖图表库；关注文件大小、异步读取、数值缩放、SVG命名空间与错误时保留可理解的状态。',
    terms: [
      { term: 'File / change / File.text', explanation: 'input[type=file]的change在选择改变后触发，files是FileList；file.size单位字节，file.text()返回Promise，await等待文本读取，取消选择时可能没有第0项。accept只影响选择提示，不能替代内容校验。' },
      { term: 'SVG namespace / createElementNS', explanation: 'SVG元素需在http://www.w3.org/2000/svg命名空间创建；createElementNS(ns,"rect")与普通HTML createElement不同。viewBox定义内部用户坐标，不直接规定屏幕像素。' },
      { term: 'Number.isFinite / normalized bar width', explanation: 'Number.isFinite只接受有限Number，拒绝字符串、NaN、Infinity。柱宽=value/max*350，把最大值映射到350个SVG单位；max至少1避免全部为0时除零。' },
      { term: 'forEach / label text / error boundary', explanation: 'forEach执行逐行建图副作用，index决定垂直位置；textContent安全显示name。change监听的try/catch覆盖异步读取、JSON语法和业务校验，让失败写到alert而非静默忽略。' },
    ],
    files: {
      'index.html': [
        { from: 1, to: 1, explanation: '文档声明标准模式、中文与UTF-8；body最大50rem保证可读区域。svg宽100%、height:auto按viewBox比例缩放，rect以CSS统一填色。label包住file输入，accept=.json提示文件类型；error段落role=alert。svg#chart的role=img与aria-label提供整体图表名称，实际行标签由JS添加；app.js在节点之后执行。' },
      ],
      'app.js': [
        { from: 1, to: 1, explanation: '查询并保存SVG图表与错误区域；const固定元素引用，后续仍可修改节点内容和属性。文件输入在第3行单独查询。' },
        { from: 2, to: 2, explanation: 'draw先验证rows是数组、长度≤100，some逐项拒绝非字符串name、name长度>80、非有限number或负value；错误先throw，因此不会在正常校验失败前清空旧图。通过后replaceChildren清空，viewBox设宽600、高max(60,行数×45)。max=max(1,...数值)保证非零分母；forEach以SVG命名空间创建rect/text，柱x=120、y=index×45+8、宽value/max×350、高26；标签x=4、y=index×45+27，用textContent拼姓名和数值。setAttribute接收字符串，String显式转换坐标；append一次加入柱和标签。' },
        { from: 3, to: 3, explanation: 'change的async回调从event.target.files取第0个文件；不存在直接return。size>1000000字节就throw，先限制大小再await file.text()，JSON.parse后交draw做结构验证；成功清空error，失败用e.message报告。它限制的是十进制1000000字节而非严格1MiB；多个连续选择的异步读取没有代际保护，实际产品需防止较早慢读取覆盖新图。' },
        { from: 4, to: 4, explanation: '页面加载后立即draw默认两行：book=10、pen=2。max=10，viewBox高90；两柱宽350和70，保证在用户未选文件时也能观察参考效果。' },
      ],
      'sales.json': [
        { from: 1, to: 1, explanation: '根节点为JSON数组，包含两个对象；name是双引号字符串，value为数值10与2，没有把数字加引号。字段名和字符串都必须使用JSON双引号，文件不包含JavaScript变量声明或尾随逗号。选择此文件应复现默认两柱。' },
      ],
    },
    commandWalkthrough: [
      { from: 1, to: 1, explanation: '在三份参考文件所在目录运行python -m http.server 8080 --bind 127.0.0.1；Python标准库以当前目录为根提供静态HTTP，端口8080且仅绑定本机。无需安装图表服务或把sales.json上传外部。' },
      { from: 2, to: 2, explanation: '“打开页面，选择sales.json”是浏览器操作：访问终端地址后，用文件输入选择本地参考JSON。浏览器只读取你主动选择的文件；把文件放在服务器目录并不意味着应用自动读取，参考代码依赖change事件。' },
    ],
    trace: ['默认rows长度2，视图高度max(60,90)=90；book柱宽10/10×350=350，pen柱宽2/10×350=70。', '选择两条value均为0的合法数据，max被保底为1，两柱宽均0，标签仍出现；空数组合法，viewBox高60且没有柱。', '选择value为字符串"10"的记录时Number.isFinite返回false，draw在清空前抛错，change catch显示错误；旧图通常保留，但异常记录如null会显示较底层TypeError消息。'],
    theory: ['归一化映射必须定义零、空、异常数值及极端范围；此处0下界与有限数校验使柱宽有效，文本长度和记录数上限限制基础资源开销。', '异步文件读取的完成顺序不一定等于用户选择顺序；实际应用可用递增请求编号忽略过期结果，并为图表补充结构化数据表以提升可访问性。当前参考没有这些扩展。'],
  },
  'three-guided': {
    overview: '原生Vite页面独立创建Three.js渲染器、窗口缩放和动画循环，不使用课程onFrame/report。中心太阳用Basic材质直接着色，原点PointLight照亮两个Standard行星；Group表示轨道，子Mesh表示行星自转。参考只实现自动公转，没有指针拖动控制或真实天体比例。',
    terms: [
      { term: 'ES module / Vite / native runtime', explanation: '浏览器模块从main.js入口导入three，Vite解析npm依赖；document、window及原生动画API可用。课程Worker注入的THREE/canvas/onFrame不是此项目自动拥有的全局。' },
      { term: 'SphereGeometry / Basic versus Standard', explanation: 'SphereGeometry(radius,32,16)以世界半径和两个分段数近似球面；Basic不依赖灯光，适合可见的太阳外壳；Standard需接受光照，默认非金属、粗糙度1。发光外观的Basic本身不会照亮别的物体。' },
      { term: 'PointLight / intensity / decay', explanation: 'PointLight(白色,80)从原点向所有方向发光，intensity为80坎德拉；省略distance默认0表示不设截断，decay默认2按平方反比衰减。环境光0.4另提供均匀基础贡献，二者职责不同。' },
      { term: 'orbit group / angular speed / milliseconds', explanation: '父Group旋转使偏移行星公转，planet.rotation产生自转；setAnimationLoop的time是毫秒，除1000换秒再乘0.7/0.4弧度每秒。不是每帧加固定角度。' },
      { term: 'pagehide / dispose', explanation: 'pagehide表示文档离开或进入页面缓存；回调停止动画并释放自有几何、材质和renderer。它不是可复用组件的完整卸载接口，返回缓存后恢复也需另设计。' },
    ],
    files: {
      'package.json': threePackage,
      'index.html': threeHTML,
      'main.js': [
        ...nativeThreeSetup,
        { from: 8, to: 8, explanation: '太阳SphereGeometry半径0.7、分段32/16，金黄色Basic材质不依赖灯。scene.add一次加入太阳、白环境光0.4和白PointLight强度80；点光默认位置原点，恰在太阳中心，真正照亮行星的是此Light而非太阳网格。没有启用阴影。' },
        { from: 9, to: 10, explanation: 'orbits空数组保留需要动画的对象。for...of用数组解构，把每组四项赋给distance、size、color、speed；两行数据分别是轨道1.8/半径0.25/速度0.7，以及轨道3/半径0.4/速度0.4，距离单位世界单位，速度弧度每秒。' },
        { from: 11, to: 12, explanation: '每行建立独立orbit Group与Standard行星，color属性简写使用当前颜色值；行星局部x设distance，加入orbit，orbit加入scene。orbits.push保存{orbit,planet,speed}供帧回调引用；右花括号结束创建循环。两个Group使两轨道速度独立。' },
        { from: 13, to: 13, explanation: 'setAnimationLoop注册原生Three.js动画回调，time单位毫秒；遍历orbits将父y角设time/1000×speed，并将各行星y角设time/1000。之后render绘制所有更新。用绝对时间计算避免帧率依赖，但这个时间不是“页面加载后恰从0开始”的自定义计时器，首次姿态可已非0。' },
        { from: 14, to: 14, explanation: 'pagehide先setAnimationLoop(null)停止后续调度；scene.traverse递归访问对象，o.geometry?.dispose()以可选链跳过没有几何体的光/组，有material才调用其dispose，最后renderer.dispose。该场景材质都是单个且无纹理，所以这种简化适用；通用场景还需处理材质数组、纹理、共享所有权及监听移除。' },
      ],
    },
    commandWalkthrough: threeCommands,
    trace: ['创建结束时scene直接孩子是太阳、环境光、点光、两个轨道Group共5个；两个行星分别位于各组局部x=1.8/3。', '当回调time=1000ms时，两轨道y角为0.7与0.4弧度，行星自转角均1弧度；time=2000ms时角度加倍，帧数不参与公式。', '窗口改变时resize同时更新缓冲与相机投影；pagehide停止动画，再遍历释放太阳和两行星的独立几何/材质。'],
    theory: ['层级变换把公转与自转分离：局部位置保持固定，世界位置由父旋转合成。数据驱动构造让新增一组参数即可新增行星，但真实天文轨道、比例与光照不是本例的物理模型。', '渲染动画、事件监听和GPU对象属于不同生命周期。当前整页示例在离页收尾；组件化或缓存恢复时需可重复挂载/卸载的接口，并为无WebGL设备提供文字或图片。'],
  },
  'three-independent': {
    overview: '原生产品展示以环面结作模型、圆柱作展台，方向光表现粗糙度与金属度，Raycaster把指针悬停转成颜色状态。它实现的是持续自转与悬停变色，没有拖拽轨道控制、真实产品文件加载或键盘选择；学习时需按这份实际代码检查行为。',
    terms: [
      { term: 'TorusKnotGeometry / CylinderGeometry', explanation: 'TorusKnotGeometry(0.8,0.25,100,16)依次设置结半径、管半径（世界单位）、路径及横截面分段，默认p=2/q=3。CylinderGeometry(1.3,1.4,0.25,48)为上半径、下半径、高、圆周分段，默认封闭且绕Y轴。' },
      { term: 'PBR / metalness / roughness', explanation: 'MeshStandardMaterial的metalness=0.3与roughness=0.25为0..1参数，分别控制金属响应与微表面粗糙度；color设置基础色。方向光朝默认原点，环境光补基础贡献，不是打开这些参数就自动生成环境反射。' },
      { term: 'pointermove / CSS pixels / normalized coordinates', explanation: 'clientX/clientY与getBoundingClientRect都用CSS像素；先减画布偏移，再除显示宽高，映射x到[-1,1]，反转屏幕向下的Y得到NDC。高DPR不改变这组指针单位。' },
      { term: 'Raycaster / intersection / sentinel', explanation: 'setFromCamera以NDC和相机生成射线，intersectObject返回交点数组；length非零时高亮。初始/离开时pointer=(10,10)是画面外哨兵，不是合法屏幕角点，通常保证不误命中。' },
    ],
    files: {
      'package.json': threePackage,
      'index.html': threeHTML,
      'main.js': [
        ...nativeThreeSetup,
        { from: 8, to: 8, explanation: '环境光强度1.5补均匀基础亮度；白方向光强度4，position=(3,5,4)，默认target原点。方向由位置指向目标，距离不会带来点光式衰减；add后才进入光照集合。未开启阴影，因此台上不会因这行产生投射阴影。' },
        { from: 9, to: 10, explanation: 'material保存可复用的Standard材质，浅蓝、metalness0.3、roughness0.25。TorusKnotGeometry(0.8,0.25,100,16)指定主半径/管半径/路径分段/横截面分段，默认结参数p2/q3；Mesh关联它与material，加入scene后可绘制并拾取。' },
        { from: 11, to: 11, explanation: '展台CylinderGeometry上半径1.3、下1.4、高0.25、周向48段，默认高度1段并封盖；深蓝Standard材质。stand中心y=-1.4把它放到产品下方，scene.add使其可见；它不是产品子对象，因此不跟随product自转。' },
        { from: 12, to: 13, explanation: 'pointer初始(10,10)在NDC外，Raycaster复用一个实例。pointermove先读画布矩形，x=(clientX-left)/width×2-1，y=-(clientY-top)/height×2+1；set写入同一Vector2。pointerleave把坐标重置外部避免悬停残留。本整页canvas有尺寸；通用容器应防width/height为0。' },
        { from: 14, to: 14, explanation: '动画time为毫秒，product.rotation.y=time/1000×0.3对应0.3弧度/秒。用pointer/camera设射线，命中product时Color.set浅金0xe1d48b，否则浅蓝0x95beea；三元判断只看length。最后render。拾取在render前，世界矩阵可能仍是上一帧，因此需要严格当前帧命中时应先updateMatrixWorld；展台不参与这次拾取。' },
        { from: 15, to: 15, explanation: 'pagehide停止setAnimationLoop，遍历释放自有geometry与单材质，最后dispose renderer。当前无贴图且各网格独立，所以简化遍历有效；它没有显式移除pointer/resize监听，也没有缓存恢复处理，整页参考不能直接当完整组件生命周期。' },
      ],
    },
    commandWalkthrough: threeCommands,
    trace: ['初始化产品、展台、环境光和方向光；指针为(10,10)，交点通常为空，产品基础色保持浅蓝。', '画布中心坐标映射为(0,0)，若射线命中当前产品，length>0使基础色设浅金；指针离开触发pointerleave，下一帧还原浅蓝。', 'time从1000到2000ms，产品y角从0.3变0.6弧度，展台仍保持y=-1.4且不旋转；窗口resize更新同一相机的aspect。'],
    theory: ['拾取使用坐标空间与对象矩阵，和屏幕显示必须对齐；高DPR只是提高缓冲像素，不应重复乘到client坐标。动画前后矩阵更新时间会影响交互是否滞后一帧。', '颜色变化只能承担视觉反馈的一部分。真正产品组件还需可键盘访问的信息入口、减少动画偏好、错误降级和明确卸载；本参考以展示基础渲染交互为范围，没有实现完整商品业务。'],
  },
};

export const webPracticeGuides: Record<string, PracticeGuide> = {
  'javascript-debug': {
    starterWalkthrough: [
      { from: 1, to: 3, explanation: 'tasks先为空数组；for使用var i，整个循环共享同一个外层绑定。push保存async箭头函数而非立即调用；函数体稍后才读取i，不会在push时复制当前数字。' },
      { from: 4, to: 5, explanation: '循环结束i已增到3，三个函数都仍指向这个绑定。map逐个调用任务，async把读到的3包装为Promise；all仅聚合结果、不会修复闭包，await得到[3,3,3]，join输出3 3 3。' },
    ],
    solutionWalkthrough: [
      { from: 1, to: 4, explanation: '改用for(let i=0;...)让每次迭代具有独立绑定，三个async箭头分别保留0、1、2。tasks仍保存惰性函数，没有添加定时器或依赖偶然调度；右花括号结束构造循环。' },
      { from: 5, to: 5, explanation: 'map的task=>task()启动各任务，all按传入位置保留完成值，await取出[0,1,2]赋result。即使任务完成顺序不同，数组位置依然对应原任务。' },
      { from: 6, to: 7, explanation: 'JSON.stringify把数值数组编码为紧凑JSON，与明确的[0,1,2]比较，不符就throw Error。通过后join(" ")输出0 1 2；成功输出建立在内容断言之后。' },
    ],
    trace: ['起始版循环退出共享i=3，调用三个闭包依次都读到3；Promise.all得到[3,3,3]，不是并发完成顺序导致错误。', '修正版第0/1/2轮各自保留i=0/1/2，调用后得到[0,1,2]并通过JSON断言；把循环上限改0时应单独验证[]，现有固定期望断言也需同步改为对应契约。'],
  },
  'javascript-intern': {
    starterWalkthrough: [
      { from: 1, to: 3, explanation: 'pool签名接收tasks和limit，但函数体完全未使用limit。tasks.map(task=>task())在all开始等待前已经启动所有函数，所以只能聚合，无法限制同时运行的数量；也没有输入校验或失败后停止派发策略。' },
      { from: 4, to: 4, explanation: '两个async任务分别完成为A/B，传limit=1仍会被同步map全部调用；输出两个结果看似正确，只验证结果不测active峰值无法暴露限流失败。这里console.log的数组显示由运行环境决定。' },
    ],
    solutionWalkthrough: [
      { from: 1, to: 3, explanation: 'pool是async函数，调用返回Promise。先要求tasks为数组且每个现有元素为函数，再要求limit是大于等于1的整数；typeof检查不保证函数一定返回Promise，但后续await也能处理普通返回值或同步抛错。' },
      { from: 4, to: 6, explanation: 'new Array(tasks.length)预留按原索引写结果的槽；next=0指下一待派发索引，failed=false共享失败标记。结果不能用完成时push，否则会按快慢重排。' },
      { from: 7, to: 10, explanation: 'worker内部while仅在未失败时继续；index=next++先取旧索引再递增，共享索引的领取之间没有await，所以单线程下不会重复领取。index越界立即return，空输入不启动有效任务。' },
      { from: 11, to: 14, explanation: 'try中调用tasks[index]()后await完成，把结果写回对应槽；同步抛错或Promise拒绝都进入catch，先failed=true阻止后续轮派发，再throw原错误。右花括号依次关闭循环和worker；已运行的其他任务不会自动取消。' },
      { from: 15, to: 17, explanation: 'Array.from({length:min(limit,任务数)},worker)以worker为映射回调创建有限个工作协程，调用时各自运行到首次await；all等待工作协程全部完成，再return有序result。任务数为0时创建[]并完成为[]。' },
      { from: 18, to: 20, explanation: 'active记录正在运行数，peak保存最大值；把延迟[12,2,5]映射为三个惰性async任务。每个开始先active++，Math.max更新peak；这些计数在await之前执行，因此能捕捉同时启动上限。' },
      { from: 21, to: 23, explanation: 'new Promise以resolve接收完成函数，setTimeout(resolve,delay)在至少delay毫秒后安排完成；await期间任务保持active，完成后减1并return原index。右括号结束map，得到函数数组而非已启动Promise。' },
      { from: 24, to: 26, explanation: '以limit=2运行任务池；检查peak不超过2及result严格编码为[0,1,2]，覆盖限流与保序两个维度。再调用pool([],2)验证空输入长度0。此处未额外断言peak恰为2，也未覆盖全部非法输入。' },
      { from: 27, to: 29, explanation: '单任务立即抛failure，pool必须拒绝；若错误地成功则主动throw not rejected。catch仅接受消息failure，其他错误再抛，防止测试本身的失败被吞；全部断言后输出pool checks passed。' },
    ],
    trace: ['limit=2先派发索引0/1，active达到2；索引1的2ms等待先结束，再派发索引2，虽然完成次序可为1/2/0，结果仍写到0/1/2槽。', '某任务失败后failed变true，其worker拒绝；其他已经await的任务可能继续完成，但返回循环时看到failed后不派发新项。错误传播并不撤回已有外部副作用。', '空tasks时worker数量min(2,0)=0，all([])完成，result为[]；limit=0会在创建worker前抛RangeError，当前参考测试表还可补这类输入。'],
  },
  'three-debug': {
    starterWalkthrough: [
      { from: 1, to: 3, explanation: '在课程Worker里使用注入THREE/width/height创建Scene与透视相机，fov50度、near0.1/far100世界单位，相机z=4。初始化本身合理，相机默认朝-z看原点。' },
      { from: 4, to: 5, explanation: 'renderer使用注入OffscreenCanvas，未请求antialias所以保留默认false；setSize第三参数false避免访问CSS。它没有在这里创建网格，因此目前场景为空。' },
      { from: 6, to: 8, explanation: '问题在onFrame内部：每帧new BoxGeometry、new MeshNormalMaterial、new Mesh并add。旧网格从未remove/dispose，因此每帧scene孩子和GPU资源持续增加，而不是更新原网格。' },
      { from: 9, to: 11, explanation: '每个刚创建的mesh都从角0开始，只加0.01弧度；它不是同一物体持续旋转。即便改成复用网格，固定每帧增量仍使速度依赖FPS。render绘制全部累计对象，};结束注册。' },
    ],
    solutionWalkthrough: [
      { from: 1, to: 3, explanation: '仍使用同样的Scene、50度透视相机和z=4视点，保留可比较的观察条件，不靠改变相机掩盖性能问题。' },
      { from: 4, to: 5, explanation: '渲染器与尺寸只初始化一次，OffscreenCanvas用false保持不修改CSS；工作台负责帧回调驱动。' },
      { from: 6, to: 9, explanation: '几何体、材质、Mesh全部移到帧循环外，创建单位立方体和不需灯光的Normal材质，只add一次。scene.children因此保持1，资源不再按帧增长。' },
      { from: 10, to: 12, explanation: 'onFrame(time)参数是秒；rotation.y=time×0.6定义0.6弧度/秒，和实际执行多少帧无关。读取canvas.width/height得到缓冲像素宽高供接下来比例校验。' },
      { from: 13, to: 16, explanation: '只有h>0且宽高比有变化才设置aspect=w/h并updateProjectionMatrix；短路避免除零，条件减少无意义矩阵更新。宽高若受同一DPR倍率缩放，比值仍与显示相同。' },
      { from: 17, to: 19, explanation: 'render绘制复用的一个网格并结束回调；最后report输出固定验收标记。报告发生在初始化而非每帧，实际网格数量与速度仍应通过场景或时间点验证。' },
    ],
    trace: ['起始版执行60帧会添加60个网格，各自只旋转0.01弧度；持续一分钟资源增长是对象创建位置错误导致。', '修正版任意帧数scene孩子均1；time=1秒角0.6，time=2秒角1.2，在30FPS和60FPS两种采样下同一时刻角度相同。', '尺寸从640×400变800×400，h>0且aspect从1.6变2，于是重建投影；h=0时跳过，避免无效除法。'],
  },
  'three-intern': {
    starterWalkthrough: [
      { from: 1, to: 2, explanation: '这是普通Vite模块，import从npm解析three；export createViewer(canvas)给调用方提供挂载入口，不是课程Worker代码，不能直接在注入式工作台执行import。' },
      { from: 3, to: 4, explanation: '只创建renderer并固定640×360缓冲尺寸，第三参数false不更新CSS；没有Scene、Camera、Mesh、render、容器观察或DPR限制，因此既不显示内容也不能跟随布局。' },
      { from: 5, to: 6, explanation: '返回{renderer}仅暴露设备，没有dispose接口，调用方无法按契约统一停止调度、断开观察与释放资源；闭合函数。初始化可成功不等于预览组件完整。' },
    ],
    solutionWalkthrough: [
      { from: 1, to: 4, explanation: '导入并导出createViewer；创建带抗锯齿的renderer，setPixelRatio(min(window.devicePixelRatio||1,2))处理缺失值并限制最多2。构造可能因WebGL不支持失败，调用边界仍需捕获并显示降级内容。' },
      { from: 5, to: 7, explanation: '建立Scene与透视相机：45度垂直视角，aspect暂为1，near0.1/far100世界单位，位置z=4。真实容器比例随后resize补入，不能让初始化的1永久不变。' },
      { from: 8, to: 11, explanation: '一次创建单位BoxGeometry、Normal材质和Mesh，加到scene。全部资源属于当前viewer实例，dispose时可明确释放；共享外部纹理的组件需另定所有权，不能机械照搬释放。' },
      { from: 12, to: 13, explanation: 'matchMedia查询prefers-reduced-motion:reduce，返回MediaQueryList，后续读matches反映用户偏好。frame记录最近RAF编号，disposed保证幂等清理，lastTime保存上一帧毫秒时间；let允许更新这些状态。' },
      { from: 14, to: 16, explanation: 'resize读取canvas.getBoundingClientRect的CSS宽高，解构为width/height；任一为0就return，避免隐藏容器产生无效尺寸或除零。这个return只退出当前resize，不销毁viewer。' },
      { from: 17, to: 20, explanation: 'setSize(width,height,false)更新缓冲但不反写CSS，防止观察尺寸时自激布局；设置aspect并updateProjectionMatrix，再立即render保证单次尺寸变化可见。右花括号结束resize。' },
      { from: 21, to: 24, explanation: 'render(time)为RAF回调，time单位毫秒；disposed时直接退出。首次lastTime=0令dt=0，之后差值/1000换秒并min(...,0.1)限制最多0.1秒，避免后台恢复后角度突然跨很大；再保存本次时间。' },
      { from: 25, to: 28, explanation: '只有!reduce.matches才用dt×0.6递增y角，单位0.6弧度/秒；仍render当前姿态，再requestAnimationFrame(render)安排下一帧并保存编号。减少动画时模型静止，但参考仍持续重绘，可进一步按需绘制。' },
      { from: 29, to: 30, explanation: 'ResizeObserver持有resize回调，observe(canvas)响应画布布局变化；随后主动resize保证初始尺寸，再安排首个RAF。组件应由CSS或父容器控制canvas尺寸，这段不代替布局规则。' },
      { from: 31, to: 33, explanation: '返回对象的dispose方法形成调用契约；重复调用若disposed为true就直接返回，否则先设true，再cancelAnimationFrame(frame)停止已安排帧、observer.disconnect解除观察。先设标记也防迟到回调继续调度。' },
      { from: 34, to: 36, explanation: 'scene.remove(mesh)解除场景关系，再分别dispose自有geometry/material/renderer释放GPU资源，最后关闭方法对象和工厂函数。没有纹理/材质数组，所以当前释放范围完整；调用方必须在卸载时实际调用返回的dispose。' },
    ],
    trace: ['创建viewer后resize读容器640×360，相机aspect变16/9，DPR3被限制到2；缓冲约1280×720而CSS仍640×360，避免把显示大小跟像素数混淆。', '首RAF dt=0；后续相隔16ms时dt=0.016，非reduce模式增加0.0096弧度。后台间隔2秒时dt截到0.1，只增加0.06；这是防跳变策略，不是准确补足真实物理时间。', 'reduce.matches为true时不改旋转但仍绘制；首次dispose置标记、取消RAF、断观察、移除并释放。第二次dispose立即返回，旧实例不再递归安排新帧。'],
  },
};

export const webComparisonGuides: Record<string, Record<string, CodeStep[]>> = {
  javascript: {
    类型: [
      { from: 1, to: 2, explanation: 'let把count先绑定number 3，再重新绑定string "three"，展示名称不固定某个运行时类型。=是赋值，既不是比较也不会自动输出；若使用const，这次重新赋值会抛TypeError。' },
      { from: 3, to: 3, explanation: '===是严格相等：左5为number，右"5"为string，类型不同直接false，console.log才主动输出该布尔值。// false是源码注释，不会执行或再输出一遍；JavaScript动态类型不等于所有比较都强制转换。' },
    ],
    集合: [
      { from: 1, to: 2, explanation: 'values为有序数组[1,2,3]；map逐项调用箭头函数n=>n*n，表达式体隐式返回平方，收集成新数组[1,4,9]。const固定引用，不禁止数组内部变化，但本回调只计算新数字，未修改values。' },
      { from: 3, to: 3, explanation: 'Map构造参数是可迭代的键值对序列，[["pen",3]]表示一个条目，把字符串pen映射到数字3。可用stock.get("pen")读取、set更新、has检查；不能用stock.pen读取Map条目。本片段没有log，所以不会自动显示容器。' },
    ],
    函数: [
      { from: 1, to: 1, explanation: '箭头函数保存为const add，参数a是必需输入、b=0在缺失或undefined时使用默认值。=>后是表达式a+b，隐式返回；若改成花括号块体，则要显式return。函数尚未调用，不产生加法或输出。' },
      { from: 2, to: 2, explanation: 'add(2,3)将a=2/b=3，显式实参覆盖b默认0，返回5给外层console.log输出。若只调用add(2)，得到2；若传字符串则+可能连接文本，本片段没有数值参数校验。' },
    ],
    错误处理: [
      { from: 1, to: 2, explanation: 'try建立异常处理范围；JSON.parse("bad")尝试解析JSON文本，bad不是合法JSON值，会抛SyntaxError，赋给data的初始化不会完成。parse只验证语法，即使成功也不自动检查业务字段。' },
      { from: 3, to: 5, explanation: '控制流跳到catch，error绑定此次SyntaxError；error.message读取说明文本，console.error输出到错误通道，具体措辞由引擎决定。末尾花括号结束catch。这能捕获当前同步解析异常，未await的Promise失败不自动落入这里。' },
    ],
    对象: [
      { from: 1, to: 3, explanation: 'class声明Item；constructor(name,price)在new Item(...)时接收实参，this指新实例。两条赋值建立实例属性name和price，相同字段的两个实例仍不是同一对象。构造器没有运行时类型或非负价格检查。' },
      { from: 4, to: 5, explanation: '两个右花括号依次结束constructor与类定义；本片段只定义类，没有new，因而尚无Item实例或输出。new Item("pen",3)才会触发构造并形成可读取的item.name/item.price；不能把类声明当作自动创建单例。' },
    ],
    异步: [
      { from: 1, to: 1, explanation: 'async函数double计算n*2并return，调用结果总是Promise；本函数没有await，计算本身同步进行，返回数字被包装为Promise完成值，并没有后台线程。' },
      { from: 2, to: 4, explanation: '数组表达式先调用double(2)/double(3)，得到完成值4/6的Promise。Promise.all等待全部完成，按输入顺序形成[4,6]；顶层await等待后把数组赋给values。需要模块或本工作台的异步执行环境，且本片段没有console.log自动打印结果。' },
    ],
  },
  three: {
    类型: [
      { from: 1, to: 1, explanation: 'new THREE.Vector3(1,2,3)创建专门的三维向量对象，x=1/y=2/z=3；const固定point引用，不冻结分量。THREE需由课程工作台注入或由原生项目导入；这三个数的单位由业务决定，不自动表示屏幕像素。' },
      { from: 2, to: 2, explanation: 'multiplyScalar(2)将向量的三个分量原地乘同一无单位标量，point变成(2,4,6)，方法返回同一个Vector3以便链式调用，不是独立副本。要保留原向量应先clone再乘；本片段未输出。' },
    ],
    集合: [
      { from: 1, to: 2, explanation: 'Group创建没有可见几何体的Object3D容器；group.add(mesh)把已有mesh纳入其子树，mesh.parent变为group，父变换将影响它。mesh必须在之前已创建，片段没有自行构造网格；重复add同一对象不产生多个副本。' },
      { from: 3, to: 3, explanation: 'scene.add(group)把整组接入已有Scene，结构为scene→group→mesh。scene.children直接包含组而非网格，需递归才访问后代；BufferAttribute的顶点集合与这种对象层级是不同数据结构。' },
    ],
    函数: [
      { from: 1, to: 2, explanation: 'onFrame是课程工作台提供的注册函数，箭头参数time为经过秒数。每帧把已有mesh的y欧拉角直接设为time弧度，即1弧度/秒；不是每帧加1，因此不同FPS同一时刻姿态一致。mesh需在此前创建并加入场景。' },
      { from: 3, to: 4, explanation: 'renderer.render(scene,camera)在更新角度后绘制已有场景和相机，});关闭箭头回调及注册调用。原生网页没有自动注入onFrame，通常用renderer.setAnimationLoop，且该API时间为毫秒，需要换算。' },
    ],
    错误处理: [
      { from: 1, to: 2, explanation: '对不再使用的geometry和material显式dispose，通知渲染器释放各自GPU资源；这不是catch错误，也不会自动移除Mesh。必须先停止相关使用并确认不是其他对象共享资源；material.dispose不自动释放贴图。' },
      { from: 3, to: 3, explanation: 'renderer.dispose释放渲染器内部资源，但不代替应用停止动画回调、移除事件监听与释放独立几何/纹理。该片段是收尾示意，geometry/material/renderer都需已存在；WebGL创建失败与异步加载失败还需在各自边界报告。' },
    ],
    对象: [
      { from: 1, to: 3, explanation: 'Mesh构造函数接收geometry与material两个职责不同的对象。BoxGeometry()默认宽高深1世界单位、每轴分段1；MeshNormalMaterial()按表面法线映射颜色，不依赖灯光，因此适合入门观察形状。new建立网格对象但尚未进入场景。' },
      { from: 4, to: 5, explanation: ');闭合Mesh构造并把引用绑定mesh；scene.add(mesh)才把它放入已有场景图，后续renderer.render会遍历到它。scene、camera、renderer须另行初始化；构造Mesh本身不会自动启动绘制或动画。' },
    ],
    异步: [
      { from: 1, to: 1, explanation: '//开头整行是注释，明确本片段适用于独立网页项目的资源加载，不是完整可运行场景。应提供真实texture.png文件并导入THREE；课程Worker没有document，不能照搬依赖DOM图片加载的TextureLoader。' },
      { from: 2, to: 3, explanation: 'new THREE.TextureLoader()创建加载器，loadAsync("texture.png")按当前网页相对地址加载图片并返回Promise；await等待成功后把Texture赋给texture，失败会拒绝，调用方需try/catch。它不自动贴到模型，之后还需设置材质map、颜色空间，并在不用时dispose纹理。' },
    ],
  },
};

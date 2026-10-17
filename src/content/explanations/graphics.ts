import type { CodeStep } from "../types";

export const graphicsWalkthrough: Record<"three" | "webgl", CodeStep[]> = {
  three: [
    { from: 1, to: 2, explanation: "Scene是场景图的根，保存对象和灯光；background设置十六进制黑灰背景颜色。new创建实例，修改背景只改变清屏外观，不等于给所有物体添加材质或照明。" },
    { from: 3, to: 4, explanation: "PerspectiveCamera四个参数依次是垂直视场角45度、宽高比、近裁剪面0.1和远裁剪面100（场景单位）。position.set按x/y/z移动相机到(0,0.6,5)；近远面外的对象不会显示，尺寸变化时需更新宽高比和投影矩阵。" },
    { from: 5, to: 7, explanation: "WebGLRenderer使用工作台给的canvas，antialias:true请求抗锯齿；setSize(width,height,false)设置绘图尺寸但不修改CSS样式。setPixelRatio(1)以一倍像素比例绘图以控制GPU负担；高DPI并不意味着必须按最大设备像素比渲染。" },
    { from: 8, to: 11, explanation: "Mesh把几何体与材质组合为可渲染物体。TorusKnotGeometry的0.85是主半径、0.24是管半径，128/24是管向和截面分段数；分段越多通常更圆滑也更费资源。MeshStandardMaterial的color是基础色，metalness=0.45和roughness=0.24均取0到1；这种材质需要灯光才能表现明暗。" },
    { from: 12, to: 16, explanation: "add把网格和灯加入场景；未加入的对象即使创建也不会显示。AmbientLight提供整体环境照明，参数为颜色/强度；DirectionalLight创建主平行光，位置(3,4,5)相对默认目标原点决定方向，强度4影响亮度而不代表距离衰减。" },
    { from: 17, to: 20, explanation: "粉色平行光从(-4,0,-2)方向补出边缘层次，加入场景后才生效。report是本工作台注入的输出函数，用于状态和调试，不是Three.js官方API；它写运行输出而非创建可见3D文字。" },
    { from: 21, to: 23, explanation: "onFrame注册工作台每帧调用的函数，time是从运行起累计的秒数。rotation用弧度：y按每秒0.35弧度转动，x由sin(time*0.3)*0.25限制在正负0.25弧度摆动；按时间计算比每帧固定增加值更不依赖帧率。" },
    { from: 24, to: 27, explanation: "pointer.x是归一化指针横坐标；绝对值不超过1时将相机x设在±0.6内，随后lookAt让相机持续朝向原点。render(scene,camera)提交本帧绘制；几何体/材质在帧外创建，避免每帧反复分配。停止或重跑时工作台释放这次Worker与图形资源。" },
  ],
  webgl: [
    { from: 1, to: 2, explanation: "从工作台canvas请求webgl2上下文，antialias:true请求抗锯齿。能力不足或上下文不可用可能返回null，必须先判断再调用gl；throw让工作台展示明确错误，不能继续在null上调用图形方法。" },
    { from: 3, to: 5, explanation: "反引号建立含多行GLSL的JavaScript字符串，#version 300 es必须位于着色器开头。顶点输入position是二维vec2，uv作为out输出给片元阶段；这里in/out是GLSL接口，不是JavaScript变量声明。" },
    { from: 6, to: 9, explanation: "顶点main把position从约[-1,1]线性映射到[0,1]作为uv。gl_Position需要四维齐次裁剪坐标，vec4补上z=0、w=1，因此透视除法后xy保持不变；GPU随后根据三角形对uv插值。" },
    { from: 10, to: 15, explanation: "片元程序同样使用GLSL ES3.00，precision highp float给浮点精度声明。in uv接收插值结果，uniform time由JavaScript每帧上传，out color是写给颜色附件的RGBA值；void main无返回值，通过赋color输出。" },
    { from: 16, to: 20, explanation: "两个vec3是RGB颜色，每个通道0到1。sin(time)*0.2让横向混合比例来回移动，clamp限制到[0,1]避免超出插值区间；mix按比例组合冰蓝与粉色，最后vec4补alpha=1表示不透明。" },
    { from: 21, to: 24, explanation: "compile封装一次着色器编译：type指定顶点或片元，source提供GLSL文本；createShader得到资源句柄，shaderSource上传源码，compileShader请求编译。调用编译不等于必然成功，还需要检查状态。" },
    { from: 25, to: 31, explanation: "getShaderParameter配COMPILE_STATUS查询是否成功；失败时读取日志，deleteShader释放这个失败资源，再throw Error把信息交给工作台。成功则return shader句柄给调用者；第29/31行大括号分别结束if与函数。" },
    { from: 32, to: 37, explanation: "分别按VERTEX_SHADER/FRAGMENT_SHADER编译两段源码；createProgram创建GPU程序，再attach两阶段并linkProgram连接接口。链接会检查阶段之间变量类型是否兼容，单独两段都编译成功仍可能链接失败。" },
    { from: 38, to: 41, explanation: "链接后把着色器标记删除，已连接程序仍可使用它们的编译结果。LINK_STATUS失败时用程序日志报错；useProgram选择这个程序供后续uniform与draw使用，它不是立即画图的命令。" },
    { from: 42, to: 45, explanation: "VAO记录顶点属性布局，bindVertexArray将后续配置作用到它。createBuffer创建缓冲句柄，bindBuffer选择ARRAY_BUFFER目标；仅创建/绑定还没有上传顶点数据。资源初始化放在帧回调外。" },
    { from: 46, to: 46, explanation: "Float32Array将6个数字按32位浮点打包，对应3个二维顶点：(0,0.78)、(-0.78,-0.65)、(0.78,-0.65)。bufferData上传到当前ARRAY_BUFFER，STATIC_DRAW表示数据预计不频繁更新的使用提示，不是禁止修改的保证。" },
    { from: 47, to: 49, explanation: "getAttribLocation查询position属性位置，enableVertexAttribArray启用从数组读取。vertexAttribPointer六参数为位置、每顶点2分量、FLOAT类型、不做整数归一化、步幅0（紧密排列）、偏移0字节；它将当前buffer的布局记录到VAO，本调用返回undefined。" },
    { from: 50, to: 52, explanation: "getUniformLocation查询time位置，uniform是一帧内供许多顶点/片元共享的值。report向工作台输出初始化状态；onFrame注册每帧回调，接到的time以秒计，不是GLSL自动拥有的时间变量。" },
    { from: 53, to: 55, explanation: "viewport用当前canvas缓冲区宽高覆盖整张画布，因此缩放后仍适配。clearColor设下一次清屏颜色（RGBA），clear(COLOR_BUFFER_BIT)实际清掉上一帧；只设置clearColor而不clear不会产生同样效果。" },
    { from: 56, to: 58, explanation: "uniform1f把JavaScript的秒数上传到time，随后drawArrays按TRIANGLES从顶点0读取3个顶点，绘制一个三角形。最后大括号结束帧函数，右括号结束onFrame调用；它会在后续帧持续重用已建立的程序、VAO与缓冲。" },
  ],
};

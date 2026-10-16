export const graphicsExamples = {
  three: `const scene = new THREE.Scene();
scene.background = new THREE.Color("#101014");
const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
camera.position.set(0, 0.6, 5);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(width, height, false);
renderer.setPixelRatio(1);
const mesh = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.85, 0.24, 128, 24),
  new THREE.MeshStandardMaterial({ color: "#85c1ff", metalness: 0.45, roughness: 0.24 })
);
scene.add(mesh);
scene.add(new THREE.AmbientLight("#d0e8ff", 1.8));
const key = new THREE.DirectionalLight("#b9deff", 4);
key.position.set(3, 4, 5);
scene.add(key);
const rim = new THREE.DirectionalLight("#ee84c0", 3);
rim.position.set(-4, 0, -2);
scene.add(rim);
report("Three.js ready · 修改 color、geometry 或旋转速度");
onFrame((time) => {
  mesh.rotation.y = time * 0.35;
  mesh.rotation.x = Math.sin(time * 0.3) * 0.25;
  if (Math.abs(pointer.x) <= 1) camera.position.x = pointer.x * 0.6;
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
});`,
  webgl: `const gl = canvas.getContext("webgl2", { antialias: true });
if (!gl) throw new Error("WebGL 2 unavailable");
const vertexSource = \`#version 300 es
in vec2 position;
out vec2 uv;
void main() {
  uv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}\`;
const fragmentSource = \`#version 300 es
precision highp float;
in vec2 uv;
uniform float time;
out vec4 color;
void main() {
  vec3 ice = vec3(0.32, 0.74, 1.0);
  vec3 pink = vec3(0.93, 0.38, 0.72);
  float mixAmount = clamp(uv.x + sin(time) * 0.2, 0.0, 1.0);
  color = vec4(mix(ice, pink, mixAmount), 1.0);
}\`;
function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(error);
  }
  return shader;
}
const vertex = compile(gl.VERTEX_SHADER, vertexSource);
const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
const program = gl.createProgram();
gl.attachShader(program, vertex);
gl.attachShader(program, fragment);
gl.linkProgram(program);
gl.deleteShader(vertex);
gl.deleteShader(fragment);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
gl.useProgram(program);
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);
const buffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0.78, -0.78, -0.65, 0.78, -0.65]), gl.STATIC_DRAW);
const position = gl.getAttribLocation(program, "position");
gl.enableVertexAttribArray(position);
gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
const timeUniform = gl.getUniformLocation(program, "time");
report("WebGL 2 ready · 修改 GLSL 颜色或顶点坐标");
onFrame((time) => {
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.055, 0.055, 0.07, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(timeUniform, time);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
});`,
};

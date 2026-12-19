const canvas = document.querySelector("canvas");
const gl = canvas.getContext("webgl2", {alpha: true, antialias: true});
const figure = canvas.closest("figure");
const button = figure.querySelector("button");
const fallback = figure.querySelector(".fallback");

const vertex = `#version 300 es
  layout(location = 0) in vec3 position;
  layout(location = 1) in vec3 normal;
  layout(location = 2) in float visibility;
  uniform vec2 angle;
  out vec3 N;
  out vec3 P;
  out float exposure;
  void main() {
    vec2 c = cos(angle), s = sin(angle);
    mat3 yaw = mat3(c.x,0,s.x, 0,1,0, -s.x,0,c.x);
    mat3 pitch = mat3(1,0,0, 0,c.y,s.y, 0,-s.y,c.y);
    mat3 turn = pitch * yaw;
    // Bind the contour lines to the surface as it turns.
    P = position / 320.;
    N = turn * normal;
    exposure = visibility;
    vec3 view = turn * P;
    gl_Position = vec4(view.xy / 107., -view.z/100., 1.);
  }`;

const fragment = `#version 300 es
  precision highp float;
  in vec3 N;
  in vec3 P;
  in float exposure;
  uniform vec3 inks[3];
  out vec4 color;

  // Thin contour lines follow the folds. Fade lines approaching
  // sub-pixel spacing at the silhouette to keep rotation smooth.
  float hatch(float u) {
    float width = fwidth(u);
    float dist = abs(fract(u) - 0.5);
    return (1. - smoothstep(.055, .06 + width, dist)) * (1. - smoothstep(.21, .6, width));
  }
  void main() {
    vec3 n = normalize(N);
    float light = dot(n, normalize(vec3(-.38,.62,.83)));
    float contour = hatch(P.z*.74 + P.y*.23 + P.x*.06);
    float fine = hatch(P.z*.45 - P.y*.51 + P.x*.28);
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.00584))));
    float rim = pow(1. - abs(n.z), 3.);
    float value = .08 + .31*light + .60*exposure + .25*rim + .12*(grain-.5);
    value += .35*contour + .13*fine;
    vec3 shade = mix(inks[0], inks[1], smoothstep(-.06,.55,value));
    color = vec4(mix(shade,inks[2],smoothstep(.35,1.05,value)), 1.);
  }`;

function compile(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

async function init() {
  if (!gl || location.protocol === "file:") return;
  const response = await fetch("assets/cortex.bin");
  if (!response.ok) throw new Error("Cortical surface unavailable");
  const data = await response.arrayBuffer();
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);

  // Little-endian vertex count, 10 bytes per vertex (xyz, normal, ambient
  // visibility), then a list of triangles using unsigned 16-bit indices.
  const count = new DataView(data).getUint32(0, true);
  const triangles = new Uint16Array(data, 4 + count * 10);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(data, 4, count * 10), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 3, gl.SHORT, false, 10, 0);
  gl.vertexAttribPointer(1, 3, gl.BYTE, true, 10, 6);
  gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, true, 10, 9);
  for (let i = 0; i < 3; ++i) gl.enableVertexAttribArray(i);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  const angle = gl.getUniformLocation(program, "angle");
  const inks = gl.getUniformLocation(program, "inks[0]");
  const light = [21, 25, 28, 97, 104, 107, 245, 245, 240].map(v => v / 255);
  const dark = [40, 44, 46, 149, 156, 156, 247, 245, 239].map(v => v / 255);
  function updateColors() {
    gl.uniform3fv(inks, document.documentElement.dataset.theme === "dark" ? dark : light);
  }

  updateColors();
  window.addEventListener("themechange", updateColors);
  bindRotation((yaw, pitch) => {
    // Pointer coordinates increase down the page, but WebGL's Y axis points up.
    gl.uniform2f(angle, yaw, -pitch);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
  });
}

// Render only when the orientation or theme changes.
function bindRotation(draw) {
  const start = {yaw: -.35, pitch: -.5};
  let {yaw, pitch} = start;
  let last, frame;
  const render = () => draw(yaw, pitch);
  const reset = () => {
    ({yaw, pitch} = start);
    render();
  };
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    last = event;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    yaw -= (event.clientX - last.clientX) * 4 / canvas.clientWidth;
    pitch -= (event.clientY - last.clientY) * 4 / canvas.clientHeight;
    last = event;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(render);
  });
  canvas.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home") return reset();
    if (event.key === "ArrowLeft") yaw += .15;
    if (event.key === "ArrowRight") yaw -= .15;
    if (event.key === "ArrowUp") pitch += .15;
    if (event.key === "ArrowDown") pitch -= .15;
    render();
  });

  button.addEventListener("click", reset);
  window.addEventListener("themechange", render);
  render();
  fallback.hidden = true;
  button.hidden = false;
  canvas.hidden = false;
}

function showStill() {
  canvas.hidden = true;
  button.hidden = true;
  fallback.hidden = false;
}

canvas.addEventListener("webglcontextlost", showStill);
init().catch(showStill);

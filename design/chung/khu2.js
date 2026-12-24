/* ================= riêng khu 2, hội làng: dây đèn lồng 10 lượt, bảng máy tự ghi, mặt nước ================= */
/* ---------- luật chung khu 2: 10 lượt, đoán đúng 2, 4, 8 lần được huy chương ---------- */
const TURNS = 10, MOC = [2, 4, 8]; let turn = 0, right = 0, hist = [];
const denSvg = (cls, icon, i) => `<li class="${cls}" aria-label="Lượt ${i + 1}${cls === 'ok' ? ': đúng' : cls === 'no' ? ': chưa đúng' : ''}"><svg viewBox="0 0 40 56" aria-hidden="true"><path class="d" d="M20 0v8"/><rect class="v" x="12" y="7" width="16" height="5" rx="2"/><path class="t" d="M10 12h20c8 6 8 22 0 28H10c-8-6-8-22 0-28z"/><path class="g" d="M14 13c-5 8-5 18 0 26M26 13c5 8 5 18 0 26"/><rect class="v" x="12" y="40" width="16" height="5" rx="2"/><path class="d" d="M16 45v9M20 45v10M24 45v9"/></svg>${icon}</li>`;
/* info: [{name, label, icon, css}], tally: số lần từng kết quả */
function drawSo(info, tally, cot = 'Kết quả') {
  $('den').innerHTML = Array.from({ length: TURNS }, (_, i) => { const q = hist[i]; return denSvg(q ? (q.ok ? 'ok' : 'no') : i === turn && phase !== 'end' ? 'now' : '', q ? `<span>${info[q.i].icon}</span>` : `<span>${i + 1}</span>`, i) }).join('');
  $('board').innerHTML = `<thead><tr><th>${cot}</th><th>Vạch đếm</th><th>Số lần</th></tr></thead><tbody id="rows">${info.map((r, i) => `<tr style="${r.css}"><td><div class="chip"><span>${r.icon}${r.name}</span></div></td><td>${strokes(tally[i])}</td><td><output>${tally[i]}</output></td></tr>`).join('')}</tbody>`;
}
function drawMoc(pop) {
  $('medals').setAttribute('aria-label', `${won} trên 3 huy chương`);
  $('medals').innerHTML = MOC.map((m, i) => `<figure class="${i < won ? '' : 'off'}"><svg viewBox="0 0 40 48" class="${i < won ? (pop && i === won - 1 ? 'pop' : '') : 'off'}">${MEDAL}</svg><figcaption>đúng ${m}</figcaption></figure>`).join('');
}
/* ghi một lượt, trả về true nếu vừa đạt mốc huy chương */
function ghi(i, ok) { hist.push({ i, ok }); turn++; if (ok) right++; else phat('hut'); const k = ok ? MOC.indexOf(right) : -1; if (k >= 0) won = k + 1; return k >= 0 }
const newGame = () => { turn = right = won = 0; hist = [] };
/* mặt nước hoạt hình: sóng lăn tăn và vệt sáng */
const nuocT = { value: 0 };
function matNuoc(w, h, x = 0, z = 0) {
  const m = new THREE.MeshStandardMaterial({ color: 0x35b9cf, roughness: .22, metalness: .05 });
  m.onBeforeCompile = s => {
    s.uniforms.t = nuocT; s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float t; varying vec3 vW; void main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 w_ = modelMatrix * vec4(position, 1.); vW = w_.xyz; transformed.z += .025 * sin(w_.x * 2.2 + t * 1.6) + .025 * sin(w_.z * 2.7 - t * 1.3);');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform float t; varying vec3 vW;
      float song(vec2 p) { p += .35 * vec2(sin(p.y * 1.7 + t * .7), cos(p.x * 1.5 - t * .6)); vec2 q = abs(fract(p) - .5); float a = max(q.x, q.y); p = mat2(.8, -.6, .6, .8) * p * 1.3 + 3.1; q = abs(fract(p + .15 * sin(p.yx * 2. + t)) - .5); return min(.5 - a, .5 - max(q.x, q.y)); }
      void main() {`).replace('#include <color_fragment>', `#include <color_fragment>
      float k_ = song(vW.xz * vec2(.55, .95)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.09, .44, .60), .55 * smoothstep(-1., 1., sin(vW.x * .5 + 1.) + sin(vW.z * .7))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .93, .95), .55 * smoothstep(.040, .012, k_));`);
  };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 90, 60), m); o.rotation.x = -Math.PI / 2; o.position.set(x, 0, z); o.receiveShadow = true; scene.add(o); return o;
}
function toe(p, n = 26, v = 3) { for (let k = 0; k < (calm ? 4 : n); k++) { const a = Math.random() * 6.3, r = .25 + Math.random() * .8; drops.add({ p: tmp.set(p.x + Math.cos(a) * .18, .05, p.z + Math.sin(a) * .18).clone(), v: new V3(Math.cos(a) * r, v * (.45 + Math.random() * .7), Math.sin(a) * r), g: 7, life: 1.1, s: .03 + Math.random() * .055, c: any(['#ffffff', '#c9f3fa', '#7fdcea']) }) } ringOut(low.set(p.x, .05, p.z), 1.3, 0xe6fbff) }

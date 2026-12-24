/* ================= riêng khu 3, sân vận động: khán giả, đường chạy 10 lượt, bảng điểm máy tự ghi ================= */
const TURNS = 10; let turn = 0, right = 0, hist = [];
/* khán giả thú con trên khán đài. cho: [{x, y, z}] chỗ ngồi; hoLen(n) cho cả khán đài nhảy reo n giây */
let reo = -9, reoDai = 0; const hoLen = (s = 1.6) => { reo = now; reoDai = s; if (phase !== 'none') phat('reo') };
let nguoi = [];
function khanGia(cho, k = 1) {
  const mau = [0xf0535f, 0xffc62e, 0x3fbf75, 0x4aa3f2, 0xff93b8, 0xa578e6, 0xff9d4d, 0xfff3dc, 0x8fd3f7, 0xc98f5b], n = cho.length, mat = (o = {}) => new THREE.MeshStandardMaterial({ roughness: .75, ...o });
  const mk = (g, m) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; scene.add(o); return o };
  const than = mk(new THREE.CapsuleGeometry(.17, .16, 3, 10).translate(0, .22, 0), mat()), dau = mk(new THREE.SphereGeometry(.185, 13, 9).scale(1.06, .95, .98).translate(0, .56, 0), mat());
  const tai = mk((() => { const a = new THREE.SphereGeometry(.068, 7, 5).translate(-.13, .72, 0), b = new THREE.SphereGeometry(.068, 7, 5).translate(.13, .72, 0), g = new THREE.BufferGeometry(), nn = a.attributes.position.count; for (const t of ['position', 'normal']) { const q = new Float32Array(nn * 6); q.set(a.attributes[t].array); q.set(b.attributes[t].array, nn * 3); g.setAttribute(t, new THREE.BufferAttribute(q, 3)) } g.setIndex([...a.index.array, ...[...b.index.array].map(v => v + nn)]); return g })(), mat());
  const mt = plate('', 128, 128, x => { x.fillStyle = '#2a2140'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(64 + s * 25, 56, 9, 12, 0, 0, 7); x.fill() } x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.arc(61 + s * 25, 51, 3.6, 0, 7); x.fill() } x.fillStyle = '#ff8fa3'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(64 + s * 43, 76, 9, 6, 0, 0, 7); x.fill() } x.fillStyle = '#8c2740'; x.beginPath(); x.arc(64, 74, 13, 0, Math.PI); x.fill() });
  const matGeo = new THREE.SphereGeometry(.188, 8, 6, Math.PI * .5 - .72, 1.44, Math.PI / 2 - .62, 1.24).scale(1.06, .95, .98).rotateY(0).translate(0, .56, 0), mat3 = mk(matGeo, new THREE.MeshBasicMaterial({ map: mt, transparent: true }));
  const c = new THREE.Color(); nguoi = cho.map((p, i) => { than.setColorAt(i, c.set(mau[(i * 7 + 3) % 10])); const f = c.set([0xffe0bd, 0xfff1df, 0xd9a878, 0xffd1dc, 0xcfe6ff, 0xe9dcff, 0xd8f5cf][(i * 5 + (i >> 2)) % 7]); dau.setColorAt(i, f); tai.setColorAt(i, f); return { p, f: Math.random() * 6.3, v: 8 + Math.random() * 4, h: .16 + Math.random() * .16 } });
  than.castShadow = false; nguoi.ds = [than, dau, tai, mat3]; nguoi.k = k; nguoi.moi = true;
}
function khanTick() {
  if (!nguoi.length || (calm && !nguoi.moi)) return; nguoi.moi = false; const e = clamp((reo + reoDai - now) / .4) * (now >= reo ? 1 : 0);
  nguoi.forEach((o, i) => { const j = Math.abs(Math.sin(now * o.v * .8 + o.f)) * o.h * e; M.position.set(o.p.x, o.p.y + j, o.p.z); M.rotation.set(0, Math.sin(now * .7 + o.f) * .22, Math.sin(now * 1.6 + o.f) * (.05 + e * .12)); M.scale.set(nguoi.k, nguoi.k * (1 + Math.sin(now * 2.2 + o.f) * .02 + j * .4), nguoi.k); M.updateMatrix(); nguoi.ds.forEach(d => d.setMatrixAt(i, M.matrix)) });
  nguoi.ds.forEach(d => { d.instanceMatrix.needsUpdate = true });
}
/* đường chạy 10 lượt; o(q, i) trả về {cls, html} của lượt đã xong */
function drawSan(o) {
  $('den').innerHTML = Array.from({ length: TURNS }, (_, i) => { const q = hist[i]; if (!q) return `<li class="${i === turn && phase !== 'end' ? 'now' : ''}"><span>${i + 1}</span></li>`; const r = o(q, i); return `<li class="${r.cls}" style="${r.css ?? ''}" aria-label="Lượt ${i + 1}: ${r.ten}"><span>${r.html}</span></li>` }).join('');
}
/* info: [{name, icon, css}], tally: số lần từng kết quả */
function drawBang(info, tally, cot = 'Kết quả', moi = -1) {
  $('board').dataset.mode = 'live';
  $('board').innerHTML = `<thead><tr><th>${cot}</th><th>Vạch đếm</th><th>Số lần</th></tr></thead><tbody id="rows">${info.map((r, i) => `<tr style="${r.css}" ${i === moi ? 'data-moi' : ''}><td><div class="chip"><span>${r.icon ?? ''}${r.name}</span></div></td><td>${strokes(tally[i])}</td><td><output>${tally[i]}</output></td></tr>`).join('')}</tbody>`;
}
/* ba huy chương, ten: chữ dưới từng cái, co: [true, false, …] cái nào đã có, moi: cái vừa được */
function drawHuy(ten, co, moi = -1) {
  won = co.filter(Boolean).length; $('medals').setAttribute('aria-label', `${won} trên 3 huy chương`);
  $('medals').innerHTML = ten.map((t, i) => `<figure class="${co[i] ? '' : 'off'}"><svg viewBox="0 0 40 48" class="${co[i] ? (i === moi ? 'pop' : '') : 'off'}">${MEDAL}</svg><figcaption>${t}</figcaption></figure>`).join('');
}
const newGame = () => { turn = right = won = 0; hist = [] };
/* câu hỏi đọc bảng có vài đáp án */
function hoi(cau, dap, key, done, nhac = 'Em nhìn cột Số lần trong bảng nhé!') {
  window.dapAn = key; document.body.classList.add('quiz'); $('act').innerHTML = `<strong>${cau}</strong><div class="opts">${dap.map((d, i) => `<button data-hoi="${i}" style="${d.css ?? '--k:#22408c;--d:#142a63;--t:#fff'}">${d.name}</button>`).join('')}</div>`;
  $('act').onclick = e => { const b = e.target.closest('[data-hoi]'); if (!b) return; if (+b.dataset.hoi === key) { $('act').onclick = null; document.body.classList.remove('quiz'); done() } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); say(nhac, 2600) } };
}

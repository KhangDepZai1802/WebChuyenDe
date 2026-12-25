import * as THREE from 'three'

/** Mặt nước hoạt hình: sóng lăn tăn và vệt sáng. Mỗi khung hình tăng `time.value`. */
export function createWater(w: number, h: number) {
  const time = { value: 0 }, m = new THREE.MeshStandardMaterial({ color: 0x35b9cf, roughness: 0.22, metalness: 0.05 })
  m.onBeforeCompile = s => {
    s.uniforms.t = time
    s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float t; varying vec3 vW; void main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 w_ = modelMatrix * vec4(position, 1.); vW = w_.xyz; transformed.z += .025 * sin(w_.x * 2.2 + t * 1.6) + .025 * sin(w_.z * 2.7 - t * 1.3);')
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform float t; varying vec3 vW;
      float song(vec2 p) { p += .35 * vec2(sin(p.y * 1.7 + t * .7), cos(p.x * 1.5 - t * .6)); vec2 q = abs(fract(p) - .5); float a = max(q.x, q.y); p = mat2(.8, -.6, .6, .8) * p * 1.3 + 3.1; q = abs(fract(p + .15 * sin(p.yx * 2. + t)) - .5); return min(.5 - a, .5 - max(q.x, q.y)); }
      void main() {`).replace('#include <color_fragment>', `#include <color_fragment>
      float k_ = song(vW.xz * vec2(.55, .95)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.09, .44, .60), .55 * smoothstep(-1., 1., sin(vW.x * .5 + 1.) + sin(vW.z * .7))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .93, .95), .55 * smoothstep(.040, .012, k_));`)
  }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 90, 60), m)
  mesh.rotation.x = -Math.PI / 2
  mesh.receiveShadow = true
  return { mesh, time }
}

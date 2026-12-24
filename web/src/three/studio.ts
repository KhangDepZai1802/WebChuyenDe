import * as THREE from 'three'

/** Bầu trời làm nguồn sáng và ánh phản chiếu, dùng chung cho bản đồ và trang chủ. */
export function skyLight(renderer: THREE.WebGLRenderer) {
  const sky = new THREE.Scene()
  sky.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 d; void main(){ float y=normalize(d).y; vec3 c=mix(vec3(.66,.84,1.),vec3(1.,.97,.9),smoothstep(.5,.0,y)); c=mix(c,vec3(.55,.70,.50),smoothstep(.02,-.25,y)); gl_FragColor=vec4(c,1.); }',
  })))
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(3.4, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 7.8, 7.2), side: THREE.DoubleSide }))
  lamp.position.set(-7, 10, 9)
  lamp.lookAt(0, 0, 0)
  sky.add(lamp)
  const pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(sky, .02)
  pmrem.dispose()
  return { env, sky }
}

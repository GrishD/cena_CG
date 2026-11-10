import * as THREE from 'three'

const cena = new THREE.Scene()
cena.background = new THREE.Color(0x202030)

const camara = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
)
camara.position.set(0, 2, 5)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

// cubo temporario, so para provar que a cena renderiza (apagar no passo 1)
const cubo = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshNormalMaterial()
)
cena.add(cubo)

window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight
  camara.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

renderer.setAnimationLoop(() => {
  cubo.rotation.x += 0.01
  cubo.rotation.y += 0.01
  renderer.render(cena, camara)
})

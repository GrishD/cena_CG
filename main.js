import * as THREE from 'three'
import { criaChao } from './objetos/chao.js'
import { criaTabuleiro } from './objetos/tabuleiro.js'
import { criaCilindro } from './objetos/cilindro.js'

const cena = new THREE.Scene()
cena.background = new THREE.Color(0x202030)

const camara = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
)
camara.position.set(14, 10, 16)
camara.lookAt(0, 0, 0)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

// montagem da cena
cena.add(criaChao({ renderer }))
cena.add(criaTabuleiro())
cena.add(criaCilindro({ x: -6.5, z: 10.5 }))
cena.add(criaCilindro({ x: -3.5, z: -10.5 }))
cena.add(criaCilindro({ x: 4, z: -12 }))

window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight
  camara.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

renderer.setAnimationLoop(() => {
  renderer.render(cena, camara)
})

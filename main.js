import * as THREE from 'three'
import { criaCamara } from './objetos/camara.js'
import { criaLuzes } from './objetos/luzes.js'
import { criaChao } from './objetos/chao.js'
import { criaTabuleiro } from './objetos/tabuleiro.js'
import { criaCilindro } from './objetos/cilindro.js'
import { criaBola } from './objetos/bola.js'

const cena = new THREE.Scene()
cena.background = new THREE.Color(0x202030)

const camara = criaCamara()

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

// montagem da cena
cena.add(criaLuzes())
cena.add(criaChao({ renderer }))
cena.add(criaTabuleiro())
cena.add(criaCilindro({ x: -6.5, z: 10.5 }))
cena.add(criaCilindro({ x: -3.5, z: -10.5 }))
cena.add(criaCilindro({ x: 4, z: -12, raio: 0.6, altura: 4 }))
cena.add(criaBola({ x: 3.5, y: 2, z: 11 }))

window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight
  camara.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

renderer.setAnimationLoop(() => {
  renderer.render(cena, camara)
})

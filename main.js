import * as THREE from 'three'
import { criaCamara } from './objetos/camara.js'
import { criaLuz } from './objetos/luz.js'
import { criaPainel } from './objetos/criaPainel.js'
import { criaParalelepipedo } from './objetos/paralelepipedo.js'
import { criaCilindro } from './objetos/cilindro.js'
import { criaEsfera } from './objetos/esfera.js'
import { criaEixos } from './objetos/eixos.js'
import { criaRetangulo } from './objetos/retangulo.js'
import { criaTexturaDegrade } from './degrade.js'


const cena = new THREE.Scene()
cena.background = new THREE.Color(0x202030)

const camara = criaCamara()

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

// montagem da cena
cena.add(criaLuz())
cena.add(criaPainel({ renderer }))
// tabuleiro 
cena.add(criaParalelepipedo({ x: 0, y: 0.15, z: 0, largura: 12.7, altura: 0.3, profundidade: 19.5, cor: 0x3d2a18 }))
// monitor
cena.add(criaParalelepipedo({ x: -9, y: 0, z: 0, largura: 0.3, altura: 10, profundidade: 8.3, cor: 0x1a110a }))
// faixa espetro de cor
cena.add(criaRetangulo({ x: -8.84, y: 0.7, z: 0, largura: 7, altura: 0.8, rotacaoY: Math.PI / 2, textura: criaTexturaDegrade({ cores: ['#e4541f', '#e89a20', '#c9c528', '#55cc2a'] }) }))
//ecra
cena.add(criaRetangulo({ x: -8.84, y: 3.4, z: 0, largura: 7, altura: 3, rotacaoY: Math.PI / 2, cor: 0x001250 }))

cena.add(criaCilindro({ x: -6.5, z: 10.5 }))
cena.add(criaCilindro({ x: -3.5, z: -10.5 }))
cena.add(criaCilindro({ x: 4, z: -12, raio: 0.6, altura: 4 }))
cena.add(criaEsfera({ x: 3.5, y: 2, z: 11 }))
// referencia de coordenadas: X vermelho, Y verde, Z azul
cena.add(criaEixos({ tamanho: 12 }))


window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight
  camara.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

renderer.setAnimationLoop(() => {
  renderer.render(cena, camara)
})

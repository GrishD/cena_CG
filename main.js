import * as THREE from 'three'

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

// 1. chao
const TAMANHO = 32 // lado do chao, em unidades
const CASA = 1 // lado de cada casa do xadrez

function criaTexturaXadrez() {
  // duas casas por lado, desenhadas uma vez e repetidas ao longo do chao
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#d9d9de'
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = '#2b2b35'
  ctx.fillRect(0, 0, 32, 32)
  ctx.fillRect(32, 32, 32, 32)

  const textura = new THREE.CanvasTexture(canvas)
  textura.wrapS = THREE.RepeatWrapping
  textura.wrapT = THREE.RepeatWrapping
  textura.repeat.set(TAMANHO / (CASA * 2), TAMANHO / (CASA * 2))
  textura.magFilter = THREE.NearestFilter
  textura.anisotropy = renderer.capabilities.getMaxAnisotropy()
  textura.colorSpace = THREE.SRGBColorSpace
  return textura
}

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(TAMANHO, TAMANHO),
  new THREE.MeshBasicMaterial({ map: criaTexturaXadrez() })
)
chao.rotation.x = -Math.PI / 2
cena.add(chao)

// 2. tabuleiro
const TAB_LARGURA = 12.7
const TAB_PROFUNDIDADE = 19.5
const TAB_ESPESSURA = 0.3

const tabuleiro = new THREE.Mesh(
  new THREE.BoxGeometry(TAB_LARGURA, TAB_ESPESSURA, TAB_PROFUNDIDADE),
  new THREE.MeshBasicMaterial({ color: 0x8b5e34 })
)
tabuleiro.position.y = TAB_ESPESSURA / 2 // assente por cima do chao
cena.add(tabuleiro)

window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight
  camara.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

renderer.setAnimationLoop(() => {
  renderer.render(cena, camara)
})

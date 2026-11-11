import * as THREE from 'three'

const TAMANHO = 32 // lado do chao, em unidades
const CASA = 1 // lado de cada casa do xadrez

export function criaPainel({ renderer }) {
  const chao = new THREE.Mesh(
    new THREE.PlaneGeometry(TAMANHO, TAMANHO),
    new THREE.MeshBasicMaterial({ map: criaTexturaXadrez({ renderer }) }),
  )
  chao.rotation.x = -Math.PI / 2
  return chao
}

function criaTexturaXadrez({ renderer }) {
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

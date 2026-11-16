import * as THREE from 'three'

//degrade horizontal desenhado por código

export function criaTexturaDegrade({ cores }) {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 8 // a cor não varia na vertical
  const ctx = canvas.getContext('2d')

  const gradiente = ctx.createLinearGradient(0, 0, canvas.width, 0)
  cores.forEach((cor, i) => {
    gradiente.addColorStop(i / (cores.length - 1), cor)
  })

  ctx.fillStyle = gradiente
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const textura = new THREE.CanvasTexture(canvas)
  textura.colorSpace = THREE.SRGBColorSpace
  return textura
}

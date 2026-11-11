import * as THREE from 'three'

// Textura de degrade horizontal, desenhada por codigo — sem ficheiro de imagem.
// Recebe as paragens de cor por ordem e distribui-as igualmente entre as pontas.
//
// A resolucao pode ser baixa sem se notar: a GPU interpola linearmente entre
// texels, e um degrade e exatamente o que essa interpolacao reconstroi sem perda.
export function criaTexturaDegrade({ cores }) {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 8 // basta uma tira: a cor nao varia na vertical
  const ctx = canvas.getContext('2d')

  const gradiente = ctx.createLinearGradient(0, 0, canvas.width, 0)
  // paragens distribuidas igualmente entre 0 e 1
  cores.forEach((cor, i) => {
    gradiente.addColorStop(i / (cores.length - 1), cor)
  })

  ctx.fillStyle = gradiente
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const textura = new THREE.CanvasTexture(canvas)
  textura.colorSpace = THREE.SRGBColorSpace // senao as cores saem lavadas
  return textura
}

import * as THREE from 'three'

// Auxiliar de desenvolvimento, nao faz parte da cena a reproduzir.
// Serve para ler coordenadas enquanto se posicionam as entidades.
// X vermelho, Y verde, Z azul — so os sentidos positivos sao desenhados.
export function criaEixos({ tamanho }) {
  const eixos = new THREE.Group()

  const linhas = new THREE.AxesHelper(tamanho)
  // desenha por cima de tudo em vez de respeitar a profundidade: sem isto
  // o tabuleiro, que ocupa y de 0 a 0.3 a volta da origem, engolia os
  // bracos do X e do Z e so se via o Y
  linhas.material.depthTest = false
  linhas.renderOrder = 1
  eixos.add(linhas)

  // as etiquetas ficam um pouco para la da ponta de cada braco
  const afastamento = tamanho + 0.8
  eixos.add(criaEtiqueta({ texto: 'X', cor: '#ff4444', x: afastamento, y: 0, z: 0 }))
  eixos.add(criaEtiqueta({ texto: 'Y', cor: '#44ff44', x: 0, y: afastamento, z: 0 }))
  eixos.add(criaEtiqueta({ texto: 'Z', cor: '#6699ff', x: 0, y: 0, z: afastamento }))

  return eixos
}

function criaEtiqueta({ texto, cor, x, y, z }) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')

  ctx.font = 'bold 48px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = cor
  ctx.fillText(texto, 32, 32)

  const textura = new THREE.CanvasTexture(canvas)
  textura.colorSpace = THREE.SRGBColorSpace

  // Sprite: fica sempre de frente para a camara, seja qual for o angulo
  const etiqueta = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: textura, depthTest: false }),
  )
  etiqueta.position.set(x, y, z)
  etiqueta.scale.set(1.5, 1.5, 1)
  etiqueta.renderOrder = 2
  return etiqueta
}

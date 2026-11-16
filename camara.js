import * as THREE from 'three'

// o aspect é fixo (o enunciado pede 16:9), não vem da janela.
export function criaCamara({ proporcao, fovGraus, posicao, alvo: posicaoAlvo }) {
  const camara = new THREE.PerspectiveCamera(
    fovGraus, // fov vertical
    proporcao,
    0.1, // near
    1000, // far
  )
  /*
   * pose medida na referência (t = 0 s): do lado oposto ao monitor, de cima. a elevação (~36 graus)
   * passa a meia-abertura vertical (22.5): o chão enche o topo da imagem.
   */
  camara.position.set(posicao.x, posicao.y, posicao.z)
  const alvo = new THREE.Vector3(posicaoAlvo.x, posicaoAlvo.y, posicaoAlvo.z)
  camara.lookAt(alvo)
  // a animação parte daqui
  camara.userData = { alvo, posicaoInicial: camara.position.clone() }

  return camara
}

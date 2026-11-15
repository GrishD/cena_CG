import * as THREE from 'three'

// o aspect e fixo (o enunciado pede 16:9), nao vem da janela.
export function criaCamara({ proporcao }) {
  const camara = new THREE.PerspectiveCamera(
    45, // fov vertical, em graus (medido na referencia)
    proporcao,
    0.1, // near
    1000, // far
  )
  /*
   * pose medida na referencia (t = 0 s): do lado oposto ao monitor, de cima. a elevacao (~36 graus)
   * passa a meia-abertura vertical (22.5): o chao enche o topo da imagem.
   */
  camara.position.set(13.18, 12.42, 6.7)
  const alvo = new THREE.Vector3(-0.77, 1.18, 0.01)
  camara.lookAt(alvo)
  // a animacao parte daqui
  camara.userData = { alvo, posicaoInicial: camara.position.clone() }

  return camara
}

import * as THREE from 'three'

// Perspetiva: o que esta longe fica menor. O aspect e fixo e nao derivado
// da janela — o enunciado pede 16:9, e so assim o enquadramento nao varia.
// Altura da vista de cima: com o fov de 45 e a proporcao 16:9, os 32 mostram
// o tabuleiro todo, o monitor (a x = -10) e os postes.
const ALTURA_VISTA_DE_CIMA = 32

export function criaCamara({ proporcao, deCima = false }) {
  const camara = new THREE.PerspectiveCamera(
    45, // fov: campo de visao vertical, em graus (medido na referencia)
    proporcao, // aspect: largura / altura
    0.1, // near: mais perto do que isto nao se desenha
    1000, // far: mais longe do que isto nao se desenha
  )
  if (deCima) {
    // A pique, sobre o centro. Olhando para baixo o "para cima" por omissao
    // (+Y) fica paralelo ao olhar e a camara nao sabe como rodar: usa-se -X,
    // que poe o monitor no topo da imagem e o lado comprido na horizontal.
    camara.position.set(0, ALTURA_VISTA_DE_CIMA, 0)
    camara.up.set(-1, 0, 0)
    camara.lookAt(0, 0, 0)
    return camara
  }

  // Pose medida na imagem de referencia (t = 0 s), em ladrilhos: do lado
  // oposto ao monitor, a olhar de cima para o tabuleiro. A elevacao (~36
  // graus) passa a meia-abertura vertical (22.5), por isso o chao enche o
  // topo da imagem e nao sobra faixa de fundo.
  camara.position.set(13.18, 12.42, 6.7)
  const alvo = new THREE.Vector3(-0.77, 1.18, 0.01) // ajustado a imagem de referencia
  camara.lookAt(alvo)
  // para a animacao da camara partir daqui
  camara.userData = { alvo, posicaoInicial: camara.position.clone() }

  return camara
}

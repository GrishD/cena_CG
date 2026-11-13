import * as THREE from 'three'

// Perspetiva: o que esta longe fica menor. O aspect e fixo e nao derivado
// da janela — o enunciado pede 16:9, e so assim o enquadramento nao varia.
export function criaCamara({ proporcao }) {
  const camara = new THREE.PerspectiveCamera(
    60, // fov: campo de visao vertical, em graus
    proporcao, // aspect: largura / altura
    0.1, // near: mais perto do que isto nao se desenha
    1000, // far: mais longe do que isto nao se desenha
  )
  // De frente para o monitor, que olha para +X. A 25 graus de elevacao:
  // frontal o bastante para ler o ecra, alto o bastante para ver as rodas.
  camara.position.set(15, 7, 0)
  camara.lookAt(0, 0, 0) // centro do tabuleiro

  return camara
}

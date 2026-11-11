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
  camara.position.set(14, 10, 16)
  camara.lookAt(0, 0, 0) // centro do tabuleiro

  return camara
}

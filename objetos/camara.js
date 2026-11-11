import * as THREE from 'three'

// Camara em perspetiva: objetos iguais ficam menores quanto mais longe,
// ao contrario da ortografica, que os desenha sempre do mesmo tamanho.
export function criaCamara() {
  const camara = new THREE.PerspectiveCamera(
    60, // fov: campo de visao vertical, em graus
    window.innerWidth / window.innerHeight, // aspect: proporcao do ecra, senao a imagem estica
    0.1, // near: mais perto do que isto nao se desenha
    1000, // far: mais longe do que isto nao se desenha
  )

  // ponto de vista: a direita (x), acima (y) e a frente (z) da cena
  camara.position.set(14, 10, 16)
  // aponta a origem, onde esta o centro do tabuleiro
  camara.lookAt(0, 0, 0)

  return camara
}

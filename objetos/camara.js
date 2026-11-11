import * as THREE from 'three'

// Camara em perspetiva: objetos iguais ficam menores quanto mais longe,
// ao contrario da ortografica, que os desenha sempre do mesmo tamanho.
//
// O aspect e fixo e nao derivado da janela: o enunciado pede 16:9, e so
// com proporcao fixa o enquadramento e o mesmo em qualquer ecra.
export function criaCamara({ proporcao }) {
  const camara = new THREE.PerspectiveCamera(
    60, // fov: campo de visao vertical, em graus
    proporcao, // aspect: largura / altura da imagem
    0.1, // near: mais perto do que isto nao se desenha
    1000, // far: mais longe do que isto nao se desenha
  )

  // ponto de vista: a direita (x), acima (y) e a frente (z) da cena
  camara.position.set(14, 10, 16)
  // aponta a origem, onde esta o centro do tabuleiro
  camara.lookAt(0, 0, 0)

  return camara
}

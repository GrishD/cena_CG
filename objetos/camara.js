import * as THREE from 'three'

export function criaCamara() {
  const camara = new THREE.PerspectiveCamera(
    60, // fov: campo de visao vertical, em graus
    window.innerWidth / window.innerHeight, // aspect: proporcao do ecra, senao a imagem estica
    0.1, // near: mais perto do que isto nao se desenha
    1000, // far: mais longe do que isto nao se desenha
  )
  camara.position.set(14, 10, 16)
  camara.lookAt(0, 0, 0)
  return camara
}

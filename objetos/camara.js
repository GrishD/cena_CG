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
  // De frente para o monitor, que olha para +X.
  //
  // A elevacao tem de passar dos 30 graus, que e a meia-abertura vertical:
  // abaixo disso o raio de cima do enquadramento aponta acima da horizontal,
  // nunca toca o chao, e fica sempre uma faixa de fundo no topo da imagem.
  // Estes 33.7 graus deixam margem sem a vista ficar demasiado a pique.
  camara.position.set(15, 20, 10)
  camara.lookAt(0, 0, 0) // centro do tabuleiro

  return camara
}

import { CHAO_TAMANHO } from '../cena.js'

// chão em xadrez: o plano recebe a textura já feita
export function criaChao({ textura }) {
  const chao = new THREE.Mesh(
    new THREE.PlaneGeometry(CHAO_TAMANHO, CHAO_TAMANHO),
    // lambert e não basic: o basic nunca recebe sombra
    new THREE.MeshLambertMaterial({ map: textura }),
  )
  chao.receiveShadow = true
  chao.rotation.x = -Math.PI / 2 // o plano nasce de pé: deita-lo

  return chao
}

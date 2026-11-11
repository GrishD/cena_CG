import * as THREE from 'three'

// Plano sem espessura: 2 triangulos, contra os 12 de uma caixa.
// Pinta-se com cor (lisa) ou textura (imagem) — passar ambas multiplica-as.
// Basic de proposito: um ecra emite luz, nao a recebe.
export function criaRetangulo({
  x,
  y,
  z,
  largura,
  altura,
  cor,
  textura,
  rotacaoY = 0,
}) {
  const retangulo = new THREE.Mesh(
    new THREE.PlaneGeometry(largura, altura),
    // o three ignora o que vier a undefined, por isso so uma delas conta
    new THREE.MeshBasicMaterial({ map: textura, color: cor }),
  )
  retangulo.position.set(x, y, z)
  retangulo.rotation.y = rotacaoY // nasce virado a +Z; PI/2 vira-o a +X

  return retangulo
}

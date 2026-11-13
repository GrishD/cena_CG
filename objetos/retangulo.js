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
  rotacaoYGraus = 0,
}) {
  const geometria = new THREE.PlaneGeometry(largura, altura)
  // nasce centrada: subir meia altura poe a origem na aresta de baixo
  geometria.translate(0, altura / 2, 0)

  const retangulo = new THREE.Mesh(
    geometria,
    // so se passa a propriedade que veio preenchida: enviar a outra a
    // undefined funciona, mas o three avisa na consola por cada retangulo
    new THREE.MeshBasicMaterial(textura ? { map: textura } : { color: cor }),
  )
  retangulo.position.set(x, y, z)
  // nasce virado a +Z; 90 graus vira-o a +X
  retangulo.rotation.y = (rotacaoYGraus * Math.PI) / 180

  return retangulo
}

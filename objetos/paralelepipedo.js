import * as THREE from 'three'

export function criaParalelepipedo({
  x,
  y,
  z,
  largura,
  altura,
  profundidade,
  cor,
}) {
  const paralelepipedo = new THREE.Mesh(
    new THREE.BoxGeometry(largura, altura, profundidade),
    new THREE.MeshBasicMaterial({ color: cor }),
  )
  paralelepipedo.position.set(x, y, z) // assente por cima do chao
  return paralelepipedo
}

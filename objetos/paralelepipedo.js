import * as THREE from 'three'

// Caixa generica: tabuleiro e moldura do monitor.
// Nasce centrada na origem, por isso o y pedido e o centro, nao a base.
export function criaParalelepipedo({
  x,
  y,
  z,
  largura, // X
  altura, // Y
  profundidade, // Z
  cor,
}) {
  const paralelepipedo = new THREE.Mesh(
    new THREE.BoxGeometry(largura, altura, profundidade),
    new THREE.MeshPhongMaterial({ color: cor, shininess: 10 }), // mate
  )
  paralelepipedo.position.set(x, y, z)
  paralelepipedo.castShadow = true
  paralelepipedo.receiveShadow = true

  return paralelepipedo
}

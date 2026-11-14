import * as THREE from 'three'

// Caixa generica: tabuleiro e moldura do monitor.
// O y pedido e a BASE, nao o centro — ver a nota no geometria.translate().
export function criaParalelepipedo({
  x,
  y,
  z,
  largura, // X
  altura, // Y
  profundidade, // Z
  cor,
}) {
  const geometria = new THREE.BoxGeometry(largura, altura, profundidade)
  // a BoxGeometry nasce centrada: subir meia altura poe a origem na base
  geometria.translate(0, altura / 2, 0)

  const paralelepipedo = new THREE.Mesh(
    geometria,
    new THREE.MeshLambertMaterial({ color: cor }), // difuso, sem brilho
  )
  paralelepipedo.position.set(x, y, z)
  // sem sombras: na referencia nem o tabuleiro nem o monitor as projetam
  paralelepipedo.castShadow = false
  paralelepipedo.receiveShadow = false

  return paralelepipedo
}

import * as THREE from 'three'

// Caixa generica. Usada no tabuleiro e na moldura do monitor.
//
// Escolhe-se caixa em vez de plano quando a espessura se ve de lado.
// A BoxGeometry nasce centrada na propria origem, por isso o y pedido
// e o centro da caixa, nao a base: para assentar no chao, y = altura / 2.
export function criaParalelepipedo({
  x,
  y,
  z,
  largura, // dimensao em X
  altura, // dimensao em Y
  profundidade, // dimensao em Z
  cor,
}) {
  const paralelepipedo = new THREE.Mesh(
    new THREE.BoxGeometry(largura, altura, profundidade),
    // MeshBasicMaterial: cor pura, sem reagir a luz nem produzir sombreado
    new THREE.MeshBasicMaterial({ color: cor }),
  )
  paralelepipedo.position.set(x, y, z)
  return paralelepipedo
}

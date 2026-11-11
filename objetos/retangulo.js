import * as THREE from 'three'

export function criaRetangulo({ x, y, z, largura, altura, cor, rotacaoY = 0 }) {
  const retangulo = new THREE.Mesh(
    new THREE.PlaneGeometry(largura, altura),
    // DoubleSide: senao desaparece quando visto por tras
    new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide })
  )
  retangulo.position.set(x, y, z)
  retangulo.rotation.y = rotacaoY // 0 vira para +Z, PI/2 vira para +X
  return retangulo
}

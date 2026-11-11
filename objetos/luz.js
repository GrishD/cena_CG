import * as THREE from 'three'

// so a bola reage a luz, os restantes objetos sao MeshBasicMaterial
export function criaLuz() {
  const luz = new THREE.Group()

  luz.add(new THREE.AmbientLight(0xffffff, 0.5))

  const direcional = new THREE.DirectionalLight(0xffffff, 3)
  direcional.position.set(8, 12, 10)
  luz.add(direcional)

  return luz
}

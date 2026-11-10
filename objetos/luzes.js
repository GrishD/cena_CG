import * as THREE from 'three'

// so a bola reage a luz, os restantes objetos sao MeshBasicMaterial
export function criaLuzes() {
  const luzes = new THREE.Group()

  luzes.add(new THREE.AmbientLight(0xffffff, 0.5))

  const direcional = new THREE.DirectionalLight(0xffffff, 3)
  direcional.position.set(8, 12, 10)
  luzes.add(direcional)

  return luzes
}

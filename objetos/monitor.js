import * as THREE from 'three'

const ESPESSURA = 0.4 // profundidade da moldura

export function criaMonitor({ x, y, z, largura = 10, altura = 8.5 }) {
  const monitor = new THREE.Group()

  const moldura = new THREE.Mesh(
    new THREE.BoxGeometry(largura, altura, ESPESSURA),
    new THREE.MeshPhongMaterial({ color: 0x2b2b2e, shininess: 10 }),
  )
  monitor.add(moldura)

  monitor.position.set(x, y, z)
  return monitor
}

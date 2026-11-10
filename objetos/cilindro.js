import * as THREE from 'three'

const COR = 0xc9ad85 // madeira clara
const RAIO = 0.5
const ALTURA = 8 // 8 casas do xadrez
const LADOS = 32 // segmentos a volta, para a silhueta sair redonda

export function criaCilindro({ x, z }) {
  const cilindro = new THREE.Mesh(
    new THREE.CylinderGeometry(RAIO, RAIO, ALTURA, LADOS),
    new THREE.MeshBasicMaterial({ color: COR })
  )
  cilindro.position.set(x, 0, z)
  return cilindro
}

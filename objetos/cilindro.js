import * as THREE from 'three'

const LADOS = 32 // segmentos a volta, para a silhueta sair redonda

export function criaCilindro({ x, z, raio = 0.5, altura = 8 }) {
  const cilindro = new THREE.Mesh(
    new THREE.CylinderGeometry(raio, raio, altura, LADOS),
    new THREE.MeshBasicMaterial({ color: 0xc9ad85 }),
  )
  cilindro.position.set(x, 0, z)
  return cilindro
}

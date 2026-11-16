import * as THREE from 'three'

// cilindros
// prisma de 32 lados: cada faceta fica mais estreita que um pixel
const CILINDRO_LADOS = 32

//  o material vem de fora.
export function criaCilindro({ x = 0, y = 0, z = 0, raio, altura, material }) {
  const geometria = new THREE.CylinderGeometry(raio, raio, altura, CILINDRO_LADOS)
  // a CylinderGeometry nasce centrada: subir meia altura põe a origem na base
  geometria.translate(0, altura / 2, 0)

  const cilindro = new THREE.Mesh(geometria, material)
  cilindro.position.set(x, y, z)
  // sem sombras: quem quiser liga o castShadow depois (os pilares)

  return cilindro
}

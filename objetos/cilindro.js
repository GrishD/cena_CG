import * as THREE from 'three'

// Numa GPU nao existe cilindro redondo, so um prisma de muitos lados.
// A 32 cada faceta fica mais estreita que um pixel. Custo: 4 x LADOS triangulos.
const LADOS = 32

// Pilar. Nasce centrado na origem: para assentar no chao, y = altura / 2.
export function criaCilindro({ x, y, z, raio, altura }) {
  const cilindro = new THREE.Mesh(
    new THREE.CylinderGeometry(raio, raio, altura, LADOS),
    new THREE.MeshBasicMaterial({ color: 0xc9ad85 }), // madeira clara
  )
  cilindro.position.set(x, y, z)
  cilindro.castShadow = true // projetar nao depende do material

  return cilindro
}

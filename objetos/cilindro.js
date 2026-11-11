import * as THREE from 'three'

// Numa GPU nao existe cilindro redondo: existe um prisma com muitos lados.
// A 32 cada faceta fica mais estreita que um pixel e o olho le circulo.
// Subir muito este numero nao melhora nada e multiplica os triangulos
// (a conta e 4 x LADOS).
const LADOS = 32

// Pilar da cena. O raio e igual em cima e em baixo — se fossem diferentes
// saia um tronco de cone.
//
// Atencao: a CylinderGeometry nasce centrada na propria origem, por isso
// com y = 0 metade do pilar fica abaixo do chao. Para assentar, y = altura / 2.
export function criaCilindro({ x, z, raio = 0.5, altura = 8 }) {
  const cilindro = new THREE.Mesh(
    new THREE.CylinderGeometry(raio, raio, altura, LADOS),
    new THREE.MeshBasicMaterial({ color: 0xc9ad85 }), // madeira clara
  )
  cilindro.position.set(x, 0, z)
  return cilindro
}

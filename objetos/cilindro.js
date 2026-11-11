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
// o y pedido e o centro do pilar, nao a base. Para assentar no chao,
// passa-se y = altura / 2.
export function criaCilindro({ x, y, z, raio, altura }) {
  const cilindro = new THREE.Mesh(
    new THREE.CylinderGeometry(raio, raio, altura, LADOS),
    new THREE.MeshBasicMaterial({ color: 0xc9ad85 }), // madeira clara
  )
  cilindro.position.set(x, y, z)
  return cilindro
}

import * as THREE from 'three'

// Numa GPU nao existe cilindro redondo, so um prisma de muitos lados.
// A 32 cada faceta fica mais estreita que um pixel. Custo: 4 x LADOS triangulos.
const LADOS = 32

// Pilar. O y pedido e a BASE, nao o centro.
// O material vem de fora: quem chama decide se e difuso, brilhante, etc.
export function criaCilindro({ x, y, z, raio, altura, material }) {
  const geometria = new THREE.CylinderGeometry(raio, raio, altura, LADOS)
  // a CylinderGeometry nasce centrada: subir meia altura poe a origem na base
  geometria.translate(0, altura / 2, 0)

  const cilindro = new THREE.Mesh(geometria, material)
  cilindro.position.set(x, y, z)
  // sem sombras por omissao (castShadow = false): quem quiser que projete
  // (os pilares) liga-o depois

  return cilindro
}

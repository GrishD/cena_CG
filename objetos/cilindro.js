import * as THREE from 'three'

// Numa GPU nao existe cilindro redondo, so um prisma de muitos lados.
// A 32 cada faceta fica mais estreita que um pixel. Custo: 4 x LADOS triangulos.
const LADOS = 32

const BRILHO_COR = 0x1e1e1e // mate, como o resto da cena
const BRILHO = 8

// Pilar. O y pedido e a BASE, nao o centro.
export function criaCilindro({
  x,
  y,
  z,
  raio,
  altura,
  cor = 0xc9ad85,
  reageALuz = false,
}) {
  const geometria = new THREE.CylinderGeometry(raio, raio, altura, LADOS)
  // a CylinderGeometry nasce centrada: subir meia altura poe a origem na base
  geometria.translate(0, altura / 2, 0)

  const cilindro = new THREE.Mesh(
    geometria,
    // Basic por omissao, para os pilares do chao ficarem como sempre
    // estiveram. Quem reutiliza este cilindro em pecas pequenas — os
    // pontos de cor, o braco — pede reageALuz para ter sombreado.
    reageALuz
      ? new THREE.MeshPhongMaterial({
          color: cor,
          specular: BRILHO_COR,
          shininess: BRILHO,
        })
      : new THREE.MeshBasicMaterial({ color: cor }),
  )
  cilindro.position.set(x, y, z)
  cilindro.castShadow = true // projetar nao depende do material

  return cilindro
}

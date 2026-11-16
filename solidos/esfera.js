import * as THREE from 'three'

// esfera
// a silhueta tem facetas visíveis na referência
const ESFERA_MERIDIANOS = 16
const ESFERA_PARALELOS = 12

// o y é a base.
export function criaEsfera({ x, y, z, raio, cor = 0xffffff }) {
  const geometria = new THREE.SphereGeometry(raio, ESFERA_MERIDIANOS, ESFERA_PARALELOS)
  // nasce centrada: subir um raio põe a origem na base
  geometria.translate(0, raio, 0)

  const esfera = new THREE.Mesh(
    geometria,
    new THREE.MeshPhongMaterial({
      color: cor,
      specular: 0xffffff,
      shininess: 1500, // alto = ponto de brilho pequeno
    }),
  )
  esfera.position.set(x, y, z) // ocupa de y a y + 2 * raio
  esfera.castShadow = true

  return esfera
}

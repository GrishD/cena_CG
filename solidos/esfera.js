import * as THREE from 'three'

// a silhueta tem facetas visiveis na referencia
const MERIDIANOS = 16
const PARALELOS = 12

// o y e a base.
export function criaEsfera({ x, y, z, raio, cor = 0xffffff }) {
  const geometria = new THREE.SphereGeometry(raio, MERIDIANOS, PARALELOS)
  // nasce centrada: subir um raio poe a origem na base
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

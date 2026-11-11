import * as THREE from 'three'

// Malha tipo globo: meridianos a volta, paralelos de polo a polo.
// Bastam menos paralelos porque as linhas horizontais encurtam nos polos.
const MERIDIANOS = 32
const PARALELOS = 16

// Sem arestas, uma esfera de cor uniforme sai um disco chapado:
// e o gradiente de claro a escuro que a faz ler como volume.
export function criaEsfera({ x, y, z, diametro = 2 }) {
  const esfera = new THREE.Mesh(
    new THREE.SphereGeometry(diametro / 2, MERIDIANOS, PARALELOS), // pede raio
    new THREE.MeshPhongMaterial({
      color: 0xffffff,
      specular: 0xffffff, // cor do reflexo
      shininess: 90, // alto = brilho pequeno e concentrado
    }),
  )
  esfera.position.set(x, y, z) // centrada: com diametro 2, ocupa y-1 a y+1
  esfera.castShadow = true

  return esfera
}

import * as THREE from 'three'

// Malha tipo globo: meridianos a volta, paralelos de polo a polo.
// Bastam menos paralelos porque as linhas horizontais encurtam nos polos.
// Medidos na referencia: a silhueta tem facetas visiveis, com cordas de
// 30-40 px numa esfera de ~175 px. Isso da 14 a 18 meridianos, nao 32.
const MERIDIANOS = 16
const PARALELOS = 12

// Sem arestas, uma esfera de cor uniforme sai um disco chapado:
// e o gradiente de claro a escuro que a faz ler como volume.
// O y pedido e a BASE, nao o centro.
export function criaEsfera({ x, y, z, raio, cor = 0xffffff }) {
  const geometria = new THREE.SphereGeometry(raio, MERIDIANOS, PARALELOS)
  // nasce centrada: subir um raio poe a origem no ponto que toca o chao
  geometria.translate(0, raio, 0)

  const esfera = new THREE.Mesh(
    geometria,
    new THREE.MeshPhongMaterial({
      color: cor,
      specular: 0xffffff, // cor do reflexo
      shininess: 1500, // alto = brilho pequeno e concentrado
    }),
  )
  esfera.position.set(x, y, z) // ocupa de y a y + 2 * raio
  esfera.castShadow = true

  return esfera
}

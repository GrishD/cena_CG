import * as THREE from 'three'

// A esfera e aproximada por uma malha de quadrilateros, como um globo:
// meridianos a volta, paralelos de polo a polo. Bastam menos paralelos
// porque as linhas horizontais encurtam perto dos polos.
const MERIDIANOS = 32
const PARALELOS = 16

// Unico objeto da cena com material que reage a luz.
//
// E uma escolha deliberada: numa esfera de cor uniforme nao ha arestas
// nenhumas, por isso sem sombreado ela desenha-se como um disco chapado.
// E o gradiente de claro a escuro que a faz ler como volume.
export function criaEsfera({ x, y, z, diametro = 2 }) {
  const esfera = new THREE.Mesh(
    // a geometria pede o raio, nao o diametro
    new THREE.SphereGeometry(diametro / 2, MERIDIANOS, PARALELOS),
    new THREE.MeshPhongMaterial({
      color: 0xffffff, // cor difusa, a da superficie iluminada
      specular: 0xffffff, // cor do reflexo
      shininess: 90, // quanto maior, mais pequeno e concentrado o brilho
    }),
  )

  // centrada em y: com diametro 2, ocupa de y-1 a y+1
  esfera.position.set(x, y, z)

  return esfera
}

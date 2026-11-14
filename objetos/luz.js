import * as THREE from 'three'

const AMBIENTE_INTENSIDADE = 0.5
const FOCO_ALTURA_U = 14
const FOCO_INTENSIDADE = 400 // candela: cai com o quadrado da distancia
// Luz dispersa, mas com foco no centro: cone largo, para chegar a todo o
// tabuleiro, e penumbra maxima (1), para a intensidade descer suavemente
// desde o centro em vez de acabar num corte. A 45 graus as bordas ficam a
// ~1/9 do centro (a 51 eram 1/3; com penumbra 0.3 ficavam a 0.9 e a luz
// parecia chapada). Mais apertado que isto a esfera deixa de ter brilho.
const FOCO_ANGULO_GRAUS = 45 // meia-abertura do cone, em graus
const FOCO_PENUMBRA = 1 // 0 corta a direito, 1 esbate ate ao centro
const SOMBRA_RESOLUCAO = 2048

// Num Group para o cena.js ter uma linha so. O grupo nao afeta a iluminacao.
export function criaLuz() {
  const luz = new THREE.Group()

  // sem direcao nem sombra: so evita que o lado escuro fique preto
  luz.add(new THREE.AmbientLight(0xffffff, AMBIENTE_INTENSIDADE))

  // SpotLight e nao PointLight: da a poca de luz e as sombras com um render
  // por imagem, contra os seis que uma PointLight precisaria (cubo).
  const foco = new THREE.SpotLight(
    0xffffff,
    FOCO_INTENSIDADE,
    0, // distancia 0 = sem corte
    (FOCO_ANGULO_GRAUS * Math.PI) / 180, // o three usa radianos
    FOCO_PENUMBRA,
  )
  foco.position.set(0, FOCO_ALTURA_U, 0)

  foco.castShadow = true
  foco.shadow.mapSize.set(SOMBRA_RESOLUCAO, SOMBRA_RESOLUCAO)
  foco.shadow.camera.near = 1
  foco.shadow.camera.far = FOCO_ALTURA_U * 3
  foco.shadow.normalBias = 0.02 // evita riscas de sombra (shadow acne)

  luz.add(foco)
  luz.add(foco.target) // alvo na origem: aponta a pique

  return luz
}

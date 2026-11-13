import * as THREE from 'three'

const AMBIENTE_INTENSIDADE = 0.5
const FOCO_ALTURA_U = 14
const FOCO_INTENSIDADE = 500 // candela: cai com o quadrado da distancia
const FOCO_ANGULO = Math.PI / 3.5 // meia-abertura do cone
const FOCO_PENUMBRA = 0.3 // 0 corta a direito, 1 esbate ate ao centro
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
    FOCO_ANGULO,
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

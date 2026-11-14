import * as THREE from 'three'

const AMBIENTE_COR = 0xd6e4ff // so ligeiramente azulada: perto dos postes o chao fica neutro
const AMBIENTE_INTENSIDADE = 0.12
const LUZ_COR = 0xfff4e0 // branca, ligeiramente quente
// Posicao em t = 0: por cima do centro da oscilacao (ver animacoes/luz.js).
const LUZ_X = 0.44
const LUZ_ALTURA_U = 5.7 // confianca baixa: medida a olho
const LUZ_Z = 0.42
// Luz de base: sem queda com a distancia (decay 0), por isso o chao junto dos
// postes fica bem iluminado e a sombra deles destaca-se. E a unica que
// projeta sombras.
const BASE_INTENSIDADE = 2.2
const BASE_DECAY = 0
// Brilho central: decay 2, perde forca com o quadrado da distancia e so
// se nota perto do centro: a poca de luz no tabuleiro. Sem sombras.
const BRILHO_INTENSIDADE = 80
const BRILHO_DECAY = 2
const SOMBRA_RESOLUCAO = 2048

// Num Group para o cena.js ter uma linha so. O grupo nao afeta a iluminacao.
export function criaLuz() {
  const luz = new THREE.Group()

  luz.add(new THREE.AmbientLight(AMBIENTE_COR, AMBIENTE_INTENSIDADE))

  const base = criaLuzPontual({
    intensidade: BASE_INTENSIDADE,
    decay: BASE_DECAY,
    sombra: true,
  })
  const brilho = criaLuzPontual({
    intensidade: BRILHO_INTENSIDADE,
    decay: BRILHO_DECAY,
    sombra: false,
  })
  luz.add(base, brilho)
  // para a animacao mexer nas duas luzes e partir do centro
  luz.userData = { luzes: [base, brilho], centro: base.position.clone() }

  return luz
}

// PointLight: emite em todas as direcoes, por isso a sombra e um mapa em cubo
// (6 passagens por imagem). As sombras divergem a partir do ponto, como na
// referencia.
function criaLuzPontual({ intensidade, decay, sombra }) {
  const luzPontual = new THREE.PointLight(
    LUZ_COR,
    intensidade,
    0, // distancia 0 = sem corte
    decay,
  )
  luzPontual.position.set(LUZ_X, LUZ_ALTURA_U, LUZ_Z)

  luzPontual.castShadow = sombra
  if (sombra) {
    luzPontual.shadow.mapSize.set(SOMBRA_RESOLUCAO, SOMBRA_RESOLUCAO)
    luzPontual.shadow.camera.near = 1
    luzPontual.shadow.camera.far = 40 // alcanca o chao e os postes ao longe
    luzPontual.shadow.normalBias = 0.02 // evita riscas de sombra (shadow acne)
  }

  return luzPontual
}

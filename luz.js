import * as THREE from 'three'

const AMBIENTE_COR = 0xaec3ff // azulada e fraca: so evita o lado escuro preto
const AMBIENTE_INTENSIDADE = 0.5
const LUZ_COR = 0xfff4e0 // branca, ligeiramente quente
// Posicao em t = 0: por cima do centro da oscilacao (ver animacoes/luz.js).
const LUZ_X = 0.44
const LUZ_ALTURA_U = 7 // confianca baixa: medida a olho
const LUZ_Z = 0.42
// candela: cai com o quadrado da distancia (decay 2). Uma PointLight nao tem
// cone: o "foco" no centro vem so de o centro ficar mais perto do ponto do
// que os cantos do tabuleiro.
const LUZ_INTENSIDADE = 210
const LUZ_DECAY = 2
const SOMBRA_RESOLUCAO = 2048

// Num Group para o cena.js ter uma linha so. O grupo nao afeta a iluminacao.
export function criaLuz() {
  const luz = new THREE.Group()

  luz.add(new THREE.AmbientLight(AMBIENTE_COR, AMBIENTE_INTENSIDADE))

  const luzPontual = criaLuzPontual()
  luz.add(luzPontual)
  // para a animacao mexer so na luz pontual e partir do centro
  luz.userData = { luzPontual, centro: luzPontual.position.clone() }

  return luz
}

// PointLight: emite em todas as direcoes, por isso a sombra e um mapa em cubo
// (6 passagens por imagem, contra 1 da SpotLight). Em troca, as sombras
// divergem a partir do ponto, como na referencia.
function criaLuzPontual() {
  const luzPontual = new THREE.PointLight(
    LUZ_COR,
    LUZ_INTENSIDADE,
    0, // distancia 0 = sem corte
    LUZ_DECAY,
  )
  luzPontual.position.set(LUZ_X, LUZ_ALTURA_U, LUZ_Z)

  luzPontual.castShadow = true
  luzPontual.shadow.mapSize.set(SOMBRA_RESOLUCAO, SOMBRA_RESOLUCAO)
  luzPontual.shadow.camera.near = 1
  luzPontual.shadow.camera.far = 40 // alcanca o chao e os postes ao longe
  luzPontual.shadow.normalBias = 0.02 // evita riscas de sombra (shadow acne)

  return luzPontual
}

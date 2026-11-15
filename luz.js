import * as THREE from 'three'

const AMBIENTE_COR = 0xe6eeff // ligeiramente fria, mais perto do branco
const AMBIENTE_INTENSIDADE = 0.3
const LUZ_COR = 0xfff4e0 // branca, ligeiramente quente
// Posicao em t = 0: por cima do centro. A animacao mexe-a depois (animacoes/luz.js).
// Centro medido (x -0.42, z 0.44), em eixos da cena: x = z medido, z = -x medido.
const LUZ_X = 0.44
const LUZ_ALTURA_U = 3
const LUZ_Z = 0.42
// Uma so luz, baixa, com decay 1: perde forca mais devagar do que o fisico (2),
// o que da sombras compridas que se esbatem aos poucos, como na referencia.
// Com decay 2 as sombras dos postes mais afastados quase desapareciam, e baixar
// a luz sem mudar o decay so as enfraquecia mais.
const LUZ_INTENSIDADE = 35
const LUZ_DECAY = 1.25
const SOMBRA_RESOLUCAO = 2048

// Num Group para o cena.js ter uma linha so. O grupo nao afeta a iluminacao.
export function criaLuz() {
  const luz = new THREE.Group()

  luz.add(new THREE.AmbientLight(AMBIENTE_COR, AMBIENTE_INTENSIDADE))

  const luzPrincipal = criaLuzPrincipal()
  luz.add(luzPrincipal)
  // para a animacao mexer na luz e partir do centro
  luz.userData = {
    luzes: [luzPrincipal],
    centro: luzPrincipal.position.clone(),
  }

  return luz
}

// PointLight: emite em todas as direcoes, por isso a sombra e um mapa em cubo
// (6 passagens por imagem). As sombras divergem a partir do ponto, como na
// referencia.
function criaLuzPrincipal() {
  const luzPrincipal = new THREE.PointLight(
    LUZ_COR,
    LUZ_INTENSIDADE,
    0, // distancia 0 = sem corte
    LUZ_DECAY,
  )
  luzPrincipal.position.set(LUZ_X, LUZ_ALTURA_U, LUZ_Z)

  luzPrincipal.castShadow = true
  luzPrincipal.shadow.mapSize.set(SOMBRA_RESOLUCAO, SOMBRA_RESOLUCAO)
  luzPrincipal.shadow.camera.near = 1
  luzPrincipal.shadow.camera.far = 40 // alcanca o chao e os postes ao longe
  luzPrincipal.shadow.normalBias = 0.02 // evita riscas de sombra (shadow acne)

  return luzPrincipal
}

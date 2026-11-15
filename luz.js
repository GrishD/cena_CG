import * as THREE from 'three'

const AMBIENTE_COR = 0xe6eeff // ligeiramente fria, mais perto do branco
const AMBIENTE_INTENSIDADE = 0.3
const LUZ_COR = 0xfff4e0 // branca, ligeiramente quente
/*
 * posicao em t = 0, por cima do centro medido (x -0.42, z 0.44), em eixos da cena:
 * x = z medido, z = -x medido. a animacao mexe-a depois.
 */
const LUZ_X = 0.44
const LUZ_ALTURA_U = 3
const LUZ_Z = 0.42
// decay abaixo do fisico (2): com 2 as sombras dos postes quase desapareciam
const LUZ_INTENSIDADE = 35
const LUZ_DECAY = 1.25
const SOMBRA_RESOLUCAO = 2048

// num group para o cena.js ter uma linha so
export function criaLuz() {
  const luz = new THREE.Group()

  luz.add(new THREE.AmbientLight(AMBIENTE_COR, AMBIENTE_INTENSIDADE))

  const luzPrincipal = criaLuzPrincipal()
  luz.add(luzPrincipal)
  // a animacao mexe na luz e parte do centro
  luz.userData = {
    luzes: [luzPrincipal],
    centro: luzPrincipal.position.clone(),
  }

  return luz
}

// PointLight: a sombra e um mapa em cubo (6 passagens por imagem)
function criaLuzPrincipal() {
  const luzPrincipal = new THREE.PointLight(
    LUZ_COR,
    LUZ_INTENSIDADE,
    0, // sem corte por distancia
    LUZ_DECAY,
  )
  luzPrincipal.position.set(LUZ_X, LUZ_ALTURA_U, LUZ_Z)

  luzPrincipal.castShadow = true
  luzPrincipal.shadow.mapSize.set(SOMBRA_RESOLUCAO, SOMBRA_RESOLUCAO)
  luzPrincipal.shadow.camera.near = 1
  luzPrincipal.shadow.camera.far = 40 // alcanca os postes ao longe
  luzPrincipal.shadow.normalBias = 0.02 // evita riscas (shadow acne)

  return luzPrincipal
}

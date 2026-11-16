import * as THREE from 'three'
import { LUZ_SOMBRA_RESOLUCAO } from './constantes.js'

// num group, para a montagem da cena ter uma linha só
// posição: onde a luz está em t = 0; a animação mexe-a depois
export function criaLuz({
  cor,
  intensidade,
  decay,
  alcance,
  posicao,
  corAmbiente,
  intensidadeAmbiente,
}) {
  const luz = new THREE.Group()

  luz.add(new THREE.AmbientLight(corAmbiente, intensidadeAmbiente))

  // PointLight: a sombra é um mapa em cubo (6 passagens por imagem)
  const luzPrincipal = new THREE.PointLight(
    cor,
    intensidade,
    alcance, // a luz esbate-se até 0 aqui, onde a sombra também acaba: sem isto via-se o fim da luz
    decay,
  )
  luzPrincipal.position.set(posicao.x, posicao.y, posicao.z)
  luzPrincipal.castShadow = true
  luzPrincipal.shadow.mapSize.set(LUZ_SOMBRA_RESOLUCAO, LUZ_SOMBRA_RESOLUCAO)
  luzPrincipal.shadow.camera.near = 1
  luzPrincipal.shadow.camera.far = alcance
  luzPrincipal.shadow.normalBias = 0.02 // evita riscas (shadow acne)
  luz.add(luzPrincipal)
  // a animação mexe na luz e parte do centro
  luz.userData = {
    luzPrincipal,
    centro: luzPrincipal.position.clone(),
  }

  return luz
}

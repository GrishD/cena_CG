import * as THREE from 'three'
import { ENV_PARALELEPIPEDO } from '../constantes.js'

// tabuleiro, moldura do monitor e metades da bandeira. assenta em y = 0 (a base), z = 0.
export function criaParalelepipedo({
  x,
  largura, // x
  altura, // y
  profundidade, // z
  cor,
  rugosidade, // 0 polido a 1 mate; sem ela, difuso
}) {
  const geometria = new THREE.BoxGeometry(largura, altura, profundidade)
  // a BoxGeometry nasce centrada: subir meia altura põe a origem na base
  geometria.translate(0, altura / 2, 0)

  const paralelepipedo = new THREE.Mesh(
    geometria,
    // com rugosidade: standard dielétrico (metalness 0); sem ela, lambert
    rugosidade === undefined
      ? new THREE.MeshLambertMaterial({ color: cor })
      : new THREE.MeshStandardMaterial({
          color: cor,
          roughness: rugosidade,
          metalness: 0,
          envMapIntensity: ENV_PARALELEPIPEDO,
        }),
  )
  paralelepipedo.position.x = x
  // sem sombras: na referência nem o tabuleiro nem o monitor as projetam

  return paralelepipedo
}

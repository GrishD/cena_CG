import * as THREE from 'three'
import { ENV_PARALELEPIPEDO } from '../constantes.js'

// tabuleiro e moldura do monitor. o y pedido é a base.
export function criaParalelepipedo({
  x,
  y,
  z,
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
    criaMaterialParalelepipedo({ cor, rugosidade }),
  )
  paralelepipedo.position.set(x, y, z)
  // sem sombras: na referência nem o tabuleiro nem o monitor as projetam

  return paralelepipedo
}

// lambert por omissão
function criaMaterialParalelepipedo({ cor, rugosidade }) {
  // com rugosidade: standard dielétrico (metalness 0)
  if (rugosidade !== undefined) {
    return new THREE.MeshStandardMaterial({
      color: cor,
      roughness: rugosidade,
      metalness: 0,
      envMapIntensity: ENV_PARALELEPIPEDO,
    })
  }

  return new THREE.MeshLambertMaterial({ color: cor })
}

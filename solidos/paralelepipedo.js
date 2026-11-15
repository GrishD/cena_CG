import * as THREE from 'three'

/*
 * o ambiente da cena (feito para o metal) tambem ilumina as pecas standard: no tabuleiro so pode
 * entrar um pouco.
 */
const ENV_PARALELEPIPEDO = 0.12

// tabuleiro e moldura do monitor. o y pedido e a base.
export function criaParalelepipedo({
  x,
  y,
  z,
  largura, // x
  altura, // y
  profundidade, // z
  cor,
  recebeLuz = 1, // fracao da luz aproveitada: 1 difusa, 0 sem sombreado
  rugosidade, // 0 polido a 1 mate; sem ela, difuso
}) {
  const geometria = new THREE.BoxGeometry(largura, altura, profundidade)
  // a BoxGeometry nasce centrada: subir meia altura poe a origem na base
  geometria.translate(0, altura / 2, 0)

  const paralelepipedo = new THREE.Mesh(
    geometria,
    criaMaterial({ cor, recebeLuz, rugosidade }),
  )
  paralelepipedo.position.set(x, y, z)
  // sem sombras: na referencia nem o tabuleiro nem o monitor as projetam

  return paralelepipedo
}

// lambert por omissao. com recebeLuz < 1 parte da cor e emissiva (a moldura); com 0, basic.
function criaMaterial({ cor, recebeLuz, rugosidade }) {
  // com rugosidade: standard dieletrico (metalness 0)
  if (rugosidade !== undefined) {
    return new THREE.MeshStandardMaterial({
      color: cor,
      roughness: rugosidade,
      metalness: 0,
      envMapIntensity: ENV_PARALELEPIPEDO,
    })
  }
  if (recebeLuz >= 1) return new THREE.MeshLambertMaterial({ color: cor })
  if (recebeLuz <= 0) return new THREE.MeshBasicMaterial({ color: cor })

  return new THREE.MeshLambertMaterial({
    color: new THREE.Color(cor).multiplyScalar(recebeLuz),
    emissive: new THREE.Color(cor).multiplyScalar(1 - recebeLuz),
  })
}

import * as THREE from 'three'

// O ambiente da cena (feito para o metal) ilumina tambem as pecas Standard: no
// tabuleiro so pode entrar um pouco, senao fica muito mais claro que a luz.
const ENV_PARALELEPIPEDO = 0.12

// Caixa generica: tabuleiro e moldura do monitor.
// O y pedido e a BASE, nao o centro — ver a nota no geometria.translate().
export function criaParalelepipedo({
  x,
  y,
  z,
  largura, // X
  altura, // Y
  profundidade, // Z
  cor,
  recebeLuz = 1, // fracao da luz que a superficie aproveita: 1 difusa, 0 sem sombreado
  rugosidade, // 0 polido a 1 mate; sem ela, difuso. Pouco refletor: 0.5 a 0.8
}) {
  const geometria = new THREE.BoxGeometry(largura, altura, profundidade)
  // a BoxGeometry nasce centrada: subir meia altura poe a origem na base
  geometria.translate(0, altura / 2, 0)

  const paralelepipedo = new THREE.Mesh(
    geometria,
    criaMaterial({ cor, recebeLuz, rugosidade }),
  )
  paralelepipedo.position.set(x, y, z)
  // sem sombras (castShadow e receiveShadow ficam em false, por omissao): na
  // referencia nem o tabuleiro nem o monitor as projetam

  return paralelepipedo
}

// Difuso (Lambert) por omissao. Com recebeLuz < 1, uma parte da cor passa a ser
// emissiva (sai sempre igual) e so o resto reage a luz: a moldura do monitor
// quase nao muda com a luz, mas ainda sente um pouco dela. Com 0 e Basic.
function criaMaterial({ cor, recebeLuz, rugosidade }) {
  // Com rugosidade passa a Standard: reflete um pouco a luz e o ambiente, tanto
  // mais quanto mais baixa. Metalness 0: e um dieletrico (madeira, verniz).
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

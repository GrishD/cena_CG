import * as THREE from 'three'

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
  rugosidade, // 0 (polido, brilha) a 1 (mate); sem ela, difuso (Lambert)
}) {
  const geometria = new THREE.BoxGeometry(largura, altura, profundidade)
  // a BoxGeometry nasce centrada: subir meia altura poe a origem na base
  geometria.translate(0, altura / 2, 0)

  const paralelepipedo = new THREE.Mesh(
    geometria,
    // Difuso (Lambert) por omissao. Com rugosidade passa a Standard: quanto
    // mais baixa, mais a luz deixa um reflexo concentrado na superficie.
    rugosidade === undefined
      ? new THREE.MeshLambertMaterial({ color: cor })
      : new THREE.MeshStandardMaterial({
          color: cor,
          roughness: rugosidade,
          metalness: 0,
        }),
  )
  paralelepipedo.position.set(x, y, z)
  // sem sombras (castShadow e receiveShadow ficam em false, por omissao): na
  // referencia nem o tabuleiro nem o monitor as projetam

  return paralelepipedo
}

import * as THREE from 'three'

/*
 * plano vertical sem espessura, virado a +x, com uma textura. basic: um ecrã emite luz, não a
 * recebe. assenta em z = 0.
 */
export function criaRetangulo({ x, y, largura, altura, textura }) {
  const geometria = new THREE.PlaneGeometry(largura, altura)
  // nasce centrada: subir meia altura põe a origem na aresta de baixo
  geometria.translate(0, altura / 2, 0)

  const retangulo = new THREE.Mesh(
    geometria,
    new THREE.MeshBasicMaterial({ map: textura }),
  )
  retangulo.position.set(x, y, 0)
  retangulo.rotation.y = Math.PI / 2 // nasce virado a +z; 90 graus vira-o a +x

  return retangulo
}

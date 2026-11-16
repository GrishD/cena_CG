import * as THREE from 'three'

/*
 * plano sem espessura, com cor ou textura (ambas multiplicam-se). basic: um ecrã emite luz, não a
 * recebe.
 */
export function criaRetangulo({
  x,
  y,
  z,
  largura,
  altura,
  cor,
  textura,
  rotacaoYGraus = 0,
}) {
  const geometria = new THREE.PlaneGeometry(largura, altura)
  // nasce centrada: subir meia altura põe a origem na aresta de baixo
  geometria.translate(0, altura / 2, 0)

  const retangulo = new THREE.Mesh(
    geometria,
    // só se passa a propriedade preenchida: undefined dá aviso na consola
    new THREE.MeshBasicMaterial(textura ? { map: textura } : { color: cor }),
  )
  retangulo.position.set(x, y, z)
  // nasce virado a +z; 90 graus vira-o a +x
  retangulo.rotation.y = (rotacaoYGraus * Math.PI) / 180

  return retangulo
}

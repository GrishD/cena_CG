import * as THREE from 'three'

// Aco/aluminio acetinado: metal com rugosidade media, brilho suave e largo.
// Standard e nao Phong: o metal reflete o ambiente da cena (ver cena.js), e a
// rugosidade e o que tira o ponto de luz e deixa um brilho espalhado.
const ACO_METALICO = 0.9
const ACO_RUGOSIDADE = 0.5

export function criaMaterialAco({ cor }) {
  return new THREE.MeshStandardMaterial({
    color: cor,
    metalness: ACO_METALICO,
    roughness: ACO_RUGOSIDADE,
  })
}

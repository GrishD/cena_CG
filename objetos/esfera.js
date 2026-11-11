import * as THREE from 'three'

const MERIDIANOS = 32 // divisoes a volta
const PARALELOS = 16 // divisoes de polo a polo

export function criaEsfera({ x, y, z, diametro = 2 }) {
  const esfera = new THREE.Mesh(
    new THREE.SphereGeometry(diametro / 2, MERIDIANOS, PARALELOS),
    new THREE.MeshPhongMaterial({
      color: 0xffffff,
      specular: 0xffffff, // cor do reflexo
      shininess: 90, // quanto maior, mais pequeno e concentrado o brilho
    }),
  )
  esfera.position.set(x, y, z)
  return esfera
}

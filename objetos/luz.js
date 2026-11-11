import * as THREE from 'three'

// Devolve as duas luzes dentro de um Group, para o main.js so ter uma linha.
// Estar dentro de um grupo nao altera a iluminacao: a luz atua na cena toda.
//
// Nota: so a esfera reage. Os restantes objetos usam MeshBasicMaterial,
// que ignora a luz por completo e mostra sempre a cor pura.
export function criaLuz() {
  const luz = new THREE.Group()

  // ambiente: ilumina tudo por igual, sem direcao nem sombra.
  // Sozinha deixa a cena chapada; serve para o lado escuro nao ficar preto.
  luz.add(new THREE.AmbientLight(0xffffff, 0.5))

  // direcional: raios paralelos, como o sol. E esta que cria o gradiente
  // de claro para escuro na esfera, e o ponto de brilho especular.
  const direcional = new THREE.DirectionalLight(0xffffff, 3)
  // so a direcao conta, nao a distancia: aponta daqui para a origem
  direcional.position.set(8, 12, 10)
  luz.add(direcional)

  return luz
}

import * as THREE from 'three'

const TAMANHO = 32 // lado do chao, em unidades
const CASA = 1 // lado de cada casa do xadrez

// Chao em xadrez.
//
// O xadrez nao e feito de 1024 objetos: e uma textura pequena, repetida.
// Fica muito mais barato e o resultado e o mesmo.
export function criaPainel({ renderer }) {
  const chao = new THREE.Mesh(
    new THREE.PlaneGeometry(TAMANHO, TAMANHO),
    new THREE.MeshBasicMaterial({ map: criaTexturaXadrez({ renderer }) }),
  )

  // a PlaneGeometry nasce de pe, no plano XY. Rodar -90 graus em torno
  // de X deita-a, virada para cima.
  chao.rotation.x = -Math.PI / 2

  return chao
}

// Recebe o renderer so para perguntar a GPU o maximo de anisotropia
// que ela suporta (ver mais abaixo).
function criaTexturaXadrez({ renderer }) {
  // o azulejo tem 2x2 casas; e a repeticao que cobre o chao todo
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#d9d9de' // casas claras: pinta tudo
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = '#2b2b35' // casas escuras: so duas, na diagonal
  ctx.fillRect(0, 0, 32, 32)
  ctx.fillRect(32, 32, 32, 32)

  const textura = new THREE.CanvasTexture(canvas)

  // RepeatWrapping: coordenadas acima de 1 voltam ao principio da imagem,
  // em vez de esticarem o ultimo pixel
  textura.wrapS = THREE.RepeatWrapping
  textura.wrapT = THREE.RepeatWrapping

  // quantas vezes o azulejo cabe no chao. Como cada azulejo tem 2 casas,
  // divide-se por 2: 32 / 2 = 16 repeticoes por lado, logo casas de 1 unidade.
  textura.repeat.set(TAMANHO / (CASA * 2), TAMANHO / (CASA * 2))

  // NearestFilter: ao ampliar, copia o pixel mais proximo em vez de
  // misturar os vizinhos. E o que mantem as arestas das casas nitidas.
  textura.magFilter = THREE.NearestFilter

  // o chao ve-se quase de raspao, o pior caso para uma textura: ao longe
  // cada pixel do ecra cobre muitas casas, muito esticado num dos eixos.
  // A filtragem anisotropica manda a GPU tirar varias amostras ao longo
  // dessa direcao, para o xadrez nao virar uma papa cinzenta ao fundo.
  textura.anisotropy = renderer.capabilities.getMaxAnisotropy()

  // sem isto o three trata os bytes como lineares e as cores saem lavadas
  textura.colorSpace = THREE.SRGBColorSpace

  return textura
}

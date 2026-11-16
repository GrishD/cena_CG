import * as THREE from 'three'
import {
  CHAO_CASA,
  CHAO_COR_CASA_CLARA,
  CHAO_COR_CASA_ESCURA,
  CHAO_COR_LINHA,
  CHAO_COR_MALHA,
  CHAO_TAMANHO,
} from '../constantes.js'

const CHAO_MALHA_CASAS = 2 // uma linha de malha a cada 2 casas: 2 escuras + 2 claras por célula
const CHAO_CASA_PX = 64 // resolução de cada casa na textura
const CHAO_LINHA_PX = 3 // espessura da separadora, em píxeis
const CHAO_MALHA_PX = 4 // espessura da malha, em píxeis

// chão em xadrez: uma textura pequena repetida
export function criaPainel({ renderer }) {
  const chao = new THREE.Mesh(
    new THREE.PlaneGeometry(CHAO_TAMANHO, CHAO_TAMANHO),
    // lambert e não basic: o basic nunca recebe sombra
    new THREE.MeshLambertMaterial({
      map: criaTexturaXadrez({ renderer }),
    }),
  )
  chao.receiveShadow = true
  chao.rotation.x = -Math.PI / 2 // o plano nasce de pé: deita-lo

  return chao
}

// renderer entra só para a anisotropia máxima da gpu
function criaTexturaXadrez({ renderer }) {
  // o azulejo contém os dois padrões: xadrez de 2 em 2 casas, malha de 4 em 4
  const lado = CHAO_CASA_PX * CHAO_MALHA_CASAS
  const canvas = document.createElement('canvas')
  canvas.width = lado
  canvas.height = lado
  const ctx = canvas.getContext('2d')

  // a separadora e o fundo; as casas vão por cima, recuadas
  ctx.fillStyle = CHAO_COR_LINHA
  ctx.fillRect(0, 0, lado, lado)

  const recuo = CHAO_LINHA_PX / 2
  const casa = CHAO_CASA_PX - CHAO_LINHA_PX
  for (let linha = 0; linha < CHAO_MALHA_CASAS; linha++) {
    for (let coluna = 0; coluna < CHAO_MALHA_CASAS; coluna++) {
      ctx.fillStyle = (linha + coluna) % 2 === 0 ? CHAO_COR_CASA_CLARA : CHAO_COR_CASA_ESCURA
      ctx.fillRect(coluna * CHAO_CASA_PX + recuo, linha * CHAO_CASA_PX + recuo, casa, casa)
    }
  }

  // a malha vai nas bordas, meia espessura de cada lado: ao repetir junta-se
  const meia = CHAO_MALHA_PX / 2
  ctx.fillStyle = CHAO_COR_MALHA
  ctx.fillRect(0, 0, meia, lado)
  ctx.fillRect(lado - meia, 0, meia, lado)
  ctx.fillRect(0, 0, lado, meia)
  ctx.fillRect(0, lado - meia, lado, meia)

  const textura = new THREE.CanvasTexture(canvas)

  textura.wrapS = THREE.RepeatWrapping
  textura.wrapT = THREE.RepeatWrapping
  const repeticoes = CHAO_TAMANHO / (CHAO_CASA * CHAO_MALHA_CASAS)
  textura.repeat.set(repeticoes, repeticoes)

  textura.magFilter = THREE.NearestFilter // arestas das casas nítidas

  // o chão vê-se de raspão: sem anisotropia fica uma papa ao longe
  textura.anisotropy = renderer.capabilities.getMaxAnisotropy()

  textura.colorSpace = THREE.SRGBColorSpace

  return textura
}

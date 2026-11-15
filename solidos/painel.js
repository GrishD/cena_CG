import * as THREE from 'three'

const TAMANHO = 2000 // lado do chao, em unidades
const CASA = 1 // lado de cada casa do xadrez

// cinzentos da referencia, aclarados ~23%
const CASA_CLARA = '#909097'
const CASA_ESCURA = '#75757a'
const LINHA_COR = '#a2a2aa' // separadora, mais clara que as duas casas

const MALHA_COR = '#c0c0c7' // malha: mais clara e grossa que a separadora, mas baca
const MALHA_CASAS = 2 // uma linha de malha a cada 2 casas: 2 escuras + 2 claras por celula

const CASA_PX = 64 // resolucao de cada casa na textura
const LINHA_PX = 3 // espessura da separadora, em pixeis
const MALHA_PX = 4 // espessura da malha, em pixeis

// chao em xadrez: uma textura pequena repetida
export function criaPainel({ renderer }) {
  const chao = new THREE.Mesh(
    new THREE.PlaneGeometry(TAMANHO, TAMANHO),
    // lambert e nao basic: o basic nunca recebe sombra
    new THREE.MeshLambertMaterial({
      map: criaTexturaXadrez({ renderer }),
    }),
  )
  chao.receiveShadow = true
  chao.rotation.x = -Math.PI / 2 // o plano nasce de pe: deita-lo

  return chao
}

// renderer entra so para a anisotropia maxima da gpu
function criaTexturaXadrez({ renderer }) {
  // o azulejo contem os dois padroes: xadrez de 2 em 2 casas, malha de 4 em 4
  const lado = CASA_PX * MALHA_CASAS
  const canvas = document.createElement('canvas')
  canvas.width = lado
  canvas.height = lado
  const ctx = canvas.getContext('2d')

  // a separadora e o fundo; as casas vao por cima, recuadas
  ctx.fillStyle = LINHA_COR
  ctx.fillRect(0, 0, lado, lado)

  const recuo = LINHA_PX / 2
  const casa = CASA_PX - LINHA_PX
  for (let linha = 0; linha < MALHA_CASAS; linha++) {
    for (let coluna = 0; coluna < MALHA_CASAS; coluna++) {
      ctx.fillStyle = (linha + coluna) % 2 === 0 ? CASA_CLARA : CASA_ESCURA
      ctx.fillRect(coluna * CASA_PX + recuo, linha * CASA_PX + recuo, casa, casa)
    }
  }

  // a malha vai nas bordas, meia espessura de cada lado: ao repetir junta-se
  const meia = MALHA_PX / 2
  ctx.fillStyle = MALHA_COR
  ctx.fillRect(0, 0, meia, lado)
  ctx.fillRect(lado - meia, 0, meia, lado)
  ctx.fillRect(0, 0, lado, meia)
  ctx.fillRect(0, lado - meia, lado, meia)

  const textura = new THREE.CanvasTexture(canvas)

  textura.wrapS = THREE.RepeatWrapping
  textura.wrapT = THREE.RepeatWrapping
  const repeticoes = TAMANHO / (CASA * MALHA_CASAS)
  textura.repeat.set(repeticoes, repeticoes)

  textura.magFilter = THREE.NearestFilter // arestas das casas nitidas

  // o chao ve-se de raspao: sem anisotropia fica uma papa ao longe
  textura.anisotropy = renderer.capabilities.getMaxAnisotropy()

  textura.colorSpace = THREE.SRGBColorSpace

  return textura
}

import * as THREE from 'three'

const TAMANHO = 2000 // lado do chao, em unidades
const CASA = 1 // lado de cada casa do xadrez

// amostradas na referencia: dois cinzentos proximos, nao preto-e-branco
const CASA_CLARA = '#6e6e72'
const CASA_ESCURA = '#56565a'
const LINHA_COR = '#8e8e94' // separadora, mais clara que as duas casas

const MALHA_COR = '#a8a8ae' // malha: mais clara e grossa que a separadora, mas baca
const MALHA_CASAS = 2 // uma linha de malha a cada 2 casas: 2 escuras + 2 claras por celula

const CASA_PX = 64 // resolucao de cada casa na textura
const LINHA_PX = 3 // espessura da separadora, em pixeis
const MALHA_PX = 4 // espessura da malha, em pixeis

const BRILHO_COR = 0x33333a // reflexo discreto, bem mais fraco que o das rodas
const BRILHO = 12

// Chao em xadrez: uma textura pequena repetida, nao 1024 objetos.
export function criaPainel({ renderer }) {
  const chao = new THREE.Mesh(
    new THREE.PlaneGeometry(TAMANHO, TAMANHO),
    // Phong e nao Basic: o shader do Basic nao chama getShadowMask(),
    // por isso um chao Basic nunca receberia sombra
    new THREE.MeshPhongMaterial({
      map: criaTexturaXadrez({ renderer }),
      specular: BRILHO_COR,
      shininess: BRILHO,
    }),
  )
  chao.receiveShadow = true
  chao.rotation.x = -Math.PI / 2 // o plano nasce de pe: deita-lo

  return chao
}

// O renderer entra so para perguntar a anisotropia maxima a GPU.
function criaTexturaXadrez({ renderer }) {
  // O azulejo tem de conter os dois padroes: o xadrez repete-se de 2 em 2
  // casas e a malha de 4 em 4, por isso o menor comum e 4x4 casas.
  const lado = CASA_PX * MALHA_CASAS
  const canvas = document.createElement('canvas')
  canvas.width = lado
  canvas.height = lado
  const ctx = canvas.getContext('2d')

  // a separadora e o fundo; as casas vao por cima, recuadas meia espessura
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

  // A malha vai nas bordas do azulejo, meia espessura de cada lado: ao
  // repetir, as duas metades juntam-se e a linha sai com a largura certa.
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

  // o chao ve-se de raspao: sem anisotropia vira uma papa cinzenta ao longe
  textura.anisotropy = renderer.capabilities.getMaxAnisotropy()

  textura.colorSpace = THREE.SRGBColorSpace // senao as cores saem lavadas

  return textura
}

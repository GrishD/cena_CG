import * as THREE from 'three'

const TAMANHO = 32 // lado do chao, em unidades
const CASA = 1 // lado de cada casa do xadrez

// amostradas na referencia: dois cinzentos proximos, nao preto-e-branco
const CASA_CLARA = '#6e6e72'
const CASA_ESCURA = '#56565a'
const LINHA_COR = '#8e8e94' // separadora, mais clara que as duas casas

const CASA_PX = 64 // resolucao de cada casa na textura
const LINHA_PX = 3 // espessura da separadora, em pixeis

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
  const lado = CASA_PX * 2 // azulejo de 2x2 casas
  const canvas = document.createElement('canvas')
  canvas.width = lado
  canvas.height = lado
  const ctx = canvas.getContext('2d')

  // a separadora e o fundo; as casas vao por cima, recuadas meia espessura
  ctx.fillStyle = LINHA_COR
  ctx.fillRect(0, 0, lado, lado)

  const recuo = LINHA_PX / 2
  const casa = CASA_PX - LINHA_PX
  for (let linha = 0; linha < 2; linha++) {
    for (let coluna = 0; coluna < 2; coluna++) {
      ctx.fillStyle = (linha + coluna) % 2 === 0 ? CASA_CLARA : CASA_ESCURA
      ctx.fillRect(coluna * CASA_PX + recuo, linha * CASA_PX + recuo, casa, casa)
    }
  }

  const textura = new THREE.CanvasTexture(canvas)

  textura.wrapS = THREE.RepeatWrapping
  textura.wrapT = THREE.RepeatWrapping
  textura.repeat.set(TAMANHO / (CASA * 2), TAMANHO / (CASA * 2)) // 16x16

  textura.magFilter = THREE.NearestFilter // arestas das casas nitidas

  // o chao ve-se de raspao: sem anisotropia vira uma papa cinzenta ao longe
  textura.anisotropy = renderer.capabilities.getMaxAnisotropy()

  textura.colorSpace = THREE.SRGBColorSpace // senao as cores saem lavadas

  return textura
}

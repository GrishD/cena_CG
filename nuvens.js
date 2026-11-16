import * as THREE from 'three'

// nuvens do ecrã (textura)
const NUVENS_LARGURA_PX = 512
const NUVENS_ALTURA_PX = 256
const NUVENS_PERSISTENCIA = 0.5 // peso de cada oitava face a anterior
/*
 * o ruído repete na horizontal de NUVENS_LARGURA_PX em NUVENS_LARGURA_PX (a textura anda de lado
 * sem costura): a escala vem em células inteiras na primeira oitava, e duplica em cada oitava
 * seguinte.
 */
const NUVENS_CELULAS_AZUL = 9 // maior mancha: NUVENS_LARGURA_PX / 9 = 56.9 px
const NUVENS_OITAVAS_AZUL = 3 // camadas de ruído sobrepostas
// creme: manchas maiores e suaves, só para variar o tom
const NUVENS_CELULAS_CREME = 4 // NUVENS_LARGURA_PX / 4 = 128 px
const NUVENS_OITAVAS_CREME = 3
const NUVENS_FRACAO_AZUL = 0.1 // fração da área com a segunda cor (azul); o creme domina
const NUVENS_SUAVIDADE_BORDA = 0.36 // largura da transição, em unidades de densidade
const NUVENS_CONTRASTE_CREME = 0.9 // quanto o creme varia entre o claro e o escuro
const NUVENS_DESLOCAMENTO_CREME = 500 // outro sítio do ruído: o creme não segue o azul

export function criaTexturaNuvens({ cores }) {
  const canvas = document.createElement('canvas')
  canvas.width = NUVENS_LARGURA_PX
  canvas.height = NUVENS_ALTURA_PX
  const ctx = canvas.getContext('2d')
  const imagem = ctx.createImageData(NUVENS_LARGURA_PX, NUVENS_ALTURA_PX)

  // mistura em sRGB (o do canvas); o THREE.Color guarda linear. cores: [creme, azul, creme claro]
  const corFundo = new THREE.Color(cores[0]).getRGB({}, THREE.SRGBColorSpace)
  const corNuvem = new THREE.Color(cores[1]).getRGB({}, THREE.SRGBColorSpace)
  const corClara = new THREE.Color(cores[2]).getRGB({}, THREE.SRGBColorSpace)

  const densidades = calculaDensidades({
    deslocamento: 300,
    celulas: NUVENS_CELULAS_AZUL,
    oitavas: NUVENS_OITAVAS_AZUL,
  })
  const tons = calculaDensidades({
    deslocamento: NUVENS_DESLOCAMENTO_CREME,
    celulas: NUVENS_CELULAS_CREME,
    oitavas: NUVENS_OITAVAS_CREME,
  })
  const limiar = calculaLimiar({ densidades, fracaoAcima: NUVENS_FRACAO_AZUL })

  for (let i = 0; i < densidades.length; i++) {
    const mistura = suaviza({
      t: limitaZeroUm({
        v: (densidades[i] - (limiar - NUVENS_SUAVIDADE_BORDA)) / (2 * NUVENS_SUAVIDADE_BORDA),
      }),
    })

    // o creme varia de claro a escuro e depois leva o azul por cima
    const tom = limitaZeroUm({ v: (tons[i] - 0.5) * NUVENS_CONTRASTE_CREME + 0.5 })
    const creme = {
      r: corFundo.r + (corClara.r - corFundo.r) * tom,
      g: corFundo.g + (corClara.g - corFundo.g) * tom,
      b: corFundo.b + (corClara.b - corFundo.b) * tom,
    }

    imagem.data[i * 4] = (creme.r + (corNuvem.r - creme.r) * mistura) * 255
    imagem.data[i * 4 + 1] = (creme.g + (corNuvem.g - creme.g) * mistura) * 255
    imagem.data[i * 4 + 2] = (creme.b + (corNuvem.b - creme.b) * mistura) * 255
    imagem.data[i * 4 + 3] = 255
  }

  ctx.putImageData(imagem, 0, 0)

  const textura = new THREE.CanvasTexture(canvas)
  textura.colorSpace = THREE.SRGBColorSpace
  // repete na horizontal, porque a animação anda de lado
  textura.wrapS = THREE.RepeatWrapping
  textura.wrapT = THREE.ClampToEdgeWrapping
  return textura
}

function calculaDensidades({ deslocamento, celulas, oitavas }) {
  const densidades = new Float32Array(NUVENS_LARGURA_PX * NUVENS_ALTURA_PX)
  for (let y = 0; y < NUVENS_ALTURA_PX; y++) {
    for (let x = 0; x < NUVENS_LARGURA_PX; x++) {
      densidades[y * NUVENS_LARGURA_PX + x] = calculaRuidoFractal({
        x: x + deslocamento,
        y: y + deslocamento,
        celulas,
        oitavas,
      })
    }
  }
  return densidades
}

// valor a partir do qual fica a fração pedida da área (percentil)
function calculaLimiar({ densidades, fracaoAcima }) {
  const ordenadas = Float32Array.from(densidades).sort()
  return ordenadas[Math.floor(ordenadas.length * (1 - fracaoAcima))]
}

function limitaZeroUm({ v }) {
  return Math.min(1, Math.max(0, v))
}

// soma de oitavas: a primeira dá as manchas grandes, as outras detalhe mais fino e mais fraco
function calculaRuidoFractal({ x, y, celulas, oitavas }) {
  let total = 0
  let maximo = 0
  let amplitude = 1
  let celulasDaOitava = celulas

  for (let oitava = 0; oitava < oitavas; oitava++) {
    const frequencia = celulasDaOitava / NUVENS_LARGURA_PX
    total +=
      calculaRuidoSuave({
        x: x * frequencia,
        y: y * frequencia,
        periodoX: celulasDaOitava,
      }) * amplitude
    maximo += amplitude
    amplitude *= NUVENS_PERSISTENCIA
    celulasDaOitava *= 2
  }

  return total / maximo // normalizado para 0..1
}

/*
 * ruído de valor: um número por no da grelha, interpolado entre os 4 nos que rodeiam o ponto. em x
 * a grelha repete de periodoX em periodoX nos (i % n).
 */
function calculaRuidoSuave({ x, y, periodoX }) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const tx = suaviza({ t: x - x0 })
  const ty = suaviza({ t: y - y0 })
  const xa = calculaResto({ valor: x0, divisor: periodoX })
  const xb = calculaResto({ valor: x0 + 1, divisor: periodoX })

  const cima = mistura({
    a: calculaAleatorio({ x: xa, y: y0 }),
    b: calculaAleatorio({ x: xb, y: y0 }),
    t: tx,
  })
  const baixo = mistura({
    a: calculaAleatorio({ x: xa, y: y0 + 1 }),
    b: calculaAleatorio({ x: xb, y: y0 + 1 }),
    t: tx, // interpola em x, tal como a linha de cima
  })

  return mistura({ a: cima, b: baixo, t: ty })
}

// resto sempre positivo (o % do JavaScript devolve negativos)
function calculaResto({ valor, divisor }) {
  return ((valor % divisor) + divisor) % divisor
}

/*
 * determinista: o mesmo (x, y) dá sempre o mesmo valor. hash de inteiros e não o sen(x * a + y * b)
 * clássico, que pode sair com estrias.
 */
function calculaAleatorio({ x, y }) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296 // 0 a 1, sem incluir o 1
}

function suaviza({ t }) {
  return t * t * (3 - 2 * t) // smoothstep: tira as arestas da interpolação
}

function mistura({ a, b, t }) {
  return a + (b - a) * t
}

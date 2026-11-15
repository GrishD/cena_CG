import * as THREE from 'three'

const LARGURA_PX = 512
const ALTURA_PX = 256
const PERSISTENCIA = 0.5 // peso de cada oitava face a anterior
// O ruido repete na horizontal de LARGURA_PX em LARGURA_PX, para a textura
// poder andar de lado sem costura. Por isso a escala vem em celulas de grelha na
// largura da primeira oitava, e tem de ser um numero inteiro (a grelha fecha
// ao fim de uma volta). Em cada oitava seguinte o numero de celulas duplica.
// Azul: manchas pequenas e muitas, espalhadas pelo ecra todo. Com uma escala
// grande o ruido agrupava-as num so canto.
const CELULAS_AZUL = 9 // maior mancha: LARGURA_PX / 9 = 56.9 px
const OITAVAS_AZUL = 3 // camadas de ruido sobrepostas
// Creme: nuvens maiores e mais suaves, so para variar o tom.
const CELULAS_CREME = 4 // LARGURA_PX / 4 = 128 px
const OITAVAS_CREME = 3
const FRACAO_NUVEM = 0.1 // fracao da area com a segunda cor (azul); o creme domina
const SUAVIDADE_BORDA = 0.36 // largura da transicao, em unidades de densidade
const CONTRASTE_CREME = 0.9 // quanto o creme varia entre o claro e o escuro
const DESLOCAMENTO_CREME = 500 // outro sitio do ruido: o creme nao segue o azul

export function criaTexturaNuvens({ cores }) {
  const canvas = document.createElement('canvas')
  canvas.width = LARGURA_PX
  canvas.height = ALTURA_PX
  const ctx = canvas.getContext('2d')
  const imagem = ctx.createImageData(LARGURA_PX, ALTURA_PX)

  // Misturar em sRGB, que e o espaco do canvas: o THREE.Color guarda linear,
  // e escrever esses valores no canvas deixava o ecra todo escuro.
  // cores: [creme, azul, creme claro]
  const corFundo = new THREE.Color(cores[0]).getRGB({}, THREE.SRGBColorSpace)
  const corNuvem = new THREE.Color(cores[1]).getRGB({}, THREE.SRGBColorSpace)
  const corClara = new THREE.Color(cores[2]).getRGB({}, THREE.SRGBColorSpace)

  const densidades = calculaDensidades({
    deslocamento: 300,
    celulas: CELULAS_AZUL,
    oitavas: OITAVAS_AZUL,
  })
  const tons = calculaDensidades({
    deslocamento: DESLOCAMENTO_CREME,
    celulas: CELULAS_CREME,
    oitavas: OITAVAS_CREME,
  })
  const limiar = calculaLimiar({ densidades, fracaoAcima: FRACAO_NUVEM })

  for (let i = 0; i < densidades.length; i++) {
    // transicao curta em volta do limiar: manchas definidas, com contraste
    const mistura = suaviza({
      t: limitaZeroUm({
        v: (densidades[i] - (limiar - SUAVIDADE_BORDA)) / (2 * SUAVIDADE_BORDA),
      }),
    })

    // o creme varia de claro a escuro e so depois leva o azul por cima
    const tom = limitaZeroUm({ v: (tons[i] - 0.5) * CONTRASTE_CREME + 0.5 })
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
  // repete na horizontal (a animacao anda de lado); na vertical nao ha motivo
  textura.wrapS = THREE.RepeatWrapping
  textura.wrapT = THREE.ClampToEdgeWrapping
  return textura
}

function calculaDensidades({ deslocamento, celulas, oitavas }) {
  const densidades = new Float32Array(LARGURA_PX * ALTURA_PX)
  for (let y = 0; y < ALTURA_PX; y++) {
    for (let x = 0; x < LARGURA_PX; x++) {
      densidades[y * LARGURA_PX + x] = calculaRuidoFractal({
        x: x + deslocamento,
        y: y + deslocamento,
        celulas,
        oitavas,
      })
    }
  }
  return densidades
}

// valor a partir do qual fica a fracao pedida da area (percentil)
function calculaLimiar({ densidades, fracaoAcima }) {
  const ordenadas = Float32Array.from(densidades).sort()
  return ordenadas[Math.floor(ordenadas.length * (1 - fracaoAcima))]
}

function limitaZeroUm({ v }) {
  return Math.min(1, Math.max(0, v))
}

// soma de varias oitavas: a primeira da as manchas grandes,
// as seguintes acrescentam detalhe cada vez mais fino e mais fraco
function calculaRuidoFractal({ x, y, celulas, oitavas }) {
  let total = 0
  let maximo = 0
  let amplitude = 1
  let celulasDaOitava = celulas

  for (let oitava = 0; oitava < oitavas; oitava++) {
    const frequencia = celulasDaOitava / LARGURA_PX
    total +=
      calculaRuidoSuave({
        x: x * frequencia,
        y: y * frequencia,
        periodoX: celulasDaOitava,
      }) * amplitude
    maximo += amplitude
    amplitude *= PERSISTENCIA
    celulasDaOitava *= 2
  }

  return total / maximo // normalizado para 0..1
}

// ruido de valor: sorteia um numero em cada no da grelha
// e interpola suavemente entre os quatro nos que rodeiam o ponto.
// Em x a grelha repete de periodoX em periodoX nos (i % N): o no da direita da
// ultima celula e o da esquerda da primeira, por isso nao ha costura.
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

// resto da divisao sempre positivo (o % do JavaScript devolve negativos)
function calculaResto({ valor, divisor }) {
  return ((valor % divisor) + divisor) % divisor
}

// determinista: o mesmo (x, y) devolve sempre o mesmo valor,
// por isso a imagem e identica em cada recarga.
// Hash de inteiros e nao o sen(x * a + y * b) classico: esse pode sair com estrias
// (as manchas esticam-se numa direcao); este mistura bem os dois eixos.
function calculaAleatorio({ x, y }) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296 // 0 a 1, sem incluir o 1
}

function suaviza({ t }) {
  return t * t * (3 - 2 * t) // smoothstep: tira as arestas da interpolacao
}

function mistura({ a, b, t }) {
  return a + (b - a) * t
}

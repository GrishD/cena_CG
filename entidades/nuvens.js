import * as THREE from 'three'

const LARGURA_PX = 256
const ALTURA_PX = 128
const OITAVAS = 5 // camadas de ruido sobrepostas
const PERSISTENCIA = 0.5 // peso de cada oitava face a anterior
const ESCALA_PX = 32 // tamanho da maior mancha, em pixeis

export function criaTexturaNuvens({ cores }) {
  const canvas = document.createElement('canvas')
  canvas.width = LARGURA_PX
  canvas.height = ALTURA_PX
  const ctx = canvas.getContext('2d')
  const imagem = ctx.createImageData(LARGURA_PX, ALTURA_PX)

  const corFundo = new THREE.Color(cores[0])
  const corNuvem = new THREE.Color(cores[1])
  const cor = new THREE.Color()

  for (let y = 0; y < ALTURA_PX; y++) {
    for (let x = 0; x < LARGURA_PX; x++) {
      const densidade = calculaRuidoFractal({ x, y })
      cor.copy(corFundo).lerp(corNuvem, densidade)

      const i = (y * LARGURA_PX + x) * 4
      imagem.data[i] = cor.r * 255
      imagem.data[i + 1] = cor.g * 255
      imagem.data[i + 2] = cor.b * 255
      imagem.data[i + 3] = 255
    }
  }

  ctx.putImageData(imagem, 0, 0)

  const textura = new THREE.CanvasTexture(canvas)
  textura.colorSpace = THREE.SRGBColorSpace
  return textura
}

// soma de varias oitavas: a primeira da as manchas grandes,
// as seguintes acrescentam detalhe cada vez mais fino e mais fraco
function calculaRuidoFractal({ x, y }) {
  let total = 0
  let maximo = 0
  let amplitude = 1
  let frequencia = 1 / ESCALA_PX

  for (let oitava = 0; oitava < OITAVAS; oitava++) {
    total +=
      calculaRuidoSuave({ x: x * frequencia, y: y * frequencia }) * amplitude
    maximo += amplitude
    amplitude *= PERSISTENCIA
    frequencia *= 2
  }

  return total / maximo // normalizado para 0..1
}

// ruido de valor: sorteia um numero em cada no da grelha
// e interpola suavemente entre os quatro nos que rodeiam o ponto
function calculaRuidoSuave({ x, y }) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const tx = suaviza({ t: x - x0 })
  const ty = suaviza({ t: y - y0 })

  const cima = mistura({
    a: calculaAleatorio({ x: x0, y: y0 }),
    b: calculaAleatorio({ x: x0 + 1, y: y0 }),
    t: tx,
  })
  const baixo = mistura({
    a: calculaAleatorio({ x: x0, y: y0 + 1 }),
    b: calculaAleatorio({ x: x0 + 1, y: y0 + 1 }),
    t: tx, // interpola em x, tal como a linha de cima
  })

  return mistura({ a: cima, b: baixo, t: ty })
}

// determinista: o mesmo (x, y) devolve sempre o mesmo valor,
// por isso a imagem e identica em cada recarga
function calculaAleatorio({ x, y }) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

function suaviza({ t }) {
  return t * t * (3 - 2 * t) // smoothstep: tira as arestas da interpolacao
}

function mistura({ a, b, t }) {
  return a + (b - a) * t
}

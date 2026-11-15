const GRAUS_POR_PASSO = 90 // 4 ranhuras: um quarto de volta de cada vez
const PASSO_RAD = (GRAUS_POR_PASSO * Math.PI) / 180

/*
 * genebra so se mexe enquanto o pino do braco da roda 5 esta dentro do circulo dela: a cada volta
 * do braco avanca um quarto de volta, no sentido em que o pino a arrasta. o avanco acompanha o
 * angulo do pino mas fecha sempre nos 90 graus.
 */
export function atualizaGenebra({ genebra, roda5 }) {
  const { raio: raioGenebra, fase } = genebra.userData
  const geometria = calculaGeometria({ genebra, roda5, raioGenebra })

  const psi = calculaAnguloPino({ roda5, rotacao: roda5.rotation.z })
  const psiInicial = calculaAnguloPino({ roda5, rotacao: roda5.userData.fase })

  // conta-se so o avanco desde a fase inicial (t = 0 fica como montado)
  const passos =
    calculaPassos({ psi, geometria }) -
    calculaPassos({ psi: psiInicial, geometria })
  genebra.rotation.z = fase + geometria.sentido * PASSO_RAD * passos
}

// distancia entre eixos, janela do pino dentro da genebra e sentido do avanco
function calculaGeometria({ genebra, roda5, raioGenebra }) {
  const dx = genebra.position.x - roda5.position.x
  const dz = genebra.position.z - roda5.position.z
  const distancia = Math.hypot(dx, dz)
  const raioPino = roda5.userData.braco.raio

  // angulo do braco quando aponta para o eixo da genebra (o mais perto)
  const psiCentro = Math.atan2(-dz, dx)
  // meia janela: o pino esta dentro do circulo da genebra (raio dela)
  const meiaJanela = Math.acos(
    (distancia ** 2 + raioPino ** 2 - raioGenebra ** 2) /
    (2 * distancia * raioPino),
  )

  const geometria = {
    roda5,
    genebra,
    raioPino,
    psiEntrada: psiCentro - meiaJanela,
    janela: 2 * meiaJanela,
  }
  const betaEntrada = calculaAnguloEmTornoDaGenebra({
    geometria,
    psi: geometria.psiEntrada,
  })
  const betaSaida = calculaAnguloEmTornoDaGenebra({
    geometria,
    psi: geometria.psiEntrada + geometria.janela,
  })
  geometria.betaEntrada = betaEntrada
  geometria.varrimento = normalizaAngulo({ angulo: betaSaida - betaEntrada })
  geometria.sentido = Math.sign(geometria.varrimento)
  return geometria
}

// voltas completas mais a fracao do passo em curso
function calculaPassos({ psi, geometria }) {
  const volta = 2 * Math.PI
  const desdeEntrada = psi - geometria.psiEntrada
  const voltas = Math.floor(desdeEntrada / volta)
  const dentroDaVolta = desdeEntrada - voltas * volta

  if (dentroDaVolta >= geometria.janela) return voltas + 1

  const beta = calculaAnguloEmTornoDaGenebra({ geometria, psi })
  const fracao =
    normalizaAngulo({ angulo: beta - geometria.betaEntrada }) /
    geometria.varrimento
  return voltas + Math.min(1, Math.max(0, fracao))
}

// angulo do pino em torno do eixo da roda 5, a uma dada rotacao da roda
function calculaAnguloPino({ roda5, rotacao }) {
  return roda5.userData.braco.angulo + rotacao
}

// angulo do pino em torno do eixo da genebra, na convencao da cena: a direcao (cos, -sen) em (x, z)
function calculaAnguloEmTornoDaGenebra({ geometria, psi }) {
  const { roda5, genebra, raioPino } = geometria
  const pinoX = roda5.position.x + raioPino * Math.cos(psi)
  const pinoZ = roda5.position.z - raioPino * Math.sin(psi)
  return Math.atan2(-(pinoZ - genebra.position.z), pinoX - genebra.position.x)
}

function normalizaAngulo({ angulo }) {
  return ((((angulo + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI
}

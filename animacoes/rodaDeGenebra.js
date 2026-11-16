// animação da genebra
const GENEBRA_GRAUS_POR_PASSO = 90 // 4 ranhuras: um quarto de volta de cada vez
const GENEBRA_PASSO_RAD = (GENEBRA_GRAUS_POR_PASSO * Math.PI) / 180

/*
 * genebra só se mexe enquanto o pino do braço da roda 5 está dentro do círculo dela: a cada volta do braço avança um
 * quarto de volta, no sentido em que o pino a arrasta. o avanço acompanha o ângulo do pino mas fecha sempre nos 90
 * graus.
 */
export function atualizaRodaDeGenebra({ genebra, roda5 }) {
  const { raio: raioGenebra, fase } = genebra.userData
  const geometria = calculaGeometria({ genebra, roda5, raioGenebra })

  const psi = calculaAnguloPino({ roda5, rotacao: roda5.rotation.z })
  const psiInicial = calculaAnguloPino({ roda5, rotacao: roda5.userData.fase })

  // conta-se só o avanço desde a fase inicial (t = 0 fica como montado)
  const passos =
    calculaPassos({ psi, geometria }) -
    calculaPassos({ psi: psiInicial, geometria })
  genebra.rotation.z = fase + geometria.sentido * GENEBRA_PASSO_RAD * passos
}

// distância entre eixos, janela do pino dentro da genebra e sentido do avanço
function calculaGeometria({ genebra, roda5, raioGenebra }) {
  const dx = genebra.position.x - roda5.position.x
  const dz = genebra.position.z - roda5.position.z
  const distancia = Math.hypot(dx, dz)
  const raioPino = roda5.userData.braco.raio

  // ângulo do braço quando aponta para o eixo da genebra (o mais perto)
  const psiCentro = Math.atan2(-dz, dx)
  // meia janela: o pino está dentro do círculo da genebra (raio dela)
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
  const betaEntrada = calculaAnguloEmTornoDaRodaDeGenebra({
    geometria,
    psi: geometria.psiEntrada,
  })
  const betaSaida = calculaAnguloEmTornoDaRodaDeGenebra({
    geometria,
    psi: geometria.psiEntrada + geometria.janela,
  })
  geometria.betaEntrada = betaEntrada
  geometria.varrimento = normalizaAngulo({ angulo: betaSaida - betaEntrada })
  geometria.sentido = Math.sign(geometria.varrimento)
  return geometria
}

// voltas completas mais a fração do passo em curso
function calculaPassos({ psi, geometria }) {
  const volta = 2 * Math.PI
  const desdeEntrada = psi - geometria.psiEntrada
  const voltas = Math.floor(desdeEntrada / volta)
  const dentroDaVolta = desdeEntrada - voltas * volta

  if (dentroDaVolta >= geometria.janela) return voltas + 1

  const beta = calculaAnguloEmTornoDaRodaDeGenebra({ geometria, psi })
  const fracao =
    normalizaAngulo({ angulo: beta - geometria.betaEntrada }) /
    geometria.varrimento
  return voltas + Math.min(1, Math.max(0, fracao))
}

// ângulo do pino em torno do eixo da roda 5, a uma dada rotação da roda
function calculaAnguloPino({ roda5, rotacao }) {
  return roda5.userData.braco.angulo + rotacao
}

// ângulo do pino em torno do eixo da genebra, na convenção da cena: a direção (cos, -sen) em (x, z)
function calculaAnguloEmTornoDaRodaDeGenebra({ geometria, psi }) {
  const { roda5, genebra, raioPino } = geometria
  const pinoX = roda5.position.x + raioPino * Math.cos(psi)
  const pinoZ = roda5.position.z - raioPino * Math.sin(psi)
  return Math.atan2(-(pinoZ - genebra.position.z), pinoX - genebra.position.x)
}

function normalizaAngulo({ angulo }) {
  return ((((angulo + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI
}

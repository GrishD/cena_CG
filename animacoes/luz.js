const AMPLITUDE_U = 5.7
const PERIODO_S = 6
// Direcao da oscilacao no plano do chao. Medida com o lado comprido em x e o
// monitor em z negativo: (0.85, -0.53). Em eixos da cena (x = z medido,
// z = -x medido) fica (-0.53, -0.85): para tras e para a direita.
const DIRECAO_X = -0.53
const DIRECAO_Z = -0.85
// No video a luz fica parada entre estes instantes, que sao os da camara. Para
// de repente (sobre o centro, onde ia mais depressa) e retoma na mesma fase:
// a pausa dura dois periodos exatos, por isso a luz recomeca onde estaria se
// nunca tivesse parado.
const INICIO_PAUSA_S = 12
const FIM_PAUSA_S = 24

// A luz vai e volta numa reta, a altura constante: posicao = centro +
// amplitude * sen(2 pi t / periodo) * direcao. Em t = 0 esta no centro, a
// seguir para tras e para a direita. Fica parada durante a pausa.
export function atualizaLuz({ luz, tempo }) {
  const { luzes, centro } = luz.userData
  const tempoDaLuz = calculaTempoDaLuz({ tempo })
  const desvio =
    AMPLITUDE_U * Math.sin((2 * Math.PI * tempoDaLuz) / PERIODO_S)

  for (const luzPontual of luzes) {
    luzPontual.position.set(
      centro.x + desvio * DIRECAO_X,
      centro.y,
      centro.z + desvio * DIRECAO_Z,
    )
  }
}

// O tempo da luz para durante a pausa e depois continua de onde ficou.
function calculaTempoDaLuz({ tempo }) {
  if (tempo < INICIO_PAUSA_S) return tempo
  if (tempo < FIM_PAUSA_S) return INICIO_PAUSA_S
  return tempo - (FIM_PAUSA_S - INICIO_PAUSA_S)
}

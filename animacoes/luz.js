const AMPLITUDE_U = 5.7
const PERIODO_S = 6
// Direcao da oscilacao no plano do chao. Medida com o lado comprido em x e o
// monitor em z negativo: (0.85, -0.53). Em eixos da cena (x = z medido,
// z = -x medido) fica (-0.53, -0.85): para tras e para a direita.
const DIRECAO_X = -0.53
const DIRECAO_Z = -0.85

// A luz vai e volta numa reta, a altura constante: posicao = centro +
// amplitude * sen(2 pi t / periodo) * direcao. Em t = 0 esta no centro, a
// seguir para tras e para a direita.
export function atualizaLuz({ luz, tempo }) {
  const { luzes, centro } = luz.userData
  const desvio = AMPLITUDE_U * Math.sin((2 * Math.PI * tempo) / PERIODO_S)

  for (const luzPontual of luzes) {
    luzPontual.position.set(
      centro.x + desvio * DIRECAO_X,
      centro.y,
      centro.z + desvio * DIRECAO_Z,
    )
  }
}

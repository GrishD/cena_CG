const PERIODO_S = 6
// A luz anda ate ao inicio da camera (12 s = dois periodos, o que da 3
// movimentos completos de um extremo ao outro) e fica no centro a partir dai.
const FIM_MOVIMENTO_S = 12

// A luz vai e volta em linha reta, na diagonal do tabuleiro, a altura
// constante: parte do centro, vai ao canto de x e z minimos, atravessa ate ao
// de x e z maximos, e assim por diante. Em t = 0 esta no centro.
// limites: { xMin, xMax, zMin, zMax }, os do tabuleiro.
export function atualizaLuz({ luz, tempo, limites }) {
  const { luzes, centro } = luz.userData
  const fase = Math.sin((2 * Math.PI * calculaTempoDaLuz({ tempo })) / PERIODO_S)

  // fase > 0: caminho do centro ao canto minimo; fase < 0: ao maximo. Assim
  // chega exatamente aos cantos, mesmo com o centro um pouco fora de (0, 0).
  const x = fase > 0 ? limites.xMin : limites.xMax
  const z = fase > 0 ? limites.zMin : limites.zMax
  const distancia = Math.abs(fase)

  for (const luzPontual of luzes) {
    luzPontual.position.set(
      centro.x + (x - centro.x) * distancia,
      centro.y,
      centro.z + (z - centro.z) * distancia,
    )
  }
}

// O tempo da luz para quando o movimento acaba: a luz fica no centro.
function calculaTempoDaLuz({ tempo }) {
  return Math.min(tempo, FIM_MOVIMENTO_S)
}

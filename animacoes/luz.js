// Conta-se so a ida (do minimo ao maximo): a luz sai do centro e faz meia ida
// ate ao minimo, depois 3 idas completas (com o regresso entre elas, que nao
// conta) e acaba com meia ida do maximo ao centro, aos 12 s, quando a camera
// comeca a mexer-se. Cada ida dura 2 s, logo o periodo da oscilacao e 4 s.
const PERIODO_S = 6
const FIM_MOVIMENTO_S = 12

// A luz vai e volta em linha reta, na diagonal do tabuleiro, a altura
// constante: parte do centro, vai ao canto de x e z minimos, atravessa ate ao
// de x e z maximos, e assim por diante. Em t = 0 esta no centro.
// limites: { xMin, xMax, zMin, zMax }, os cantos do percurso (ver cena.js).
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

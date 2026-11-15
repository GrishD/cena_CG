// A luz anda por fases (ver FASES_LUZ no cena.js). Em cada uma faz voltas
// inteiras de `periodo` segundos, a partir do centro e a acabar nele: meia ida
// ate ao minimo, idas completas do minimo ao maximo (com o regresso entre elas)
// e meia ida ate ao centro. Fora de todas as fases a luz fica no centro.
//
// Posicao = centro + percurso * sen(2 pi tempoLocal / periodo), a altura
// constante, na diagonal do tabuleiro. tempoLocal conta desde o inicio da fase,
// por isso cada fase parte do centro, qualquer que seja a hora a que comece.
// limites: { xMin, xMax, zMin, zMax }, os cantos do percurso (ver cena.js).
export function atualizaLuz({ luz, tempo, limites, fases }) {
  const { luzes, centro } = luz.userData
  const fase = calculaFase({ tempo, fases })
  const seno = fase
    ? Math.sin((2 * Math.PI * (tempo - fase.inicio)) / fase.periodo)
    : 0

  // seno > 0: caminho do centro ao canto minimo; seno < 0: ao maximo. Assim
  // chega exatamente aos cantos, mesmo com o centro um pouco fora de (0, 0).
  const x = seno > 0 ? limites.xMin : limites.xMax
  const z = seno > 0 ? limites.zMin : limites.zMax
  const distancia = Math.abs(seno)

  for (const luzPontual of luzes) {
    luzPontual.position.set(
      centro.x + (x - centro.x) * distancia,
      centro.y,
      centro.z + (z - centro.z) * distancia,
    )
  }
}

// A fase em que o tempo cai, ou undefined se estiver entre duas.
function calculaFase({ tempo, fases }) {
  return fases.find((fase) => tempo >= fase.inicio && tempo < fase.fim)
}

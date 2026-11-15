/*
 * luz anda por fases (FASES_LUZ, no cena.js): voltas inteiras a partir do centro e a acabar nele,
 * em linha reta e a altura constante. fora das fases fica no centro. o tempo local conta desde o
 * inicio da fase. limites: { xMin, xMax, zMin, zMax }, os cantos do percurso.
 */
export function atualizaLuz({ luz, tempo, limites, fases }) {
  const { luzes, centro } = luz.userData
  const fase = calculaFase({ tempo, fases })
  const seno = fase
    ? Math.sin((2 * Math.PI * (tempo - fase.inicio)) / fase.periodo)
    : 0

  // seno > 0: do centro ao canto minimo; seno < 0: ao maximo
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

// fase em que o tempo cai, ou undefined entre duas
function calculaFase({ tempo, fases }) {
  return fases.find((fase) => tempo >= fase.inicio && tempo < fase.fim)
}

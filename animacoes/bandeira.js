/*
 * a bandeira roda sobre si, em torno da haste, ao contrario da roda e com a mesma velocidade. e
 * filha da roda, que ja a faz girar: em relacao a ela roda o dobro, ao contrario. em t = 0 fica
 * como montada.
 */
const FATOR_RELATIVO_A_RODA = -2

export function atualizaBandeira({ roda }) {
  const rotacaoDaRoda = roda.rotation.z - roda.userData.fase
  roda.userData.bandeira.rotation.z = FATOR_RELATIVO_A_RODA * rotacaoDaRoda
}

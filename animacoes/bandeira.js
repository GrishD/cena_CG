/*
 * a bandeira roda sobre si, em torno da haste, ao contrário da roda e com a mesma velocidade. é
 * filha da roda, que já a faz girar: em relação a ela roda o dobro, ao contrário. em t = 0 fica
 * como montada.
 */
const BANDEIRA_FATOR_RELATIVO_A_RODA = -2

export function atualizaBandeira({ roda }) {
  const rotacaoDaRoda = roda.rotation.z - roda.userData.fase
  roda.userData.bandeira.rotation.z = BANDEIRA_FATOR_RELATIVO_A_RODA * rotacaoDaRoda
}

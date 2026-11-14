// A bandeira roda sobre si mesma, em torno da haste, no sentido contrario ao da
// roda onde esta, e com a mesma velocidade. Como e filha da roda, ja gira com
// ela: para rodar ao contrario no mundo e preciso rodar o dobro, ao contrario,
// em relacao a roda. Em t = 0 fica como foi montada.
const FATOR_RELATIVO_A_RODA = -2

export function atualizaBandeira({ roda }) {
  const rotacaoDaRoda = roda.rotation.z - roda.userData.fase
  roda.userData.bandeira.rotation.z = FATOR_RELATIVO_A_RODA * rotacaoDaRoda
}

/*
 * a roda 1 manda; as outras seguem pela ordem em que engrenam. a de 16 e a de 24 partilham o eixo,
 * por isso rodam juntas.
 */
// velocidadeRoda1GrausPorSegundo: positivo é anti-horário visto de cima
export function atualizaRodasDentadas({
  tempo,
  velocidadeRoda1GrausPorSegundo,
  roda1,
  roda2,
  roda16,
  roda24,
  roda5,
}) {
  const velocidade1 = velocidadeRoda1GrausPorSegundo
  const velocidade2 = calculaVelocidadeEngrenada({
    velocidade: velocidade1,
    motora: roda1,
    movida: roda2,
  })
  const velocidade16 = calculaVelocidadeEngrenada({
    velocidade: velocidade2,
    motora: roda2,
    movida: roda16,
  })
  const velocidade5 = calculaVelocidadeEngrenada({
    velocidade: velocidade16,
    motora: roda24,
    movida: roda5,
  })

  giraRodaDentada({ roda: roda1, velocidade: velocidade1, tempo })
  giraRodaDentada({ roda: roda2, velocidade: velocidade2, tempo })
  giraRodaDentada({ roda: roda16, velocidade: velocidade16, tempo })
  giraRodaDentada({ roda: roda24, velocidade: velocidade16, tempo })
  giraRodaDentada({ roda: roda5, velocidade: velocidade5, tempo })
}

// sentido contrário, e velocidade inversa ao número de dentes.
function calculaVelocidadeEngrenada({ velocidade, motora, movida }) {
  return (-velocidade * motora.userData.dentes) / movida.userData.dentes
}

// soma a rotação a fase inicial, para t = 0 ficar como foi montado.
function giraRodaDentada({ roda, velocidade, tempo }) {
  const graus = velocidade * tempo
  roda.rotation.z = roda.userData.fase + (graus * Math.PI) / 180
}

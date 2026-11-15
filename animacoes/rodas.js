const VELOCIDADE_RODA_1_GRAUS_POR_SEGUNDO = -36 // positivo: anti-horario visto de cima

/*
 * a roda 1 manda; as outras seguem pela ordem em que engrenam. a de 16 e a de 24 partilham o eixo,
 * por isso rodam juntas.
 */
export function atualizaRodas({ tempo, roda1, roda2, roda16, roda24, roda5 }) {
  const velocidade1 = VELOCIDADE_RODA_1_GRAUS_POR_SEGUNDO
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

  giraRoda({ roda: roda1, velocidade: velocidade1, tempo })
  giraRoda({ roda: roda2, velocidade: velocidade2, tempo })
  giraRoda({ roda: roda16, velocidade: velocidade16, tempo })
  giraRoda({ roda: roda24, velocidade: velocidade16, tempo })
  giraRoda({ roda: roda5, velocidade: velocidade5, tempo })
}

// sentido contrario, e velocidade inversa ao numero de dentes.
function calculaVelocidadeEngrenada({ velocidade, motora, movida }) {
  return (-velocidade * motora.userData.dentes) / movida.userData.dentes
}

// soma a rotacao a fase inicial, para t = 0 ficar como foi montado.
function giraRoda({ roda, velocidade, tempo }) {
  const graus = velocidade * tempo
  roda.rotation.z = roda.userData.fase + (graus * Math.PI) / 180
}

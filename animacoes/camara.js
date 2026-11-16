/*
 * órbita em torno do eixo vertical do alvo, a altura e distância constantes: da pose inicial ao
 * simetrico em z (o ângulo vai de +a a -a, pelo lado de +x). progresso: 0 no início da órbita, 1 no
 * fim.
 */
export function atualizaCamara({ camara, progresso }) {
  const { alvo, posicaoInicial } = camara.userData
  const dx = posicaoInicial.x - alvo.x
  const dz = posicaoInicial.z - alvo.z
  const raio = Math.hypot(dx, dz)
  const anguloInicial = Math.atan2(dz, dx)
  const angulo = anguloInicial * (1 - 2 * progresso)

  camara.position.set(
    alvo.x + raio * Math.cos(angulo),
    posicaoInicial.y,
    alvo.z + raio * Math.sin(angulo),
  )
  camara.lookAt(alvo)
}

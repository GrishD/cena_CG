// Orbita da camara em torno do eixo vertical do alvo, com a altura e a
// distancia constantes. Parte da pose inicial e chega ao simetrico em Z
// (o X mantem-se): o angulo vai de +a a -a, pelo lado de +X.
// progresso: 0 no inicio do video, 1 no fim.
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

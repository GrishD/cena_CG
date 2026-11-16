//texto "t 0.00 s f 000" no canto de baixo, a esquerda.
export function criaPainelInformativo({ fps }) {
  const painelInformativo = document.createElement('div')
  Object.assign(painelInformativo.style, {
    position: 'absolute',
    left: '0.6em',
    bottom: '0.6em',
    padding: '0.25em 0.6em',
    background: 'rgba(20, 20, 20, 0.75)',
    color: '#fff',
    font: '1em monospace',
    borderRadius: '0.3em',
    pointerEvents: 'none',
  })
  atualizaPainelInformativo({ painelInformativo, tempo: 0, fps })

  return painelInformativo
}

// o frame sai do tempo, não dos frames desenhados: não depende do ecrã.
export function atualizaPainelInformativo({ painelInformativo, tempo, fps }) {
  const frame = Math.floor(tempo * fps)
  painelInformativo.textContent = `t ${tempo.toFixed(2)} s f ${String(frame).padStart(3, '0')}`
}

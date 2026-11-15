const FPS_VIDEO = 30


//texto "t 0.00 s f 000" no canto de baixo, a esquerda.
export function criaPainelInformativo() {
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
  atualizaPainelInformativo({ painelInformativo, tempo: 0 })

  return painelInformativo
}

// o frame sai do tempo, nao dos frames desenhados: nao depende do ecra.
export function atualizaPainelInformativo({ painelInformativo, tempo }) {
  const frame = Math.floor(tempo * FPS_VIDEO)
  painelInformativo.textContent = `t ${tempo.toFixed(2)} s f ${String(frame).padStart(3, '0')}`
}

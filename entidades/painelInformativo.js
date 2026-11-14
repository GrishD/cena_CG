const FPS_VIDEO = 30 // o video de referencia: f 720 aos 24 s

// Texto no canto de baixo, a esquerda, como no video: "t 0.00 s f 000".
// Elemento HTML e nao objeto 3D: fica por cima da cena, sem perspetiva.
// O tamanho do texto vem do palco que o contem (em em), para acompanhar o canvas.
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

// O frame sai do tempo, nao dos frames desenhados: assim o painel informativo bate com o
// video qualquer que seja a taxa de refrescamento do ecra.
export function atualizaPainelInformativo({ painelInformativo, tempo }) {
  const frame = Math.floor(tempo * FPS_VIDEO)
  painelInformativo.textContent = `t ${tempo.toFixed(2)} s f ${String(frame).padStart(3, '0')}`
}

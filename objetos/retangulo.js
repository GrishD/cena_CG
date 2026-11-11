import * as THREE from 'three'

// Plano sem espessura: dois triangulos apenas, contra os doze de uma caixa.
// Usado no ecra e na faixa do monitor, que sao superficies vistas de um lado.
//
// Pinta-se de duas maneiras, consoante o que se passar:
//   cor      -> cor lisa
//   textura  -> imagem (degrade, nuvens, ...)
// Passar os dois ao mesmo tempo multiplica um pelo outro e escurece a imagem.
export function criaRetangulo({
  x,
  y,
  z,
  largura,
  altura,
  cor,
  textura,
  rotacaoY = 0,
}) {
  const retangulo = new THREE.Mesh(
    new THREE.PlaneGeometry(largura, altura),
    // o three ignora as propriedades a undefined, por isso so uma delas conta
    new THREE.MeshBasicMaterial({ map: textura, color: cor }),
  )
  retangulo.position.set(x, y, z)

  // a PlaneGeometry nasce no plano XY, virada para o +Z.
  // Rodar PI/2 em torno de Y vira-a para o +X, que e para onde
  // o monitor desta cena olha.
  retangulo.rotation.y = rotacaoY

  return retangulo
}

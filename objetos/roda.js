import * as THREE from 'three'

// proporcoes do dente, em fracao do raio exterior
const FRACAO_RAIZ = 0.86 // onde fica o fundo entre dentes
const FRACAO_FURO = 0.06 // furo do eixo, ao centro

// reparticao do passo angular de cada dente: sobe, topo, desce, vale
const SOBE = 0.25
const TOPO = 0.6
const DESCE = 0.85

// Roda dentada.
//
// Desenha-se o contorno em 2D (um Shape, no plano XY) e depois estica-se
// em espessura com a ExtrudeGeometry. E mais barato e mais exato do que
// montar a roda a partir de caixas encostadas umas as outras.
export function criaRoda({
  x,
  y,
  z,
  dentes = 20,
  raio = 2,
  espessura = 0.4,
  cor = 0xc9a227,
}) {
  const roda = new THREE.Mesh(
    new THREE.ExtrudeGeometry(desenhaPerfilDentado({ dentes, raio }), {
      depth: espessura,
      bevelEnabled: false, // sem chanfro: os dentes ficam de aresta viva
    }),
    // MeshPhong e nao Basic: sem sombreado os dentes nao se distinguem
    // do disco, porque a silhueta sozinha nao chega vista de cima
    new THREE.MeshPhongMaterial({ color: cor, shininess: 40 }),
  )

  // a ExtrudeGeometry cresce ao longo do +Z local. Deitar a roda faz
  // essa espessura passar a crescer para cima, a partir de y.
  roda.rotation.x = -Math.PI / 2
  roda.position.set(x, y, z)

  return roda
}

// Contorno fechado da roda, percorrido uma vez a toda a volta.
// Cada dente contribui com quatro pontos, o que lhe da forma de trapezio.
function desenhaPerfilDentado({ dentes, raio }) {
  const perfil = new THREE.Shape()
  const raioRaiz = raio * FRACAO_RAIZ
  const passo = (Math.PI * 2) / dentes // angulo que cabe a cada dente

  for (let i = 0; i < dentes; i++) {
    const base = i * passo
    juntaPonto({ perfil, raio: raioRaiz, angulo: base, primeiro: i === 0 })
    juntaPonto({ perfil, raio, angulo: base + passo * SOBE })
    juntaPonto({ perfil, raio, angulo: base + passo * TOPO })
    juntaPonto({ perfil, raio: raioRaiz, angulo: base + passo * DESCE })
  }
  perfil.closePath()

  // o furo central e um caminho com sentido contrario ao do contorno,
  // que e como o three distingue um buraco de outra forma cheia
  const furo = new THREE.Path()
  furo.absarc(0, 0, raio * FRACAO_FURO, 0, Math.PI * 2, true)
  perfil.holes.push(furo)

  return perfil
}

// converte (raio, angulo) em (x, y) e acrescenta ao contorno
function juntaPonto({ perfil, raio, angulo, primeiro = false }) {
  const px = Math.cos(angulo) * raio
  const py = Math.sin(angulo) * raio
  if (primeiro) perfil.moveTo(px, py)
  else perfil.lineTo(px, py)
}

import * as THREE from 'three'

// proporcoes do dente, em fracao do raio exterior
// Altura do dente em unidades, nao em fracao do raio: assim o dente e
// igual em todas as rodas, em vez de encolher com as mais pequenas.
const ALTURA_DENTE = 0.42
const FRACAO_FURO = 0.06 // furo do eixo

const BRILHO = 25 // baixo = lobulo largo; alto = pontinho duro

// Raio por dente. Tem de ser igual em todas as rodas, senao os dentes saem
// de tamanhos diferentes e as rodas nao engrenam. Por isso o raio nao se
// passa: calcula-se daqui.
const MODULO = 0.125

// reparticao do passo angular de cada dente: sobe, topo, desce, vale.
// Dente estreito e vale largo, como na referencia: topo 30%, vale 46%.
const SOBE = 0.12
const TOPO = 0.42
const DESCE = 0.54

// Contorno 2D esticado em espessura com ExtrudeGeometry.
export function criaRoda({
  x,
  y,
  z,
  dentes = 20,
  espessura = 0.4,
  cor = 0xc9a227,
}) {
  const raio = MODULO * dentes

  const roda = new THREE.Mesh(
    new THREE.ExtrudeGeometry(desenhaPerfilDentado({ dentes, raio }), {
      depth: espessura,
      bevelEnabled: false, // dentes de aresta viva
    }),
    // specular por omissao e 0x111111, quase preto: sem ele o shininess
    // nao tem reflexo para concentrar. Um metal reflete no proprio tom.
    new THREE.MeshPhongMaterial({
      color: cor,
      specular: cor,
      shininess: BRILHO,
    }),
  )

  roda.rotation.x = -Math.PI / 2 // deitar: a espessura passa a crescer em Y
  roda.position.set(x, y, z)
  roda.castShadow = true
  roda.receiveShadow = true

  return roda
}

// Contorno fechado, quatro pontos por dente: da-lhe forma de trapezio.
function desenhaPerfilDentado({ dentes, raio }) {
  const perfil = new THREE.Shape()
  const raioRaiz = raio - ALTURA_DENTE
  const passo = (Math.PI * 2) / dentes // angulo de cada dente

  for (let i = 0; i < dentes; i++) {
    const base = i * passo
    juntaPonto({ perfil, raio: raioRaiz, angulo: base, primeiro: i === 0 })
    juntaPonto({ perfil, raio, angulo: base + passo * SOBE })
    juntaPonto({ perfil, raio, angulo: base + passo * TOPO })
    juntaPonto({ perfil, raio: raioRaiz, angulo: base + passo * DESCE })
  }
  perfil.closePath()

  // sentido contrario ao do contorno: e assim que o three ve um buraco
  const furo = new THREE.Path()
  furo.absarc(0, 0, raio * FRACAO_FURO, 0, Math.PI * 2, true)
  perfil.holes.push(furo)

  return perfil
}

function juntaPonto({ perfil, raio, angulo, primeiro = false }) {
  const px = Math.cos(angulo) * raio
  const py = Math.sin(angulo) * raio
  if (primeiro) perfil.moveTo(px, py)
  else perfil.lineTo(px, py)
}

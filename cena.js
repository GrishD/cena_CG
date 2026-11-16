/*
 * =============================================================================
 * e-fólio a de computação gráfica — analisar e reproduzir uma cena
 * =============================================================================
 *
 * 1. medições
 * unidade: 1 ladrilho do chão = 1 unidade da cena. eixos: o monitor olha para
 * +x, o lado comprido do tabuleiro corre em z, y é a vertical.
 *
 * vídeo        | 30 s, 900 frames (f 000 a f 899) a 30 fps
 * câmara       | fov 45 graus (pontos de fuga do chão, autocalibração e cantos
 *              |   do ecrã: 44.8 a 46); posição em t = 0 (13.18, 12.42, 6.70),
 *              |   alvo (-0.77, 1.18, 0.01); órbita em torno do eixo vertical
 *              |   do alvo entre os 12.0 s e os 24.0 s, parada antes e depois
 * ecrã         | 7.5 x ~3.45, vertical, de 2.3 a 5.7 de altura, centrado no
 *              |   eixo comprido do tabuleiro (cantos triangulados em t = 0 e
 *              |   24 s, 1280x720: (357.3; 66.4) (631.0; 30.9) (631.0; 148.0)
 *              |   (381.9; 193.2) e (795.8; 41.3) (1054.0; 117.2)
 *              |   (1016.3; 258.3) (782.2; 161.2))
 * moldura      | no chão, sem pé; barra e ecrã com 7.5 de largura; ~1.1 de
 *              |   moldura entre a barra e o ecrã
 * nuvens       | para a esquerda, 0.0234 larguras do ecrã por segundo,
 *              |   constante nos 30 s; em t = 0 o deslocamento e 0
 * tabuleiro    | ~19.4 x 12.6 (a cena usa 19 x 12.5); nenhuma imagem mostra
 *              |   os 4 cantos, o 4o foi extrapolado
 * postes       | alturas 2.94 (esquerda-trás), 3.35 (direita-trás), 2.38 (direita)
 * rodas        | dentes 20, 12, 24 e 16 (mesmo eixo), 15; genebra de 4 ranhuras
 *              |   razões 1->2: 20/12, 2->16: 12/16, 24->5: 24/15, em sentido
 *              |   contrário; roda 1 a -36 graus/s, roda 2 +60, 16 e 24 -45,
 *              |   roda 5 +72 (a genebra avança de 5 em 5 s)
 * bandeirinha  | na roda 1, roda sobre si em sentido contrário ao da roda
 * luz          | PointLight com sombras e decay 2 (a cena usa 1.25), mais
 *              |   AmbientLight; oscila numa reta, centro (x -0.42, z 0.44),
 *              |   direção (0.85, 0, -0.53), amplitude 5.7, período 6 s, a
 *              |   partir do centro; para aos 12.0 s e retoma aos 24.0 s na
 *              |   mesma fase; altura ~6.5 (baixa confiança)
 * sombras      | só os postes e a esfera as projetam, só o chão as recebe
 *
 * materiais e cores (entre parênteses, o valor ajustado a olho na cena):
 * tabuleiro    | difuso, ligeiramente refletor; #5C4D3F (#4A3E33)
 * chão         | difuso, xadrez de dois cinzentos
 * postes       | difuso; #D9BC95
 * esfera       | plástico/porcelana polida, brilho pequeno e nítido; #F4EBDE
 * rodas douradas | latão; #FFC063 (#D9A94C)
 * rodas prateadas e genebra | aço/alumínio acetinado; #D8D9D4 (#C4C6C7)
 * moldura      | quase não reage a luz, cinzento quase preto
 * ecrã e faixa | emissivos; faixa #e4541f #e89a20 #c9c528 #55cc2a (estimada)
 *
 * 2. o que ficou por explicar
 * - luz: altura, intensidade e decay ajustados a olho (com decay 2 as sombras quase desapareciam).
 *   a fase depois de a câmara parar assume-se igual.
 * - sombras: na referência esbatem-se ao longo do comprimento e têm contornos mais suaves; a cena
 *   (PCFShadowMap) não o reproduz.
 * - cores e brilhos: o tabuleiro e as rodas douradas diferem da referência (mais pastel, com mais
 *   azul no centro das rodas).
 * - nuvens: o padrão é gerado, não copiado do vídeo.
 * - dentes: as rodas que engrenam têm passos diferentes (8 a 13 %), por isso os dentes sobrepõem-se
 *   ao rodar.
 * - genebra: movida 0.72 em x (medida (1.876, -5.7)) e com o braço a r = a / raiz(2) = 1.84, para o
 *   engate ser exato. os instantes dos passos não foram medidos: o 1.o cai entre 2.22 e 3.33 s,
 *   depois de 5 em 5 s.
 * - câmara: a órbita acaba a -25.6 graus, a imagem dos 24 s pede ~-49.7.
 *
 * 3. ferramentas
 * three.js r160 (three.min.js, em 0.160.1). o ambiente dos metais é feito por código.
 * claude code (anthropic):  rever o código, e comparar renders com a
 *   referência. node, google chrome sem janela e sips: cálculos, capturas e
 *   recortes.
 *
 * =============================================================================
 */

// ===== constantes =====
/*
 * unidades: comprimentos em ladrilhos (1 ladrilho = 1 unidade da cena), ângulos em graus, tempos
 * em segundos. cores em hexadecimal. eixos: o monitor olha para +x, o lado comprido do tabuleiro
 * corre em z, y é a vertical.
 */

// tempo
const DURACAO_VIDEO_S = 30 // o vídeo recomeça ao chegar ao fim
const FPS_VIDEO = 30
const INICIO_CAMARA_S = 12.05 // a órbita da câmara
const DURACAO_CAMARA_S = 12
const FIM_CAMARA_S = INICIO_CAMARA_S + DURACAO_CAMARA_S

// ecrã e fundo
const PROPORCAO_ECRA = 16 / 9
const PIXEL_RATIO_MAXIMO = 2
const PAINEL_FONTE_FRACAO_LARGURA = 0.0125 // tamanho do texto do painel, em fração da largura
const COR_FUNDO = 0x202030

// câmara (medida na referência)
const CAMARA_FOV_GRAUS = 45
const CAMARA_POSICAO = { x: 13.18, y: 12.42, z: 6.7 }
const CAMARA_ALVO = { x: -0.77, y: 1.18, z: 0.01 }

// luz: posição em t = 0 (centro medido, x = z medido e z = -x medido)
const LUZ_POSICAO = { x: 0.44, y: 3, z: 0.42 }
const LUZ_COR = 0xfff4e0
const LUZ_INTENSIDADE = 35
const LUZ_DECAY = 1.25 // abaixo do físico (2): com 2 as sombras dos postes quase desapareciam
const AMBIENTE_COR = 0xe6eeff
const AMBIENTE_INTENSIDADE = 0.3
const INTENSIDADE_AMBIENTE_METAIS = 1 // mapa de ambiente que os metais refletem
const FRACAO_PERCURSO_LUZ = 0.5 // a luz anda entre os cantos do tabuleiro, reduzidos a esta fração
// fases da luz: voltas inteiras de "período" s; entre fases fica no centro
const FASES_LUZ = [
  { inicio: 0, fim: 12, periodo: 6 },
  {
    inicio: FIM_CAMARA_S,
    fim: DURACAO_VIDEO_S,
    periodo: DURACAO_VIDEO_S - FIM_CAMARA_S, // uma volta só
  },
]

// tabuleiro
const LADO_CASA = 1 // uma casa do xadrez do chão
const LARGURA_TABULEIRO = 12.5 * LADO_CASA // em x
const PROFUNDIDADE_TABULEIRO = 19 * LADO_CASA // em z
const ALTURA_TABULEIRO = 0.3
const COR_TABULEIRO = 0x4a3e33
const RUGOSIDADE_TABULEIRO = 0.75
const LIMITES_LUZ = {
  xMin: (-LARGURA_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  xMax: (LARGURA_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  zMin: (-PROFUNDIDADE_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  zMax: (PROFUNDIDADE_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
}

// monitor: moldura, faixa do espetro e ecrã
const MOLDURA_X = -10
const MOLDURA_LARGURA = 0.3
const MOLDURA_ALTURA = 5.95 // topo do ecrã (5.7) mais 0.25
const MOLDURA_PROFUNDIDADE = 8.5 // 7.5 de ecrã e 0.5 de moldura de cada lado
const COR_MOLDURA = 0x2e2f33
const MOLDURA_FRACAO_LUZ = 0.4 // fração da luz que a moldura aproveita
const ECRA_X = -9.7
const ECRA_LARGURA = 7.5
const ECRA_BASE_Y = 2.26
const ECRA_ALTURA = 3.44
const FAIXA_BASE_Y = 0.42 // o topo (1.15) fica 1.1 abaixo do ecrã
const FAIXA_ALTURA = 0.81
const CORES_FAIXA_ESPETRO = ['#e4541f', '#e89a20', '#c9c528', '#55cc2a']
const CORES_NUVENS = ['#e5c78d', '#2a6384', '#f0dba8'] // creme, azul, creme claro
const VELOCIDADE_NUVENS_LARGURAS_POR_S = 0.0234 // para a esquerda, medida no vídeo

// pilares (a esfera e os pilares são os únicos a projetar sombra)
const RAIO_PILARES = 0.33
const COR_PILARES = 0xd9bc95
const PILARES = [
  { x: -6.5, z: 10, altura: 2.94 }, // esquerda-trás
  { x: -4.5, z: -10.5, altura: 3.35 }, // direita-trás
  { x: 2.4, z: -11.2, altura: 2.38 }, // direita
]

// esfera
const ESFERA = { x: 1.2, y: 0.1, z: 9.5, raio: 1.25 }
const COR_ESFERA = 0xf4ebde

// rodas dentadas
const ELEVACAO_RODAS = 0.1 // acima do topo do tabuleiro
const ESPESSURA_RODAS_DENTADAS = 0.3
const COR_RODAS_DOURADAS = 0xd9a94c // roda 1 e as duas compostas
const COR_RODAS_PRATEADAS = 0xc4c6c7 // rodas 2 e 5 e genebra
const Y_RODAS_DENTADAS_DE_BAIXO = ALTURA_TABULEIRO + ELEVACAO_RODAS
const Y_RODAS_DENTADAS_DE_CIMA = ALTURA_TABULEIRO + ELEVACAO_RODAS
const VELOCIDADE_RODA_1_GRAUS_POR_S = -36 // positivo: anti-horário visto de cima

// eixo, dentes, raio, fase (graus) e cor da marca de cada roda
const EIXO_RODA_1_X = -1.35
const EIXO_RODA_1_Z = 4.9
const RODA_1_DENTES = 20
const RODA_1_RAIO = 2.6
const RODA_1_FASE_GRAUS = 90
const COR_MARCA_RODA_1 = 0x98443e
const EIXO_RODA_2_X = -3.6
const EIXO_RODA_2_Z = 1.6
const RODA_2_DENTES = 12
const RODA_2_RAIO = 1.69
const RODA_2_FASE_GRAUS = -32
const RODA_2_ELEVACAO_EXTRA = 0.02 // um pouco acima das outras
const COR_MARCA_RODA_2 = 0x4474a7
const EIXO_COMPOSTO_X = -1.7 // partilhado pelas rodas de 24 e de 16
const EIXO_COMPOSTO_Z = -1.2
const RODA_24_DENTES = 24
const RODA_24_RAIO = 2.978
const RODA_24_FASE_GRAUS = 22
const RODA_16_DENTES = 16
const RODA_16_RAIO = 1.985
const RODA_16_FASE_GRAUS = 30
const COR_MARCA_RODA_16 = 0x447d3b
const EIXO_RODA_5_X = 2.6
const EIXO_RODA_5_Z = -3.2
const RODA_5_DENTES = 15
const RODA_5_RAIO = 2.09
const RODA_5_FASE_GRAUS = 183
const COR_MARCA_RODA_5 = 0xb3569c
const BRACO_DENTES_DA_MARCA = 2.5 // o braço fica num vale entre dentes

/*
 * genebra de 4 ranhuras: só engata bem a r x raiz(2) da roda 5, na linha de um dos eixos da
 * cena, e o pino do braço precisa de saber onde ela está
 */
const RAIO_PINO_BRACO = 1.84
const DISTANCIA_GENEBRA = RAIO_PINO_BRACO * Math.SQRT2
const EIXO_GENEBRA_X = EIXO_RODA_5_X
const EIXO_GENEBRA_Z = EIXO_RODA_5_Z - DISTANCIA_GENEBRA
const ALTURA_EXTRA_GENEBRA = 0.4
const GENEBRA_FASE_GRAUS = 45
const COR_MARCA_GENEBRA = 0xa37043
const PINO_ABAIXO_DA_GENEBRA = 0.05
// z da face de baixo da genebra, a partir da base da roda 5
const Z_BASE_GENEBRA_NA_RODA_5 =
  Y_RODAS_DENTADAS_DE_CIMA +
  ESPESSURA_RODAS_DENTADAS +
  ALTURA_EXTRA_GENEBRA -
  Y_RODAS_DENTADAS_DE_BAIXO
const PILAR_GENEBRA_RAIO = 0.16 // maior que o furo da roda
const COR_PILAR_GENEBRA = 0x1a1a1a

// detalhes de geometria, textura e materiais
/*
 * valores que vinham dos módulos e que se ajustam menos: malhas, perfil do dente, ruído das
 * nuvens, padrão do chão, dimensões do braço e da bandeira, materiais
 */
// mapa de ambiente dos metais
/*
 * mapa de ambiente para os metais terem o que refletir: uma sala cinzenta com
 * painéis luminosos, fotografada para um cubo com o PMREMGenerator. só conta
 * para as peças standard (latão, aço, tabuleiro).
 */
const SALA_TAMANHO = 20
const SALA_COR_PAREDES = 0x808088
const SALA_BRILHO_PAINEIS = 5 // acima de 1: o cubo guarda valores altos

// luz: sombras
const LUZ_SOMBRA_RESOLUCAO = 2048

// chão em xadrez (textura)
const CHAO_TAMANHO = 2000 // lado do chão, em unidades
const CHAO_CASA = 1 // lado de cada casa do xadrez

// cinzentos da referência, aclarados ~23%
const CHAO_COR_CASA_CLARA = '#909097'
const CHAO_COR_CASA_ESCURA = '#75757a'
const CHAO_COR_LINHA = '#a2a2aa' // separadora, mais clara que as duas casas

const CHAO_COR_MALHA = '#c0c0c7' // malha: mais clara e grossa que a separadora, mas baca
const CHAO_MALHA_CASAS = 2 // uma linha de malha a cada 2 casas: 2 escuras + 2 claras por célula

const CHAO_CASA_PX = 64 // resolução de cada casa na textura
const CHAO_LINHA_PX = 3 // espessura da separadora, em píxeis
const CHAO_MALHA_PX = 4 // espessura da malha, em píxeis

// tabuleiro e moldura
/*
 * o ambiente da cena (feito para o metal) também ilumina as peças standard: no tabuleiro só pode
 * entrar um pouco.
 */
const ENV_PARALELEPIPEDO = 0.12

// cilindros
// prisma de 32 lados: cada faceta fica mais estreita que um pixel
const CILINDRO_LADOS = 32

// esfera
// a silhueta tem facetas visíveis na referência
const ESFERA_MERIDIANOS = 16
const ESFERA_PARALELOS = 12

// nuvens do ecrã (textura)
const NUVENS_LARGURA_PX = 512
const NUVENS_ALTURA_PX = 256
const NUVENS_PERSISTENCIA = 0.5 // peso de cada oitava face a anterior
/*
 * o ruído repete na horizontal de NUVENS_LARGURA_PX em NUVENS_LARGURA_PX (a textura anda de lado
 * sem costura): a escala vem em células inteiras na primeira oitava, e duplica em cada oitava
 * seguinte.
 */
const NUVENS_CELULAS_AZUL = 9 // maior mancha: NUVENS_LARGURA_PX / 9 = 56.9 px
const NUVENS_OITAVAS_AZUL = 3 // camadas de ruído sobrepostas
// creme: manchas maiores e suaves, só para variar o tom
const NUVENS_CELULAS_CREME = 4 // NUVENS_LARGURA_PX / 4 = 128 px
const NUVENS_OITAVAS_CREME = 3
const NUVENS_FRACAO_AZUL = 0.1 // fração da área com a segunda cor (azul); o creme domina
const NUVENS_SUAVIDADE_BORDA = 0.36 // largura da transição, em unidades de densidade
const NUVENS_CONTRASTE_CREME = 0.9 // quanto o creme varia entre o claro e o escuro
const NUVENS_DESLOCAMENTO_CREME = 500 // outro sítio do ruído: o creme não segue o azul

// marcas de cor
// tamanho das marcas de cor, igual em todas as rodas e na genebra
const MARCA_RAIO = 0.12
const MARCA_ESPESSURA = 0.06

// rodas dentadas
// altura do dente em unidades (e não em fração do raio): igual em todas as rodas
const RODA_ALTURA_DENTE = 0.46
const RODA_FRACAO_FURO = 0.06 // furo do eixo

// phong das rodas: reflexo fraco e concentrado
const RODA_BRILHO_COR = 0x2e2e2e
const RODA_BRILHO = 80

// latão: metal polido, não espelho
const LATAO_METALICO = 0.85
const LATAO_RUGOSIDADE = 0.35

// aço/alumínio acetinado: metal de rugosidade média
const ACO_METALICO = 0.9
const ACO_RUGOSIDADE = 0.5

// peças do braço: reflexo escuro
const BRACO_BRILHO_COR = 0x1e1e1e
const BRACO_BRILHO = 8

/*
 * marca: cilindro achatado em cima da roda, alinhado com o dente 0. folga ao topo do dente = fixa +
 * fração * raio (mistura que varia pouco entre rodas de raios diferentes).
 */
const MARCA_FOLGA_FIXA = 0.6
const MARCA_FOLGA_FRACAO_RAIO = 0.12

// bandeirinha: haste preta com uma barra branca e vermelha, ao lado da marca
const BANDEIRA_AFASTAMENTO = 0.2 // da marca, para o lado dos dentes
const BANDEIRA_RAIO_HASTE = 0.05
const BANDEIRA_ALTURA_HASTE = 0.5
const BANDEIRA_COMPRIMENTO = 0.9 // metade de cada cor
const BANDEIRA_LARGURA = 0.32
const BANDEIRA_ESPESSURA = 0.08
const BANDEIRA_COR_HASTE = 0x1a1a1a
const BANDEIRA_COR_BRANCA = 0xf4f4f4
const BANDEIRA_COR_VERMELHA = 0xe8674c

// braço motor: pilar ao centro, barra por cima e pino na ponta
const BRACO_PILAR_RAIO = 0.13
// cabeça do pilar: disco achatado em cima da barra
const BRACO_CABECA_RAIO = 0.18
const BRACO_CABECA_ESPESSURA = 0.08
const BRACO_ALTURA_BARRA = 0.85 // altura da barra acima da roda
const BRACO_BARRA_LARGURA = 0.22
const BRACO_BARRA_ESPESSURA = 0.12
// quanto a barra passa do pilar para trás
const BRACO_BARRA_RECUO = 0.4
// metade da largura das ranhuras da genebra: o pino cabe nelas
const BRACO_PINO_RAIO = 0.13

/*
 * repartição do passo de cada dente: sobe, topo, desce, vale. a base (61%) é mais estreita que o
 * vale; o topo (31%) mais estreito que a base, com flancos de 15%. sobe e topo ficam simetricos em
 * torno do centro da base.
 */
const DENTE_SOBE = 0.15
const DENTE_TOPO = 0.46
const DENTE_DESCE = 0.61

// roda de genebra
// um pouco menor (80%) que a roda dentada que o aciona (raio 2.09)
const GENEBRA_RAIO = 1.672

const GENEBRA_RANHURAS = 4 // ranhuras radiais, a 90 graus
const GENEBRA_FRACAO_LARGURA = 0.16 // largura da ranhura, em fração do raio
const GENEBRA_FRACAO_FUNDO = 0.414 // onde a ranhura acaba: até onde o pino consegue descer
const GENEBRA_FRACAO_FURO = 0.08 // furo do eixo

// ponto de marca, filho da roda; a 45 graus, entre duas ranhuras
const GENEBRA_PONTO_FRACAO_RAIO = 0.7
const GENEBRA_PONTO_ANGULO_GRAUS = 45

// animação da genebra
const GENEBRA_GRAUS_POR_PASSO = 90 // 4 ranhuras: um quarto de volta de cada vez
const GENEBRA_PASSO_RAD = (GENEBRA_GRAUS_POR_PASSO * Math.PI) / 180

// animação da bandeira
/*
 * a bandeira roda sobre si, em torno da haste, ao contrário da roda e com a mesma velocidade. é
 * filha da roda, que já a faz girar: em relação a ela roda o dobro, ao contrário. em t = 0 fica
 * como montada.
 */
const BANDEIRA_FATOR_RELATIVO_A_RODA = -2
// ===== fim das constantes =====

// ----- ambiente
function criaAmbiente({ renderer }) {
  const sala = new THREE.Scene()

  const paredes = new THREE.Mesh(
    new THREE.BoxGeometry(SALA_TAMANHO, SALA_TAMANHO, SALA_TAMANHO),
    new THREE.MeshBasicMaterial({ color: SALA_COR_PAREDES, side: THREE.BackSide }),
  )
  sala.add(paredes)

  const luminoso = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1, 1, 1).multiplyScalar(SALA_BRILHO_PAINEIS),
    side: THREE.DoubleSide,
  })
  // x, y, z, largura, altura, rotação em x, rotação em y (um painel no teto e dois de lado)
  for (const [x, y, z, l, a, rx, ry] of [
    [0, 9.8, 0, 8, 8, Math.PI / 2, 0],
    [-9.8, 3, 0, 6, 6, 0, Math.PI / 2],
    [9.8, 3, -4, 6, 6, 0, -Math.PI / 2],
  ]) {
    const painel = new THREE.Mesh(new THREE.PlaneGeometry(l, a), luminoso)
    painel.position.set(x, y, z)
    painel.rotation.set(rx, ry, 0)
    sala.add(painel)
  }

  return new THREE.PMREMGenerator(renderer).fromScene(sala, 0.04).texture
}

// ----- câmara
// o aspect é fixo (o enunciado pede 16:9), não vem da janela.
function criaCamara({ proporcao, fovGraus, posicao, alvo: posicaoAlvo }) {
  const camara = new THREE.PerspectiveCamera(
    fovGraus, // fov vertical
    proporcao,
    0.1, // near
    1000, // far
  )
  /*
   * pose medida na referência (t = 0 s): do lado oposto ao monitor, de cima. a elevação (~36 graus)
   * passa a meia-abertura vertical (22.5): o chão enche o topo da imagem.
   */
  camara.position.set(posicao.x, posicao.y, posicao.z)
  const alvo = new THREE.Vector3(posicaoAlvo.x, posicaoAlvo.y, posicaoAlvo.z)
  camara.lookAt(alvo)
  // a animação parte daqui
  camara.userData = { alvo, posicaoInicial: camara.position.clone() }

  return camara
}

// ----- luz
// num group, para a montagem da cena ter uma linha só
// posição: onde a luz está em t = 0; a animação mexe-a depois
function criaLuz({
  cor,
  intensidade,
  decay,
  posicao,
  corAmbiente,
  intensidadeAmbiente,
}) {
  const luz = new THREE.Group()

  luz.add(new THREE.AmbientLight(corAmbiente, intensidadeAmbiente))

  const luzPrincipal = criaLuzPrincipal({ cor, intensidade, decay, posicao })
  luz.add(luzPrincipal)
  // a animação mexe na luz e parte do centro
  luz.userData = {
    luzes: [luzPrincipal],
    centro: luzPrincipal.position.clone(),
  }

  return luz
}

// PointLight: a sombra é um mapa em cubo (6 passagens por imagem)
function criaLuzPrincipal({ cor, intensidade, decay, posicao }) {
  const luzPrincipal = new THREE.PointLight(
    cor,
    intensidade,
    0, // sem corte por distância
    decay,
  )
  luzPrincipal.position.set(posicao.x, posicao.y, posicao.z)

  luzPrincipal.castShadow = true
  luzPrincipal.shadow.mapSize.set(LUZ_SOMBRA_RESOLUCAO, LUZ_SOMBRA_RESOLUCAO)
  luzPrincipal.shadow.camera.near = 1
  luzPrincipal.shadow.camera.far = 40 // alcança os postes ao longe
  luzPrincipal.shadow.normalBias = 0.02 // evita riscas (shadow acne)

  return luzPrincipal
}

// ----- painel
// chão em xadrez: uma textura pequena repetida
function criaPainel({ renderer }) {
  const chao = new THREE.Mesh(
    new THREE.PlaneGeometry(CHAO_TAMANHO, CHAO_TAMANHO),
    // lambert e não basic: o basic nunca recebe sombra
    new THREE.MeshLambertMaterial({
      map: criaTexturaXadrez({ renderer }),
    }),
  )
  chao.receiveShadow = true
  chao.rotation.x = -Math.PI / 2 // o plano nasce de pé: deita-lo

  return chao
}

// renderer entra só para a anisotropia máxima da gpu
function criaTexturaXadrez({ renderer }) {
  // o azulejo contém os dois padrões: xadrez de 2 em 2 casas, malha de 4 em 4
  const lado = CHAO_CASA_PX * CHAO_MALHA_CASAS
  const canvas = document.createElement('canvas')
  canvas.width = lado
  canvas.height = lado
  const ctx = canvas.getContext('2d')

  // a separadora e o fundo; as casas vão por cima, recuadas
  ctx.fillStyle = CHAO_COR_LINHA
  ctx.fillRect(0, 0, lado, lado)

  const recuo = CHAO_LINHA_PX / 2
  const casa = CHAO_CASA_PX - CHAO_LINHA_PX
  for (let linha = 0; linha < CHAO_MALHA_CASAS; linha++) {
    for (let coluna = 0; coluna < CHAO_MALHA_CASAS; coluna++) {
      ctx.fillStyle = (linha + coluna) % 2 === 0 ? CHAO_COR_CASA_CLARA : CHAO_COR_CASA_ESCURA
      ctx.fillRect(coluna * CHAO_CASA_PX + recuo, linha * CHAO_CASA_PX + recuo, casa, casa)
    }
  }

  // a malha vai nas bordas, meia espessura de cada lado: ao repetir junta-se
  const meia = CHAO_MALHA_PX / 2
  ctx.fillStyle = CHAO_COR_MALHA
  ctx.fillRect(0, 0, meia, lado)
  ctx.fillRect(lado - meia, 0, meia, lado)
  ctx.fillRect(0, 0, lado, meia)
  ctx.fillRect(0, lado - meia, lado, meia)

  const textura = new THREE.CanvasTexture(canvas)

  textura.wrapS = THREE.RepeatWrapping
  textura.wrapT = THREE.RepeatWrapping
  const repeticoes = CHAO_TAMANHO / (CHAO_CASA * CHAO_MALHA_CASAS)
  textura.repeat.set(repeticoes, repeticoes)

  textura.magFilter = THREE.NearestFilter // arestas das casas nítidas

  // o chão vê-se de raspão: sem anisotropia fica uma papa ao longe
  textura.anisotropy = renderer.capabilities.getMaxAnisotropy()

  textura.colorSpace = THREE.SRGBColorSpace

  return textura
}

// ----- paralelepipedo
// tabuleiro e moldura do monitor. o y pedido é a base.
function criaParalelepipedo({
  x,
  y,
  z,
  largura, // x
  altura, // y
  profundidade, // z
  cor,
  recebeLuz = 1, // fração da luz aproveitada: 1 difusa, 0 sem sombreado
  rugosidade, // 0 polido a 1 mate; sem ela, difuso
}) {
  const geometria = new THREE.BoxGeometry(largura, altura, profundidade)
  // a BoxGeometry nasce centrada: subir meia altura põe a origem na base
  geometria.translate(0, altura / 2, 0)

  const paralelepipedo = new THREE.Mesh(
    geometria,
    criaMaterialParalelepipedo({ cor, recebeLuz, rugosidade }),
  )
  paralelepipedo.position.set(x, y, z)
  // sem sombras: na referência nem o tabuleiro nem o monitor as projetam

  return paralelepipedo
}

// lambert por omissão. com recebeLuz < 1 parte da cor é emissiva (a moldura); com 0, basic.
function criaMaterialParalelepipedo({ cor, recebeLuz, rugosidade }) {
  // com rugosidade: standard dielétrico (metalness 0)
  if (rugosidade !== undefined) {
    return new THREE.MeshStandardMaterial({
      color: cor,
      roughness: rugosidade,
      metalness: 0,
      envMapIntensity: ENV_PARALELEPIPEDO,
    })
  }
  if (recebeLuz >= 1) return new THREE.MeshLambertMaterial({ color: cor })
  if (recebeLuz <= 0) return new THREE.MeshBasicMaterial({ color: cor })

  return new THREE.MeshLambertMaterial({
    color: new THREE.Color(cor).multiplyScalar(recebeLuz),
    emissive: new THREE.Color(cor).multiplyScalar(1 - recebeLuz),
  })
}

// ----- cilindro
//  o material vem de fora.
function criaCilindro({ x, y, z, raio, altura, material }) {
  const geometria = new THREE.CylinderGeometry(raio, raio, altura, CILINDRO_LADOS)
  // a CylinderGeometry nasce centrada: subir meia altura põe a origem na base
  geometria.translate(0, altura / 2, 0)

  const cilindro = new THREE.Mesh(geometria, material)
  cilindro.position.set(x, y, z)
  // sem sombras: quem quiser liga o castShadow depois (os pilares)

  return cilindro
}

// ----- esfera
// o y é a base.
function criaEsfera({ x, y, z, raio, cor = 0xffffff }) {
  const geometria = new THREE.SphereGeometry(raio, ESFERA_MERIDIANOS, ESFERA_PARALELOS)
  // nasce centrada: subir um raio põe a origem na base
  geometria.translate(0, raio, 0)

  const esfera = new THREE.Mesh(
    geometria,
    new THREE.MeshPhongMaterial({
      color: cor,
      specular: 0xffffff,
      shininess: 1500, // alto = ponto de brilho pequeno
    }),
  )
  esfera.position.set(x, y, z) // ocupa de y a y + 2 * raio
  esfera.castShadow = true

  return esfera
}

// ----- retangulo
/*
 * plano sem espessura, com cor ou textura (ambas multiplicam-se). basic: um ecrã emite luz, não a
 * recebe.
 */
function criaRetangulo({
  x,
  y,
  z,
  largura,
  altura,
  cor,
  textura,
  rotacaoYGraus = 0,
}) {
  const geometria = new THREE.PlaneGeometry(largura, altura)
  // nasce centrada: subir meia altura põe a origem na aresta de baixo
  geometria.translate(0, altura / 2, 0)

  const retangulo = new THREE.Mesh(
    geometria,
    // só se passa a propriedade preenchida: undefined dá aviso na consola
    new THREE.MeshBasicMaterial(textura ? { map: textura } : { color: cor }),
  )
  retangulo.position.set(x, y, z)
  // nasce virado a +z; 90 graus vira-o a +x
  retangulo.rotation.y = (rotacaoYGraus * Math.PI) / 180

  return retangulo
}

// ----- degrade
//degrade horizontal desenhado por código

function criaTexturaDegrade({ cores }) {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 8 // a cor não varia na vertical
  const ctx = canvas.getContext('2d')

  const gradiente = ctx.createLinearGradient(0, 0, canvas.width, 0)
  cores.forEach((cor, i) => {
    gradiente.addColorStop(i / (cores.length - 1), cor)
  })

  ctx.fillStyle = gradiente
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const textura = new THREE.CanvasTexture(canvas)
  textura.colorSpace = THREE.SRGBColorSpace
  return textura
}

// ----- nuvens
function criaTexturaNuvens({ cores }) {
  const canvas = document.createElement('canvas')
  canvas.width = NUVENS_LARGURA_PX
  canvas.height = NUVENS_ALTURA_PX
  const ctx = canvas.getContext('2d')
  const imagem = ctx.createImageData(NUVENS_LARGURA_PX, NUVENS_ALTURA_PX)

  // mistura em sRGB (o do canvas); o THREE.Color guarda linear. cores: [creme, azul, creme claro]
  const corFundo = new THREE.Color(cores[0]).getRGB({}, THREE.SRGBColorSpace)
  const corNuvem = new THREE.Color(cores[1]).getRGB({}, THREE.SRGBColorSpace)
  const corClara = new THREE.Color(cores[2]).getRGB({}, THREE.SRGBColorSpace)

  const densidades = calculaDensidades({
    deslocamento: 300,
    celulas: NUVENS_CELULAS_AZUL,
    oitavas: NUVENS_OITAVAS_AZUL,
  })
  const tons = calculaDensidades({
    deslocamento: NUVENS_DESLOCAMENTO_CREME,
    celulas: NUVENS_CELULAS_CREME,
    oitavas: NUVENS_OITAVAS_CREME,
  })
  const limiar = calculaLimiar({ densidades, fracaoAcima: NUVENS_FRACAO_AZUL })

  for (let i = 0; i < densidades.length; i++) {
    const mistura = suaviza({
      t: limitaZeroUm({
        v: (densidades[i] - (limiar - NUVENS_SUAVIDADE_BORDA)) / (2 * NUVENS_SUAVIDADE_BORDA),
      }),
    })

    // o creme varia de claro a escuro e depois leva o azul por cima
    const tom = limitaZeroUm({ v: (tons[i] - 0.5) * NUVENS_CONTRASTE_CREME + 0.5 })
    const creme = {
      r: corFundo.r + (corClara.r - corFundo.r) * tom,
      g: corFundo.g + (corClara.g - corFundo.g) * tom,
      b: corFundo.b + (corClara.b - corFundo.b) * tom,
    }

    imagem.data[i * 4] = (creme.r + (corNuvem.r - creme.r) * mistura) * 255
    imagem.data[i * 4 + 1] = (creme.g + (corNuvem.g - creme.g) * mistura) * 255
    imagem.data[i * 4 + 2] = (creme.b + (corNuvem.b - creme.b) * mistura) * 255
    imagem.data[i * 4 + 3] = 255
  }

  ctx.putImageData(imagem, 0, 0)

  const textura = new THREE.CanvasTexture(canvas)
  textura.colorSpace = THREE.SRGBColorSpace
  // repete na horizontal, porque a animação anda de lado
  textura.wrapS = THREE.RepeatWrapping
  textura.wrapT = THREE.ClampToEdgeWrapping
  return textura
}

function calculaDensidades({ deslocamento, celulas, oitavas }) {
  const densidades = new Float32Array(NUVENS_LARGURA_PX * NUVENS_ALTURA_PX)
  for (let y = 0; y < NUVENS_ALTURA_PX; y++) {
    for (let x = 0; x < NUVENS_LARGURA_PX; x++) {
      densidades[y * NUVENS_LARGURA_PX + x] = calculaRuidoFractal({
        x: x + deslocamento,
        y: y + deslocamento,
        celulas,
        oitavas,
      })
    }
  }
  return densidades
}

// valor a partir do qual fica a fração pedida da área (percentil)
function calculaLimiar({ densidades, fracaoAcima }) {
  const ordenadas = Float32Array.from(densidades).sort()
  return ordenadas[Math.floor(ordenadas.length * (1 - fracaoAcima))]
}

function limitaZeroUm({ v }) {
  return Math.min(1, Math.max(0, v))
}

// soma de oitavas: a primeira dá as manchas grandes, as outras detalhe mais fino e mais fraco
function calculaRuidoFractal({ x, y, celulas, oitavas }) {
  let total = 0
  let maximo = 0
  let amplitude = 1
  let celulasDaOitava = celulas

  for (let oitava = 0; oitava < oitavas; oitava++) {
    const frequencia = celulasDaOitava / NUVENS_LARGURA_PX
    total +=
      calculaRuidoSuave({
        x: x * frequencia,
        y: y * frequencia,
        periodoX: celulasDaOitava,
      }) * amplitude
    maximo += amplitude
    amplitude *= NUVENS_PERSISTENCIA
    celulasDaOitava *= 2
  }

  return total / maximo // normalizado para 0..1
}

/*
 * ruído de valor: um número por no da grelha, interpolado entre os 4 nos que rodeiam o ponto. em x
 * a grelha repete de periodoX em periodoX nos (i % n).
 */
function calculaRuidoSuave({ x, y, periodoX }) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const tx = suaviza({ t: x - x0 })
  const ty = suaviza({ t: y - y0 })
  const xa = calculaResto({ valor: x0, divisor: periodoX })
  const xb = calculaResto({ valor: x0 + 1, divisor: periodoX })

  const cima = mistura({
    a: calculaAleatorio({ x: xa, y: y0 }),
    b: calculaAleatorio({ x: xb, y: y0 }),
    t: tx,
  })
  const baixo = mistura({
    a: calculaAleatorio({ x: xa, y: y0 + 1 }),
    b: calculaAleatorio({ x: xb, y: y0 + 1 }),
    t: tx, // interpola em x, tal como a linha de cima
  })

  return mistura({ a: cima, b: baixo, t: ty })
}

// resto sempre positivo (o % do JavaScript devolve negativos)
function calculaResto({ valor, divisor }) {
  return ((valor % divisor) + divisor) % divisor
}

/*
 * determinista: o mesmo (x, y) dá sempre o mesmo valor. hash de inteiros e não o sen(x * a + y * b)
 * clássico, que pode sair com estrias.
 */
function calculaAleatorio({ x, y }) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296 // 0 a 1, sem incluir o 1
}

function suaviza({ t }) {
  return t * t * (3 - 2 * t) // smoothstep: tira as arestas da interpolação
}

function mistura({ a, b, t }) {
  return a + (b - a) * t
}

// ----- roda
function criaRoda({
  x,
  y,
  z,
  dentes = 20,
  raio,
  espessura = 0.4,
  cor = 0xc9a227,
  pontoCor,
  braco,
  bandeira = false,
  latao = false,
  aco = false,
  rotacaoYGraus = 0,
}) {
  const roda = new THREE.Mesh(
    new THREE.ExtrudeGeometry(desenhaPerfilDentado({ dentes, raio }), {
      depth: espessura,
      bevelEnabled: false, // dentes de aresta viva
    }),
    criaMaterialRoda({ cor, latao, aco }),
  )

  /*
   * deitar a roda: a rotação pedida é em torno do eixo vertical, e vai para o z local (o que fica
   * vertical depois de deitar; a ordem xyz aplica o z primeiro)
   */
  roda.rotation.x = -Math.PI / 2
  roda.rotation.z = (rotacaoYGraus * Math.PI) / 180 // o three usa radianos
  roda.position.set(x, y, z)
  roda.userData = { dentes, fase: roda.rotation.z } // para a animação
  // sem sombras: na referência só os postes e a esfera as projetam

  if (pontoCor !== undefined) {
    roda.add(criaPontoRoda({ dentes, raio, espessura, cor: pontoCor }))
  }
  if (bandeira) {
    const pecaBandeira = criaBandeira({ dentes, raio, espessura })
    roda.add(pecaBandeira)
    roda.userData.bandeira = pecaBandeira // para a animação
  }
  if (braco !== undefined) {
    roda.add(criaBraco({ dentes, espessura, ...braco }))
    // para a animação da genebra saber onde fica o pino
    roda.userData.braco = {
      raio: braco.raioPino,
      angulo:
        calculaAnguloDente0({ dentes }) + ((braco.anguloGraus ?? 0) * Math.PI) / 180,
    }
  }

  return roda
}

/*
 * haste ao lado da marca, junto ao dente 0, com a barra centrada nela, ao longo do eixo x da roda:
 * metade branca, metade vermelha
 */
function criaBandeira({ dentes, raio, espessura }) {
  const bandeira = new THREE.Group()
  const anguloDente = calculaAnguloDente0({ dentes })
  const distancia =
    raio -
    (MARCA_FOLGA_FIXA + MARCA_FOLGA_FRACAO_RAIO * raio) +
    BANDEIRA_AFASTAMENTO
  bandeira.position.set(
    Math.cos(anguloDente) * distancia,
    Math.sin(anguloDente) * distancia,
    espessura,
  )

  const haste = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: BANDEIRA_RAIO_HASTE,
    altura: BANDEIRA_ALTURA_HASTE,
    material: criaMaterialDifuso({ cor: BANDEIRA_COR_HASTE }),
  })
  haste.rotation.x = Math.PI / 2 // o eixo passa de y para z
  bandeira.add(haste)

  const meio = BANDEIRA_COMPRIMENTO / 2
  for (const { cor, x } of [
    { cor: BANDEIRA_COR_BRANCA, x: -meio / 2 },
    { cor: BANDEIRA_COR_VERMELHA, x: meio / 2 },
  ]) {
    const metade = criaParalelepipedo({
      x,
      y: 0,
      z: 0,
      largura: meio,
      altura: BANDEIRA_ESPESSURA, // vira-se para z logo a seguir
      profundidade: BANDEIRA_LARGURA,
      cor,
    })
    metade.rotation.x = Math.PI / 2
    metade.position.z = BANDEIRA_ALTURA_HASTE
    bandeira.add(metade)
  }

  return bandeira
}

// centro do topo do dente 0, em radianos: onde fica a marca de cor
function calculaAnguloDente0({ dentes }) {
  return ((2 * Math.PI) / dentes) * ((DENTE_SOBE + DENTE_TOPO) / 2)
}

/*
 * pilar, barra e pino. o ângulo mede-se em graus a partir da marca (dente 0): positivo para os
 * dentes seguintes, negativo para os anteriores.
 */
function criaBraco({
  dentes,
  espessura,
  raioPino,
  alturaFundoPino, // z do fundo do pino, a partir da base da roda
  anguloGraus = 0,
  corBarra = 0xe8e8e8, // branco
  corPilar = 0x6a6a6e,
  corPino = 0xe8e8e8,
}) {
  const grupo = new THREE.Group()
  const material = (cor) =>
    new THREE.MeshPhongMaterial({ color: cor, specular: BRACO_BRILHO_COR, shininess: BRACO_BRILHO })

  // o pilar sobe até ao topo da barra e a cabeça assenta por cima
  const zBarra = espessura + BRACO_ALTURA_BARRA + BRACO_BARRA_ESPESSURA / 2
  const topoBarra = zBarra + BRACO_BARRA_ESPESSURA / 2
  const topoPilar = topoBarra + BRACO_CABECA_ESPESSURA

  // pilar central: da face de cima da roda até ao topo da barra
  const pilar = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: BRACO_PILAR_RAIO,
    altura: topoBarra - espessura,
    material: material(corPilar),
  })
  pilar.rotation.x = Math.PI / 2
  pilar.position.set(0, 0, espessura)
  grupo.add(pilar)

  const cabeca = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: BRACO_CABECA_RAIO,
    altura: BRACO_CABECA_ESPESSURA,
    material: material(corPilar),
  })
  cabeca.rotation.x = Math.PI / 2
  cabeca.position.set(0, 0, topoBarra)
  grupo.add(cabeca)

  // barra: do recuo, atrás do pilar, até ao pino
  const barra = new THREE.Mesh(
    new THREE.BoxGeometry(
      raioPino + BRACO_BARRA_RECUO,
      BRACO_BARRA_LARGURA,
      BRACO_BARRA_ESPESSURA,
    ),
    material(corBarra),
  )
  barra.position.set((raioPino - BRACO_BARRA_RECUO) / 2, 0, zBarra)
  grupo.add(barra)

  // pino: da face de cima da barra até alturaFundoPino, logo abaixo da genebra
  const topoPino = topoBarra
  const comprimentoPino = topoBarra - alturaFundoPino
  const pino = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: BRACO_PINO_RAIO,
    altura: comprimentoPino,
    material: material(corPino),
  })
  pino.rotation.x = Math.PI / 2
  pino.position.set(raioPino, 0, topoPino - comprimentoPino)
  grupo.add(pino)

  grupo.rotation.z =
    calculaAnguloDente0({ dentes }) + (anguloGraus * Math.PI) / 180

  return grupo
}

// a espessura da roda cresce em z: o cilindro roda em x e assenta na face de cima, em z = espessura
function criaPontoRoda({ dentes, raio, espessura, cor }) {
  const ponto = criaCilindro({
    x: 0,
    y: 0,
    z: 0,
    raio: MARCA_RAIO,
    altura: MARCA_ESPESSURA,
    material: criaMaterialDifuso({ cor }),
  })
  // alinhada com o dente 0 (o topo dele vai de sobe a topo do passo)
  const anguloDente = calculaAnguloDente0({ dentes })
  const distancia = raio - (MARCA_FOLGA_FIXA + MARCA_FOLGA_FRACAO_RAIO * raio)

  // o criaCilindro cria-o ao longo do y: aqui o eixo tem de ficar em z
  ponto.rotation.x = Math.PI / 2
  ponto.position.set(
    Math.cos(anguloDente) * distancia,
    Math.sin(anguloDente) * distancia,
    espessura,
  )
  return ponto
}

// contorno fechado, quatro pontos por dente (trapezio)
function desenhaPerfilDentado({ dentes, raio }) {
  const perfil = new THREE.Shape()
  const raioRaiz = raio - RODA_ALTURA_DENTE
  const passo = (Math.PI * 2) / dentes // ângulo de cada dente

  for (let i = 0; i < dentes; i++) {
    const base = i * passo
    juntaPontoRoda({ perfil, raio: raioRaiz, angulo: base, primeiro: i === 0 })
    juntaPontoRoda({ perfil, raio, angulo: base + passo * DENTE_SOBE })
    juntaPontoRoda({ perfil, raio, angulo: base + passo * DENTE_TOPO })
    juntaPontoRoda({ perfil, raio: raioRaiz, angulo: base + passo * DENTE_DESCE })
  }
  perfil.closePath()

  // sentido contrário ao do contorno: assim o three lê um buraco
  const furo = new THREE.Path()
  furo.absarc(0, 0, raio * RODA_FRACAO_FURO, 0, Math.PI * 2, true)
  perfil.holes.push(furo)

  return perfil
}

function juntaPontoRoda({ perfil, raio, angulo, primeiro = false }) {
  const px = Math.cos(angulo) * raio
  const py = Math.sin(angulo) * raio
  if (primeiro) perfil.moveTo(px, py)
  else perfil.lineTo(px, py)
}

/*
 * phong por omissão. o latão é standard metálico: precisa do mapa de ambiente da cena, senão sai
 * preto.
 */
function criaMaterialRoda({ cor, latao, aco }) {
  if (aco) {
    return new THREE.MeshStandardMaterial({
      color: cor,
      metalness: ACO_METALICO,
      roughness: ACO_RUGOSIDADE,
    })
  }
  if (latao) {
    return new THREE.MeshStandardMaterial({
      color: cor,
      metalness: LATAO_METALICO,
      roughness: LATAO_RUGOSIDADE,
    })
  }
  return new THREE.MeshPhongMaterial({
    color: cor,
    specular: RODA_BRILHO_COR,
    shininess: RODA_BRILHO,
  })
}

// lambert: as marcas e a haste não têm brilho
function criaMaterialDifuso({ cor }) {
  return new THREE.MeshLambertMaterial({ color: cor })
}

// ----- genebra
/*
 * roda de genebra: disco com ranhuras radiais. o pino do braço motor entra numa, roda o disco um
 * quarto de volta e sai.
 */
function criaGenebra({
  x,
  y,
  z,
  raio = GENEBRA_RAIO,
  espessura = 0.3,
  cor = 0xc0c0c0,
  pontoCor,
  rotacaoYGraus = 0,
}) {
  const genebra = new THREE.Mesh(
    new THREE.ExtrudeGeometry(desenhaPerfilGenebra({ raio }), {
      depth: espessura,
      bevelEnabled: false,
    }),
    new THREE.MeshStandardMaterial({
      color: cor,
      metalness: ACO_METALICO,
      roughness: ACO_RUGOSIDADE,
    }),
  )

  // o que fica vertical depois de deitar; a ordem xyz aplica o z primeiro
  genebra.rotation.x = -Math.PI / 2
  genebra.rotation.z = (rotacaoYGraus * Math.PI) / 180 // o three usa radianos
  genebra.position.set(x, y, z)
  genebra.userData = { raio, fase: genebra.rotation.z } // para a animação

  if (pontoCor !== undefined) {
    genebra.add(criaPontoGenebra({ raio, espessura, cor: pontoCor }))
  }

  return genebra
}

// no referencial da roda a espessura cresce em z: o cilindro roda em x
function criaPontoGenebra({ raio, espessura, cor }) {
  const ponto = new THREE.Mesh(
    new THREE.CylinderGeometry(MARCA_RAIO, MARCA_RAIO, MARCA_ESPESSURA, 16),
    new THREE.MeshLambertMaterial({ color: cor }), // marcador: difuso
  )
  const anguloPonto = (GENEBRA_PONTO_ANGULO_GRAUS * Math.PI) / 180 // o three usa radianos
  ponto.rotation.x = Math.PI / 2
  ponto.position.set(
    Math.cos(anguloPonto) * raio * GENEBRA_PONTO_FRACAO_RAIO,
    Math.sin(anguloPonto) * raio * GENEBRA_PONTO_FRACAO_RAIO,
    espessura + MARCA_ESPESSURA / 2,
  )
  return ponto
}

// contorno fechado: arco da periferia, mergulho numa ranhura, arco, etc.
function desenhaPerfilGenebra({ raio }) {
  const perfil = new THREE.Shape()
  const passo = (Math.PI * 2) / GENEBRA_RANHURAS
  const meiaLargura = (raio * GENEBRA_FRACAO_LARGURA) / 2
  const raioFundo = raio * GENEBRA_FRACAO_FUNDO

  // ângulos a que as paredes cortam a periferia e o fundo
  const naPeriferia = Math.asin(meiaLargura / raio)
  const noFundo = Math.atan(meiaLargura / raioFundo)
  const raioCanto = Math.hypot(raioFundo, meiaLargura)

  for (let i = 0; i < GENEBRA_RANHURAS; i++) {
    const centro = i * passo
    // periferia, desde a saida da ranhura anterior até a entrada desta
    perfil.absarc(0, 0, raio, centro - passo + naPeriferia, centro - naPeriferia, false)
    // desce por uma parede, atravessa o fundo, e o arco seguinte sobe pela outra
    juntaPontoGenebra({ perfil, raio: raioCanto, angulo: centro - noFundo })
    juntaPontoGenebra({ perfil, raio: raioCanto, angulo: centro + noFundo })
  }
  perfil.closePath()

  // furo do eixo, em sentido contrário para o three o ler como buraco
  const furo = new THREE.Path()
  furo.absarc(0, 0, raio * GENEBRA_FRACAO_FURO, 0, Math.PI * 2, true)
  perfil.holes.push(furo)

  return perfil
}

function juntaPontoGenebra({ perfil, raio, angulo }) {
  perfil.lineTo(Math.cos(angulo) * raio, Math.sin(angulo) * raio)
}

// ----- animação: rodas
/*
 * a roda 1 manda; as outras seguem pela ordem em que engrenam. a de 16 e a de 24 partilham o eixo,
 * por isso rodam juntas.
 */
// velocidadeRoda1GrausPorSegundo: positivo é anti-horário visto de cima
function atualizaRodas({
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

  giraRoda({ roda: roda1, velocidade: velocidade1, tempo })
  giraRoda({ roda: roda2, velocidade: velocidade2, tempo })
  giraRoda({ roda: roda16, velocidade: velocidade16, tempo })
  giraRoda({ roda: roda24, velocidade: velocidade16, tempo })
  giraRoda({ roda: roda5, velocidade: velocidade5, tempo })
}

// sentido contrário, e velocidade inversa ao número de dentes.
function calculaVelocidadeEngrenada({ velocidade, motora, movida }) {
  return (-velocidade * motora.userData.dentes) / movida.userData.dentes
}

// soma a rotação a fase inicial, para t = 0 ficar como foi montado.
function giraRoda({ roda, velocidade, tempo }) {
  const graus = velocidade * tempo
  roda.rotation.z = roda.userData.fase + (graus * Math.PI) / 180
}

// ----- animação: câmara
/*
 * órbita em torno do eixo vertical do alvo, a altura e distância constantes: da pose inicial ao
 * simetrico em z (o ângulo vai de +a a -a, pelo lado de +x). progresso: 0 no início da órbita, 1 no
 * fim.
 */
function atualizaCamara({ camara, progresso }) {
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

// ----- animação: genebra
/*
 * genebra só se mexe enquanto o pino do braço da roda 5 está dentro do círculo dela: a cada volta
 * do braço avança um quarto de volta, no sentido em que o pino a arrasta. o avanço acompanha o
 * ângulo do pino mas fecha sempre nos 90 graus.
 */
function atualizaGenebra({ genebra, roda5 }) {
  const { raio: raioGenebra, fase } = genebra.userData
  const geometria = calculaGeometria({ genebra, roda5, raioGenebra })

  const psi = calculaAnguloPino({ roda5, rotacao: roda5.rotation.z })
  const psiInicial = calculaAnguloPino({ roda5, rotacao: roda5.userData.fase })

  // conta-se só o avanço desde a fase inicial (t = 0 fica como montado)
  const passos =
    calculaPassos({ psi, geometria }) -
    calculaPassos({ psi: psiInicial, geometria })
  genebra.rotation.z = fase + geometria.sentido * GENEBRA_PASSO_RAD * passos
}

// distância entre eixos, janela do pino dentro da genebra e sentido do avanço
function calculaGeometria({ genebra, roda5, raioGenebra }) {
  const dx = genebra.position.x - roda5.position.x
  const dz = genebra.position.z - roda5.position.z
  const distancia = Math.hypot(dx, dz)
  const raioPino = roda5.userData.braco.raio

  // ângulo do braço quando aponta para o eixo da genebra (o mais perto)
  const psiCentro = Math.atan2(-dz, dx)
  // meia janela: o pino está dentro do círculo da genebra (raio dela)
  const meiaJanela = Math.acos(
    (distancia ** 2 + raioPino ** 2 - raioGenebra ** 2) /
    (2 * distancia * raioPino),
  )

  const geometria = {
    roda5,
    genebra,
    raioPino,
    psiEntrada: psiCentro - meiaJanela,
    janela: 2 * meiaJanela,
  }
  const betaEntrada = calculaAnguloEmTornoDaGenebra({
    geometria,
    psi: geometria.psiEntrada,
  })
  const betaSaida = calculaAnguloEmTornoDaGenebra({
    geometria,
    psi: geometria.psiEntrada + geometria.janela,
  })
  geometria.betaEntrada = betaEntrada
  geometria.varrimento = normalizaAngulo({ angulo: betaSaida - betaEntrada })
  geometria.sentido = Math.sign(geometria.varrimento)
  return geometria
}

// voltas completas mais a fração do passo em curso
function calculaPassos({ psi, geometria }) {
  const volta = 2 * Math.PI
  const desdeEntrada = psi - geometria.psiEntrada
  const voltas = Math.floor(desdeEntrada / volta)
  const dentroDaVolta = desdeEntrada - voltas * volta

  if (dentroDaVolta >= geometria.janela) return voltas + 1

  const beta = calculaAnguloEmTornoDaGenebra({ geometria, psi })
  const fracao =
    normalizaAngulo({ angulo: beta - geometria.betaEntrada }) /
    geometria.varrimento
  return voltas + Math.min(1, Math.max(0, fracao))
}

// ângulo do pino em torno do eixo da roda 5, a uma dada rotação da roda
function calculaAnguloPino({ roda5, rotacao }) {
  return roda5.userData.braco.angulo + rotacao
}

// ângulo do pino em torno do eixo da genebra, na convenção da cena: a direção (cos, -sen) em (x, z)
function calculaAnguloEmTornoDaGenebra({ geometria, psi }) {
  const { roda5, genebra, raioPino } = geometria
  const pinoX = roda5.position.x + raioPino * Math.cos(psi)
  const pinoZ = roda5.position.z - raioPino * Math.sin(psi)
  return Math.atan2(-(pinoZ - genebra.position.z), pinoX - genebra.position.x)
}

function normalizaAngulo({ angulo }) {
  return ((((angulo + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI
}

// ----- animação: bandeira
function atualizaBandeira({ roda }) {
  const rotacaoDaRoda = roda.rotation.z - roda.userData.fase
  roda.userData.bandeira.rotation.z = BANDEIRA_FATOR_RELATIVO_A_RODA * rotacaoDaRoda
}

// ----- animação: nuvens
/*
 * as nuvens andam para a esquerda, sem parar. o three lê a textura em uv * repeat + offset: com
 * offset.x a crescer, cada ponto do ecrã lê uma parte mais à direita da textura, e o conteúdo
 * parece andar para a esquerda. se o uv do plano estivesse invertido, andaria para a direita:
 * troca-se o sinal.
 */

// velocidadeLarguras: larguras do ecrã por segundo
function atualizaNuvens({ textura, tempo, velocidadeLarguras }) {
  textura.offset.x = (velocidadeLarguras * textura.repeat.x * tempo) % 1
}

// ----- animação: luz
/*
 * luz anda por fases (FASES_LUZ): voltas inteiras a partir do centro e a acabar nele,
 * em linha reta e a altura constante. fora das fases fica no centro. o tempo local conta desde o
 * início da fase. limites: { xMin, xMax, zMin, zMax }, os cantos do percurso.
 */
function atualizaLuz({ luz, tempo, limites, fases }) {
  const { luzes, centro } = luz.userData
  const fase = calculaFase({ tempo, fases })
  const seno = fase
    ? Math.sin((2 * Math.PI * (tempo - fase.inicio)) / fase.periodo)
    : 0

  // seno > 0: do centro ao canto mínimo; seno < 0: ao máximo
  const x = seno > 0 ? limites.xMin : limites.xMax
  const z = seno > 0 ? limites.zMin : limites.zMax
  const distancia = Math.abs(seno)

  for (const luzPontual of luzes) {
    luzPontual.position.set(
      centro.x + (x - centro.x) * distancia,
      centro.y,
      centro.z + (z - centro.z) * distancia,
    )
  }
}

// fase em que o tempo cai, ou undefined entre duas
function calculaFase({ tempo, fases }) {
  return fases.find((fase) => tempo >= fase.inicio && tempo < fase.fim)
}

// ----- painelInformativo
//texto "t 0.00 s f 000" no canto de baixo, a esquerda.
function criaPainelInformativo({ fps }) {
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
function atualizaPainelInformativo({ painelInformativo, tempo, fps }) {
  const frame = Math.floor(tempo * fps)
  painelInformativo.textContent = `t ${tempo.toFixed(2)} s f ${String(frame).padStart(3, '0')}`
}

// ----- montagem da cena
const cena = new THREE.Scene()
cena.background = new THREE.Color(COR_FUNDO)

const camara = criaCamara({
  proporcao: PROPORCAO_ECRA,
  fovGraus: CAMARA_FOV_GRAUS,
  posicao: CAMARA_POSICAO,
  alvo: CAMARA_ALVO,
})
const relogio = new THREE.Clock()

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, PIXEL_RATIO_MAXIMO))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
// palco: o painel informativo fica no canto do canvas, não no da janela
const palco = document.createElement('div')
palco.id = 'palco'
const painelInformativo = criaPainelInformativo({ fps: FPS_VIDEO })
palco.append(renderer.domElement, painelInformativo)
document.body.appendChild(palco)
ajustaTamanho()

// ambiente para os metais terem o que refletir
cena.environment = criaAmbiente({ renderer })
cena.environmentIntensity = INTENSIDADE_AMBIENTE_METAIS

const luz = criaLuz({
  cor: LUZ_COR,
  intensidade: LUZ_INTENSIDADE,
  decay: LUZ_DECAY,
  posicao: LUZ_POSICAO,
  corAmbiente: AMBIENTE_COR,
  intensidadeAmbiente: AMBIENTE_INTENSIDADE,
})
cena.add(luz)
cena.add(criaPainel({ renderer }))

cena.add(
  criaParalelepipedo({
    x: 0,
    y: 0, // base
    z: 0,
    largura: LARGURA_TABULEIRO,
    altura: ALTURA_TABULEIRO,
    profundidade: PROFUNDIDADE_TABULEIRO,
    cor: COR_TABULEIRO,
    rugosidade: RUGOSIDADE_TABULEIRO,
  }),
)

const moldura = criaParalelepipedo({
  x: MOLDURA_X,
  y: 0, // base
  z: 0,
  largura: MOLDURA_LARGURA,
  altura: MOLDURA_ALTURA,
  profundidade: MOLDURA_PROFUNDIDADE,
  cor: COR_MOLDURA,
  recebeLuz: MOLDURA_FRACAO_LUZ,
})

const faixa = criaRetangulo({
  x: ECRA_X,
  y: FAIXA_BASE_Y,
  z: 0,
  largura: ECRA_LARGURA,
  altura: FAIXA_ALTURA,
  rotacaoYGraus: 90,
  textura: criaTexturaDegrade({ cores: CORES_FAIXA_ESPETRO }),
})

const texturaNuvens = criaTexturaNuvens({ cores: CORES_NUVENS })
const ecra = criaRetangulo({
  x: ECRA_X,
  y: ECRA_BASE_Y,
  z: 0,
  largura: ECRA_LARGURA,
  altura: ECRA_ALTURA,
  rotacaoYGraus: 90,
  textura: texturaNuvens,
})

cena.add(moldura, faixa, ecra)

const materialPilares = new THREE.MeshLambertMaterial({ color: COR_PILARES })
for (const pilar of PILARES) {
  const poste = criaCilindro({
    x: pilar.x,
    y: 0, // base
    z: pilar.z,
    raio: RAIO_PILARES,
    altura: pilar.altura,
    material: materialPilares,
  })
  poste.castShadow = true
  cena.add(poste)
}

cena.add(criaEsfera({ ...ESFERA, cor: COR_ESFERA }))

const roda1 = criaRoda({
  x: EIXO_RODA_1_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS,
  z: EIXO_RODA_1_Z,
  dentes: RODA_1_DENTES,
  rotacaoYGraus: RODA_1_FASE_GRAUS,
  raio: RODA_1_RAIO,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: COR_MARCA_RODA_1,
  bandeira: true,
})
cena.add(roda1)

const roda2 = criaRoda({
  x: EIXO_RODA_2_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS + RODA_2_ELEVACAO_EXTRA,
  z: EIXO_RODA_2_Z,
  dentes: RODA_2_DENTES,
  rotacaoYGraus: RODA_2_FASE_GRAUS,
  raio: RODA_2_RAIO,
  cor: COR_RODAS_PRATEADAS,
  aco: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: COR_MARCA_RODA_2,
})
cena.add(roda2)

const roda24 = criaRoda({
  x: EIXO_COMPOSTO_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO,
  z: EIXO_COMPOSTO_Z,
  dentes: RODA_24_DENTES,
  rotacaoYGraus: RODA_24_FASE_GRAUS,
  raio: RODA_24_RAIO,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
})
cena.add(roda24)

const roda16 = criaRoda({
  x: EIXO_COMPOSTO_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO + ESPESSURA_RODAS_DENTADAS, // sobre a de 24 dentes
  z: EIXO_COMPOSTO_Z,
  dentes: RODA_16_DENTES,
  rotacaoYGraus: RODA_16_FASE_GRAUS,
  raio: RODA_16_RAIO,
  cor: COR_RODAS_DOURADAS,
  latao: true,
  pontoCor: COR_MARCA_RODA_16,
})
cena.add(roda16)

const roda5 = criaRoda({
  x: EIXO_RODA_5_X,
  y: Y_RODAS_DENTADAS_DE_BAIXO,
  z: EIXO_RODA_5_Z,
  dentes: RODA_5_DENTES,
  rotacaoYGraus: RODA_5_FASE_GRAUS,
  raio: RODA_5_RAIO,
  cor: COR_RODAS_PRATEADAS,
  aco: true,
  espessura: ESPESSURA_RODAS_DENTADAS,
  pontoCor: COR_MARCA_RODA_5,
  braco: {
    raioPino: RAIO_PINO_BRACO,
    alturaFundoPino: Z_BASE_GENEBRA_NA_RODA_5 - PINO_ABAIXO_DA_GENEBRA,
    anguloGraus: (BRACO_DENTES_DA_MARCA * 360) / RODA_5_DENTES,
  },
})
cena.add(roda5)

const genebra = criaGenebra({
  x: EIXO_GENEBRA_X,
  y: Y_RODAS_DENTADAS_DE_CIMA + ESPESSURA_RODAS_DENTADAS + ALTURA_EXTRA_GENEBRA,
  z: EIXO_GENEBRA_Z,
  espessura: ESPESSURA_RODAS_DENTADAS,
  rotacaoYGraus: GENEBRA_FASE_GRAUS,
  cor: COR_RODAS_PRATEADAS,
  pontoCor: COR_MARCA_GENEBRA,
})
cena.add(genebra)

// pilar da genebra: do tabuleiro até a face de baixo da roda
cena.add(
  criaCilindro({
    x: EIXO_GENEBRA_X,
    y: ALTURA_TABULEIRO,
    z: EIXO_GENEBRA_Z,
    raio: PILAR_GENEBRA_RAIO,
    altura:
      Y_RODAS_DENTADAS_DE_CIMA +
      ESPESSURA_RODAS_DENTADAS +
      ALTURA_EXTRA_GENEBRA -
      ALTURA_TABULEIRO,
    material: new THREE.MeshLambertMaterial({ color: COR_PILAR_GENEBRA }),
  }),
)

// desenha sempre num retangulo 16:9, o maior que caiba na janela
function ajustaTamanho() {
  let largura = window.innerWidth
  let altura = largura / PROPORCAO_ECRA

  if (altura > window.innerHeight) {
    altura = window.innerHeight
    largura = altura * PROPORCAO_ECRA
  }

  renderer.setSize(largura, altura)
  // o painel escala com o canvas
  palco.style.fontSize = `${largura * PAINEL_FONTE_FRACAO_LARGURA}px`
}

window.addEventListener('resize', ajustaTamanho)

renderer.setAnimationLoop(() => {
  const tempo = relogio.getElapsedTime() % DURACAO_VIDEO_S
  atualizaPainelInformativo({ painelInformativo, tempo, fps: FPS_VIDEO })
  atualizaCamara({
    camara,
    progresso: Math.min(
      Math.max((tempo - INICIO_CAMARA_S) / DURACAO_CAMARA_S, 0),
      1,
    ),
  })
  atualizaRodas({
    tempo,
    velocidadeRoda1GrausPorSegundo: VELOCIDADE_RODA_1_GRAUS_POR_S,
    roda1,
    roda2,
    roda16,
    roda24,
    roda5,
  })
  // a bandeira e a genebra leem a rotação das rodas: vão depois delas
  atualizaBandeira({ roda: roda1 })
  atualizaGenebra({ genebra, roda5 })
  atualizaNuvens({
    textura: texturaNuvens,
    tempo,
    velocidadeLarguras: VELOCIDADE_NUVENS_LARGURAS_POR_S,
  })
  atualizaLuz({
    luz,
    tempo,
    limites: LIMITES_LUZ,
    fases: FASES_LUZ,
  })
  renderer.render(cena, camara)
})

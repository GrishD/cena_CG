// ===== constantes =====
/*
 * critério: aqui ficam os valores medidos ou observados no vídeo (tempos, velocidades, posições,
 * dentes, raios, fases, cores) e os que se ajustam a olho (luz, materiais). os pormenores internos
 * de construção, que ninguém tem de ajustar (lados do cilindro, resolução e oitavas das texturas,
 * perfil do dente, dimensões do braço e da bandeira), são constantes com nome e comentário, mas
 * ficam no início da secção que as usa, para este bloco se ler de uma vez.
 *
 * unidades: comprimentos em ladrilhos (1 ladrilho = 1 unidade da cena), ângulos em graus, tempos
 * em segundos. cores em hexadecimal. eixos: o monitor olha para +x, o lado comprido do tabuleiro
 * corre em z, y é a vertical.
 */

// tempo
export const DURACAO_VIDEO_S = 30 // o vídeo recomeça ao chegar ao fim
export const FPS_VIDEO = 30
export const INICIO_CAMARA_S = 12.05 // a órbita da câmara
export const DURACAO_CAMARA_S = 12
export const FIM_CAMARA_S = INICIO_CAMARA_S + DURACAO_CAMARA_S

// ecrã e fundo
export const PROPORCAO_ECRA = 16 / 9
export const PIXEL_RATIO_MAXIMO = 2
export const PAINEL_FONTE_FRACAO_LARGURA = 0.0125 // tamanho do texto do painel, em fração da largura
export const COR_FUNDO = 0x202030

// câmara (medida na referência)
export const CAMARA_FOV_GRAUS = 45
export const CAMARA_POSICAO = { x: 13.18, y: 12.42, z: 6.7 }
export const CAMARA_ALVO = { x: -0.77, y: 1.18, z: 0.01 }

// luz: posição em t = 0 (centro medido, x = z medido e z = -x medido)
export const LUZ_POSICAO = { x: 0.44, y: 6, z: 0.42 }
export const LUZ_COR = 0xfff4e0
export const LUZ_INTENSIDADE = 69
export const LUZ_ALCANCE = 30 // a luz esbate-se até 0 a esta distância; a sombra acaba aí também
export const LUZ_DECAY = 1.2 // abaixo do físico (2): com 2 as sombras dos postes quase desapareciam
export const AMBIENTE_COR = 0xe6eeff
export const AMBIENTE_INTENSIDADE = 0.4
export const INTENSIDADE_AMBIENTE_METAIS = 1 // mapa de ambiente que os metais refletem
export const FRACAO_PERCURSO_LUZ = 0.5 // a luz anda entre os cantos do tabuleiro, reduzidos a esta fração
// fases da luz: voltas inteiras de "período" s; entre fases fica no centro
export const FASES_LUZ = [
  { inicio: 0, fim: 12, periodo: 6 },
  {
    inicio: FIM_CAMARA_S,
    fim: DURACAO_VIDEO_S,
    periodo: DURACAO_VIDEO_S - FIM_CAMARA_S, // uma volta só
  },
]

// tabuleiro
export const LADO_CASA = 1 // uma casa do xadrez do chão
export const LARGURA_TABULEIRO = 12.5 * LADO_CASA // em x
export const PROFUNDIDADE_TABULEIRO = 19 * LADO_CASA // em z
export const ALTURA_TABULEIRO = 0.3
export const COR_TABULEIRO = 0x4a3e33
export const RUGOSIDADE_TABULEIRO = 0.75
export const LIMITES_LUZ = {
  xMin: (-LARGURA_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  xMax: (LARGURA_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  zMin: (-PROFUNDIDADE_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
  zMax: (PROFUNDIDADE_TABULEIRO / 2) * FRACAO_PERCURSO_LUZ,
}

// monitor: moldura, faixa do espetro e ecrã
export const MOLDURA_X = -10
export const MOLDURA_LARGURA = 0.3
export const MOLDURA_ALTURA = 5.95 // topo do ecrã (5.7) mais 0.25
export const MOLDURA_PROFUNDIDADE = 8.5 // 7.5 de ecrã e 0.5 de moldura de cada lado
export const COR_MOLDURA = 0x2e2f33
export const MOLDURA_RUGOSIDADE = 0.55 // plástico preto polido: reflete a luz
export const ECRA_X = -9.7
export const ECRA_LARGURA = 7.5
export const ECRA_BASE_Y = 2.26
export const ECRA_ALTURA = 3.44
export const FAIXA_BASE_Y = 0.42 // o topo (1.15) fica 1.1 abaixo do ecrã
export const FAIXA_ALTURA = 0.81
export const CORES_FAIXA_ESPETRO = ['#e4541f', '#e89a20', '#c9c528', '#55cc2a']
export const CORES_NUVENS = ['#e5c78d', '#2a6384', '#f0dba8'] // creme, azul, creme claro
export const VELOCIDADE_NUVENS_LARGURAS_POR_S = 0.0234 // para a esquerda, medida no vídeo

// pilares (a esfera e os pilares são os únicos a projetar sombra)
export const RAIO_PILARES = 0.33
export const COR_PILARES = 0xd9bc95
export const PILARES = [
  { x: -6.5, z: 10, altura: 2.94 }, // esquerda-trás
  { x: -4.5, z: -10.5, altura: 3.35 }, // direita-trás
  { x: 2.4, z: -11.2, altura: 2.38 }, // direita
]

// esfera
export const ESFERA = { x: 1.2, y: 0.1, z: 9.5, raio: 1.25 }
export const COR_ESFERA = 0xf4ebde

// rodas dentadas
export const ELEVACAO_RODAS = 0.1 // acima do topo do tabuleiro
export const ESPESSURA_RODAS_DENTADAS = 0.3
export const COR_RODAS_DOURADAS = 0xd9a94c // roda 1 e as duas compostas
export const COR_RODAS_PRATEADAS = 0xc4c6c7 // rodas 2 e 5 e genebra
export const Y_RODAS_DENTADAS_DE_BAIXO = ALTURA_TABULEIRO + ELEVACAO_RODAS
export const Y_RODAS_DENTADAS_DE_CIMA = ALTURA_TABULEIRO + ELEVACAO_RODAS
export const VELOCIDADE_RODA_1_GRAUS_POR_S = -36 // positivo: anti-horário visto de cima

// eixo, dentes, raio, fase (graus) e cor da marca de cada roda
export const EIXO_RODA_1_X = -1.35
export const EIXO_RODA_1_Z = 4.9
export const RODA_1_DENTES = 20
export const RODA_1_RAIO = 2.6
export const RODA_1_FASE_GRAUS = 90
export const COR_MARCA_RODA_1 = 0x98443e
export const EIXO_RODA_2_X = -3.6
export const EIXO_RODA_2_Z = 1.6
export const RODA_2_DENTES = 12
export const RODA_2_RAIO = 1.69
export const RODA_2_FASE_GRAUS = -32
export const RODA_2_ELEVACAO_EXTRA = 0.02 // um pouco acima das outras
export const COR_MARCA_RODA_2 = 0x4474a7
export const EIXO_COMPOSTO_X = -1.7 // partilhado pelas rodas de 24 e de 16
export const EIXO_COMPOSTO_Z = -1.2
export const RODA_24_DENTES = 24
export const RODA_24_RAIO = 2.978
export const RODA_24_FASE_GRAUS = 22
export const RODA_16_DENTES = 16
export const RODA_16_RAIO = 1.985
export const RODA_16_FASE_GRAUS = 30
export const COR_MARCA_RODA_16 = 0x447d3b
export const EIXO_RODA_5_X = 2.6
export const EIXO_RODA_5_Z = -3.2
export const RODA_5_DENTES = 15
export const RODA_5_RAIO = 2.09
export const RODA_5_FASE_GRAUS = 183
export const COR_MARCA_RODA_5 = 0xb3569c
export const BRACO_DENTES_DA_MARCA = 2.5 // o braço fica num vale entre dentes

/*
 * genebra de 4 ranhuras: só engata bem a r x raiz(2) da roda 5, na linha de um dos eixos da
 * cena, e o pino do braço precisa de saber onde ela está
 */
export const RAIO_PINO_BRACO = 1.84
export const DISTANCIA_GENEBRA = RAIO_PINO_BRACO * Math.SQRT2
export const EIXO_GENEBRA_X = EIXO_RODA_5_X
export const EIXO_GENEBRA_Z = EIXO_RODA_5_Z - DISTANCIA_GENEBRA
export const ALTURA_EXTRA_GENEBRA = 0.4
export const GENEBRA_FASE_GRAUS = 45
export const COR_MARCA_GENEBRA = 0xa37043
export const PINO_ABAIXO_DA_GENEBRA = 0.05
// z da face de baixo da genebra, a partir da base da roda 5
export const Z_BASE_GENEBRA_NA_RODA_5 =
  Y_RODAS_DENTADAS_DE_CIMA +
  ESPESSURA_RODAS_DENTADAS +
  ALTURA_EXTRA_GENEBRA -
  Y_RODAS_DENTADAS_DE_BAIXO
export const PILAR_GENEBRA_RAIO = 0.16 // maior que o furo da roda
export const COR_PILAR_GENEBRA = 0x1a1a1a

// materiais, chão e peças que se ajustam a olho
// luz: sombras
export const LUZ_SOMBRA_RESOLUCAO = 2048

// chão em xadrez (textura)
export const CHAO_TAMANHO = 2000 // lado do chão, em unidades
export const CHAO_CASA = 1 // lado de cada casa do xadrez

// cinzentos da referência, aclarados ~23%
export const CHAO_COR_CASA_CLARA = '#909097'
export const CHAO_COR_CASA_ESCURA = '#75757a'
export const CHAO_COR_LINHA = '#a2a2aa' // separadora, mais clara que as duas casas

export const CHAO_COR_MALHA = '#c0c0c7' // malha: mais clara e grossa que a separadora, mas baca

// tabuleiro e moldura
/*
 * o ambiente da cena (feito para o metal) também ilumina as peças standard: no tabuleiro só pode
 * entrar um pouco.
 */
export const ENV_PARALELEPIPEDO = 0.12

// marcas de cor
// tamanho das marcas de cor, igual em todas as rodas e na genebra
export const MARCA_RAIO = 0.12
export const MARCA_ESPESSURA = 0.06
export const MARCA_FRACAO_LUZ = 0.3 // fração da cor que depende da luz; o resto é emissivo

// rodas dentadas
// altura do dente em unidades (e não em fração do raio): igual em todas as rodas
export const RODA_ALTURA_DENTE = 0.46

// phong das rodas: reflexo fraco e concentrado
export const RODA_BRILHO_COR = 0x2e2e2e
export const RODA_BRILHO = 80

// latão: metal polido, não espelho
export const LATAO_METALICO = 0.85
export const LATAO_RUGOSIDADE = 0.35

// aço/alumínio acetinado: metal de rugosidade média
export const ACO_METALICO = 0.9
export const ACO_RUGOSIDADE = 0.5

// peças do braço: reflexo escuro
export const BRACO_BRILHO_COR = 0x1e1e1e
export const BRACO_BRILHO = 8

// roda de genebra
// um pouco menor (80%) que a roda dentada que o aciona (raio 2.09)
export const GENEBRA_RAIO = 1.672

export const GENEBRA_RANHURAS = 4 // ranhuras radiais, a 90 graus

// ===== fim das constantes =====

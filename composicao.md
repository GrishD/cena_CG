# Composição do código

Instantâneo dos imports e das assinaturas. Refazer quando a estrutura mudar.

## Árvore de dependências

```
cena.js  — só montagem, nenhuma geometria
  |
  +-- three
  |
  +-- solidos/painel.js ......... criaPainel({ renderer })
  |      `-- criaTexturaXadrez({ renderer })          (privada)
  +-- solidos/paralelepipedo.js . criaParalelepipedo({ ... })
  +-- solidos/retangulo.js ...... criaRetangulo({ ... })
  +-- solidos/cilindro.js ....... criaCilindro({ ... })
  +-- solidos/esfera.js ......... criaEsfera({ ... })
  +-- solidos/roda.js ........... criaRoda({ ... })
  |      `-- criaPonto, criaBraco, desenhaPerfilDentado (privadas)
  |      `-- usa solidos/cilindro.js e marca.js
  +-- solidos/genebra.js ........ criaGenebra({ ... })
  |      `-- usa marca.js
  +-- solidos/eixos.js .......... criaEixos({ tamanho })        -> Group
  |      (auxiliar de desenvolvimento: remover antes de entregar)
  |
  +-- camara.js ................. criaCamara({ proporcao })
  +-- luz.js .................... criaLuz()                     -> Group
  |
  +-- animacoes/rodas.js ........ atualizaRodas({ tempo, roda1, ... })
  +-- animacoes/camara.js ....... atualizaCamara({ camara, progresso })
  +-- animacoes/genebra.js ...... atualizaGenebra({ genebra, roda5 })
  +-- animacoes/bandeira.js ..... atualizaBandeira({ roda })
  +-- animacoes/nuvens.js ....... atualizaNuvens({ textura, tempo })
  +-- animacoes/luz.js .......... atualizaLuz({ luz, tempo, limites, fases })
  |
  +-- painelInformativo.js ...... criaPainelInformativo(), atualizaPainelInformativo(...)
  +-- degrade.js ................ criaTexturaDegrade({ cores }) -> Texture
  +-- nuvens.js ................. criaTexturaNuvens({ cores })  -> Texture
  +-- materialAco.js ............ criaMaterialAco({ cor }) -> Material
  `-- marca.js .................. constantes MARCA_RAIO, MARCA_ESPESSURA
```

Em `solidos/` só há sólidos da cena. O que não é objeto (texturas, o painel
informativo em HTML, constantes partilhadas) fica na raiz.
Ligações horizontais: `roda.js` importa `cilindro.js` e `../marca.js`;
`genebra.js` importa `../marca.js`. O resto liga-se pelo `cena.js`:

```
degrade.js / nuvens.js  --(Texture)-->  cena.js  --(textura:)-->  retangulo.js
roda.js  --(userData: dentes, fase)-->  animacoes/rodas.js
```

## Assinaturas

| Módulo | Função | Parâmetros |
|---|---|---|
| `camara.js` | `criaCamara` | `proporcao` |
| `luz.js` | `criaLuz` | — |
| `painel.js` | `criaPainel` | `renderer` |
| `paralelepipedo.js` | `criaParalelepipedo` | `x, y, z, largura, altura, profundidade, cor, recebeLuz = 1, rugosidade` |
| `retangulo.js` | `criaRetangulo` | `x, y, z, largura, altura, cor, textura, rotacaoYGraus = 0` |
| `cilindro.js` | `criaCilindro` | `x, y, z, raio, altura, material` |
| `esfera.js` | `criaEsfera` | `x, y, z, raio` |
| `roda.js` | `criaRoda` | `x, y, z, dentes = 20, raio, espessura = 0.4, cor, pontoCor, braco, bandeira = false, rotacaoYGraus = 0` |
| `genebra.js` | `criaGenebra` | `x, y, z, raio, espessura = 0.3, cor, pontoCor, rotacaoYGraus = 0` |
| `animacoes/rodas.js` | `atualizaRodas` | `tempo, roda1, roda2, roda16, roda24, roda5` |
| `animacoes/camara.js` | `atualizaCamara` | `camara, progresso` |
| `animacoes/genebra.js` | `atualizaGenebra` | `genebra, roda5` |
| `animacoes/bandeira.js` | `atualizaBandeira` | `roda` |
| `animacoes/nuvens.js` | `atualizaNuvens` | `textura, tempo` |
| `animacoes/luz.js` | `atualizaLuz` | `luz, tempo, limites, fases` |
| `painelInformativo.js` (raiz) | `criaPainelInformativo`, `atualizaPainelInformativo` | —, `painelInformativo, tempo` |
| `eixos.js` | `criaEixos` | `tamanho` |
| `degrade.js` | `criaTexturaDegrade` | `cores` (array de CSS) |
| `nuvens.js` | `criaTexturaNuvens` | `cores` (`[creme, azul, creme claro]`) |

## Primitiva e material de cada um

| Módulo | Geometria | Material |
|---|---|---|
| `painel.js` | `PlaneGeometry` | `MeshLambert` + textura xadrez (recebe sombra) |
| `paralelepipedo.js` | `BoxGeometry` | `MeshLambert` por omissao (moldura: parte emissiva, `recebeLuz`); `MeshStandard` com `rugosidade` (tabuleiro, reflete um pouco) |
| `retangulo.js` | `PlaneGeometry` | `MeshBasic`, cor **ou** textura (ecrã e faixa) |
| `cilindro.js` | `CylinderGeometry` | o que vier em `material` (postes, marcas e haste: `MeshLambert`; braco: `MeshPhong`) |
| `esfera.js` | `SphereGeometry` | `MeshPhong`, `shininess` 1500 (ponto de brilho pequeno) |
| `roda.js` | `ExtrudeGeometry` | prateadas (`aco`): `MeshStandard` metalico acetinado (`materialAco.js`); douradas (`latao`): `MeshStandard` metalico; ambos usam o mapa de ambiente da cena; marcadores `MeshLambert` |
| `genebra.js` | `ExtrudeGeometry` | `MeshStandard` metalico acetinado (`materialAco.js`); marcador `MeshLambert` |
| `eixos.js` | `AxesHelper` + `Sprite` | `depthTest: false` |

## Constantes de módulo

| Módulo | Constante | Valor |
|---|---|---|
| `camara.js` | fov | 45° |
| `luz.js` | `AMBIENTE_INTENSIDADE`, `LUZ_ALTURA_U` | 0.3, 4.5 |
| `luz.js` | `LUZ_INTENSIDADE`, `LUZ_DECAY` | 46, 1.2 |
| `luz.js` | `SOMBRA_RESOLUCAO` | 2048 |
| `painel.js` | `TAMANHO` | 2000 |
| `cilindro.js` | `LADOS` | 32 |
| `esfera.js` | `MERIDIANOS`, `PARALELOS` | 16, 12 |
| `roda.js` | `RODA_BRILHO`, `ALTURA_DENTE` | 80, 0.46 |
| `genebra.js` | `RANHURAS`, `FRACAO_FUNDO` | 4, 0.414 |
| `animacoes/rodas.js` | `VELOCIDADE_RODA_1_GRAUS_POR_SEGUNDO` | -30 |
| `painelInformativo.js` (raiz) | `FPS_VIDEO` | 30 |

## Contrato

- Cada `cria<Nome>()` **devolve** o objeto; quem faz `cena.add()` é o `cena.js`.
- Parâmetros sempre num objeto, desestruturado na assinatura.
- Função pública no topo do ficheiro, auxiliares privadas em baixo.
- Quem devolve mais do que uma peça devolve um `THREE.Group` (`luz`, `eixos`).
- A animação não vive nos sólidos: `criaRoda` só guarda `dentes` e `fase` em
  `userData`, e é `atualizaRodas` que muda a rotação, chamada pelo loop do `cena.js`.

## Animação

`atualizaRodas` põe a roda 1 a rodar e deriva as outras pela razão de dentes
(`ω_movida = −ω_motora · N_motora / N_movida`). A de 16 e a de 24 dentes
partilham o eixo e rodam juntas. A Genebra avança um quarto de volta de cada
vez que o pino da roda 5 passa por ela (`animacoes/genebra.js`).

## Pontas soltas

- **O monitor não tem módulo próprio.** É montado no `cena.js` com um
  `criaParalelepipedo` (moldura) e dois `criaRetangulo` (faixa e ecrã). Mover o
  monitor obriga a mexer no `x` em três sítios.
- **Passos dos dentes diferentes** entre rodas que engrenam (ver o cabeçalho do
  `cena.js`): os dentes sobrepõem-se ao rodar.
- **Falta** o bloco de
  constantes numéricas no topo do `cena.js`.

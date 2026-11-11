# Composição do código

Instantâneo dos imports e das assinaturas. Refazer quando a estrutura mudar.

## Árvore de dependências

```
main.js  — só montagem, nenhuma geometria
  |
  +-- three
  |
  +-- objetos/camara.js ......... criaCamara()
  +-- objetos/luz.js ............ criaLuz()                     -> Group
  +-- objetos/painel.js ......... criaPainel({ renderer })
  |      `-- criaTexturaXadrez({ renderer })          (privada)
  +-- objetos/paralelepipedo.js . criaParalelepipedo({ ... })
  +-- objetos/retangulo.js ...... criaRetangulo({ ... })
  +-- objetos/cilindro.js ....... criaCilindro({ ... })
  +-- objetos/esfera.js ......... criaEsfera({ ... })
  +-- objetos/eixos.js .......... criaEixos({ tamanho })        -> Group
  |      `-- criaEtiqueta({ texto, cor, x, y, z })    (privada)
  |
  `-- objetos/degrade.js ........ criaTexturaDegrade({ cores }) -> Texture
```

Sem órfãos: tudo o que existe é importado.

Nenhum módulo de `objetos/` importa outro — são todos folhas independentes.
A única ligação horizontal passa pelo `main.js`:

```
degrade.js  --(Texture)-->  main.js  --(textura:)-->  retangulo.js
```

## Assinaturas

| Módulo | Função | Parâmetros |
|---|---|---|
| `camara.js` | `criaCamara` | — |
| `luz.js` | `criaLuz` | — |
| `painel.js` | `criaPainel` | `renderer` |
| `paralelepipedo.js` | `criaParalelepipedo` | `x, y, z, largura, altura, profundidade, cor` |
| `retangulo.js` | `criaRetangulo` | `x, y, z, largura, altura, cor, textura, rotacaoY = 0` |
| `cilindro.js` | `criaCilindro` | `x, z, raio = 0.5, altura = 8` |
| `esfera.js` | `criaEsfera` | `x, y, z, diametro = 2` |
| `eixos.js` | `criaEixos` | `tamanho` |
| `degrade.js` | `criaTexturaDegrade` | `cores` (array de CSS) |

## Primitiva e material de cada um

| Módulo | Geometria | Material |
|---|---|---|
| `painel.js` | `PlaneGeometry` | `MeshBasic` + textura xadrez |
| `paralelepipedo.js` | `BoxGeometry` | `MeshBasic` cor lisa |
| `retangulo.js` | `PlaneGeometry` | `MeshBasic`, cor **ou** textura |
| `cilindro.js` | `CylinderGeometry` | `MeshBasic` cor fixa |
| `esfera.js` | `SphereGeometry` | `MeshPhong` (único que reage à luz) |
| `eixos.js` | `AxesHelper` + `Sprite` | `depthTest: false` |

## Constantes de módulo

| Módulo | Constante | Valor |
|---|---|---|
| `painel.js` | `TAMANHO`, `CASA` | 32, 1 |
| `cilindro.js` | `LADOS` | 32 |
| `esfera.js` | `MERIDIANOS`, `PARALELOS` | 32, 16 |

## Contrato

- Cada `cria<Nome>()` **devolve** o objeto; quem faz `cena.add()` é o `main.js`.
- Parâmetros sempre num objeto, desestruturado na assinatura.
- Função pública no topo do ficheiro, auxiliares privadas em baixo.
- Quem devolve mais do que uma peça devolve um `THREE.Group` (`luz`, `eixos`).

## Pontas soltas

- **O monitor não tem módulo próprio.** É montado no `main.js` (linhas 28–33) com
  um `criaParalelepipedo` (moldura) e dois `criaRetangulo` (faixa e ecrã). Mover o
  monitor obriga a mexer no `x` em três sítios, e o `-8.84` é derivado à mão do `-9`.
- **O `retangulo.js` passa sempre `{ map: textura, color: cor }`**, com um dos dois
  a `undefined`. Funciona — o three ignora valores `undefined` — mas deixa um aviso
  na consola por cada retângulo criado.

/*
 * junta os módulos num único cena.js clássico (sem import/export), para abrir por file://:
 * - o index.html da raiz serve o dev; o do dist é o mesmo com o cena.js como script clássico;
 * - o `THREE` já é o global do three.min.js, também em desenvolvimento (o index.html carrega-o);
 * - o cabeçalho do cena.js vai para o topo e, logo a seguir, o bloco de constantes (entre os
 *   marcadores do cena.js), que o enunciado pede no início;
 * - depois vêm os módulos por ordem de dependência e, por fim, a montagem da cena (o resto do
 *   cena.js). os módulos importam as constantes do cena.js; ao juntar tudo isso deixa de ser preciso.
 * os nomes são únicos no projeto, por isso não há colisões. os comentários ficam como estão.
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'

const RAIZ = process.cwd()
const SAIDA = join(RAIZ, 'dist')
const ENTRADA = join(RAIZ, 'src', 'cena.js')

const IMPORTS_VARIAS_LINHAS = /^import \{[^}]*\} from '([^']+)'\n?/gm

const modulos = [] // por ordem de dependência
const vistos = new Set()

function importadosDe(caminho, codigo) {
  const destinos = []
  for (const [, destino] of codigo.matchAll(IMPORTS_VARIAS_LINHAS)) {
    if (destino.startsWith('.')) destinos.push(resolve(dirname(caminho), destino))
  }
  return destinos
}

function visita(caminho) {
  if (vistos.has(caminho)) return
  vistos.add(caminho)
  const codigo = readFileSync(caminho, 'utf8')
  for (const destino of importadosDe(caminho, codigo)) visita(destino)
  modulos.push({ caminho, codigo })
}

function limpa(codigo) {
  return codigo
    .replace(IMPORTS_VARIAS_LINHAS, '')
    .replace(/^export (const|function) /gm, '$1 ')
    .trim()
}

visita(ENTRADA)

const entrada = readFileSync(ENTRADA, 'utf8')
const fimCabecalho = entrada.indexOf('*/') + 2
const inicioBloco = entrada.indexOf('// ===== constantes =====')
const fimBloco = entrada.indexOf('// ===== fim das constantes =====') + '// ===== fim das constantes ====='.length

const partes = [
  entrada.slice(0, fimCabecalho),
  limpa(entrada.slice(inicioBloco, fimBloco)), // o bloco de constantes vem primeiro
]
for (const { caminho, codigo } of modulos) {
  if (caminho !== ENTRADA) partes.push(limpa(codigo))
}
partes.push(limpa(entrada.slice(fimCabecalho, inicioBloco) + entrada.slice(fimBloco))) // imports e montagem

rmSync(SAIDA, { recursive: true, force: true })
mkdirSync(SAIDA)
writeFileSync(join(SAIDA, 'cena.js'), partes.join('\n\n') + '\n')
// o index.html de desenvolvimento carrega o cena.js como módulo; na entrega é um script clássico
const html = readFileSync(join(RAIZ, 'index.html'), 'utf8').replace(
  '<script type="module" src="/src/cena.js"></script>',
  '<script src="cena.js"></script>',
)
writeFileSync(join(SAIDA, 'index.html'), html)
copyFileSync(join(RAIZ, 'three.min.js'), join(SAIDA, 'three.min.js'))
execFileSync('zip', ['-q', 'entrega.zip', 'index.html', 'three.min.js', 'cena.js'], { cwd: SAIDA })
console.log('dist/entrega.zip pronto com', modulos.length, 'módulos')

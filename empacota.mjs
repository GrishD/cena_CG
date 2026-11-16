/*
 * junta os módulos num único cena.js clássico (sem import/export), para abrir por file://:
 * - o `three` passa a ser o global THREE, do three.min.js;
 * - o cabeçalho do cena.js vai para o topo e, logo a seguir, o bloco de constantes (entre os
 *   marcadores do constantes.js), que o enunciado pede no início;
 * - depois vêm os módulos por ordem de dependência e, por fim, a montagem da cena.
 * os nomes são únicos no projeto, por isso não há colisões. os comentários ficam como estão.
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'

const RAIZ = process.cwd()
const SAIDA = join(RAIZ, 'dist')
const ENTRADA = join(RAIZ, 'cena.js')
const CONSTANTES = join(RAIZ, 'constantes.js')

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
    .replace(/^import \* as THREE from 'three'\n?/gm, '')
    .replace(/^export (const|function) /gm, '$1 ')
    .trim()
}

visita(CONSTANTES) // o bloco de constantes vem primeiro
visita(ENTRADA)

const entrada = readFileSync(ENTRADA, 'utf8')
const fimCabecalho = entrada.indexOf('*/') + 2
const cabecalho = entrada.slice(0, fimCabecalho)

const partes = [cabecalho]
for (const { caminho, codigo } of modulos) {
  if (caminho === ENTRADA) continue
  partes.push(limpa(codigo))
}
const corpoEntrada = entrada.slice(fimCabecalho)
partes.push(limpa(corpoEntrada))

rmSync(SAIDA, { recursive: true, force: true })
mkdirSync(SAIDA)
writeFileSync(join(SAIDA, 'cena.js'), partes.join('\n\n') + '\n')
copyFileSync(join(RAIZ, 'entrega', 'index.html'), join(SAIDA, 'index.html'))
copyFileSync(join(RAIZ, 'three.min.js'), join(SAIDA, 'three.min.js'))
execFileSync('zip', ['-q', 'entrega.zip', 'index.html', 'three.min.js', 'cena.js'], { cwd: SAIDA })
console.log('dist/entrega.zip pronto com', modulos.length, 'módulos')

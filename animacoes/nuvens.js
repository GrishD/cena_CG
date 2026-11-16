/*
 * as nuvens andam para a esquerda, sem parar. o three lê a textura em uv * repeat + offset: com
 * offset.x a crescer, cada ponto do ecrã lê uma parte mais à direita da textura, e o conteúdo
 * parece andar para a esquerda. se o uv do plano estivesse invertido, andaria para a direita:
 * troca-se o sinal.
 */

// velocidadeLarguras: larguras do ecrã por segundo
export function atualizaNuvens({ textura, tempo, velocidadeLarguras }) {
  textura.offset.x = (velocidadeLarguras * textura.repeat.x * tempo) % 1
}

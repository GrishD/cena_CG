const VELOCIDADE_LARGURAS_POR_SEGUNDO = 0.0234 // medida no video, constante

/*
 * as nuvens andam para a esquerda, sem parar. o three le a textura em uv * repeat + offset: com
 * offset.x a crescer, cada ponto do ecra le uma parte mais a direita da textura, e o conteudo
 * parece andar para a esquerda. se o uv do plano estivesse invertido, andaria para a direita:
 * troca-se o sinal.
 */

export function atualizaNuvens({ textura, tempo }) {
  textura.offset.x =
    (VELOCIDADE_LARGURAS_POR_SEGUNDO * textura.repeat.x * tempo) % 1
}

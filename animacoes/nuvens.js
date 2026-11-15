const VELOCIDADE_LARGURAS_POR_SEGUNDO = 0.0234 // medida no video, constante

// As nuvens do ecra andam de lado, para a esquerda, sem parar (nem durante o
// movimento da camera): o padrao e o mesmo e so muda de posicao.
//
// O three le a textura em uv * repeat + offset. Com offset.x a crescer, o ponto
// do ecra com um dado uv passa a ler uma parte da textura mais para a direita:
// o que la estava aparece a andar para a esquerda. Isto vale enquanto o u do
// plano crescer para a direita vista do espectador, que e o caso do ecra (o
// plano nasce virado a +Z e roda 90 graus, e a camara olha-o de frente). Se o
// plano tivesse o UV invertido, o conteudo andaria para a direita: bastava
// trocar o sinal da velocidade.
//
// O offset sai do tempo decorrido e nao de um incremento por imagem, para a
// velocidade nao depender da frequencia do monitor. O % 1 e a volta da textura
// (RepeatWrapping), por isso nao ha salto. Em t = 0 o deslocamento e 0.
export function atualizaNuvens({ textura, tempo }) {
  textura.offset.x =
    (VELOCIDADE_LARGURAS_POR_SEGUNDO * textura.repeat.x * tempo) % 1
}

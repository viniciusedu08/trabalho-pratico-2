# Histórias de Usuário

Formato: _Como <perfil>, quero <objetivo>, para <benefício>._

## Cliente

- **HU01** — Como cliente, quero me cadastrar no sistema, para poder solicitar aluguéis.
- **HU02** — Como cliente, quero manter meus dados cadastrais (incluindo até três vínculos
  de empregador/rendimento), para que minha análise financeira seja feita com informações
  corretas.
- **HU03** — Como cliente, quero consultar os automóveis disponíveis, para escolher qual
  desejo alugar.
- **HU04** — Como cliente, quero criar um pedido de aluguel informando o automóvel e o
  período, para solicitar o aluguel.
- **HU05** — Como cliente, quero editar ou cancelar meus próprios pedidos enquanto estão
  em análise, para corrigir ou desistir da solicitação.
- **HU06** — Como cliente, quero consultar o status atualizado dos meus pedidos, para
  acompanhar a análise.
- **HU07** — Como cliente, quero que apenas eu tenha acesso aos meus pedidos, para
  preservar minha privacidade.

## Agente (empresa ou banco)

- **HU08** — Como agente, quero me cadastrar identificando meu tipo (empresa ou banco),
  para atuar na análise dos pedidos.
- **HU09** — Como agente, quero consultar os pedidos pendentes, para analisá-los.
- **HU10** — Como agente, quero registrar uma avaliação financeira (parecer e
  justificativa), para aprovar ou reprovar um pedido.
- **HU11** — Como agente, quero que a avaliação registre quem a realizou, para rastrear a
  responsabilidade pela decisão.
- **HU12** — Como agente, quero atualizar o status do pedido conforme a avaliação, para
  refletir a decisão no sistema.
- **HU13** — Como agente do tipo banco, quero conceder um contrato de crédito a um pedido,
  para financiar o aluguel.
- **HU14** — Como agente, quero cadastrar e manter automóveis, para disponibilizá-los no
  catálogo.

## Regras refletidas nas histórias

- Apenas usuários cadastrados usam o sistema (HU01, HU08).
- Cliente só acessa os próprios pedidos (HU05, HU06, HU07).
- Pedido cancelado não pode ser aprovado nem executado.
- Apenas agentes avaliam; a avaliação registra o agente (HU10, HU11).
- Cliente possui no máximo três vínculos (HU02).
- Contrato de crédito só por agente do tipo banco (HU13).

# Diagrama de Casos de Uso

Atores: **Cliente** e **Agente** (empresa ou banco). O acesso exige cadastro prévio.

```mermaid
flowchart LR
    Cliente([Cliente])
    Agente([Agente - empresa/banco])

    subgraph Sistema[Sistema de Aluguel de Automóveis]
        UC1((Cadastrar-se / Autenticar))
        UC2((Gerenciar próprios dados de cliente))
        UC3((Consultar automóveis))
        UC4((Criar pedido de aluguel))
        UC5((Editar/Cancelar próprio pedido))
        UC6((Consultar status dos próprios pedidos))
        UC7((Consultar pedidos pendentes))
        UC8((Registrar avaliação financeira))
        UC9((Atualizar status do pedido))
        UC10((Gerenciar automóveis))
        UC11((Conceder contrato de crédito))
    end

    Cliente --> UC1
    Cliente --> UC2
    Cliente --> UC3
    Cliente --> UC4
    Cliente --> UC5
    Cliente --> UC6

    Agente --> UC1
    Agente --> UC3
    Agente --> UC7
    Agente --> UC8
    Agente --> UC9
    Agente --> UC10
    Agente --> UC11

    UC8 -.->|include| UC9
    UC11 -.->|somente agente do tipo banco| Agente
```

## Observações

- **Conceder contrato de crédito** é restrito ao agente do tipo **banco**.
- **Registrar avaliação financeira** sempre inclui a **atualização de status** do pedido
  (aprovado/reprovado).

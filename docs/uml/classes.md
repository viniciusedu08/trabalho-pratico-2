# Diagrama de Classes (modelo de domínio)

Reflete os modelos Mongoose implementados em `src/models`.

```mermaid
classDiagram
    class Usuario {
        +String email
        +String senhaHash
        +String perfil  // cliente | agente
        +String nome
        +String cpf
        +String rg
        +String endereco
        +String profissao
        +Vinculo[] vinculos  // máx. 3 (cliente)
        +String tipoAgente  // empresa | banco (agente)
        +String razaoSocial
        +String cnpj
        +String enderecoAgente
        +definirSenha(senha)
        +validarSenha(senha)
    }

    class Vinculo {
        +String entidadeEmpregadora
        +Number rendimento
    }

    class Automovel {
        +String marca
        +String modelo
        +Number ano
        +String placa
        +String matricula
        +Proprietario proprietario
    }

    class Proprietario {
        +String tipo  // cliente | empresa | banco
        +ObjectId usuario  // quando cliente
        +String nome       // quando empresa/banco
    }

    class Pedido {
        +ObjectId cliente
        +ObjectId automovel
        +Periodo periodo
        +Date dataCriacao
        +String status
        +ObjectId agente
        +Avaliacao avaliacao
    }

    class Periodo {
        +Date inicio
        +Date fim
    }

    class Avaliacao {
        +ObjectId agente
        +Date data
        +String parecer  // aprovado | reprovado
        +String observacao
    }

    class ContratoCredito {
        +ObjectId pedido
        +ObjectId banco
        +Number valorFinanciado
        +Number prazoMeses
        +String situacao
    }

    Usuario "1" *-- "0..3" Vinculo : vinculos
    Automovel "1" *-- "1" Proprietario : proprietario
    Proprietario ..> Usuario : usuario (quando cliente)
    Pedido "1" --> "1" Usuario : cliente
    Pedido "1" --> "1" Automovel : automovel
    Pedido "0..1" --> "1" Usuario : agente
    Pedido "1" *-- "0..1" Avaliacao : avaliacao
    Avaliacao ..> Usuario : agente
    ContratoCredito "1" --> "1" Pedido : pedido
    ContratoCredito "1" --> "1" Usuario : banco
```

## Status do pedido

`em_analise` → `aprovado` | `reprovado`; `aprovado` → `contrato_em_execucao`;
`cancelado` (pelo cliente, enquanto não estiver em execução).

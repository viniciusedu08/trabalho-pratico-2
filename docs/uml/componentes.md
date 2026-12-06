# Diagrama de Componentes

```mermaid
flowchart LR
    Cliente[Cliente HTTP<br/>Postman / REST Client]
    API[API Express<br/>Node.js]
    Sessao[(Sessão em memória<br/>express-session)]
    Mongo[(MongoDB Atlas<br/>via Mongoose)]

    Cliente -->|HTTP/JSON| API
    API -->|lê/grava| Sessao
    API -->|CRUD / populate| Mongo

    subgraph API_Interna[Componentes internos da API]
        Rotas[Rotas] --> Middleware[Middleware de auth]
        Middleware --> Controllers[Controllers]
        Controllers --> Models[Models Mongoose]
    end
```

## Interfaces expostas (endpoints principais)

- `/api/auth` — registrar, login, logout, eu
- `/api/clientes` — CRUD de clientes
- `/api/agentes` — CRUD de agentes
- `/api/automoveis` — CRUD de automóveis
- `/api/pedidos` — criar/consultar/editar/cancelar, avaliar, executar
- `/api/contratos` — contratos de crédito (agente banco)

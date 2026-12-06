# Diagrama de Pacotes (visão lógica — MVC)

```mermaid
flowchart TD
    subgraph routes[routes - camada de rotas]
        R[authRoutes, clienteRoutes, agenteRoutes,<br/>automovelRoutes, pedidoRoutes, contratoRoutes]
    end
    subgraph middlewares[middlewares]
        MW[auth - autenticação e autorização]
    end
    subgraph controllers[controllers - Controller]
        C[authController, clienteController, agenteController,<br/>automovelController, pedidoController, contratoController]
    end
    subgraph models[models - Model]
        M[Usuario, Automovel, Pedido, ContratoCredito]
    end
    subgraph config[config]
        DB[database - conexão MongoDB]
    end
    subgraph utils[utils]
        U[erro - tratamento padronizado]
    end

    App[app.js - Express + sessão] --> routes
    routes --> middlewares
    routes --> controllers
    controllers --> models
    controllers --> utils
    models --> DB
    App --> config
```

## Mapeamento MVC

- **Model:** `src/models` (schemas Mongoose + regras de dados).
- **Controller:** `src/controllers` (regras de negócio e orquestração).
- **View:** respostas JSON da API REST (consumidas por `requests.http`/Postman ou por um
  front-end). O roteamento fica em `src/routes`.

import express from 'express';
import session from 'express-session';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import authRoutes from './routes/authRoutes.js';
import clienteRoutes from './routes/clienteRoutes.js';
import agenteRoutes from './routes/agenteRoutes.js';
import automovelRoutes from './routes/automovelRoutes.js';
import pedidoRoutes from './routes/pedidoRoutes.js';
import contratoRoutes from './routes/contratoRoutes.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(express.json());

// Sessão para autenticação por cadastro prévio.
app.use(session({
  secret: process.env.SESSION_SECRET || 'troque-este-segredo-em-producao',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 8 } // 8 horas
}));

// Interface web (páginas HTML/CSS/JS) servida de /public.
app.use(express.static(join(__dirname, '..', 'public')));

// Healthcheck da conexão com o MongoDB.
app.get('/api/health', (req, res) => {
  const conectado = mongoose.connection.readyState === 1;
  res.status(conectado ? 200 : 503).json({
    status: conectado ? 'ok' : 'indisponivel',
    mongodb: conectado ? 'conectado' : 'desconectado'
  });
});

// Rotas da aplicação (camada de controladores via MVC).
app.use('/api/auth', authRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/agentes', agenteRoutes);
app.use('/api/automoveis', automovelRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/contratos', contratoRoutes);

// 404 em JSON apenas para rotas de API; demais caminhos caem no estático.
app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada' }));

export default app;

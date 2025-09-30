import express from "express";
import dotenv from "dotenv";
import produtoRoutes from "./routes/produtoRoutes.js";
import clienteRoutes from "./routes/clienteRoutes.js";
import vendaRoutes from "./routes/vendaRoutes.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import formaPagamentoRoutes from "./routes/formaPagamentoRoutes.js";
import crediarioRoutes from './routes/crediarioRoutes.js'; 
import parcelaRoutes from './routes/parcelaRoutes.js';
import despesaRoutes from './routes/despesaRoutes.js'; 
import dashboardRoutes from './routes/dashboardRoutes.js';
// Carrega as variáveis de ambiente do arquivo .env
dotenv.config();

const app = express();

// Middleware para permitir que o Express entenda JSON no corpo das requisições
app.use(express.json());

// Uma rota de teste inicial
app.get("/", (req, res) => {
  res.send("API do PDV está no ar!");
});

// 2. USAR A ROTA DE PRODUTOS
// Todas as rotas definidas em produtoRoutes terão o prefixo /api
app.use("/api", produtoRoutes);
app.use("/api", clienteRoutes);
app.use("/api", vendaRoutes);
app.use("/api", usuarioRoutes);
app.use("/api", formaPagamentoRoutes); 
app.use('/api', crediarioRoutes); 
app.use('/api', parcelaRoutes);
app.use('/api', despesaRoutes);  
app.use('/api', dashboardRoutes); 


const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});

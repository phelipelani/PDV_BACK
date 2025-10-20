// import mysql from 'mysql2/promise';
// import dotenv from 'dotenv';

// dotenv.config();

// // Cria um "pool" de conexões, que é mais eficiente que criar uma nova conexão a cada consulta
// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_DATABASE,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0
// });

// // Exporta o pool para que possa ser usado em outros arquivos
// export default pool;
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
// Importa 'app' do Electron APENAS se estiver no processo principal,
// mas para ler a variável de ambiente, não precisamos dele aqui diretamente.

// --- Define o caminho do banco de dados ---

// __dirname não existe em ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..'); // Raiz do projeto backend

// Verifica se a variável de ambiente foi definida pelo Electron Main Process
const userDataPath = process.env.APP_DATA_PATH;

// Define o caminho final do banco de dados
// Se userDataPath existir (produção/empacotado), usa ele. Senão (dev), usa a raiz do projeto.
const dbDirectory = userDataPath || projectRoot;
const dbPath = path.join(dbDirectory, 'pdv_local.db'); // Nome do arquivo do banco

console.log(`Caminho base para o banco de dados: ${dbDirectory}`);
console.log(`Tentando conectar ao banco de dados em: ${dbPath}`);

// --- Garante que o diretório exista ---
// Isso é crucial quando usamos userDataPath, pois a pasta pode não existir ainda.
if (!fs.existsSync(dbDirectory)) {
  try {
    fs.mkdirSync(dbDirectory, { recursive: true });
    console.log(`Diretório de dados criado em: ${dbDirectory}`);
  } catch (err) {
    console.error(`Erro ao criar diretório ${dbDirectory}:`, err);
    // Considerar abortar a aplicação se não conseguir criar a pasta
    process.exit(1); 
  }
}

// --- Cria (ou abre) a conexão com o banco de dados SQLite ---
let db;
try {
  // verbose: console.log -> útil para debug
  db = new Database(dbPath, { verbose: console.log }); 
} catch (err) {
    console.error(`Falha ao abrir/criar banco de dados em ${dbPath}:`, err);
    // Abortar se não conseguir acessar o banco
    process.exit(1); 
}

// --- Configurações Otimizadas e Foreign Keys ---
try {
    db.pragma('journal_mode = WAL;'); 
    db.pragma('synchronous = NORMAL;'); 
    db.exec('PRAGMA foreign_keys = ON;');
} catch (err) {
    console.error("Erro ao definir PRAGMAs do SQLite:", err);
    // Continuar pode ser arriscado, talvez sair?
    // process.exit(1);
}

// --- Lida com o fechamento adequado da conexão ao sair ---
process.on('exit', () => {
    if (db && db.open) {
        console.log("Fechando conexão com o banco de dados SQLite.");
        db.close();
    }
});
process.on('SIGHUP', () => process.exit(128 + 1));
process.on('SIGINT', () => process.exit(128 + 2));
process.on('SIGTERM', () => process.exit(128 + 15));


// --- Exporta a conexão para ser usada nos models ---
export default db;

console.log(`Banco de dados SQLite conectado com sucesso em: ${dbPath}`);
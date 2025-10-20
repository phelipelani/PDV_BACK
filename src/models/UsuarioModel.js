// import pool from "../config/database.js";
// import bcrypt from "bcrypt";

// const saltRounds = 10;

// const UsuarioModel = {
//   async create(usuarioData) {
//     // --- CORREÇÃO AQUI: Espera 'senha' em vez de 'senha_hash' ---
//     const { nome, login, senha, nivel_acesso } = usuarioData;
    
//     // Usa a variável 'senha' para gerar o hash
//     const senhaHashed = await bcrypt.hash(senha, saltRounds);

//     const sql = 'INSERT INTO usuarios (nome, login, senha_hash, nivel_acesso, status) VALUES (?, ?, ?, ?, ?)';
//     const values = [nome, login, senhaHashed, nivel_acesso, 'Ativo'];

//     try {
//       const [result] = await pool.query(sql, values);
//       return { id: result.insertId, nome, login, nivel_acesso };
//     } catch (error) {
//       console.error("Erro ao criar usuário:", error);
//       throw error;
//     }
//   },

//   async getAll(filtros = {}) {
//     let sql = 'SELECT id, nome, login, nivel_acesso, created_at, status FROM usuarios';
//     const values = [];

//     if (filtros.status && filtros.status !== 'Todos') {
//       sql += ' WHERE status = ?';
//       values.push(filtros.status);
//     } else if (!filtros.status) {
//       sql += " WHERE status = 'Ativo'";
//     }
    
//     const [rows] = await pool.query(sql, values);
//     return rows;
//   },

//   async getById(id) {
//     const sql = 'SELECT id, nome, login, nivel_acesso, created_at, status FROM usuarios WHERE id = ?';
//     const [rows] = await pool.query(sql, [id]);
//     return rows[0];
//   },
  
//   async findByLogin(login) {
//     // Garante que apenas usuários ativos possam fazer login
//     const sql = 'SELECT * FROM usuarios WHERE login = ? AND status = "Ativo"';
//     const [rows] = await pool.query(sql, [login]);
//     return rows[0];
//   },

//   async update(id, data) {
//     delete data.senha; // Garante que a senha não seja atualizada por esta rota
//     const fields = Object.keys(data);
//     if (fields.length === 0) return { affectedRows: 0 };
    
//     const values = Object.values(data);
//     const setClause = fields.map(field => `${field} = ?`).join(', ');
//     const sql = `UPDATE usuarios SET ${setClause} WHERE id = ?`;

//     const [result] = await pool.query(sql, [...values, id]);
//     return result;
//   },

//   async inativar(id) {
//     const sql = 'UPDATE usuarios SET status = "Inativo" WHERE id = ?';
//     const [result] = await pool.query(sql, [id]);
//     return result;
//   },

//   async reativar(id) {
//     const sql = 'UPDATE usuarios SET status = "Ativo" WHERE id = ?';
//     const [result] = await pool.query(sql, [id]);
//     return result;
//   },
//     async resetarSenha(id, novaSenha) {
//     const senhaHashed = await bcrypt.hash(novaSenha, saltRounds);
//     const sql = 'UPDATE usuarios SET senha_hash = ? WHERE id = ?';
//     const [result] = await pool.query(sql, [senhaHashed, id]);
//     return result;
//   },
// };

// export default UsuarioModel;

import db from "../config/database.js"; // Importa a conexão SQLite
import bcrypt from "bcrypt";

const saltRounds = 10; // Mantém bcrypt para hashing

const UsuarioModel = {
  async create(usuarioData) {
    const { nome, login, senha, nivel_acesso } = usuarioData; // Mantém 'senha'
    
    // Gera o hash normalmente
    const senhaHashed = await bcrypt.hash(senha, saltRounds);

    // Ajusta SQL (senha_hash em vez de senha, status padrão)
    // SQLite: CURRENT_TIMESTAMP para data/hora atual
    const sql = `
      INSERT INTO usuarios (nome, login, senha_hash, nivel_acesso, status, data_criacao) 
      VALUES (?, ?, ?, ?, 'Ativo', CURRENT_TIMESTAMP)
    `;
    const values = [nome, login, senhaHashed, nivel_acesso];

    try {
      const stmt = db.prepare(sql);
      const info = stmt.run(values);
      // Retorna dados sem a senha
      return { id: info.lastInsertRowid, nome, login, nivel_acesso, status: 'Ativo' }; 
    } catch (error) {
       // Trata erro de constraint UNIQUE (login duplicado)
       if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
           throw new Error(`Usuário com login "${login}" já existe.`);
       }
      console.error("Erro ao criar usuário:", error);
      throw error;
    }
  },

  async getAll(filtros = {}) {
    // Renomeado created_at para data_criacao se o nome da coluna mudou no schema
    let sql = 'SELECT id, nome, login, nivel_acesso, data_criacao, status FROM usuarios';
    const values = [];

    // Lógica de filtro mantida
    if (filtros.status && filtros.status !== 'Todos') {
      sql += ' WHERE status = ?';
      values.push(filtros.status);
    } else if (!filtros.status || filtros.status !== 'Todos') { // Padrão Ativo
      sql += " WHERE status = 'Ativo'";
    }
    // Se 'Todos', não filtra por status

    sql += ' ORDER BY nome ASC';

    try {
        const stmt = db.prepare(sql);
        const rows = stmt.all(values);
        return rows;
    } catch (error) {
        console.error("Erro ao buscar todos os usuários:", error);
        throw error;
    }
  },

  async getById(id) {
    const sql = 'SELECT id, nome, login, nivel_acesso, data_criacao, status FROM usuarios WHERE id = ?';
    try {
        const stmt = db.prepare(sql);
        const row = stmt.get(id);
        return row;
    } catch (error) {
        console.error("Erro ao buscar usuário por ID:", error);
        throw error;
    }
  },
  
  async findByLogin(login) {
    // Busca por login, mas retorna a senha_hash para verificação no controller/auth
    const sql = 'SELECT * FROM usuarios WHERE login = ? AND status = "Ativo"';
    try {
        const stmt = db.prepare(sql);
        const row = stmt.get(login);
        return row; // Retorna o usuário completo (incluindo senha_hash) ou undefined
    } catch (error) {
        console.error("Erro ao buscar usuário por login:", error);
        throw error;
    }
  },

  async update(id, data) {
    // Remove senha E senha_hash para garantir que não sejam atualizados aqui
    delete data.senha; 
    delete data.senha_hash; 
    
    const fields = Object.keys(data);
    if (fields.length === 0) return { changes: 0 };
    
    const values = Object.values(data);
    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const sql = `UPDATE usuarios SET ${setClause} WHERE id = ?`;

    try {
        const stmt = db.prepare(sql);
        const info = stmt.run([...values, id]);
        return info;
    } catch (error) {
        // Trata erro de constraint UNIQUE (login duplicado ao atualizar)
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' && data.login) {
           throw new Error(`Já existe outro usuário com o login "${data.login}".`);
        }
        console.error("Erro ao atualizar usuário:", error);
        throw error;
    }
  },

  async inativar(id) {
    const sql = 'UPDATE usuarios SET status = "Inativo" WHERE id = ?';
     try {
        const stmt = db.prepare(sql);
        const info = stmt.run(id);
        return info;
    } catch (error) {
        console.error("Erro ao inativar usuário:", error);
        throw error;
    }
  },

  async reativar(id) {
    const sql = 'UPDATE usuarios SET status = "Ativo" WHERE id = ?';
    try {
        const stmt = db.prepare(sql);
        const info = stmt.run(id);
        return info;
    } catch (error) {
        console.error("Erro ao reativar usuário:", error);
        throw error;
    }
  },

  async resetarSenha(id, novaSenha) {
    const senhaHashed = await bcrypt.hash(novaSenha, saltRounds);
    const sql = 'UPDATE usuarios SET senha_hash = ? WHERE id = ?';
    try {
        const stmt = db.prepare(sql);
        const info = stmt.run(senhaHashed, id);
        return info;
    } catch (error) {
        console.error("Erro ao resetar senha:", error);
        throw error;
    }
  },
};

export default UsuarioModel;
// import pool from "../config/database.js";

// const ClienteModel = {
//   async create(clienteData) {
//     const {
//       nome,
//       cpf_cnpj,
//       telefone,
//       email,
//       cep,
//       rua,
//       bairro,
//       cidade,
//       estado,
//       numero,
//       complemento,
//     } = clienteData;
//     const sql = `
//       INSERT INTO clientes (nome, cpf_cnpj, telefone, email, cep, rua, bairro, cidade, estado, numero, complemento) 
//       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
//     `;
//     const values = [
//       nome,
//       cpf_cnpj,
//       telefone,
//       email,
//       cep,
//       rua,
//       bairro,
//       cidade,
//       estado,
//       numero,
//       complemento,
//     ];

//     try {
//       const [result] = await pool.query(sql, values);
//       return { id: result.insertId, ...clienteData };
//     } catch (error) {
//       console.error("Erro ao inserir cliente:", error);
//       throw error;
//     }
//   },

// // Em src/models/ClienteModel.js

//   async getAll(filtros = {}) {
//     let sql = `
//       SELECT
//         c.*,
//         c.status AS status_crediario_depreciado, -- Mantendo compatibilidade, mas o de baixo é melhor
//         c.status_sistema,
//         CASE
//           WHEN EXISTS (
//             SELECT 1 FROM crediario cr JOIN crediario_parcelas cp ON cr.id = cp.crediario_id
//             WHERE cr.cliente_id = c.id AND cp.status = 'Pendente' AND cp.data_vencimento < CURDATE()
//           ) THEN 'Atrasado'
//           WHEN EXISTS (
//             SELECT 1 FROM crediario cr WHERE cr.cliente_id = c.id AND cr.status = 'Aberto'
//           ) THEN 'Em dia'
//           ELSE 'Sem Crediário'
//         END AS status_crediario
//       FROM clientes AS c
//     `;
//     const values = [];

//     if (filtros.status && filtros.status !== 'Todos') {
//       sql += ' WHERE c.status_sistema = ?';
//       values.push(filtros.status);
//     } else if (!filtros.status) {
//       sql += " WHERE c.status_sistema = 'Ativo'";
//     }

//     const [rows] = await pool.query(sql, values);
//     return rows;
//   },

//   async update(id, clienteData) { /* ... (sem alteração) ... */ },

//   // A antiga função 'delete' agora se chama 'inativar'
//   async inativar(id) {
//     const sql = `UPDATE clientes SET status_sistema = 'Inativo' WHERE id = ?`;
//     const [result] = await pool.query(sql, [id]);
//     return result;
//   },

//   // Nova função para reativar
//   async reativar(id) {
//     const sql = `UPDATE clientes SET status_sistema = 'Ativo' WHERE id = ?`;
//     const [result] = await pool.query(sql, [id]);
//     return result;
//   },
  
//   async getById(id) {
//     const sql = "SELECT * FROM clientes WHERE id = ?";
//     try {
//       const [rows] = await pool.query(sql, [id]);
//       return rows[0];
//     } catch (error) {
//       console.error("Erro ao buscar cliente por ID:", error);
//       throw error;
//     }
//   },

//   async update(id, clienteData) {
//     const fields = Object.keys(clienteData);
//     const values = Object.values(clienteData);
//     if (fields.length === 0) return { affectedRows: 0 };

//     const setClause = fields.map((field) => `${field} = ?`).join(", ");
//     const sql = `UPDATE clientes SET ${setClause} WHERE id = ?`;

//     try {
//       const [result] = await pool.query(sql, [...values, id]);
//       return result;
//     } catch (error) {
//       console.error("Erro ao atualizar cliente:", error);
//       throw error;
//     }
//   },

//   async delete(id) {
//     const sql = "DELETE FROM clientes WHERE id = ?";
//     try {
//       const [result] = await pool.query(sql, [id]);
//       return result;
//     } catch (error) {
//       console.error("Erro ao deletar cliente:", error);
//       throw error;
//     }
//   },
// };

// export default ClienteModel;

import db from "../config/database.js"; // Importa a conexão SQLite

const ClienteModel = {
  async create(clienteData) {
    const {
      nome,
      cpf_cnpj,
      telefone,
      email,
      cep,
      rua,
      bairro,
      cidade,
      estado,
      numero,
      complemento,
    } = clienteData;
    // status_sistema padrão é 'Ativo'
    const sql = `
      INSERT INTO clientes (nome, cpf_cnpj, telefone, email, cep, rua, bairro, cidade, estado, numero, complemento, status_sistema, data_criacao) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Ativo', CURRENT_TIMESTAMP)
    `;
    const values = [
      nome,
      cpf_cnpj, // Pode ser nulo/vazio se UNIQUE não for estrito com NULL
      telefone,
      email,
      cep,
      rua,
      bairro,
      cidade,
      estado,
      numero,
      complemento,
    ];

    try {
      const stmt = db.prepare(sql);
      const info = stmt.run(values);
      return { id: info.lastInsertRowid, ...clienteData, status_sistema: 'Ativo' };
    } catch (error) {
      // Trata erro de constraint UNIQUE (CPF/CNPJ duplicado)
       if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' && cpf_cnpj) {
           throw new Error(`Cliente com CPF/CNPJ "${cpf_cnpj}" já existe.`);
       }
      console.error("Erro ao inserir cliente:", error);
      throw error;
    }
  },

  async getAll(filtros = {}) {
    // Adaptação: SQLite usa date('now'), EXISTS funciona
    // Removido status_crediario_depreciado
    let sql = `
      SELECT
        c.*, 
        c.status_sistema,
        CASE
          WHEN EXISTS (
            SELECT 1 FROM crediario cr JOIN crediario_parcelas cp ON cr.id = cp.crediario_id
            WHERE cr.cliente_id = c.id AND cp.status = 'Pendente' AND date(cp.data_vencimento) < date('now')
          ) THEN 'Atrasado'
          WHEN EXISTS (
            SELECT 1 FROM crediario cr WHERE cr.cliente_id = c.id AND cr.status = 'Aberto'
          ) THEN 'Em dia'
          ELSE 'Sem Crediário'
        END AS status_crediario
      FROM clientes AS c
    `;
    const values = [];

    // Lógica de filtro mantida
    if (filtros.status && filtros.status !== 'Todos') {
      sql += ' WHERE c.status_sistema = ?';
      values.push(filtros.status);
    } else if (!filtros.status || filtros.status !== 'Todos') { // Padrão Ativo
      sql += " WHERE c.status_sistema = 'Ativo'";
    }
    // Se 'Todos', não filtra

    sql += ' ORDER BY c.nome ASC';

    try {
        const stmt = db.prepare(sql);
        const rows = stmt.all(values);
        return rows;
    } catch (error) {
        console.error("Erro ao buscar todos os clientes:", error);
        throw error;
    }
  },

  async getById(id) {
    // Busca incluindo o status_crediario calculado
    const sql = `
        SELECT
            c.*, 
            c.status_sistema,
            CASE
              WHEN EXISTS (
                SELECT 1 FROM crediario cr JOIN crediario_parcelas cp ON cr.id = cp.crediario_id
                WHERE cr.cliente_id = c.id AND cp.status = 'Pendente' AND date(cp.data_vencimento) < date('now')
              ) THEN 'Atrasado'
              WHEN EXISTS (
                SELECT 1 FROM crediario cr WHERE cr.cliente_id = c.id AND cr.status = 'Aberto'
              ) THEN 'Em dia'
              ELSE 'Sem Crediário'
            END AS status_crediario
        FROM clientes AS c
        WHERE c.id = ?;
    `;
    try {
      const stmt = db.prepare(sql);
      const row = stmt.get(id);
      return row; // Retorna cliente ou undefined
    } catch (error) {
      console.error("Erro ao buscar cliente por ID:", error);
      throw error;
    }
  },

  async update(id, clienteData) { // Apenas uma função update
    const fields = Object.keys(clienteData);
    const values = Object.values(clienteData);
    if (fields.length === 0) return { changes: 0 };

    const setClause = fields.map((field) => `${field} = ?`).join(", ");
    const sql = `UPDATE clientes SET ${setClause} WHERE id = ?`;

    try {
      const stmt = db.prepare(sql);
      const info = stmt.run([...values, id]);
      return info;
    } catch (error) {
       // Trata erro de constraint UNIQUE (CPF/CNPJ duplicado ao atualizar)
       if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' && clienteData.cpf_cnpj) {
           throw new Error(`Já existe outro cliente com o CPF/CNPJ "${clienteData.cpf_cnpj}".`);
       }
      console.error("Erro ao atualizar cliente:", error);
      throw error;
    }
  },

  async inativar(id) {
    const sql = `UPDATE clientes SET status_sistema = 'Inativo' WHERE id = ?`;
    try {
        const stmt = db.prepare(sql);
        const info = stmt.run(id);
        return info;
    } catch (error) {
        console.error("Erro ao inativar cliente:", error);
        throw error;
    }
  },

  async reativar(id) {
    const sql = `UPDATE clientes SET status_sistema = 'Ativo' WHERE id = ?`;
    try {
        const stmt = db.prepare(sql);
        const info = stmt.run(id);
        return info;
    } catch (error) {
        console.error("Erro ao reativar cliente:", error);
        throw error;
    }
  },

  // Removida a função 'delete' duplicada. A inativação é o padrão agora.
};

export default ClienteModel;
// import pool from "../config/database.js";

// const FormaPagamentoModel = {
// // Em src/models/FormaPagamentoModel.js
//   async create(data) {
//     const { nome, tipo } = data;
//     // Pega a taxa_percentual explicitamente, e se não existir, define como 0.
//     const taxa_percentual = data.taxa_percentual || 0;
    
//     const sql = 'INSERT INTO formas_pagamento (nome, taxa_percentual, tipo) VALUES (?, ?, ?)';
//     const [result] = await pool.query(sql, [nome, taxa_percentual, tipo]);
//     return { id: result.insertId, nome, tipo, taxa_percentual };
//   },

//   async getAll() {
//     const [rows] = await pool.query("SELECT * FROM formas_pagamento");
//     return rows;
//   },
//   async getById(id) {
//     const [rows] = await pool.query(
//       "SELECT * FROM formas_pagamento WHERE id = ?",
//       [id]
//     );
//     return rows[0];
//   },

//   async update(id, data) {
//     const fields = Object.keys(data);
//     const values = Object.values(data);
//     const setClause = fields.map((field) => `${field} = ?`).join(", ");
//     const sql = `UPDATE formas_pagamento SET ${setClause} WHERE id = ?`;
//     const [result] = await pool.query(sql, [...values, id]);
//     return result;
//   },

//   async delete(id) {
//     const [result] = await pool.query(
//       "DELETE FROM formas_pagamento WHERE id = ?",
//       [id]
//     );
//     return result;
//   },
// };

// export default FormaPagamentoModel;

import db from "../config/database.js"; // Importa a conexão SQLite

const FormaPagamentoModel = {
  // Nota: SQLite não tem um 'tipo' padrão claro como ENUM do MySQL.
  // Se 'tipo' for importante, considere validação extra ou usar TEXT.
  async create(data) {
    const { nome, tipo } = data;
    // Pega a taxa_percentual explicitamente, e se não existir, define como 0.
    const taxa_percentual = data.taxa_percentual || 0;
    
    // SQLite usa AUTOINCREMENT em vez de AUTO_INCREMENT implícito
    // O tipo INTEGER PRIMARY KEY geralmente já é autoincrementável
    const sql = 'INSERT INTO formas_pagamento (nome, taxa_percentual, tipo) VALUES (?, ?, ?)';
    
    try {
      // db.prepare cria um statement reutilizável
      // .run() executa INSERT/UPDATE/DELETE e retorna info sobre a execução
      const stmt = db.prepare(sql);
      const info = stmt.run(nome, taxa_percentual, tipo);
      // info.lastInsertRowid contém o ID do registro inserido
      return { id: info.lastInsertRowid, nome, tipo, taxa_percentual };
    } catch (error) {
        // Trata erro de constraint UNIQUE (nome duplicado)
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
           throw new Error(`Forma de pagamento com nome "${nome}" já existe.`);
        }
      console.error("Erro ao criar forma de pagamento:", error);
      throw error; // Propaga outros erros
    }
  },

  async getAll() {
    const sql = "SELECT * FROM formas_pagamento";
    try {
      const stmt = db.prepare(sql);
      // .all() executa SELECT e retorna todos os resultados como um array de objetos
      const rows = stmt.all();
      return rows;
    } catch (error) {
      console.error("Erro ao buscar formas de pagamento:", error);
      throw error;
    }
  },

  async getById(id) {
    const sql = "SELECT * FROM formas_pagamento WHERE id = ?";
    try {
      const stmt = db.prepare(sql);
      // .get() executa SELECT e retorna o primeiro resultado encontrado (ou undefined)
      const row = stmt.get(id);
      return row;
    } catch (error) {
      console.error("Erro ao buscar forma de pagamento por ID:", error);
      throw error;
    }
  },

  async update(id, data) {
    const fields = Object.keys(data);
    const values = Object.values(data);
    
    if (fields.length === 0) return { changes: 0 }; // Retorna 0 mudanças se não há dados

    const setClause = fields.map((field) => `${field} = ?`).join(", ");
    const sql = `UPDATE formas_pagamento SET ${setClause} WHERE id = ?`;

    try {
      const stmt = db.prepare(sql);
      const info = stmt.run([...values, id]);
      // info.changes indica quantas linhas foram afetadas
      return info; 
    } catch (error) {
       // Trata erro de constraint UNIQUE (nome duplicado ao atualizar)
       if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
           // Assume que o campo 'nome' causou o conflito se ele estiver nos dados
           const nomeConflict = data.nome ? ` com nome "${data.nome}"` : '';
           throw new Error(`Já existe outra forma de pagamento${nomeConflict}.`);
        }
      console.error("Erro ao atualizar forma de pagamento:", error);
      throw error;
    }
  },

  async delete(id) {
    const sql = "DELETE FROM formas_pagamento WHERE id = ?";
    try {
      const stmt = db.prepare(sql);
      const info = stmt.run(id);
      return info; // Retorna info sobre a execução (info.changes)
    } catch (error) {
      console.error("Erro ao deletar forma de pagamento:", error);
      throw error;
    }
  },
};

export default FormaPagamentoModel;
// import pool from '../config/database.js';

// const DespesaModel = {
//     async create(data) {
//     // --- CORREÇÃO AQUI ---
//     // Adicionamos valores padrão para os campos opcionais
//     const { descricao, valor, categoria, data_competencia, data_pagamento = null, recorrente = false } = data;
    
//     const sql = `INSERT INTO despesas (descricao, valor, categoria, data_competencia, data_pagamento, recorrente) VALUES (?, ?, ?, ?, ?, ?)`;
//     // Agora os valores estarão corretos, mesmo que não venham da requisição
//     const [result] = await pool.query(sql, [descricao, valor, categoria, data_competencia, data_pagamento, recorrente]);
//     return { id: result.insertId, ...data };
//   },

//   async getAll(filtros = {}) {
//     let sql = 'SELECT * FROM despesas';
//     const conditions = [];
//     const values = [];

//     if (filtros.categoria) {
//       conditions.push('categoria = ?');
//       values.push(filtros.categoria);
//     }
//     if (filtros.data_inicio) {
//       conditions.push('data_competencia >= ?');
//       values.push(filtros.data_inicio);
//     }
//     if (filtros.data_fim) {
//       conditions.push('data_competencia <= ?');
//       values.push(filtros.data_fim);
//     }

//     if (conditions.length > 0) {
//       sql += ' WHERE ' + conditions.join(' AND ');
//     }
//     sql += ' ORDER BY data_competencia DESC';

//     const [rows] = await pool.query(sql, values);
//     return rows;
//   },

//   async getById(id) {
//     const [rows] = await pool.query('SELECT * FROM despesas WHERE id = ?', [id]);
//     return rows[0];
//   },

//   async update(id, data) {
//     const fields = Object.keys(data);
//     const values = Object.values(data);
//     if (fields.length === 0) return { affectedRows: 0 };

//     const setClause = fields.map(field => `${field} = ?`).join(', ');
//     const sql = `UPDATE despesas SET ${setClause} WHERE id = ?`;
//     const [result] = await pool.query(sql, [...values, id]);
//     return result;
//   },

//   async delete(id) {
//     const [result] = await pool.query('DELETE FROM despesas WHERE id = ?', [id]);
//     return result;
//   }
// };

// export default DespesaModel;

import db from '../config/database.js'; // Importa a conexão SQLite

const DespesaModel = {
    async create(data) {
    // Lógica de valores padrão mantida
    const { descricao, valor, categoria, data_competencia, data_pagamento = null, recorrente = false } = data;
    
    // Adaptação SQL (INTEGER PRIMARY KEY AUTOINCREMENT é o padrão)
    const sql = `INSERT INTO despesas (descricao, valor, categoria, data_competencia, data_pagamento, recorrente) VALUES (?, ?, ?, ?, ?, ?)`;
    
    // SQLite geralmente lida bem com booleanos como 0 ou 1
    const recorrenteValue = recorrente ? 1 : 0; 
    
    try {
        const stmt = db.prepare(sql);
        // Garante que data_competencia e data_pagamento estejam em formato YYYY-MM-DD ou YYYY-MM-DD HH:MM:SS
        const info = stmt.run(descricao, valor, categoria, data_competencia, data_pagamento, recorrenteValue);
        return { id: info.lastInsertRowid, ...data, recorrente: !!recorrenteValue }; // Converte de volta para boolean no retorno
    } catch (error) {
        console.error("Erro ao criar despesa:", error);
        throw error;
    }
  },

  async getAll(filtros = {}) {
    let sql = 'SELECT * FROM despesas';
    const conditions = [];
    const values = [];

    // Lógica de filtro funciona, mas comparações de data são mais seguras com date()
    if (filtros.categoria) {
      conditions.push('categoria = ?');
      values.push(filtros.categoria);
    }
    if (filtros.data_inicio) {
      conditions.push('date(data_competencia) >= date(?)'); // Compara como data
      values.push(filtros.data_inicio);
    }
    if (filtros.data_fim) {
      conditions.push('date(data_competencia) <= date(?)'); // Compara como data
      values.push(filtros.data_fim);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY data_competencia DESC'; // Funciona igual

    try {
        const stmt = db.prepare(sql);
        const rows = stmt.all(values);
        // Converte recorrente de 0/1 para boolean ao retornar
        return rows.map(row => ({ ...row, recorrente: !!row.recorrente })); 
    } catch (error) {
        console.error("Erro ao buscar todas as despesas:", error);
        throw error;
    }
  },

  async getById(id) {
    const sql = 'SELECT * FROM despesas WHERE id = ?';
    try {
        const stmt = db.prepare(sql);
        const row = stmt.get(id);
        if (row) {
            row.recorrente = !!row.recorrente; // Converte para boolean
        }
        return row;
    } catch (error) {
        console.error("Erro ao buscar despesa por ID:", error);
        throw error;
    }
  },

  async update(id, data) {
    // Converte boolean para 0/1 antes de salvar
    if (data.hasOwnProperty('recorrente')) {
        data.recorrente = data.recorrente ? 1 : 0;
    }

    const fields = Object.keys(data);
    const values = Object.values(data);
    if (fields.length === 0) return { changes: 0 };

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const sql = `UPDATE despesas SET ${setClause} WHERE id = ?`;

    try {
        const stmt = db.prepare(sql);
        const info = stmt.run([...values, id]);
        return info;
    } catch (error) {
        console.error("Erro ao atualizar despesa:", error);
        throw error;
    }
  },

  async delete(id) {
    const sql = 'DELETE FROM despesas WHERE id = ?';
    try {
        const stmt = db.prepare(sql);
        const info = stmt.run(id);
        return info;
    } catch (error) {
        console.error("Erro ao deletar despesa:", error);
        throw error;
    }
  }
};

export default DespesaModel;
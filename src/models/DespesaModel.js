import pool from '../config/database.js';

const DespesaModel = {
  async create(data) {
    const { descricao, valor, categoria, data_competencia, data_pagamento, recorrente } = data;
    const sql = `INSERT INTO despesas (descricao, valor, categoria, data_competencia, data_pagamento, recorrente) VALUES (?, ?, ?, ?, ?, ?)`;
    const [result] = await pool.query(sql, [descricao, valor, categoria, data_competencia, data_pagamento, recorrente]);
    return { id: result.insertId, ...data };
  },

  async getAll(filtros = {}) {
    let sql = 'SELECT * FROM despesas';
    const conditions = [];
    const values = [];

    if (filtros.categoria) {
      conditions.push('categoria = ?');
      values.push(filtros.categoria);
    }
    if (filtros.data_inicio) {
      conditions.push('data_competencia >= ?');
      values.push(filtros.data_inicio);
    }
    if (filtros.data_fim) {
      conditions.push('data_competencia <= ?');
      values.push(filtros.data_fim);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY data_competencia DESC';

    const [rows] = await pool.query(sql, values);
    return rows;
  },

  async getById(id) {
    const [rows] = await pool.query('SELECT * FROM despesas WHERE id = ?', [id]);
    return rows[0];
  },

  async update(id, data) {
    const fields = Object.keys(data);
    const values = Object.values(data);
    if (fields.length === 0) return { affectedRows: 0 };

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const sql = `UPDATE despesas SET ${setClause} WHERE id = ?`;
    const [result] = await pool.query(sql, [...values, id]);
    return result;
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM despesas WHERE id = ?', [id]);
    return result;
  }
};

export default DespesaModel;
import pool from "../config/database.js";

const FormaPagamentoModel = {
  async create(data) {
    const { nome, taxa_percentual, tipo } = data;
    const sql =
      "INSERT INTO formas_pagamento (nome, taxa_percentual, tipo) VALUES (?, ?, ?)";
    const [result] = await pool.query(sql, [nome, taxa_percentual, tipo]);
    return { id: result.insertId, ...data };
  },

  async getAll() {
    const [rows] = await pool.query("SELECT * FROM formas_pagamento");
    return rows;
  },
  async getById(id) {
    const [rows] = await pool.query(
      "SELECT * FROM formas_pagamento WHERE id = ?",
      [id]
    );
    return rows[0];
  },

  async update(id, data) {
    const fields = Object.keys(data);
    const values = Object.values(data);
    const setClause = fields.map((field) => `${field} = ?`).join(", ");
    const sql = `UPDATE formas_pagamento SET ${setClause} WHERE id = ?`;
    const [result] = await pool.query(sql, [...values, id]);
    return result;
  },

  async delete(id) {
    const [result] = await pool.query(
      "DELETE FROM formas_pagamento WHERE id = ?",
      [id]
    );
    return result;
  },
};

export default FormaPagamentoModel;

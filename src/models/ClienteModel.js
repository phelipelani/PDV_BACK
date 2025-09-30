import pool from '../config/database.js';

const ClienteModel = {
  async create(clienteData) {
    const { nome, cpf_cnpj, telefone, email, cep, rua, bairro, cidade, estado, numero, complemento } = clienteData;
    const sql = `
      INSERT INTO clientes (nome, cpf_cnpj, telefone, email, cep, rua, bairro, cidade, estado, numero, complemento) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [nome, cpf_cnpj, telefone, email, cep, rua, bairro, cidade, estado, numero, complemento];
    
    try {
      const [result] = await pool.query(sql, values);
      return { id: result.insertId, ...clienteData };
    } catch (error) {
      console.error('Erro ao inserir cliente:', error);
      throw error;
    }
  },

  async getAll() {
    const sql = 'SELECT * FROM clientes';
    try {
      const [rows] = await pool.query(sql);
      return rows;
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
      throw error;
    }
  },

  async getById(id) {
    const sql = 'SELECT * FROM clientes WHERE id = ?';
    try {
      const [rows] = await pool.query(sql, [id]);
      return rows[0];
    } catch (error) {
      console.error('Erro ao buscar cliente por ID:', error);
      throw error;
    }
  },

  async update(id, clienteData) {
    const fields = Object.keys(clienteData);
    const values = Object.values(clienteData);
    if (fields.length === 0) return { affectedRows: 0 };

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const sql = `UPDATE clientes SET ${setClause} WHERE id = ?`;

    try {
      const [result] = await pool.query(sql, [...values, id]);
      return result;
    } catch (error) {
      console.error('Erro ao atualizar cliente:', error);
      throw error;
    }
  },

  async delete(id) {
    const sql = 'DELETE FROM clientes WHERE id = ?';
    try {
      const [result] = await pool.query(sql, [id]);
      return result;
    } catch (error) {
      console.error('Erro ao deletar cliente:', error);
      throw error;
    }
  }
};

export default ClienteModel;
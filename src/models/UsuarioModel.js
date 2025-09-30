import pool from "../config/database.js";
import bcrypt from "bcrypt";

const saltRounds = 10; // Fator de "custo" do hash

const UsuarioModel = {
  async create(usuarioData) {
    const { nome, login, senha_hash, nivel_acesso } = usuarioData;
    // Gera o hash da senha antes de salvar
    const senhaHashed = await bcrypt.hash(senha_hash, saltRounds);

    const sql =
      "INSERT INTO usuarios (nome, login, senha_hash, nivel_acesso) VALUES (?, ?, ?, ?)";
    const values = [nome, login, senhaHashed, nivel_acesso];

    try {
      const [result] = await pool.query(sql, values);
      return { id: result.insertId, nome, login, nivel_acesso };
    } catch (error) {
      console.error("Erro ao criar usuário:", error);
      throw error;
    }
  },

  async getAll() {
    // Excluindo a senha da listagem por segurança
    const sql =
      "SELECT id, nome, login, nivel_acesso, created_at FROM usuarios";
    const [rows] = await pool.query(sql);
    return rows;
  },
  async getById(id) {
    // Selecionamos explicitamente os campos para nunca retornar o hash da senha
    const sql =
      "SELECT id, nome, login, nivel_acesso, created_at FROM usuarios WHERE id = ?";
    const [rows] = await pool.query(sql, [id]);
    return rows[0];
  },

  async update(id, data) {
    // Medida de segurança: remove o campo de senha caso ele seja enviado por engano
    delete data.senha_hash;
    delete data.senha;

    const fields = Object.keys(data);
    if (fields.length === 0) return { affectedRows: 0 };

    const values = Object.values(data);
    const setClause = fields.map((field) => `${field} = ?`).join(", ");
    const sql = `UPDATE usuarios SET ${setClause} WHERE id = ?`;

    const [result] = await pool.query(sql, [...values, id]);
    return result;
  },

  async delete(id) {
    const sql = "DELETE FROM usuarios WHERE id = ?";
    const [result] = await pool.query(sql, [id]);
    return result;
  },
  // As funções getById, update e delete seriam muito similares às dos outros models.
  // Em src/models/UsuarioModel.js
async findByLogin(login) {
  // Esta é a única função que busca a senha!
  const sql = 'SELECT * FROM usuarios WHERE login = ?';
  const [rows] = await pool.query(sql, [login]);
  return rows[0];
}
};

export default UsuarioModel;

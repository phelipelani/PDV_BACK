import pool from "../config/database.js";

const ProdutoModel = {
  // Função para criar um novo produto no banco de dados
  async create(produtoData) {
    const {
      nome,
      codigo_barras,
      descricao,
      categoria,
      fornecedor,
      tamanho,
      estoque,
      custo_compra,
      preco_venda,
      data_compra,
    } = produtoData;

    const sql = `
      INSERT INTO produtos 
      (nome, codigo_barras, descricao, categoria, fornecedor, tamanho, estoque, custo_compra, preco_venda, data_compra) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      nome,
      codigo_barras,
      descricao,
      categoria,
      fornecedor,
      tamanho,
      estoque,
      custo_compra,
      preco_venda,
      data_compra,
    ];

    try {
      // Executa a query no banco de dados
      const [result] = await pool.query(sql, values);
      // Retorna o ID do produto inserido junto com os dados originais
      return { id: result.insertId, ...produtoData };
    } catch (error) {
      console.error("Erro ao inserir produto no banco:", error);
      throw error; // Lança o erro para ser tratado pelo Controller
    }
  },

  async getAll() {
    const sql = "SELECT * FROM produtos";
    try {
      const [rows] = await pool.query(sql);
      return rows;
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
      throw error;
    }
  },
  async getById(id) {
    const sql = "SELECT * FROM produtos WHERE id = ?";
    try {
      // Passamos o ID como segundo parâmetro para evitar SQL Injection
      const [rows] = await pool.query(sql, [id]);
      // rows será um array. Se encontrou o produto, terá 1 item. Senão, estará vazio.
      // Retornamos o primeiro (e único) item, ou undefined se não encontrou.
      return rows[0];
    } catch (error) {
      console.error("Erro ao buscar produto por ID:", error);
      throw error;
    }
  },
  async update(id, produtoData) {
    // Pega as chaves do objeto (ex: ['nome', 'preco_venda'])
    const fields = Object.keys(produtoData);
    // Pega os valores do objeto (ex: ['Camiseta Nova', 89.90])
    const values = Object.values(produtoData);

    // Se não há campos para atualizar, não faz nada
    if (fields.length === 0) {
      return { affectedRows: 0 };
    }

    // Monta a parte SET da query dinamicamente
    // Resultado: "nome = ?, preco_venda = ?"
    const setClause = fields.map(field => `${field} = ?`).join(', ');

    const sql = `UPDATE produtos SET ${setClause} WHERE id = ?`;

    try {
      // Adiciona o ID ao final do array de valores para o WHERE
      const [result] = await pool.query(sql, [...values, id]);
      // result.affectedRows dirá se alguma linha foi de fato atualizada
      return result;
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      throw error;
    }
  },
    async delete(id) {
    const sql = 'DELETE FROM produtos WHERE id = ?';
    try {
      const [result] = await pool.query(sql, [id]);
      // Retorna o resultado para que o controller possa verificar affectedRows
      return result;
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      throw error;
    }
  }
};

export default ProdutoModel;

// import pool from "../config/database.js";

// const ProdutoModel = {
//   // Função para criar um novo produto no banco de dados
//   async create(produtoData) {
//     const {
//       nome,
//       codigo_barras,
//       descricao,
//       categoria,
//       fornecedor,
//       tamanho,
//       estoque,
//       custo_compra,
//       preco_venda,
//       data_compra,
//     } = produtoData;

//     const sql = `
//       INSERT INTO produtos 
//       (nome, codigo_barras, descricao, categoria, fornecedor, tamanho, estoque, custo_compra, preco_venda, data_compra) 
//       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
//     `;

//     const values = [
//       nome,
//       codigo_barras,
//       descricao,
//       categoria,
//       fornecedor,
//       tamanho,
//       estoque,
//       custo_compra,
//       preco_venda,
//       data_compra,
//     ];

//     try {
//       // Executa a query no banco de dados
//       const [result] = await pool.query(sql, values);
//       // Retorna o ID do produto inserido junto com os dados originais
//       return { id: result.insertId, ...produtoData };
//     } catch (error) {
//       console.error("Erro ao inserir produto no banco:", error);
//       throw error; // Lança o erro para ser tratado pelo Controller
//     }
//   },

//   async getAll(filtros = {}) {
//     let sql = 'SELECT * FROM produtos';
//     const values = [];

//     // Se um status específico for passado ('Ativo' ou 'Inativo'), filtra por ele.
//     // Se o filtro for 'Todos', não adiciona cláusula WHERE de status.
//     if (filtros.status && filtros.status !== 'Todos') {
//       sql += ' WHERE status = ?';
//       values.push(filtros.status);
//     } else if (!filtros.status) {
//       // COMPORTAMENTO PADRÃO: Se nenhum filtro for passado, mostra apenas os ativos.
//       sql += " WHERE status = 'Ativo'";
//     }
    
//     // Se o filtro for 'Todos', o 'WHERE' não é adicionado e a query busca tudo.

//     const [rows] = await pool.query(sql, values);
//     return rows;
//   },
//   async getById(id) {
//        const sql = "SELECT * FROM produtos WHERE id = ? AND status = 'Ativo'";
//     try {
//       // Passamos o ID como segundo parâmetro para evitar SQL Injection
//       const [rows] = await pool.query(sql, [id]);
//       // rows será um array. Se encontrou o produto, terá 1 item. Senão, estará vazio.
//       // Retornamos o primeiro (e único) item, ou undefined se não encontrou.
//       return rows[0];
//     } catch (error) {
//       console.error("Erro ao buscar produto por ID:", error);
//       throw error;
//     }
//   },
//   async update(id, produtoData) {
//     // Pega as chaves do objeto (ex: ['nome', 'preco_venda'])
//     const fields = Object.keys(produtoData);
//     // Pega os valores do objeto (ex: ['Camiseta Nova', 89.90])
//     const values = Object.values(produtoData);

//     // Se não há campos para atualizar, não faz nada
//     if (fields.length === 0) {
//       return { affectedRows: 0 };
//     }

//     // Monta a parte SET da query dinamicamente
//     // Resultado: "nome = ?, preco_venda = ?"
//     const setClause = fields.map(field => `${field} = ?`).join(', ');

//     const sql = `UPDATE produtos SET ${setClause} WHERE id = ?`;

//     try {
//       // Adiciona o ID ao final do array de valores para o WHERE
//       const [result] = await pool.query(sql, [...values, id]);
//       // result.affectedRows dirá se alguma linha foi de fato atualizada
//       return result;
//     } catch (error) {
//       console.error('Erro ao atualizar produto:', error);
//       throw error;
//     }
//   },
//   async inativar(id) {
//     const sql = `UPDATE produtos SET status = 'Inativo' WHERE id = ?`;
//     const [result] = await pool.query(sql, [id]);
//     return result;
//   },
//    async reativar(id) {
//     const sql = `UPDATE produtos SET status = 'Ativo' WHERE id = ?`;
//     const [result] = await pool.query(sql, [id]);
//     return result;
//   },
// };

// export default ProdutoModel;

import db from "../config/database.js"; // Importa a conexão SQLite

const ProdutoModel = {
  // Função para criar um novo produto no banco de dados
  async create(produtoData) {
    const {
      nome,
      codigo_barras,
      descricao,
      categoria,
      fornecedor,
      tamanho, // Campo tamanho está aqui, mas não é NOT NULL no SQL abaixo
      estoque,
      custo_compra,
      preco_venda,
      data_compra, // Certifique-se que o formato da data é compatível com SQLite (YYYY-MM-DD HH:MM:SS)
    } = produtoData;

    // Ajuste SQL para SQLite (sem necessidade de especificar AUTOINCREMENT se for INTEGER PRIMARY KEY)
    // Se codigo_barras pode ser nulo, remova UNIQUE ou ajuste a lógica
    const sql = `
      INSERT INTO produtos 
      (nome, codigo_barras, descricao, categoria, fornecedor, tamanho, estoque, custo_compra, preco_venda, data_compra, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Ativo') 
    `;

    const values = [
      nome,
      codigo_barras, // Se for nulo e UNIQUE, pode dar erro. Considere guardar string vazia '' ou NULL.
      descricao,
      categoria,
      fornecedor,
      tamanho,
      estoque,
      custo_compra,
      preco_venda,
      data_compra, // Verificar formato da data
    ];

    try {
      const stmt = db.prepare(sql);
      const info = stmt.run(values);
      return { id: info.lastInsertRowid, ...produtoData, status: 'Ativo' };
    } catch (error) {
       // Trata erro de constraint UNIQUE (código de barras duplicado)
       if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' && codigo_barras) {
           throw new Error(`Produto com código de barras "${codigo_barras}" já existe.`);
       }
      console.error("Erro ao inserir produto no banco:", error);
      throw error; // Lança o erro para ser tratado pelo Controller
    }
  },

  async getAll(filtros = {}) {
    let sql = 'SELECT * FROM produtos';
    const values = [];

    // Lógica de filtro mantida, funciona igual em SQLite
    if (filtros.status && filtros.status !== 'Todos') {
      sql += ' WHERE status = ?';
      values.push(filtros.status);
    } else if (!filtros.status || filtros.status !== 'Todos') { // Padrão é Ativo se status não for 'Todos'
      sql += " WHERE status = 'Ativo'";
    }
    // Se filtros.status for 'Todos', não adiciona WHERE

    sql += ' ORDER BY nome ASC'; // Adiciona ordenação padrão

    try {
        const stmt = db.prepare(sql);
        const rows = stmt.all(values); // Passa os valores (pode ser array vazio)
        return rows;
    } catch (error) {
        console.error("Erro ao buscar todos os produtos:", error);
        throw error;
    }
  },

  async getById(id) {
       // Busca mesmo se inativo, o controller decide o que fazer
       const sql = "SELECT * FROM produtos WHERE id = ?"; 
    try {
      const stmt = db.prepare(sql);
      const row = stmt.get(id);
      return row; // Retorna o produto ou undefined
    } catch (error) {
      console.error("Erro ao buscar produto por ID:", error);
      throw error;
    }
  },

  async update(id, produtoData) {
    const fields = Object.keys(produtoData);
    const values = Object.values(produtoData);

    if (fields.length === 0) {
      return { changes: 0 };
    }

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const sql = `UPDATE produtos SET ${setClause} WHERE id = ?`;

    try {
      const stmt = db.prepare(sql);
      const info = stmt.run([...values, id]);
      return info; // Retorna { changes: número de linhas afetadas }
    } catch (error) {
      // Trata erro de constraint UNIQUE (código de barras duplicado ao atualizar)
       if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' && produtoData.codigo_barras) {
           throw new Error(`Já existe outro produto com o código de barras "${produtoData.codigo_barras}".`);
       }
      console.error('Erro ao atualizar produto:', error);
      throw error;
    }
  },

  async inativar(id) {
    const sql = `UPDATE produtos SET status = 'Inativo' WHERE id = ?`;
    try {
        const stmt = db.prepare(sql);
        const info = stmt.run(id);
        return info;
    } catch (error) {
        console.error('Erro ao inativar produto:', error);
        throw error;
    }
  },

   async reativar(id) {
    const sql = `UPDATE produtos SET status = 'Ativo' WHERE id = ?`;
     try {
        const stmt = db.prepare(sql);
        const info = stmt.run(id);
        return info;
    } catch (error) {
        console.error('Erro ao reativar produto:', error);
        throw error;
    }
  },
};

export default ProdutoModel;
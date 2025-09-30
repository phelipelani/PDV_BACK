import pool from "../config/database.js";

const VendaModel = {
  // Substitua novamente a função create por esta versão final e completa
  async create(vendaData) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { cliente_id, usuario_id, forma_pagamento_id, valor_bruto, desconto, valor_taxa, valor_liquido, itens, numero_parcelas = 1 } = vendaData;

        const vendaSql = `INSERT INTO vendas (cliente_id, usuario_id, forma_pagamento_id, valor_bruto, desconto, valor_taxa, valor_liquido) VALUES (?, ?, ?, ?, ?, ?, ?)`;
        const [vendaResult] = await connection.query(vendaSql, [cliente_id, usuario_id, forma_pagamento_id, valor_bruto, desconto, valor_taxa, valor_liquido]);
        const vendaId = vendaResult.insertId;

        for (const item of itens) {
            const itemSql = 'INSERT INTO venda_itens (venda_id, produto_id, quantidade, preco_unitario, custo_unitario) VALUES (?, ?, ?, ?, ?)';
            await connection.query(itemSql, [vendaId, item.produto_id, item.quantidade, item.preco_unitario, item.custo_unitario]);
            
            const estoqueSql = 'UPDATE produtos SET estoque = estoque - ? WHERE id = ?';
            await connection.query(estoqueSql, [item.quantidade, item.produto_id]);
        }

        const [formaPagamentoRows] = await connection.query('SELECT nome FROM formas_pagamento WHERE id = ?', [forma_pagamento_id]);
        const nomeOriginal = formaPagamentoRows[0]?.nome || '';
        const nomeNormalizado = nomeOriginal.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        
        if (nomeNormalizado.includes('crediario') || nomeNormalizado.includes('fiado')) {
            const crediarioSql = 'INSERT INTO crediario (venda_id, cliente_id, valor_total, status) VALUES (?, ?, ?, ?)';
            const [crediarioResult] = await connection.query(crediarioSql, [vendaId, cliente_id, valor_liquido, 'Aberto']);
            const crediarioId = crediarioResult.insertId;

            const valorParcela = (valor_liquido / numero_parcelas).toFixed(2);
            for (let i = 1; i <= numero_parcelas; i++) {
                const dataVencimento = new Date();
                dataVencimento.setMonth(dataVencimento.getMonth() + i); 

                const parcelaSql = 'INSERT INTO crediario_parcelas (crediario_id, numero_parcela, valor_parcela, data_vencimento) VALUES (?, ?, ?, ?)';
                await connection.query(parcelaSql, [crediarioId, i, valorParcela, dataVencimento]);
            }
        }
        
        await connection.commit();
        return { id: vendaId };

    } catch (error) {
        await connection.rollback();
        console.error('Erro ao criar venda com parcelamento:', error);
        throw error;
    } finally {
        connection.release();
    }
},
  async getAll() {
    // Esta query junta 'vendas' com 'clientes', 'usuarios' e 'formas_pagamento'
    // para trazer os nomes em vez de apenas os IDs.
    const sql = `
      SELECT
        v.id,
        v.data_venda,
        v.valor_liquido,
        v.status,
        c.nome AS cliente_nome,
        u.nome AS usuario_nome,
        fp.nome AS forma_pagamento_nome
      FROM vendas AS v
      JOIN clientes AS c ON v.cliente_id = c.id
      JOIN usuarios AS u ON v.usuario_id = u.id
      JOIN formas_pagamento AS fp ON v.forma_pagamento_id = fp.id
      ORDER BY v.data_venda DESC;
    `;
    try {
      const [rows] = await pool.query(sql);
      return rows;
    } catch (error) {
      console.error("Erro ao buscar vendas:", error);
      throw error;
    }
  },

  // ---- NOVA FUNÇÃO ----
  async getById(id) {
    // Usaremos duas queries para montar um objeto de resposta completo.
    // Query 1: Pega os dados principais da venda.
    const vendaSql = `
      SELECT
        v.id, v.data_venda, v.valor_bruto, v.desconto, v.valor_taxa, v.valor_liquido, v.status,
        c.nome AS cliente_nome, c.cpf_cnpj,
        u.nome AS usuario_nome,
        fp.nome AS forma_pagamento_nome
        FROM vendas AS v
        JOIN clientes AS c ON v.cliente_id = c.id
        JOIN usuarios AS u ON v.usuario_id = u.id
        JOIN formas_pagamento AS fp ON v.forma_pagamento_id = fp.id
        WHERE v.id = ?;
    `;
    try {
      const [vendaRows] = await pool.query(vendaSql, [id]);
      if (vendaRows.length === 0) {
        return null; // Venda não encontrada
      }
      const venda = vendaRows[0];

      // Query 2: Pega os itens associados a essa venda.
      const itensSql = `
        SELECT
          vi.quantidade,
          vi.preco_unitario,
          p.nome AS produto_nome,
          p.codigo_barras
        FROM venda_itens AS vi
        JOIN produtos AS p ON vi.produto_id = p.id
        WHERE vi.venda_id = ?;
      `;
      const [itensRows] = await pool.query(itensSql, [id]);

      // Adiciona a lista de itens ao objeto da venda
      venda.itens = itensRows;

      return venda;
    } catch (error) {
      console.error("Erro ao buscar venda por ID:", error);
      throw error;
    }
  },
  async cancelar(vendaId) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Verifica se a venda existe e não está já cancelada
      const [vendaRows] = await connection.query(
        "SELECT * FROM vendas WHERE id = ?",
        [vendaId]
      );
      if (vendaRows.length === 0) {
        throw new Error("Venda não encontrada");
      }
      if (vendaRows[0].status === "Cancelada") {
        throw new Error("Esta venda já foi cancelada");
      }

      // 2. Pega os itens da venda para saber o que devolver ao estoque
      const [itens] = await connection.query(
        "SELECT produto_id, quantidade FROM venda_itens WHERE venda_id = ?",
        [vendaId]
      );

      // 3. Devolve cada item ao estoque
      for (const item of itens) {
        const estornoSql =
          "UPDATE produtos SET estoque = estoque + ? WHERE id = ?";
        await connection.query(estornoSql, [item.quantidade, item.produto_id]);
      }

      // 4. Atualiza o status da venda para 'Cancelada'
      await connection.query(
        "UPDATE vendas SET status = 'Cancelada' WHERE id = ?",
        [vendaId]
      );

      // 5. Se houver um crediário associado, também o cancela
      await connection.query(
        "UPDATE crediario SET status = 'Cancelado' WHERE venda_id = ?",
        [vendaId]
      );

      // 6. Se tudo deu certo, confirma as alterações
      await connection.commit();
      return { message: "Venda cancelada e estoque estornado com sucesso." };
    } catch (error) {
      await connection.rollback(); // Desfaz tudo em caso de erro
      console.error("Erro ao cancelar venda:", error);
      throw error; // Propaga o erro para o controller
    } finally {
      connection.release(); // Libera a conexão
    }
  },
};

export default VendaModel;

// import pool from "../config/database.js";

// const VendaModel = {
//   // Substitua novamente a função create por esta versão final e completa
//   // Em src/models/VendaModel.js

//   // Substitua a função create inteira por esta:
//   async create(vendaData) {
//     const connection = await pool.getConnection();
//     try {
//       await connection.beginTransaction();
//       const {
//         cliente_id,
//         usuario_id,
//         valor_bruto,
//         desconto,
//         valor_taxa,
//         valor_liquido,
//         itens,
//         pagamentos,
//       } = vendaData;

//       // Inserir na tabela 'vendas'
//       const vendaSql = `
//         INSERT INTO vendas (cliente_id, usuario_id, valor_bruto, desconto, valor_taxa, valor_liquido, status) 
//         VALUES (?, ?, ?, ?, ?, ?, 'Concluída')
//       `;
//       const [vendaResult] = await connection.query(vendaSql, [
//         cliente_id,
//         usuario_id,
//         valor_bruto,
//         desconto,
//         valor_taxa,
//         valor_liquido,
//       ]);
//       const vendaId = vendaResult.insertId;

//       // Inserir itens e validar estoque
//       for (const item of itens) {
//         // --- VALIDAÇÃO DE ESTOQUE ---
//         // 1. Busca o produto e bloqueia a linha para a transação (FOR UPDATE)
//         const [produtoRows] = await connection.query(
//           "SELECT nome, estoque FROM produtos WHERE id = ? FOR UPDATE",
//           [item.produto_id]
//         );
//         if (produtoRows.length === 0) {
//           throw new Error(`Produto com ID ${item.produto_id} não encontrado.`);
//         }
//         const produtoAtual = produtoRows[0];

//         // 2. Verifica se há estoque suficiente
//         if (produtoAtual.estoque < item.quantidade) {
//           // Se não houver, lança um erro específico que vai parar tudo
//           throw new Error(
//             `Estoque insuficiente para o produto: "${produtoAtual.nome}" (Disponível: ${produtoAtual.estoque})`
//           );
//         }

//         // 3. Se passou na verificação, continua com as operações normais
//         const itemSql =
//           "INSERT INTO venda_itens (venda_id, produto_id, quantidade, preco_unitario, custo_unitario) VALUES (?, ?, ?, ?, ?)";
//         await connection.query(itemSql, [
//           vendaId,
//           item.produto_id,
//           item.quantidade,
//           item.preco_unitario,
//           item.custo_unitario,
//         ]);

//         const estoqueSql =
//           "UPDATE produtos SET estoque = estoque - ? WHERE id = ?";
//         await connection.query(estoqueSql, [item.quantidade, item.produto_id]);
//       }

//       // Inserir cada pagamento na nova tabela 'venda_pagamentos'
//       for (const pagamento of pagamentos) {
//         const pagamentoSql =
//           "INSERT INTO venda_pagamentos (venda_id, forma_pagamento_id, valor, numero_parcelas) VALUES (?, ?, ?, ?)";
//         await connection.query(pagamentoSql, [
//           vendaId,
//           pagamento.forma_pagamento_id,
//           pagamento.valor,
//           pagamento.numero_parcelas || 1,
//         ]);

//         const [formaPagamentoRows] = await connection.query(
//           "SELECT nome FROM formas_pagamento WHERE id = ?",
//           [pagamento.forma_pagamento_id]
//         );
//         const nomeNormalizado =
//           formaPagamentoRows[0]?.nome
//             .normalize("NFD")
//             .replace(/[\u0300-\u036f]/g, "")
//             .toLowerCase() || "";

//         if (
//           nomeNormalizado.includes("crediario") ||
//           nomeNormalizado.includes("fiado")
//         ) {
//           const crediarioSql =
//             "INSERT INTO crediario (venda_id, cliente_id, valor_total, status) VALUES (?, ?, ?, ?)";
//           const [crediarioResult] = await connection.query(crediarioSql, [
//             vendaId,
//             cliente_id,
//             pagamento.valor,
//             "Aberto",
//           ]);
//           const crediarioId = crediarioResult.insertId;
//           const numero_parcelas = pagamento.numero_parcelas || 1;
//           const valorParcela = (pagamento.valor / numero_parcelas).toFixed(2);
//           for (let i = 1; i <= numero_parcelas; i++) {
//             const dataVencimento = new Date();
//             dataVencimento.setMonth(dataVencimento.getMonth() + i);
//             const parcelaSql =
//               "INSERT INTO crediario_parcelas (crediario_id, numero_parcela, valor_parcela, data_vencimento) VALUES (?, ?, ?, ?)";
//             await connection.query(parcelaSql, [
//               crediarioId,
//               i,
//               valorParcela,
//               dataVencimento,
//             ]);
//           }
//         }
//       }

//       await connection.commit();
//       return { id: vendaId };
//     } catch (error) {
//       await connection.rollback();
//       // Propaga o erro (incluindo o nosso erro customizado de estoque) para o Controller
//       throw error;
//     } finally {
//       connection.release();
//     }
//   },

//   // ... (O restante das funções do VendaModel.js, como getAll, getById, cancelar, etc.)
//   // O código abaixo não foi alterado, mas está incluído para garantir que o arquivo esteja completo.

//   async getAll(filtros = {}) {
//     const baseSql = `
//       SELECT
//         v.id,
//         v.data_venda,
//         v.valor_liquido,
//         v.status,
//         c.nome AS cliente_nome,
//         u.nome AS usuario_nome,
//         -- A MÁGICA ESTÁ AQUI: Juntamos os nomes de todos os pagamentos em um único campo
//         GROUP_CONCAT(fp.nome SEPARATOR ', ') AS formas_pagamento
//       FROM vendas AS v
//       JOIN clientes AS c ON v.cliente_id = c.id
//       JOIN usuarios AS u ON v.usuario_id = u.id
//       -- Agora fazemos o JOIN através da nova tabela venda_pagamentos
//       JOIN venda_pagamentos AS vp ON v.id = vp.venda_id
//       JOIN formas_pagamento AS fp ON vp.forma_pagamento_id = fp.id
//     `;

//     const conditions = [];
//     const values = [];

//     // Lógica de filtro por data (inalterada)
//     if (filtros.data_inicio) {
//       conditions.push("v.data_venda >= ?");
//       values.push(`${filtros.data_inicio} 00:00:00`);
//     }
//     if (filtros.data_fim) {
//       conditions.push("v.data_venda <= ?");
//       values.push(`${filtros.data_fim} 23:59:59`);
//     }

//     let sql = baseSql;
//     if (conditions.length > 0) {
//       sql += " WHERE " + conditions.join(" AND ");
//     }

//     // Como estamos usando GROUP_CONCAT, precisamos agrupar os resultados por venda
//     sql += " GROUP BY v.id ORDER BY v.data_venda DESC;";

//     try {
//       const [rows] = await pool.query(sql, values);
//       return rows;
//     } catch (error) {
//       console.error("Erro ao buscar vendas com filtros:", error);
//       throw error;
//     }
//   },
//   async getById(id) {
//     // Query 1: Pega os dados principais da venda, agora com a lógica correta
//     const vendaSql = `
//       SELECT
//         v.id, v.data_venda, v.valor_bruto, v.desconto, v.valor_taxa, v.valor_liquido, v.status,
//         c.nome AS cliente_nome, c.cpf_cnpj,
//         u.nome AS usuario_nome,
//         GROUP_CONCAT(fp.nome SEPARATOR ', ') AS formas_pagamento
//       FROM vendas AS v
//       JOIN clientes AS c ON v.cliente_id = c.id
//       JOIN usuarios AS u ON v.usuario_id = u.id
//       JOIN venda_pagamentos AS vp ON v.id = vp.venda_id
//       JOIN formas_pagamento AS fp ON vp.forma_pagamento_id = fp.id
//       WHERE v.id = ?
//       GROUP BY v.id;
//     `;
//     try {
//       const [vendaRows] = await pool.query(vendaSql, [id]);
//       if (vendaRows.length === 0) {
//         return null;
//       }
//       const venda = vendaRows[0];

//       // Query 2: Pega os itens associados (esta já estava correta)
//       const itensSql = `
//         SELECT
//           vi.quantidade, vi.preco_unitario, vi.custo_unitario, -- ADICIONE custo_unitario AQUI
//           p.nome AS produto_nome, p.codigo_barras
//         FROM venda_itens AS vi
//         JOIN produtos AS p ON vi.produto_id = p.id
//         WHERE vi.venda_id = ?;
//       `;
//       const [itensRows] = await pool.query(itensSql, [id]);

//       venda.itens = itensRows;

//       return venda;
//     } catch (error) {
//       console.error("Erro ao buscar venda por ID:", error);
//       throw error;
//     }
//   },
//   async cancelar(vendaId) {
//     const connection = await pool.getConnection();
//     try {
//       await connection.beginTransaction();

//       // 1. Verifica se a venda existe e não está já cancelada
//       const [vendaRows] = await connection.query(
//         "SELECT * FROM vendas WHERE id = ?",
//         [vendaId]
//       );
//       if (vendaRows.length === 0) {
//         throw new Error("Venda não encontrada");
//       }
//       if (vendaRows[0].status === "Cancelada") {
//         throw new Error("Esta venda já foi cancelada");
//       }

//       // 2. Pega os itens da venda para saber o que devolver ao estoque
//       const [itens] = await connection.query(
//         "SELECT produto_id, quantidade FROM venda_itens WHERE venda_id = ?",
//         [vendaId]
//       );

//       // 3. Devolve cada item ao estoque
//       for (const item of itens) {
//         const estornoSql =
//           "UPDATE produtos SET estoque = estoque + ? WHERE id = ?";
//         await connection.query(estornoSql, [item.quantidade, item.produto_id]);
//       }

//       // 4. Atualiza o status da venda para 'Cancelada'
//       await connection.query(
//         "UPDATE vendas SET status = 'Cancelada' WHERE id = ?",
//         [vendaId]
//       );

//       // 5. Se houver um crediário associado, também o cancela
//       await connection.query(
//         "UPDATE crediario SET status = 'Cancelado' WHERE venda_id = ?",
//         [vendaId]
//       );

//       // 6. Se tudo deu certo, confirma as alterações
//       await connection.commit();
//       return { message: "Venda cancelada e estoque estornado com sucesso." };
//     } catch (error) {
//       await connection.rollback(); // Desfaz tudo em caso de erro
//       console.error("Erro ao cancelar venda:", error);
//       throw error; // Propaga o erro para o controller
//     } finally {
//       connection.release(); // Libera a conexão
//     }
//   },
// };

// export default VendaModel;

import db from "../config/database.js"; // Importa a conexão SQLite

const VendaModel = {
  async create(vendaData) {
    // Usa a função de transação do better-sqlite3
    const criarVendaTransaction = db.transaction(() => {
      const {
        cliente_id,
        usuario_id,
        valor_bruto,
        desconto,
        valor_taxa,
        valor_liquido,
        itens,
        pagamentos,
      } = vendaData;

      // Inserir na tabela 'vendas' (SQLite: CURRENT_TIMESTAMP)
      const vendaSql = `
        INSERT INTO vendas (cliente_id, usuario_id, valor_bruto, desconto, valor_taxa, valor_liquido, status, data_venda) 
        VALUES (?, ?, ?, ?, ?, ?, 'Concluída', CURRENT_TIMESTAMP)
      `;
      const vendaStmt = db.prepare(vendaSql);
      const vendaInfo = vendaStmt.run(cliente_id, usuario_id, valor_bruto, desconto, valor_taxa, valor_liquido);
      const vendaId = vendaInfo.lastInsertRowid;

      // Prepara statements fora do loop para performance
      const selectProdutoSql = "SELECT nome, estoque FROM produtos WHERE id = ?";
      const insertItemSql = "INSERT INTO venda_itens (venda_id, produto_id, quantidade, preco_unitario, custo_unitario) VALUES (?, ?, ?, ?, ?)";
      const updateEstoqueSql = "UPDATE produtos SET estoque = estoque - ? WHERE id = ?";
      const selectProdutoStmt = db.prepare(selectProdutoSql);
      const insertItemStmt = db.prepare(insertItemSql);
      const updateEstoqueStmt = db.prepare(updateEstoqueSql);

      // Inserir itens e validar/atualizar estoque
      for (const item of itens) {
        // --- VALIDAÇÃO DE ESTOQUE (dentro da transação) ---
        const produtoAtual = selectProdutoStmt.get(item.produto_id);

        if (!produtoAtual) {
          throw new Error(`Produto com ID ${item.produto_id} não encontrado.`);
        }
        if (produtoAtual.estoque < item.quantidade) {
          throw new Error(`Estoque insuficiente para o produto: "${produtoAtual.nome}" (Disponível: ${produtoAtual.estoque})`);
        }

        // Continua com inserção do item e atualização do estoque
        insertItemStmt.run(vendaId, item.produto_id, item.quantidade, item.preco_unitario, item.custo_unitario);
        updateEstoqueStmt.run(item.quantidade, item.produto_id);
      }

      // Prepara statements de pagamento e crediário fora do loop
      const insertPagamentoSql = "INSERT INTO venda_pagamentos (venda_id, forma_pagamento_id, valor, numero_parcelas) VALUES (?, ?, ?, ?)";
      const selectFormaSql = "SELECT nome FROM formas_pagamento WHERE id = ?";
      const insertCrediarioSql = "INSERT INTO crediario (venda_id, cliente_id, valor_total, status) VALUES (?, ?, ?, ?)";
      const insertParcelaSql = "INSERT INTO crediario_parcelas (crediario_id, numero_parcela, valor_parcela, data_vencimento, status) VALUES (?, ?, ?, ?, 'Pendente')"; // Status Pendente

      const insertPagamentoStmt = db.prepare(insertPagamentoSql);
      const selectFormaStmt = db.prepare(selectFormaSql);
      const insertCrediarioStmt = db.prepare(insertCrediarioSql);
      const insertParcelaStmt = db.prepare(insertParcelaSql);


      // Inserir pagamentos e lógica de crediário
      for (const pagamento of pagamentos) {
        const numParcelasPgto = pagamento.numero_parcelas || 1;
        insertPagamentoStmt.run(vendaId, pagamento.forma_pagamento_id, pagamento.valor, numParcelasPgto);

        // Verifica se é crediário/fiado
        const formaPagamento = selectFormaStmt.get(pagamento.forma_pagamento_id);
        const nomeNormalizado = formaPagamento?.nome?.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() || "";

        if (nomeNormalizado.includes("crediario") || nomeNormalizado.includes("fiado")) {
          // Insere crediário
          const crediarioInfo = insertCrediarioStmt.run(vendaId, cliente_id, pagamento.valor, "Aberto");
          const crediarioId = crediarioInfo.lastInsertRowid;

          // Insere parcelas
          const valorParcela = (pagamento.valor / numParcelasPgto); // Calcula com precisão
          for (let i = 1; i <= numParcelasPgto; i++) {
             // Calcula data de vencimento (SQLite: use modificadores de data)
             // date('now', '+{i} month') -> Adiciona 'i' meses à data atual
             const dataVencimentoSql = `SELECT date('now', '+${i} months') as dv`;
             const dataVencimentoResult = db.prepare(dataVencimentoSql).get();
             const dataVencimento = dataVencimentoResult.dv; 

            insertParcelaStmt.run(crediarioId, i, valorParcela.toFixed(2), dataVencimento); // Salva com 2 casas decimais
          }
        }
      }

      return { id: vendaId }; // Retorna o ID da venda criada
    });

    try {
      // Executa a transação completa
      const result = criarVendaTransaction();
      return result;
    } catch (error) {
      console.error("Erro ao criar venda (transação revertida):", error);
      // Não precisa fazer rollback manual, a função transaction faz isso
      throw error; // Propaga o erro
    } 
    // Não precisa de finally connection.release();
  },

  async getAll(filtros = {}) {
    // Adaptação: GROUP_CONCAT e date() são suportados
    const baseSql = `
      SELECT
        v.id,
        v.data_venda, 
        v.valor_liquido,
        v.status,
        c.nome AS cliente_nome,
        u.nome AS usuario_nome,
        GROUP_CONCAT(fp.nome, ', ') AS formas_pagamento 
      FROM vendas AS v
      JOIN clientes AS c ON v.cliente_id = c.id
      JOIN usuarios AS u ON v.usuario_id = u.id
      JOIN venda_pagamentos AS vp ON v.id = vp.venda_id
      JOIN formas_pagamento AS fp ON vp.forma_pagamento_id = fp.id
    `;

    const conditions = [];
    const values = [];

    // Filtro por data usando date()
    if (filtros.data_inicio) {
      conditions.push("date(v.data_venda) >= date(?)");
      values.push(filtros.data_inicio); // Formato YYYY-MM-DD
    }
    if (filtros.data_fim) {
      conditions.push("date(v.data_venda) <= date(?)");
      values.push(filtros.data_fim); // Formato YYYY-MM-DD
    }

    let sql = baseSql;
    if (conditions.length > 0) {
      sql += " WHERE " + conditions.join(" AND ");
    }

    sql += " GROUP BY v.id ORDER BY v.data_venda DESC;";

    try {
      const stmt = db.prepare(sql);
      const rows = stmt.all(values);
      return rows;
    } catch (error) {
      console.error("Erro ao buscar vendas com filtros:", error);
      throw error;
    }
  },

  async getById(id) {
    // Query 1: Dados da venda (GROUP_CONCAT)
    const vendaSql = `
      SELECT
        v.id, v.data_venda, v.valor_bruto, v.desconto, v.valor_taxa, v.valor_liquido, v.status,
        c.nome AS cliente_nome, c.cpf_cnpj,
        u.nome AS usuario_nome,
        GROUP_CONCAT(fp.nome, ', ') AS formas_pagamento
      FROM vendas AS v
      JOIN clientes AS c ON v.cliente_id = c.id
      JOIN usuarios AS u ON v.usuario_id = u.id
      JOIN venda_pagamentos AS vp ON v.id = vp.venda_id
      JOIN formas_pagamento AS fp ON vp.forma_pagamento_id = fp.id
      WHERE v.id = ?
      GROUP BY v.id;
    `;
    // Query 2: Itens da venda
    const itensSql = `
      SELECT
        vi.quantidade, vi.preco_unitario, vi.custo_unitario,
        p.nome AS produto_nome, p.codigo_barras
      FROM venda_itens AS vi
      JOIN produtos AS p ON vi.produto_id = p.id
      WHERE vi.venda_id = ?;
    `;
    try {
      const vendaStmt = db.prepare(vendaSql);
      const venda = vendaStmt.get(id);

      if (!venda) {
        return null; // Venda não encontrada
      }

      const itensStmt = db.prepare(itensSql);
      const itensRows = itensStmt.all(id);
      venda.itens = itensRows;

      return venda;
    } catch (error) {
      console.error("Erro ao buscar venda por ID:", error);
      throw error;
    }
  },

  async cancelar(vendaId) {
    // Usa a função de transação
    const cancelarVendaTransaction = db.transaction(() => {
        // 1. Verifica se a venda existe e não está cancelada
        const selectVendaSql = "SELECT * FROM vendas WHERE id = ?";
        const venda = db.prepare(selectVendaSql).get(vendaId);

        if (!venda) throw new Error("Venda não encontrada");
        if (venda.status === "Cancelada") throw new Error("Esta venda já foi cancelada");

        // 2. Pega os itens da venda
        const selectItensSql = "SELECT produto_id, quantidade FROM venda_itens WHERE venda_id = ?";
        const itens = db.prepare(selectItensSql).all(vendaId);

        // Prepara statement de estorno fora do loop
        const estornoSql = "UPDATE produtos SET estoque = estoque + ? WHERE id = ?";
        const estornoStmt = db.prepare(estornoSql);

        // 3. Devolve cada item ao estoque
        for (const item of itens) {
            estornoStmt.run(item.quantidade, item.produto_id);
        }

        // 4. Atualiza o status da venda
        const updateVendaSql = "UPDATE vendas SET status = 'Cancelada' WHERE id = ?";
        db.prepare(updateVendaSql).run(vendaId);

        // 5. Cancela crediário associado, se houver
        const updateCrediarioSql = "UPDATE crediario SET status = 'Cancelado' WHERE venda_id = ?";
        db.prepare(updateCrediarioSql).run(vendaId);

        // Opcional: Cancelar parcelas do crediário também?
        // const updateParcelasSql = "UPDATE crediario_parcelas SET status = 'Cancelada' WHERE crediario_id = (SELECT id FROM crediario WHERE venda_id = ?)";
        // db.prepare(updateParcelasSql).run(vendaId);

        return { message: "Venda cancelada e estoque estornado com sucesso." };
    });

     try {
        const result = cancelarVendaTransaction();
        return result;
    } catch (error) {
        console.error("Erro ao cancelar venda (transação revertida):", error);
        throw error; // Propaga o erro
    }
  },
};

export default VendaModel;
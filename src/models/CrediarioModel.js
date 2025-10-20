// import pool from "../config/database.js";

// const CrediarioModel = {
//   async getAllAbertos() {
//     const sql = `
//       SELECT
//         cr.id,
//         cr.cliente_id,
//         c.nome AS cliente_nome,
//         cr.valor_total,
//         -- Calcula o total pago somando o valor de todas as parcelas com status 'Paga'
//         COALESCE((
//             SELECT SUM(cp.valor_parcela)
//             FROM crediario_parcelas cp
//             WHERE cp.crediario_id = cr.id AND cp.status = 'Paga'
//         ), 0) AS valor_pago,
//         -- Determina o status geral da conta para exibição na tabela
//         CASE
//             -- Se existir alguma parcela pendente e vencida, marca como 'Atrasado'
//             WHEN EXISTS (
//                 SELECT 1 FROM crediario_parcelas cp
//                 WHERE cp.crediario_id = cr.id AND cp.status = 'Pendente' AND cp.data_vencimento < CURDATE()
//             ) THEN 'Atrasado'
//             -- Caso contrário, usa o status da conta principal (que será 'Aberto')
//             ELSE cr.status
//         END AS status
//       FROM crediario AS cr
//       JOIN clientes AS c ON cr.cliente_id = c.id
//       WHERE cr.status = 'Aberto';
//     `;
//     const [rows] = await pool.query(sql);
//     return rows;
//   },

//   async getByClienteId(clienteId) {
//     const sql = `
//       SELECT
//         c.nome as cliente_nome, -- Adicionamos o nome do cliente
//         cr.id as crediario_id,
//         cr.valor_total,
//         v.data_venda,
//         cp.id as parcela_id,
//         cp.numero_parcela,
//         cp.valor_parcela,
//         cp.data_vencimento,
//         cp.status
//       FROM crediario_parcelas AS cp
//       JOIN crediario AS cr ON cp.crediario_id = cr.id
//       JOIN vendas AS v ON cr.venda_id = v.id
//       JOIN clientes AS c ON cr.cliente_id = c.id -- Adicionamos o JOIN com clientes
//       WHERE cr.cliente_id = ?
//       ORDER BY v.data_venda, cp.numero_parcela;
//     `;
//     const [rows] = await pool.query(sql, [clienteId]);
//     return rows;
//   },
// };

// export default CrediarioModel;

import db from "../config/database.js"; // Importa a conexão SQLite

const CrediarioModel = {
  async getAllAbertos() {
    // Ajuste: SQLite usa date('now') para data atual
    // GROUP_CONCAT é suportado, mas vamos simplificar a subquery para compatibilidade
    const sql = `
      SELECT
        cr.id,
        cr.cliente_id,
        c.nome AS cliente_nome,
        cr.valor_total,
        COALESCE(SUM(CASE WHEN cp.status = 'Paga' THEN cp.valor_parcela ELSE 0 END), 0) AS valor_pago,
        CASE
            WHEN EXISTS (
                SELECT 1 FROM crediario_parcelas cp_check
                WHERE cp_check.crediario_id = cr.id AND cp_check.status = 'Pendente' AND date(cp_check.data_vencimento) < date('now')
            ) THEN 'Atrasado'
            ELSE cr.status -- Mantém 'Aberto' se não estiver atrasado
        END AS status_calculado -- Renomeado para evitar conflito com cr.status
      FROM crediario AS cr
      JOIN clientes AS c ON cr.cliente_id = c.id
      LEFT JOIN crediario_parcelas cp ON cr.id = cp.crediario_id -- LEFT JOIN para incluir crediários sem parcelas (se possível)
      WHERE cr.status = 'Aberto'
      GROUP BY cr.id, cr.cliente_id, c.nome, cr.valor_total, cr.status; -- Agrupa para calcular SUM e EXISTS corretamente
    `;
    try {
        const stmt = db.prepare(sql);
        const rows = stmt.all();
        // Mapeia o resultado para usar 'status_calculado' como 'status' final
        return rows.map(row => ({...row, status: row.status_calculado, status_calculado: undefined }));
    } catch (error) {
        console.error("Erro ao buscar crediários abertos:", error);
        throw error;
    }
  },

  async getByClienteId(clienteId) {
    // Query parece compatível, apenas ajustando a ordem para clareza
    const sql = `
      SELECT
        c.nome as cliente_nome,
        cr.id as crediario_id,
        cr.valor_total,
        v.data_venda, -- Certifique-se que o formato da data é legível
        cp.id as parcela_id,
        cp.numero_parcela,
        cp.valor_parcela,
        cp.data_vencimento, -- Certifique-se que o formato da data é legível
        cp.status
      FROM crediario_parcelas AS cp
      JOIN crediario AS cr ON cp.crediario_id = cr.id
      JOIN vendas AS v ON cr.venda_id = v.id
      JOIN clientes AS c ON cr.cliente_id = c.id
      WHERE cr.cliente_id = ?
      ORDER BY v.data_venda ASC, cp.numero_parcela ASC;
    `;
    try {
        const stmt = db.prepare(sql);
        const rows = stmt.all(clienteId);
        return rows;
    } catch (error) {
        console.error("Erro ao buscar crediário por cliente ID:", error);
        throw error;
    }
  },

  // Adicionar outras funções se existirem (ex: getById, updateStatus, etc.)
};

export default CrediarioModel;
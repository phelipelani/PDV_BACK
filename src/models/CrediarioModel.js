import pool from '../config/database.js';

const CrediarioModel = {
  async getAllAbertos() {
    const sql = `
      SELECT cr.id, cr.valor_total, cr.valor_pago, cr.data_vencimento, cr.status, c.nome AS cliente_nome
      FROM crediario AS cr
      JOIN clientes AS c ON cr.cliente_id = c.id
      WHERE cr.status IN ('Aberto', 'Atrasado')
      ORDER BY c.nome, cr.data_vencimento;
    `;
    const [rows] = await pool.query(sql);
    return rows;
  },

async getByClienteId(clienteId) {
    const sql = `
      SELECT
        cr.id as crediario_id,
        cr.valor_total,
        v.data_venda,
        cp.id as parcela_id,
        cp.numero_parcela,
        cp.valor_parcela,
        cp.data_vencimento,
        cp.status
      FROM crediario_parcelas AS cp
      JOIN crediario AS cr ON cp.crediario_id = cr.id
      JOIN vendas AS v ON cr.venda_id = v.id
      WHERE cr.cliente_id = ?
      ORDER BY v.data_venda, cp.numero_parcela;
    `;
    const [rows] = await pool.query(sql, [clienteId]);
    return rows;
}
};

export default CrediarioModel;
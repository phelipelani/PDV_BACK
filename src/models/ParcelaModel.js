import pool from '../config/database.js';

const ParcelaModel = {
  async pagar(parcelaId) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Busca a parcela e a bloqueia para evitar pagamentos duplicados (FOR UPDATE)
      const [parcelaRows] = await connection.query('SELECT * FROM crediario_parcelas WHERE id = ? FOR UPDATE', [parcelaId]);
      if (parcelaRows.length === 0) throw new Error('Parcela não encontrada.');
      if (parcelaRows[0].status === 'Paga') throw new Error('Esta parcela já foi paga.');

      // 2. Atualiza o status e a data de pagamento da parcela
      const sql = "UPDATE crediario_parcelas SET status = 'Paga', data_pagamento = NOW() WHERE id = ?";
      const [result] = await connection.query(sql, [parcelaId]);
      
      // Lógica bônus: verificar se o crediário pai foi quitado
      const crediarioId = parcelaRows[0].crediario_id;
      const [parcelasPendentes] = await connection.query("SELECT COUNT(*) as total FROM crediario_parcelas WHERE crediario_id = ? AND status = 'Pendente'", [crediarioId]);
      
      if(parcelasPendentes[0].total === 0) {
        // Se não há mais parcelas pendentes, marca o crediário principal como 'Pago'
        await connection.query("UPDATE crediario SET status = 'Pago' WHERE id = ?", [crediarioId]);
      }

      await connection.commit();
      return result;

    } catch (error) {
      await connection.rollback();
      console.error('Erro ao pagar parcela:', error);
      throw error;
    } finally {
      connection.release();
    }
  }
};

export default ParcelaModel;
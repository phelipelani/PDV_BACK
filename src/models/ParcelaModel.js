// import pool from '../config/database.js';

// const ParcelaModel = {
//   async pagar(parcelaId) {
//     const connection = await pool.getConnection();
//     try {
//       await connection.beginTransaction();

//       // 1. Busca a parcela e a bloqueia para evitar pagamentos duplicados (FOR UPDATE)
//       const [parcelaRows] = await connection.query('SELECT * FROM crediario_parcelas WHERE id = ? FOR UPDATE', [parcelaId]);
//       if (parcelaRows.length === 0) throw new Error('Parcela não encontrada.');
//       if (parcelaRows[0].status === 'Paga') throw new Error('Esta parcela já foi paga.');

//       // 2. Atualiza o status e a data de pagamento da parcela
//       const sql = "UPDATE crediario_parcelas SET status = 'Paga', data_pagamento = NOW() WHERE id = ?";
//       const [result] = await connection.query(sql, [parcelaId]);
      
//       // Lógica bônus: verificar se o crediário pai foi quitado
//       const crediarioId = parcelaRows[0].crediario_id;
//       const [parcelasPendentes] = await connection.query("SELECT COUNT(*) as total FROM crediario_parcelas WHERE crediario_id = ? AND status = 'Pendente'", [crediarioId]);
      
//       if(parcelasPendentes[0].total === 0) {
//         // Se não há mais parcelas pendentes, marca o crediário principal como 'Pago'
//         await connection.query("UPDATE crediario SET status = 'Pago' WHERE id = ?", [crediarioId]);
//       }

//       await connection.commit();
//       return result;

//     } catch (error) {
//       await connection.rollback();
//       console.error('Erro ao pagar parcela:', error);
//       throw error;
//     } finally {
//       connection.release();
//     }
//   },
//   // Em src/models/ParcelaModel.js

//   async reverter(parcelaId) {
//     const connection = await pool.getConnection();
//     try {
//       await connection.beginTransaction();

//       // 1. Busca a parcela e a bloqueia
//       const [parcelaRows] = await connection.query('SELECT * FROM crediario_parcelas WHERE id = ? FOR UPDATE', [parcelaId]);
//       if (parcelaRows.length === 0) throw new Error('Parcela não encontrada.');
//       if (parcelaRows[0].status !== 'Paga') throw new Error('Esta parcela não está paga para ser revertida.');
//       const crediarioId = parcelaRows[0].crediario_id;

//       // 2. Reverte o status da parcela e limpa a data de pagamento
//       await connection.query("UPDATE crediario_parcelas SET status = 'Pendente', data_pagamento = NULL WHERE id = ?", [parcelaId]);
      
//       // 3. Garante que o status da conta "pai" volte para 'Aberto'
//       // Isso é importante caso esta tenha sido a última parcela a ser paga
//       await connection.query("UPDATE crediario SET status = 'Aberto' WHERE id = ?", [crediarioId]);

//       await connection.commit();
//       return { message: 'Pagamento revertido com sucesso.' };

//     } catch (error) {
//       await connection.rollback();
//       console.error('Erro ao reverter pagamento de parcela:', error);
//       throw error;
//     } finally {
//       connection.release();
//     }
//   }
// };

// export default ParcelaModel;

import db from '../config/database.js'; // Importa a conexão SQLite

const ParcelaModel = {
  async pagar(parcelaId) {
    // better-sqlite3 usa transações de forma diferente (função wrapper)
    const pagarParcelaTransaction = db.transaction(() => {
      // 1. Busca a parcela DENTRO da transação para bloqueio implícito
      const selectSql = 'SELECT * FROM crediario_parcelas WHERE id = ?';
      const parcela = db.prepare(selectSql).get(parcelaId);

      if (!parcela) throw new Error('Parcela não encontrada.');
      if (parcela.status === 'Paga') throw new Error('Esta parcela já foi paga.');

      // 2. Atualiza o status e a data de pagamento (SQLite: datetime('now'))
      const updateParcelaSql = "UPDATE crediario_parcelas SET status = 'Paga', data_pagamento = datetime('now') WHERE id = ?";
      const updateInfo = db.prepare(updateParcelaSql).run(parcelaId);

      // 3. Verifica se o crediário pai foi quitado
      const crediarioId = parcela.crediario_id;
      const countPendentesSql = "SELECT COUNT(*) as total FROM crediario_parcelas WHERE crediario_id = ? AND status = 'Pendente'";
      const resultPendentes = db.prepare(countPendentesSql).get(crediarioId);
      
      if(resultPendentes.total === 0) {
        // Marca o crediário principal como 'Pago'
        const updateCrediarioSql = "UPDATE crediario SET status = 'Pago' WHERE id = ?";
        db.prepare(updateCrediarioSql).run(crediarioId);
      }

      return updateInfo; // Retorna info da atualização da parcela
    });

    try {
      // Executa a transação
      const result = pagarParcelaTransaction();
      return result; 
    } catch (error) {
      console.error('Erro ao pagar parcela (transação revertida):', error);
      throw error; // Propaga o erro
    }
  },

  async reverter(parcelaId) {
    const reverterPagamentoTransaction = db.transaction(() => {
        // 1. Busca a parcela
        const selectSql = 'SELECT * FROM crediario_parcelas WHERE id = ?';
        const parcela = db.prepare(selectSql).get(parcelaId);

        if (!parcela) throw new Error('Parcela não encontrada.');
        if (parcela.status !== 'Paga') throw new Error('Esta parcela não está paga para ser revertida.');
        const crediarioId = parcela.crediario_id;

        // 2. Reverte o status da parcela e limpa a data de pagamento
        const updateParcelaSql = "UPDATE crediario_parcelas SET status = 'Pendente', data_pagamento = NULL WHERE id = ?";
        db.prepare(updateParcelaSql).run(parcelaId);
        
        // 3. Garante que o status da conta "pai" volte para 'Aberto'
        const updateCrediarioSql = "UPDATE crediario SET status = 'Aberto' WHERE id = ?";
        db.prepare(updateCrediarioSql).run(crediarioId);

        return { message: 'Pagamento revertido com sucesso.' }; // Mensagem de sucesso
    });

    try {
      const result = reverterPagamentoTransaction();
      return result;
    } catch (error) {
      console.error('Erro ao reverter pagamento de parcela (transação revertida):', error);
      throw error;
    }
  }
};

export default ParcelaModel;
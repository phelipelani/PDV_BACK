// import pool from '../config/database.js';

// const ConfiguracaoModel = {
//   async get() {
//     const [rows] = await pool.query('SELECT * FROM configuracoes WHERE id = 1');
//     return rows[0];
//   },
//   async update(data) {
//     const { chave_pix, nome_beneficiario, cidade_beneficiario, impressora_padrao } = data; // Adicionar impressora_padrao
//     const sql = 'UPDATE configuracoes SET chave_pix = ?, nome_beneficiario = ?, cidade_beneficiario = ?, impressora_padrao = ? WHERE id = 1';
//     const [result] = await pool.query(sql, [chave_pix, nome_beneficiario, cidade_beneficiario, impressora_padrao]); // Adicionar impressora_padrao
//     return result;
//   }
// };
// export default ConfiguracaoModel;

import db from '../config/database.js'; // Importa a conexão SQLite

const ConfiguracaoModel = {
  async get() {
    // Assume que sempre haverá UMA linha com id = 1
    const sql = 'SELECT * FROM configuracoes WHERE id = 1';
    try {
        const stmt = db.prepare(sql);
        const config = stmt.get(); // Retorna o primeiro (e único) registro
        // Se a tabela estiver vazia na primeira vez, insere um registro padrão
        if (!config) {
            console.log("Configurações não encontradas, inserindo padrão...");
            const insertSql = `
                INSERT INTO configuracoes (id, chave_pix, nome_beneficiario, cidade_beneficiario, impressora_padrao) 
                VALUES (1, '', '', '', 'A4') 
                ON CONFLICT(id) DO NOTHING; -- Evita erro se outra requisição tentar inserir ao mesmo tempo
            `;
            db.prepare(insertSql).run();
            // Retorna o padrão inserido
            return { id: 1, chave_pix: '', nome_beneficiario: '', cidade_beneficiario: '', impressora_padrao: 'A4' };
        }
        return config;
    } catch (error) {
        console.error("Erro ao buscar configurações:", error);
        // Tenta criar a tabela se ela não existir (útil na primeira execução)
        if (error.message.includes('no such table: configuracoes')) {
             console.log("Tabela 'configuracoes' não encontrada, criando...");
             try {
                const createTableSql = `
                    CREATE TABLE configuracoes (
                        id INTEGER PRIMARY KEY DEFAULT 1, 
                        chave_pix TEXT, 
                        nome_beneficiario TEXT, 
                        cidade_beneficiario TEXT, 
                        impressora_padrao TEXT DEFAULT 'A4'
                    );
                `;
                 const insertSql = `
                    INSERT INTO configuracoes (id, chave_pix, nome_beneficiario, cidade_beneficiario, impressora_padrao) 
                    VALUES (1, '', '', '', 'A4');
                 `;
                 db.exec(createTableSql);
                 db.prepare(insertSql).run();
                 console.log("Tabela 'configuracoes' criada e registro padrão inserido.");
                 return { id: 1, chave_pix: '', nome_beneficiario: '', cidade_beneficiario: '', impressora_padrao: 'A4' };
             } catch (createError) {
                 console.error("Erro ao criar tabela de configurações:", createError);
                 throw createError;
             }
        }
        throw error; // Propaga outros erros
    }
  },

  async update(data) {
    const { chave_pix, nome_beneficiario, cidade_beneficiario, impressora_padrao } = data;
    // UPSERT: Insere se não existir (id=1), ou atualiza se existir.
    const sql = `
      INSERT INTO configuracoes (id, chave_pix, nome_beneficiario, cidade_beneficiario, impressora_padrao) 
      VALUES (1, ?, ?, ?, ?) 
      ON CONFLICT(id) DO UPDATE SET 
        chave_pix = excluded.chave_pix, 
        nome_beneficiario = excluded.nome_beneficiario, 
        cidade_beneficiario = excluded.cidade_beneficiario,
        impressora_padrao = excluded.impressora_padrao;
    `;
    try {
        const stmt = db.prepare(sql);
        const info = stmt.run(chave_pix, nome_beneficiario, cidade_beneficiario, impressora_padrao);
        return info; // Retorna info sobre a execução
    } catch (error) {
        console.error("Erro ao atualizar configurações:", error);
        throw error;
    }
  }
};

export default ConfiguracaoModel;
import ProdutoModel from '../models/ProdutoModel.js';

const ProdutoController = {
  // Função para lidar com a criação de um novo produto
  async create(req, res) {
    try {
      const produtoData = req.body; // Pega os dados do corpo da requisição

      // Validação básica (pode ser melhorada depois)
      if (!produtoData.nome || !produtoData.preco_venda || !produtoData.custo_compra) {
        return res.status(400).json({ message: 'Nome, preço de venda e custo de compra são obrigatórios.' });
      }

      // Chama a função do Model para criar o produto no banco
      const novoProduto = await ProdutoModel.create(produtoData);

      // Retorna uma resposta de sucesso com o novo produto
      res.status(201).json(novoProduto);
    } catch (error) {
      // Em caso de erro, retorna uma resposta de erro do servidor
      res.status(500).json({ message: 'Erro interno no servidor ao criar produto.' });
    }
  },
  async getAll(req, res) {
    try {
      const produtos = await ProdutoModel.getAll();
      res.status(200).json(produtos);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno no servidor ao buscar produtos.' });
    }
  },
    async getById(req, res) {
    try {
      // O ID vem dos parâmetros da rota (ex: /produtos/5)
      const { id } = req.params; 
      const produto = await ProdutoModel.getById(id);

      // Se o Model não retornar um produto, significa que não foi encontrado
      if (!produto) {
        return res.status(404).json({ message: 'Produto não encontrado.' });
      }

      // Se encontrou, retorna o produto com status 200 OK
      res.status(200).json(produto);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno no servidor ao buscar produto.' });
    }
  },
  async update(req, res) {
    try {
      const { id } = req.params;
      const produtoData = req.body;

      // Verifica se o corpo da requisição não está vazio
      if (Object.keys(produtoData).length === 0) {
        return res.status(400).json({ message: 'Nenhum dado fornecido para atualização.' });
      }

      const result = await ProdutoModel.update(id, produtoData);

      // Se affectedRows for 0, o produto com o ID fornecido não foi encontrado
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Produto não encontrado para atualização.' });
      }

      // Se a atualização foi bem-sucedida, busca o produto atualizado e o retorna
      const produtoAtualizado = await ProdutoModel.getById(id);
      res.status(200).json(produtoAtualizado);
    } catch (error) {
      res.status(500).json({ message: 'Erro interno no servidor ao atualizar produto.' });
    }
  },
  async delete(req, res) {
    try {
      const { id } = req.params;
      const result = await ProdutoModel.delete(id);

      // Se affectedRows for 0, o produto com o ID fornecido não foi encontrado
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Produto não encontrado para deleção.' });
      }

      // Se a deleção foi bem-sucedida, retorna uma resposta de sucesso sem conteúdo
      // O status 204 (No Content) é o padrão para deleções bem-sucedidas
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: 'Erro interno no servidor ao deletar produto.' });
    }
  }
};

export default ProdutoController;
import UsuarioModel from "../models/UsuarioModel.js";
import jwt from "jsonwebtoken"; // Importar no topo
import bcrypt from "bcrypt"; // Importar no topo

const UsuarioController = {
  async create(req, res) {
    try {
      const novoUsuario = await UsuarioModel.create(req.body);
      res.status(201).json(novoUsuario);
    } catch (error) {
      res.status(500).json({ message: "Erro ao criar usuário." });
    }
  },

  async getAll(req, res) {
    try {
      const usuarios = await UsuarioModel.getAll();
      res.status(200).json(usuarios);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar usuários." });
    }
  },
  async getById(req, res) {
    try {
      const usuario = await UsuarioModel.getById(req.params.id);
      if (!usuario) {
        return res.status(404).json({ message: "Usuário não encontrado." });
      }
      res.status(200).json(usuario);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar usuário." });
    }
  },

  async update(req, res) {
    try {
      const result = await UsuarioModel.update(req.params.id, req.body);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Usuário não encontrado." });
      }
      const usuarioAtualizado = await UsuarioModel.getById(req.params.id);
      res.status(200).json(usuarioAtualizado);
    } catch (error) {
      res.status(500).json({ message: "Erro ao atualizar usuário." });
    }
  },

  async delete(req, res) {
    try {
      const result = await UsuarioModel.delete(req.params.id);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Usuário não encontrado." });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Erro ao deletar usuário." });
    }
  },
  async login(req, res) {
    try {
      const { login, senha } = req.body;
      if (!login || !senha) {
        return res
          .status(400)
          .json({ message: "Login e senha são obrigatórios." });
      }

      const usuario = await UsuarioModel.findByLogin(login);
      if (!usuario) {
        return res.status(401).json({ message: "Login ou senha inválidos." }); // 401 = Não autorizado
      }

      const senhaCorreta = await bcrypt.compare(senha, usuario.senha_hash);
      if (!senhaCorreta) {
        return res.status(401).json({ message: "Login ou senha inválidos." });
      }

      // Se chegou aqui, o usuário está autenticado. Geramos o token.
      const payload = { id: usuario.id, nome: usuario.nome };
      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: "8h", // Token expira em 8 horas
      });

      res.status(200).json({ token: token });
    } catch (error) {
      res.status(500).json({ message: "Erro interno no servidor." });
    }
  },
};

export default UsuarioController;

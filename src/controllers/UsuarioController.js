import UsuarioModel from "../models/UsuarioModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const UsuarioController = {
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
        return res.status(401).json({ message: "Login ou senha inválidos." });
      }

      const senhaCorreta = await bcrypt.compare(senha, usuario.senha_hash);
      if (!senhaCorreta) {
        return res.status(401).json({ message: "Login ou senha inválidos." });
      }

      const payload = {
        id: usuario.id,
        nome: usuario.nome,
        nivel_acesso: usuario.nivel_acesso,
      };
      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: "10h",
      });

      res.status(200).json({ token: token });
    } catch (error) {
      res.status(500).json({ message: "Erro interno no servidor." });
    }
  },

  async create(req, res) {
    try {
      if (!req.body.senha) {
        return res
          .status(400)
          .json({ message: "Senha é obrigatória para criar um novo usuário." });
      }
      const novoUsuario = await UsuarioModel.create(req.body);
      res.status(201).json(novoUsuario);
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return res
          .status(400)
          .json({ message: `O login '${req.body.login}' já está em uso.` });
      }
      res.status(500).json({ message: "Erro ao criar usuário." });
    }
  },

  async getAll(req, res) {
    try {
      const usuarios = await UsuarioModel.getAll(req.query);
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

  async inativar(req, res) {
    try {
      const result = await UsuarioModel.inativar(req.params.id);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Usuário não encontrado." });
      }
      res.status(200).json({ message: "Usuário inativado com sucesso." });
    } catch (error) {
      res.status(500).json({ message: "Erro ao inativar usuário." });
    }
  },

  async reativar(req, res) {
    try {
      const result = await UsuarioModel.reativar(req.params.id);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Usuário não encontrado." });
      }
      res.status(200).json({ message: "Usuário reativado com sucesso." });
    } catch (error) {
      res.status(500).json({ message: "Erro ao reativar usuário." });
    }
  },
  async resetarSenha(req, res) {
    try {
      const { id } = req.params;
      const { novaSenha } = req.body;

      if (!novaSenha || novaSenha.length < 4) {
        return res
          .status(400)
          .json({ message: "A nova senha deve ter pelo menos 4 caracteres." });
      }

      const result = await UsuarioModel.resetarSenha(id, novaSenha);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Usuário não encontrado." });
      }

      res
        .status(200)
        .json({ message: "Senha do usuário resetada com sucesso." });
    } catch (error) {
      res.status(500).json({ message: "Erro ao resetar a senha." });
    }
  },
};

export default UsuarioController;

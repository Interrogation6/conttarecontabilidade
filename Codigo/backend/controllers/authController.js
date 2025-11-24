import { AuthService } from "../services/authService.js";

export const authController = {
  async login(req, res) {
    const { login, senha } = req.body || {};
    if (!login || !senha) {
      return res.status(400).json({ message: "login e senha são obrigatórios" });
    }
    const result = await AuthService.login({ login, senha });
    if (!result) {
      return res.status(401).json({ message: "Credenciais inválidas" });
    }
    return res.json(result);
  },
};



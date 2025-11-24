import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AuthRepositoryPG } from "../storage/authRepositoryPG.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

export class AuthService {
  static async login({ login, senha }) {
    const credential = await AuthRepositoryPG.findCredentialByLogin(login);
    if (!credential) {
      return null;
    }

    const isValid = await bcrypt.compare(senha, credential.senha);
    if (!isValid) {
      return null;
    }

    const role = await AuthRepositoryPG.getUserRoleByCredentialId(credential.id);
    if (!role) {
      return null;
    }

    // Atualiza o último login
    await AuthRepositoryPG.updateLastLogin(credential.id);

    const payload = {
      sub: credential.id,
      login: credential.login,
      role,
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    return { token, role, login: credential.login };
  }

  static async createCredential(login, senha, ativo = true) {
    const hashedPassword = await bcrypt.hash(senha, 10);
    return await AuthRepositoryPG.createCredential(login, hashedPassword, ativo);
  }
}



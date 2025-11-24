import EmailSender from "../Middleware/emailSender.js";
import { clientsRepositoryPG } from "../storage/clientsRepositoryPG.js";
import { AuthService } from "./authService.js";
import { v4 as uuid } from "uuid";

/** Remove qualquer caractere que não seja número */
function onlyNumbers(value) {
  return String(value).replace(/\D/g, "");
}

/** Validação de CPF (algoritmo de dígitos verificadores) */
function isValidCPF(cpf) {
  const s = onlyNumbers(cpf);
  if (s.length !== 11) return false;
  // Repetidos inválidos
  if (/^(\d)\1{10}$/.test(s)) return false;

  const nums = s.split("").map(Number);
  // Primeiro dígito
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += nums[i] * (10 - i);
  let rev = 11 - (sum % 11);
  if (rev === 10 || rev === 11) rev = 0;
  if (rev !== nums[9]) return false;

  // Segundo dígito
  sum = 0;
  for (let i = 0; i < 10; i++) sum += nums[i] * (11 - i);
  rev = 11 - (sum % 11);
  if (rev === 10 || rev === 11) rev = 0;
  if (rev !== nums[10]) return false;

  return true;
}

/** Validação de CNPJ (algoritmo de dígitos verificadores) */
function isValidCNPJ(cnpj) {
  const s = onlyNumbers(cnpj);
  if (s.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(s)) return false;

  const nums = s.split("").map(Number);
  const calc = (pos) => {
    let sum = 0;
    let weights = pos === 12 ? [5,4,3,2,9,8,7,6,5,4,3,2] : [6,5,4,3,2,9,8,7,6,5,4,3,2];
    for (let i = 0; i < weights.length; i++) sum += nums[i] * weights[i];
    let rev = sum % 11;
    return rev < 2 ? 0 : 11 - rev;
  };

  const v1 = calc(12);
  if (v1 !== nums[12]) return false;
  const v2 = calc(13);
  if (v2 !== nums[13]) return false;
  return true;
}

/** Validação simples de telefone: 10 (fixo) ou 11 (celular), sem iniciar com 0 no DDD; se 11 dígitos, subscriber deve começar com 9 */
function isValidPhone(phone) {
  const s = onlyNumbers(phone);
  if (s.length !== 10 && s.length !== 11) return false;
  // DDD (2 primeiros) não pode começar com 0
  if (s[0] === "0") return false;
  if (s.length === 11 && s[2] !== "9") return false; // formato comum: DDD + 9XXXXYYYY
  return true;
}

/** Verifica se o e-mail tem formato válido */
function isValidEmail(email) {
  const emailRegex =
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(String(email).trim());
}

/**
 * Valida CPF, CNPJ, telefone e e-mail
 * Lança erro se algo não estiver correto => impede o cadastro
 */
function validate(input) {
  if (input.type && input.type !== "fisica" && input.type !== "juridica") {
    throw new Error("Tipo inválido: deve ser 'fisica' ou 'juridica'");
  }

  // --- Nome ---
  if (!input.name) throw new Error("Nome é obrigatório");
  if (String(input.name).trim().length > 100) throw new Error("Nome muito longo (máx 100 caracteres)");

  // --- CPF ---
  if (input.type === "fisica") {
    if (!input.cpf) throw new Error("CPF é obrigatório para pessoa física");
    const cleanCpf = onlyNumbers(input.cpf);
    if (cleanCpf.length !== 11 || !isValidCPF(cleanCpf)) {
      throw new Error("CPF inválido");
    }
    input.cpf = cleanCpf;
    input.cnpj = undefined;
  }

  // --- CNPJ ---
  if (input.type === "juridica") {
    if (!input.cnpj) throw new Error("CNPJ é obrigatório para pessoa jurídica");
    const cleanCnpj = onlyNumbers(input.cnpj);
    if (cleanCnpj.length !== 14 || !isValidCNPJ(cleanCnpj)) {
      throw new Error("CNPJ inválido");
    }
    input.cnpj = cleanCnpj;
    input.cpf = undefined;
    if (input.company && String(input.company).trim().length > 100) {
      throw new Error("Nome da empresa muito longo (máx 100 caracteres)");
    }
  }

  // --- Telefone ---
  if (!input.phone) throw new Error("Telefone é obrigatório");
  const cleanPhone = onlyNumbers(input.phone);
  if (!isValidPhone(cleanPhone)) {
    throw new Error("Telefone inválido: deve conter 10 ou 11 dígitos e formato válido");
  }
  input.phone = cleanPhone;

  // --- E-mail ---
  if (!input.email) throw new Error("E-mail é obrigatório");
  if (!isValidEmail(input.email)) throw new Error("E-mail inválido");
  if (String(input.email).trim().length > 254) throw new Error("E-mail muito longo (máx 254 caracteres)");
  input.email = String(input.email).trim().toLowerCase();
}

export const clientsService = {
  async list() {
    return clientsRepositoryPG.list();
  },

  async getById(id) {
    return clientsRepositoryPG.getById(id);
  },

  async create(data) {
    validate(data);
    const client = { 
      id: uuid(), 
      ...data,
      status: "pendente" // Status padrão para novos clientes (compatível com VARCHAR(10))
    };

    const DEFAULT_PASSWORD = "Conttare@2025";
    const credentialId = await AuthService.createCredential(
      client.email,
      DEFAULT_PASSWORD,
      true
    );
    client.id_credencial = credentialId;

    await clientsRepositoryPG.save(client);

    const emailParams = {
      name: client.name,
      email: client.email,
      password: DEFAULT_PASSWORD,
    };

    EmailSender.notifCriarConta(emailParams);

    return client;
  },

  async update(id, data) {
    const existing = await clientsRepositoryPG.getById(id);
    if (!existing) return undefined;

    // Limpar formatação de CPF/CNPJ dos dados existentes antes de mesclar
    const cleanedExisting = {
      ...existing,
      cpf: existing.cpf ? onlyNumbers(String(existing.cpf)) : undefined,
      cnpj: existing.cnpj ? onlyNumbers(String(existing.cnpj)) : undefined,
      phone: existing.phone ? onlyNumbers(String(existing.phone)) : undefined
    };

    // Limpar formatação dos novos dados também
    const cleanedData = {
      ...data,
      cpf: data.cpf ? onlyNumbers(String(data.cpf)) : undefined,
      cnpj: data.cnpj ? onlyNumbers(String(data.cnpj)) : undefined,
      phone: data.phone ? onlyNumbers(String(data.phone)) : undefined
    };

    const merged = { ...cleanedExisting, ...cleanedData };
    validate(merged);

    await clientsRepositoryPG.save(merged);
    return merged;
  },

  async remove(id) {
    return clientsRepositoryPG.remove(id);
  },

  // Métodos para aprovação de clientes
  async approveClient(id) {
    const existing = await clientsRepositoryPG.getById(id);
    if (!existing) {
      throw new Error("Cliente não encontrado");
    }
    
    // Aceitar tanto "pendente" quanto "aguardando aprovacao" para compatibilidade
    if (existing.status !== "pendente" && existing.status !== "aguardando aprovacao") {
      throw new Error("Cliente não está aguardando aprovação");
    }

    const updated = await clientsRepositoryPG.save({
      ...existing,
      status: "ativo" // Usar "ativo" em vez de "Aprovado" (compatível com VARCHAR(10))
    });
    return updated;
  },

  async rejectClient(id) {
    const existing = await clientsRepositoryPG.getById(id);
    if (!existing) {
      throw new Error("Cliente não encontrado");
    }
    
    // Aceitar tanto "pendente" quanto "aguardando aprovacao" para compatibilidade
    if (existing.status !== "pendente" && existing.status !== "aguardando aprovacao") {
      throw new Error("Cliente não está aguardando aprovação");
    }

    const updated = await clientsRepositoryPG.save({
      ...existing,
      status: "inativo" // Usar "inativo" em vez de "Reprovado" (compatível com VARCHAR(10))
    });
    return updated;
  }
};

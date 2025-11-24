import { v4 as uuid } from "uuid";
// Fallback para JSON enquanto o PostgreSQL não está disponível
import { servicesRepository } from "../storage/servicesRepository.js";

function validate(input) {
  if (input.status && input.status !== "Ativo" && input.status !== "Inativo") {
    throw new Error("Status inválido");
  }
  if (input.price !== undefined) {
    const priceNumber = Number(input.price);
    if (Number.isNaN(priceNumber) || priceNumber < 0) {
      throw new Error("Preço inválido");
    }
  }
  if (input.name !== undefined && !String(input.name).trim()) {
    throw new Error("Nome é obrigatório");
  }
  if (input.description !== undefined && !String(input.description).trim()) {
    throw new Error("Descrição é obrigatória");
  }
  if (input.category !== undefined && !String(input.category).trim()) {
    throw new Error("Categoria é obrigatória");
  }
  if (input.duration !== undefined && !String(input.duration).trim()) {
    throw new Error("Duração é obrigatória");
  }
}

export const servicesService = {
  async list() {
    return servicesRepository.list();
  },

  async getById(id) {
    return servicesRepository.getById(id);
  },

  async create(data) {
    validate(data);
    const service = { id: uuid(), ...data };
    await servicesRepository.save(service);
    return service;
  },

  async update(id, data) {
    const existing = await servicesRepository.getById(id);
    if (!existing) return undefined;
    const merged = { ...existing, ...data };
    validate(merged);
    await servicesRepository.save(merged);
    return merged;
  },

  async remove(id) {
    return servicesRepository.remove(id);
  }
};



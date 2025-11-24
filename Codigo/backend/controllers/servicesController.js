import { servicesService } from "../services/servicesService.js";

export const servicesController = {
  async list(_req, res) {
    const items = await servicesService.list();
    res.json(items);
  },

  async getById(req, res) {
    const item = await servicesService.getById(req.params.id);
    if (!item) return res.status(404).json({ message: "Serviço não encontrado" });
    res.json(item);
  },

  async create(req, res) {
    try {
      const created = await servicesService.create(req.body);
      res.status(201).json(created);
    } catch (e) {
      res.status(400).json({ message: e?.message || "Erro ao criar serviço" });
    }
  },

  async update(req, res) {
    try {
      const updated = await servicesService.update(req.params.id, req.body);
      if (!updated) return res.status(404).json({ message: "Serviço não encontrado" });
      res.json(updated);
    } catch (e) {
      res.status(400).json({ message: e?.message || "Erro ao atualizar serviço" });
    }
  },

  async remove(req, res) {
    const ok = await servicesService.remove(req.params.id);
    if (!ok) return res.status(404).json({ message: "Serviço não encontrado" });
    res.status(204).send();
  }
};



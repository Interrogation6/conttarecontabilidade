import { clientsService } from "../services/clientsService.js";

export const clientsController = {
  async list(_req, res) {
    try {
      const items = await clientsService.list();
      res.json(items);
    } catch (e) {
      res.status(500).json({ message: e?.message || "Erro ao listar clientes" });
    }
  },

  async getById(req, res) {
    try {
      const item = await clientsService.getById(req.params.id);
      if (!item) {
        return res.status(404).json({ message: "Cliente não encontrado" });
      }
      res.json(item);
    } catch (e) {
      res.status(500).json({ message: e?.message || "Erro ao buscar cliente" });
    }
  },

  async create(req, res) {
    try {
      const created = await clientsService.create(req.body);
      res.status(201).json(created);
    } catch (e) {
      res.status(400).json({ message: e?.message || "Erro ao criar cliente" });
    }
  },

  async update(req, res) {
    try {
      const updated = await clientsService.update(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ message: "Cliente não encontrado" });
      }
      res.json(updated);
    } catch (e) {
      res.status(400).json({ message: e?.message || "Erro ao atualizar cliente" });
    }
  },

  async remove(req, res) {
    try {
      const ok = await clientsService.remove(req.params.id);
      if (!ok) {
        return res.status(404).json({ message: "Cliente não encontrado" });
      }
      res.status(204).send();
    } catch (e) {
      res.status(500).json({ message: e?.message || "Erro ao remover cliente" });
    }
  },

  // Controllers para aprovação de clientes (apenas admin)
  async approveClient(req, res) {
    try {
      const updated = await clientsService.approveClient(req.params.id);
      res.json({ 
        message: "Cliente aprovado com sucesso", 
        client: updated 
      });
    } catch (e) {
      const status = e.message.includes("não encontrado") ? 404 : 400;
      res.status(status).json({ message: e?.message || "Erro ao aprovar cliente" });
    }
  },

  async rejectClient(req, res) {
    try {
      const updated = await clientsService.rejectClient(req.params.id);
      res.json({ 
        message: "Cliente rejeitado com sucesso", 
        client: updated 
      });
    } catch (e) {
      const status = e.message.includes("não encontrado") ? 404 : 400;
      res.status(status).json({ message: e?.message || "Erro ao rejeitar cliente" });
    }
  }
};

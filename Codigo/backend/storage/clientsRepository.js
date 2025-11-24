import fs from "fs-extra";
import path from "path";

const dataDir = path.resolve(process.cwd(), "Codigo", "src", "backend", "storage", "data");
const dataFile = path.resolve(dataDir, "clients.json");

async function ensureFile() {
  await fs.ensureDir(dataDir);
  if (!(await fs.pathExists(dataFile))) {
    await fs.writeJSON(dataFile, []);
  }
}

export const clientsRepository = {
  async list() {
    await ensureFile();
    const list = await fs.readJSON(dataFile);
    return list;
  },

  async getById(id) {
    const list = await this.list();
    return list.find(c => c.id === id);
  },

  async save(client) {
    const list = await this.list();
    const index = list.findIndex(c => c.id === client.id);
    if (index >= 0) {
      list[index] = client;
    } else {
      list.push(client);
    }
    await fs.writeJSON(dataFile, list, { spaces: 2 });
  },

  async remove(id) {
    const list = await this.list();
    const filtered = list.filter(c => c.id !== id);
    const changed = filtered.length !== list.length;
    if (changed) {
      await fs.writeJSON(dataFile, filtered, { spaces: 2 });
    }
    return changed;
  }
};



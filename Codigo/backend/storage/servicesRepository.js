import fs from "fs-extra";
import path from "path";

const dataDir = path.resolve(process.cwd(), "src", "backend", "storage", "data");
const dataFile = path.resolve(dataDir, "services.json");

async function ensureFile() {
  await fs.ensureDir(dataDir);
  if (!(await fs.pathExists(dataFile))) {
    await fs.writeJSON(dataFile, []);
  }
}

export const servicesRepository = {
  async list() {
    await ensureFile();
    const list = await fs.readJSON(dataFile);
    return list;
  },

  async getById(id) {
    const list = await this.list();
    return list.find(s => s.id === id);
  },

  async save(service) {
    const list = await this.list();
    const index = list.findIndex(s => s.id === service.id);
    if (index >= 0) {
      list[index] = service;
    } else {
      list.push(service);
    }
    await fs.writeJSON(dataFile, list, { spaces: 2 });
  },

  async remove(id) {
    const list = await this.list();
    const filtered = list.filter(s => s.id !== id);
    const changed = filtered.length !== list.length;
    if (changed) {
      await fs.writeJSON(dataFile, filtered, { spaces: 2 });
    }
    return changed;
  }
};



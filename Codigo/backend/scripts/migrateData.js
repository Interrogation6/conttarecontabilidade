import fs from 'fs-extra';
import path from 'path';
import { clientsRepositoryPG } from '../storage/clientsRepositoryPG.js';
import { servicesRepositoryPG } from '../storage/servicesRepositoryPG.js';

async function migrateData() {
  try {
    console.log('Iniciando migração de dados do JSON para PostgreSQL...');
    
    // Ler dados dos arquivos JSON
    const clientsJsonPath = path.resolve(process.cwd(), 'Codigo', 'src', 'backend', 'storage', 'data', 'clients.json');
    const servicesJsonPath = path.resolve(process.cwd(), 'Codigo', 'Codigo', 'src', 'backend', 'storage', 'data', 'services.json');

    // Migrar clientes
    if (await fs.pathExists(clientsJsonPath)) {
      const clientsJson = await fs.readJSON(clientsJsonPath);
      console.log(` Encontrados ${clientsJson.length} clientes no arquivo JSON`);
      if (clientsJson.length > 0) {
        await clientsRepositoryPG.migrateFromJSON(clientsJson);
      }
    } else {
      console.log('Arquivo clients.json não encontrado');
    }

    // Migrar serviços
    if (await fs.pathExists(servicesJsonPath)) {
      const servicesJson = await fs.readJSON(servicesJsonPath);
      console.log(` Encontrados ${servicesJson.length} serviços no arquivo JSON`);
      if (servicesJson.length > 0) {
        await servicesRepositoryPG.migrateFromJSON(servicesJson);
      }
    } else {
      console.log('Arquivo services.json não encontrado');
    }

    console.log('Migração concluída com sucesso!');
    console.log('Agora o backend está usando PostgreSQL!');
    
  } catch (error) {
    console.error('Erro durante a migração:', error);
    process.exit(1);
  }
}

// Executar migração se o script for chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateData();
}

export { migrateData };

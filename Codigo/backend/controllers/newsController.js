import { newsService } from '../services/newsService.js'

/**
 * Controller para gerenciar requisições de notícias
 */

/**
 * Lista notícias com suporte a filtros e paginação
 * 
 * Query parameters:
 * - categoria: Categoria das notícias (fiscal, trabalhista, contabil, geral, all) - padrão: all
 * - termo: Termo de busca - opcional
 * - idioma: Idioma (pt, en, etc.) - padrão: pt
 * - page: Número da página - padrão: 1
 * - pageSize: Itens por página - padrão: 10
 * - topHeadlines: Se true, busca apenas top headlines - padrão: false
 * 
 * Exemplo: GET /api/news?categoria=fiscal&termo=imposto&page=1&pageSize=10
 */
export async function list(req, res) {
    try {
      // Extrair parâmetros da query string
      const {
        categoria = 'all',
        termo = '',
        idioma = 'pt',
        page = 1,
        pageSize = 10,
        topHeadlines = false
      } = req.query;

      // Chamar serviço com os filtros
      const items = await newsService.list({
        category: categoria,
        searchTerm: termo,
        language: idioma,
        page: parseInt(page) || 1,
        pageSize: parseInt(pageSize) || 10,
        topHeadlines: topHeadlines === true || topHeadlines === 'true'
      });

      // Retornar resposta com metadados de paginação
      res.json({
        data: items,
        pagination: {
          page: parseInt(page) || 1,
          pageSize: parseInt(pageSize) || 10,
          total: items.length
        }
      });
    } catch (e) {
      console.error('Erro ao listar notícias:', e);
      
      // Tratamento de erros específicos
      if (e.message?.includes('API key')) {
        res.status(500).json({ 
          message: "Erro de configuração: API key da NewsAPI não configurada ou inválida",
          error: e.message 
        });
      } else if (e.message?.includes('Limite')) {
        res.status(429).json({ 
          message: "Limite de requisições excedido. Tente novamente mais tarde.",
          error: e.message 
        });
      } else if (e.message?.includes('conectividade')) {
        res.status(503).json({ 
          message: "Erro de conectividade com a NewsAPI. Verifique sua conexão.",
          error: e.message 
        });
      } else {
        res.status(500).json({ 
          message: e?.message || "Erro ao listar notícias",
          error: e.message 
        });
      }
    }
}

/**
 * Busca top headlines
 * 
 * Query parameters:
 * - categoria: Categoria (fiscal, trabalhista, contabil, geral, all) - padrão: all
 * - idioma: Idioma (pt, en, etc.) - padrão: pt
 * - page: Número da página - padrão: 1
 * - pageSize: Itens por página - padrão: 10
 * 
 * Exemplo: GET /api/news/headlines?categoria=fiscal&page=1&pageSize=10
 */
export async function getTopHeadlines(req, res) {
    try {
      const {
        categoria = 'all',
        idioma = 'pt',
        page = 1,
        pageSize = 10
      } = req.query;

      const items = await newsService.getTopHeadlines({
        category: categoria,
        language: idioma,
        page: parseInt(page) || 1,
        pageSize: parseInt(pageSize) || 10,
        country: idioma === 'pt' ? 'br' : 'us'
      });

      res.json({
        data: items,
        pagination: {
          page: parseInt(page) || 1,
          pageSize: parseInt(pageSize) || 10,
          total: items.length
        }
      });
    } catch (e) {
      console.error('Erro ao buscar top headlines:', e);
      res.status(500).json({ 
        message: e?.message || "Erro ao buscar top headlines",
        error: e.message 
      });
    }
}

/**
 * Busca notícias por termo de pesquisa
 * 
 * Query parameters:
 * - termo: Termo de busca (obrigatório)
 * - categoria: Categoria (fiscal, trabalhista, contabil, geral, all) - padrão: all
 * - idioma: Idioma (pt, en, etc.) - padrão: pt
 * - page: Número da página - padrão: 1
 * - pageSize: Itens por página - padrão: 10
 * 
 * Exemplo: GET /api/news/search?termo=imposto&categoria=fiscal&page=1&pageSize=10
 */
export async function search(req, res) {
    try {
      const {
        termo = '',
        categoria = 'all',
        idioma = 'pt',
        page = 1,
        pageSize = 10
      } = req.query;

      if (!termo || termo.trim() === '') {
        return res.status(400).json({ 
          message: "Parâmetro 'termo' é obrigatório para busca" 
        });
      }

      const items = await newsService.search({
        searchTerm: termo,
        category: categoria,
        language: idioma,
        page: parseInt(page) || 1,
        pageSize: parseInt(pageSize) || 10
      });

      res.json({
        data: items,
        pagination: {
          page: parseInt(page) || 1,
          pageSize: parseInt(pageSize) || 10,
          total: items.length
        }
      });
    } catch (e) {
      console.error('Erro ao buscar notícias:', e);
      res.status(500).json({ 
        message: e?.message || "Erro ao buscar notícias",
        error: e.message 
      });
    }
}

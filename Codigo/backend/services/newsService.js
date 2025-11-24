import { newsRepositoryPG } from "../storage/newsRepositoryPG.js";
import { newsApiService } from "./newsApiService.js";

/**
 * Serviço de notícias que integra com NewsAPI
 * 
 * Este serviço busca notícias reais da NewsAPI e as formata
 * para o formato esperado pelo sistema.
 */
export const newsService = {
    /**
     * Lista notícias com suporte a filtros e paginação
     * 
     * @param {Object} filters - Filtros de busca
     * @param {string} filters.category - Categoria (fiscal, trabalhista, contabil, geral, all)
     * @param {string} filters.searchTerm - Termo de busca
     * @param {string} filters.language - Idioma (pt, en, etc.) - padrão: pt
     * @param {number} filters.page - Página (padrão: 1)
     * @param {number} filters.pageSize - Itens por página (padrão: 10)
     * @param {boolean} filters.topHeadlines - Se true, busca apenas top headlines
     * @returns {Promise<Array>} Array de notícias formatadas
     */
    async list(filters = {}) {
        try {
            // Extrair parâmetros dos filtros
            const {
                category = 'all',
                searchTerm = '',
                language = 'pt',
                page = 1,
                pageSize = 10,
                topHeadlines = false
            } = filters;

            // Buscar notícias da NewsAPI
            const news = await newsApiService.getNews({
                category,
                searchTerm,
                language,
                page: parseInt(page) || 1,
                pageSize: parseInt(pageSize) || 10,
                topHeadlines: topHeadlines === true || topHeadlines === 'true'
            });

            // Marcar algumas notícias como featured (primeiras 2-3)
            // Isso mantém a compatibilidade com o frontend
            const featuredCount = Math.min(2, news.length);
            news.forEach((item, index) => {
                item.featured = index < featuredCount;
            });

            return news;
        } catch (error) {
            console.error('Erro no serviço de notícias:', error);
            throw error;
        }
    },

    /**
     * Busca top headlines
     * 
     * @param {Object} options - Opções de busca
     * @returns {Promise<Array>} Array de notícias formatadas
     */
    async getTopHeadlines(options = {}) {
        try {
            const news = await newsApiService.getTopHeadlines(options);
            
            // Marcar algumas como featured
            const featuredCount = Math.min(2, news.length);
            news.forEach((item, index) => {
                item.featured = index < featuredCount;
            });

            return news;
        } catch (error) {
            console.error('Erro ao buscar top headlines:', error);
            throw error;
        }
    },

    /**
     * Busca notícias por termo de pesquisa
     * 
     * @param {Object} options - Opções de busca
     * @returns {Promise<Array>} Array de notícias formatadas
     */
    async search(options = {}) {
        try {
            const news = await newsApiService.searchEverything(options);
            return news;
        } catch (error) {
            console.error('Erro ao buscar notícias:', error);
            throw error;
        }
    }
}
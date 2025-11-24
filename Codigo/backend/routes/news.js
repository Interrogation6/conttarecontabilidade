import express from "express";
import { list, getTopHeadlines, search } from '../controllers/newsController.js'

const router = express.Router();

/**
 * Rotas de notícias
 * 
 * Todas as rotas requerem autenticação e autorização (administrador ou funcionário)
 */

/**
 * GET /api/news
 * Lista notícias com suporte a filtros e paginação
 * 
 * Query parameters:
 * - categoria: Categoria (fiscal, trabalhista, contabil, geral, all) - padrão: all
 * - termo: Termo de busca - opcional
 * - idioma: Idioma (pt, en, etc.) - padrão: pt
 * - page: Número da página - padrão: 1
 * - pageSize: Itens por página - padrão: 10
 * - topHeadlines: Se true, busca apenas top headlines - padrão: false
 * 
 * Exemplo: GET /api/news?categoria=fiscal&termo=imposto&page=1&pageSize=10
 * 
 * Resposta:
 * {
 *   data: [...],
 *   pagination: {
 *     page: 1,
 *     pageSize: 10,
 *     total: 10
 *   }
 * }
 */
router.get("/", list);

/**
 * GET /api/news/headlines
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
router.get("/headlines", getTopHeadlines);

/**
 * GET /api/news/search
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
router.get("/search", search);

export { router as newsRouter };
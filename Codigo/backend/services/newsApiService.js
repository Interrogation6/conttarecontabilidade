/**
 * Serviço de integração com NewsAPI (newsapi.org)
 * 
 * Este serviço fornece métodos para buscar notícias reais da NewsAPI,
 * incluindo suporte para categorias, busca por termo, top headlines,
 * filtro por idioma e paginação.
 */

// URL base da NewsAPI
const NEWSAPI_BASE_URL = 'https://newsapi.org/v2';

/**
 * Mapeia categorias do sistema para categorias da NewsAPI
 * As categorias do sistema: fiscal, trabalhista, contabil, geral
 * As categorias da NewsAPI: business, technology, health, science, sports, entertainment, general
 */
const CATEGORY_MAPPING = {
  'fiscal': 'business',      // Notícias fiscais -> business
  'trabalhista': 'business', // Notícias trabalhistas -> business
  'contabil': 'business',    // Notícias contábeis -> business
  'geral': 'general',        // Notícias gerais -> general
  'all': null                // Todas as categorias
};

/**
 * Cache simples em memória para evitar excesso de requisições
 * Estrutura: { key: { data, timestamp, ttl } }
 */
const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutos em milissegundos

/**
 * Gera uma chave de cache baseada nos parâmetros da requisição
 */
function generateCacheKey(params) {
  const { category, searchTerm, language, page, pageSize, type } = params;
  return `${type || 'everything'}-${category || 'all'}-${searchTerm || ''}-${language || 'pt'}-${page || 1}-${pageSize || 10}`;
}

/**
 * Verifica se os dados estão em cache e ainda são válidos
 */
function getCachedData(key) {
  const cached = cache.get(key);
  if (!cached) return null;
  
  const now = Date.now();
  if (now - cached.timestamp > cached.ttl) {
    cache.delete(key);
    return null;
  }
  
  return cached.data;
}

/**
 * Armazena dados no cache
 */
function setCachedData(key, data, ttl = CACHE_TTL) {
  cache.set(key, {
    data,
    timestamp: Date.now(),
    ttl
  });
}

/**
 * Limpa o cache (útil para testes ou quando necessário)
 */
function clearCache() {
  cache.clear();
}

/**
 * Faz uma requisição à NewsAPI
 */
async function fetchFromNewsAPI(endpoint, params = {}) {
  const apiKey = process.env.NEWSAPI_KEY;
  
  if (!apiKey) {
    throw new Error('NEWSAPI_KEY não configurada. Configure a variável de ambiente NEWSAPI_KEY.');
  }

  // Construir URL com parâmetros
  const url = new URL(`${NEWSAPI_BASE_URL}/${endpoint}`);
  url.searchParams.append('apiKey', apiKey);
  
  // Adicionar parâmetros da requisição
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      url.searchParams.append(key, value);
    }
  });

  try {
    const response = await fetch(url.toString());
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 401) {
        throw new Error('API key inválida ou não autorizada');
      } else if (response.status === 429) {
        throw new Error('Limite de requisições excedido. Tente novamente mais tarde.');
      } else if (response.status === 400) {
        throw new Error(`Requisição inválida: ${errorData.message || 'Parâmetros incorretos'}`);
      } else {
        throw new Error(`Erro na NewsAPI: ${errorData.message || 'Erro desconhecido'}`);
      }
    }

    const data = await response.json();
    
    if (data.status !== 'ok') {
      throw new Error(data.message || 'Erro ao buscar notícias da NewsAPI');
    }

    return data;
  } catch (error) {
    // Se for erro de rede, relançar com mensagem mais clara
    if (error.message.includes('fetch')) {
      throw new Error('Erro de conectividade com a NewsAPI. Verifique sua conexão com a internet.');
    }
    throw error;
  }
}

/**
 * Transforma um artigo da NewsAPI para o formato esperado pelo sistema
 */
function transformArticle(article, index, categoryHint = null) {
  // Detectar categoria automaticamente baseado no conteúdo
  const titleLower = (article.title || '').toLowerCase();
  const descriptionLower = (article.description || '').toLowerCase();
  const contentLower = (article.content || '').toLowerCase();
  const allText = `${titleLower} ${descriptionLower} ${contentLower}`;
  
  let detectedCategory = 'geral';
  let categoryScore = {
    fiscal: 0,
    trabalhista: 0,
    contabil: 0,
    geral: 0
  };

  // Palavras-chave para cada categoria (com pesos)
  const fiscalKeywords = [
    'imposto', 'tributação', 'receita federal', 'fisco', 'irpf', 'irpj', 
    'pis', 'cofins', 'icms', 'ipi', 'csll', 'tributo', 'fazenda',
    'declaração de imposto', 'carnê-leão', 'simples nacional', 'mei',
    'darf', 'gare', 'dctf', 'sped fiscal'
  ];
  
  const trabalhistaKeywords = [
    'trabalhista', 'clt', 'salário', 'fgts', 'inss', '13º salário',
    'férias', 'rescisão', 'carteira de trabalho', 'ctps', 'esocial',
    'folha de pagamento', 'encargos sociais', 'contribuição previdenciária',
    'ministério do trabalho', 'justiça do trabalho', 'trt'
  ];
  
  const contabilKeywords = [
    'contabilidade', 'escrituração', 'ecd', 'ecf', 'balanço', 'demonstração',
    'dre', 'dfc', 'dmpl', 'sped contábil', 'lalur', 'lalur ajustado',
    'contador', 'crc', 'cpc', 'ifrs', 'gaap', 'auditoria', 'perícia contábil'
  ];
  
  const geralKeywords = [
    'economia', 'política', 'dinheiro', 'finanças', 'negócios', 'empresas',
    'mercado', 'investimento', 'governo', 'congresso', 'senado', 'câmara',
    'ministério', 'orçamento', 'déficit', 'superávit', 'pib', 'inflação',
    'juros', 'selic', 'bacen', 'banco central'
  ];

  // Calcular score para cada categoria
  fiscalKeywords.forEach(keyword => {
    if (allText.includes(keyword)) {
      categoryScore.fiscal += keyword.length > 10 ? 3 : 2; // Palavras mais específicas têm mais peso
    }
  });
  
  trabalhistaKeywords.forEach(keyword => {
    if (allText.includes(keyword)) {
      categoryScore.trabalhista += keyword.length > 10 ? 3 : 2;
    }
  });
  
  contabilKeywords.forEach(keyword => {
    if (allText.includes(keyword)) {
      categoryScore.contabil += keyword.length > 10 ? 3 : 2;
    }
  });
  
  geralKeywords.forEach(keyword => {
    if (allText.includes(keyword)) {
      categoryScore.geral += 1; // Menor peso para palavras gerais
    }
  });

  // Se há uma categoria hint (da busca), dar um boost
  if (categoryHint && categoryHint !== 'all') {
    categoryScore[categoryHint] += 2;
  }

  // Determinar categoria com maior score
  const maxScore = Math.max(...Object.values(categoryScore));
  if (maxScore > 0) {
    detectedCategory = Object.keys(categoryScore).find(
      key => categoryScore[key] === maxScore
    ) || 'geral';
  }

  // Se todas as categorias têm score 0 ou muito baixo, distribuir de forma balanceada
  // para evitar que tudo seja "geral"
  if (maxScore === 0 || (maxScore === categoryScore.geral && categoryScore.geral <= 2)) {
    // Distribuir entre as categorias baseado no índice para ter variedade
    // Priorizar fiscal e trabalhista (mais relevantes para contabilidade)
    const categories = ['fiscal', 'trabalhista', 'contabil', 'fiscal', 'trabalhista', 'geral'];
    detectedCategory = categories[index % categories.length];
  }

  // Garantir que sempre haja um título válido
  let finalTitle = article.title;
  if (!finalTitle || finalTitle.trim() === '' || finalTitle === '[Removed]' || finalTitle === 'null') {
    // Se não há título, usar a descrição (primeiros 100 caracteres)
    if (article.description && article.description.trim() !== '') {
      finalTitle = article.description.substring(0, 100).trim();
      if (finalTitle.length === 100) {
        finalTitle += '...';
      }
    } else if (article.content && article.content.trim() !== '') {
      // Se não há descrição, usar o conteúdo (primeiros 100 caracteres)
      finalTitle = article.content.substring(0, 100).trim();
      if (finalTitle.length === 100) {
        finalTitle += '...';
      }
    } else {
      // Último recurso: usar o nome da fonte
      finalTitle = article.source?.name || 'Notícia sem título';
    }
  }

  // Garantir que sempre haja uma descrição válida
  let finalSummary = article.description;
  if (!finalSummary || finalSummary.trim() === '' || finalSummary === '[Removed]' || finalSummary === 'null') {
    if (article.content && article.content.trim() !== '') {
      finalSummary = article.content.substring(0, 200).trim();
    } else if (finalTitle && finalTitle.length > 50) {
      finalSummary = finalTitle;
    } else {
      finalSummary = 'Sem descrição disponível';
    }
  }

  // Garantir que sempre haja conteúdo válido
  let finalContent = article.content;
  if (!finalContent || finalContent.trim() === '' || finalContent === '[Removed]' || finalContent === 'null') {
    if (article.description && article.description.trim() !== '') {
      finalContent = article.description;
    } else if (finalTitle) {
      finalContent = finalTitle;
    } else {
      finalContent = 'Conteúdo não disponível';
    }
  }

  return {
    id: `newsapi-${Date.now()}-${index}`, // ID único baseado em timestamp e índice
    title: finalTitle,
    summary: finalSummary.substring(0, 200) || 'Sem descrição',
    content: finalContent || 'Sem conteúdo disponível',
    category: detectedCategory, // Categoria detectada automaticamente
    date: article.publishedAt ? new Date(article.publishedAt) : new Date(),
    author: article.author || article.source?.name || 'Fonte desconhecida',
    link: article.url || null,
    featured: false, // Por padrão, não são featured
    urlToImage: article.urlToImage || null,
    source: article.source?.name || 'Fonte desconhecida'
  };
}

/**
 * Busca top headlines da NewsAPI
 * 
 * @param {Object} options - Opções de busca
 * @param {string} options.category - Categoria (business, technology, etc.)
 * @param {string} options.language - Idioma (pt, en, etc.) - padrão: pt
 * @param {number} options.page - Página (padrão: 1)
 * @param {number} options.pageSize - Itens por página (padrão: 10, máximo: 100)
 * @param {string} options.country - País (br, us, etc.) - padrão: br
 * @returns {Promise<Array>} Array de notícias formatadas
 */
async function getTopHeadlines(options = {}) {
  const {
    category = null,
    language = 'pt',
    page = 1,
    pageSize = 10,
    country = 'br'
  } = options;

  // Verificar cache
  const cacheKey = generateCacheKey({ type: 'top-headlines', category, language, page, pageSize, country });
  const cached = getCachedData(cacheKey);
  if (cached) {
    return cached;
  }

  // Construir parâmetros para a API
  const params = {
    country: country,
    language: language,
    page: Math.max(1, parseInt(page)),
    pageSize: Math.min(100, Math.max(1, parseInt(pageSize)))
  };

  if (category && category !== 'all') {
    params.category = category;
  }

  try {
    const data = await fetchFromNewsAPI('top-headlines', params);
    // Mapear categoria da NewsAPI para categoria do sistema
    let systemCategory = null; // Será determinado pela detecção automática
    if (category === 'business') {
      // Business pode ser fiscal, contabil ou geral - deixar detecção automática decidir
      systemCategory = null;
    }
    
    const articles = (data.articles || []).map((article, index) => 
      transformArticle(article, index, systemCategory)
    );
    
    // Armazenar no cache
    setCachedData(cacheKey, articles);
    
    return articles;
  } catch (error) {
    console.error('Erro ao buscar top headlines:', error);
    throw error;
  }
}

/**
 * Busca notícias usando a API "everything" da NewsAPI
 * 
 * @param {Object} options - Opções de busca
 * @param {string} options.searchTerm - Termo de busca
 * @param {string} options.category - Categoria do sistema (será mapeada)
 * @param {string} options.language - Idioma (pt, en, etc.) - padrão: pt
 * @param {number} options.page - Página (padrão: 1)
 * @param {number} options.pageSize - Itens por página (padrão: 10, máximo: 100)
 * @param {string} options.sortBy - Ordenação (relevancy, popularity, publishedAt) - padrão: publishedAt
 * @returns {Promise<Array>} Array de notícias formatadas
 */
async function searchEverything(options = {}) {
  const {
    searchTerm = '',
    category = null,
    language = 'pt',
    page = 1,
    pageSize = 10,
    sortBy = 'publishedAt'
  } = options;

  // Verificar cache
  const cacheKey = generateCacheKey({ type: 'everything', category, searchTerm, language, page, pageSize, sortBy });
  const cached = getCachedData(cacheKey);
  if (cached) {
    return cached;
  }

  // Construir parâmetros para a API
  const params = {
    language: language,
    page: Math.max(1, parseInt(page)),
    pageSize: Math.min(100, Math.max(1, parseInt(pageSize))),
    sortBy: sortBy
  };

  // Adicionar termo de busca se fornecido
  if (searchTerm && searchTerm.trim()) {
    params.q = searchTerm.trim();
  } else if (category && category !== 'all') {
    // Se não há termo de busca mas há categoria, usar termos relacionados a contabilidade
    const searchTerms = {
      'fiscal': '(imposto OR tributação OR receita federal OR fisco OR IRPF OR IRPJ OR PIS OR COFINS OR ICMS OR IPI) AND (brasil OR economia OR política)',
      'trabalhista': '(trabalhista OR CLT OR direitos trabalhistas OR ministério trabalho OR FGTS OR INSS OR salário) AND (brasil OR política)',
      'contabil': '(contabilidade OR escrituração OR ECD OR ECF OR balanço OR demonstração) AND (brasil OR empresas OR negócios)',
      'geral': '(economia OR política OR dinheiro OR finanças OR negócios OR empresas OR mercado) AND brasil'
    };
    params.q = searchTerms[category] || category;
  } else {
    // Se categoria é "all" e não há termo, usar termos focados em contabilidade, economia e política
    // Priorizar: dinheiro, economia, política, negócios, impostos, empresas
    params.q = '(economia OR política OR dinheiro OR finanças OR negócios OR empresas OR mercado OR imposto OR tributação OR receita federal) AND brasil';
  }

  // Remover restrição de domínios para obter mais resultados
  // A NewsAPI já filtra por idioma, então não precisamos restringir domínios
  // Isso permite mais variedade de fontes e mais notícias

  try {
    const data = await fetchFromNewsAPI('everything', params);
    const articles = (data.articles || []).map((article, index) => {
      // Passar a categoria como hint para melhor detecção
      const transformed = transformArticle(article, index, category && category !== 'all' ? category : null);
      // Se a categoria foi especificada e a detecção automática não encontrou nada específico,
      // usar a categoria fornecida
      if (category && category !== 'all' && transformed.category === 'geral') {
        // Verificar se realmente não há palavras-chave relevantes
        const titleLower = (article.title || '').toLowerCase();
        const descLower = (article.description || '').toLowerCase();
        const hasRelevantKeywords = titleLower.includes('economia') || 
                                   titleLower.includes('política') || 
                                   titleLower.includes('negócios') ||
                                   descLower.includes('economia') ||
                                   descLower.includes('política');
        
        // Se não tem palavras-chave relevantes, usar a categoria fornecida
        if (!hasRelevantKeywords) {
          transformed.category = category;
        }
      }
      return transformed;
    });
    
    // Armazenar no cache
    setCachedData(cacheKey, articles);
    
    return articles;
  } catch (error) {
    console.error('Erro ao buscar notícias:', error);
    throw error;
  }
}

/**
 * Busca notícias - método principal que decide qual endpoint usar
 * 
 * @param {Object} options - Opções de busca
 * @param {string} options.category - Categoria do sistema (fiscal, trabalhista, contabil, geral, all)
 * @param {string} options.searchTerm - Termo de busca
 * @param {string} options.language - Idioma (pt, en, etc.) - padrão: pt
 * @param {number} options.page - Página (padrão: 1)
 * @param {number} options.pageSize - Itens por página (padrão: 10)
 * @param {boolean} options.topHeadlines - Se true, busca apenas top headlines
 * @returns {Promise<Array>} Array de notícias formatadas
 */
async function getNews(options = {}) {
  const {
    category = 'all',
    searchTerm = '',
    language = 'pt',
    page = 1,
    pageSize = 10,
    topHeadlines = false
  } = options;

  try {
    // Se topHeadlines é true, sempre usar top headlines
    if (topHeadlines) {
      const mappedCategory = CATEGORY_MAPPING[category] || null;
      return await getTopHeadlines({
        category: mappedCategory,
        language,
        page,
        pageSize,
        country: language === 'pt' ? 'br' : 'us'
      });
    }

    // Se há termo de busca, usar search everything
    if (searchTerm && searchTerm.trim()) {
      return await searchEverything({
        searchTerm: searchTerm.trim(),
        category,
        language,
        page,
        pageSize
      });
    }

    // Se categoria é específica (não "all"), buscar top headlines dessa categoria
    if (category !== 'all') {
      const mappedCategory = CATEGORY_MAPPING[category] || null;
      return await getTopHeadlines({
        category: mappedCategory,
        language,
        page,
        pageSize,
        country: language === 'pt' ? 'br' : 'us'
      });
    }

    // Se categoria é "all" e não há termo, buscar top headlines focados em:
    // 1. Business (negócios/economia) - mais relevante para contabilidade
    // 2. General (geral) - para ter variedade
    // Se não houver resultados suficientes, usar "everything" como fallback
    try {
      const [businessNews, generalNews] = await Promise.all([
        getTopHeadlines({
          category: 'business', // Priorizar notícias de negócios/economia
          language,
          page: 1,
          pageSize: Math.ceil(pageSize * 0.7), // 70% de notícias de negócios
          country: language === 'pt' ? 'br' : 'us'
        }).catch(() => []), // Se falhar, retornar array vazio
        getTopHeadlines({
          category: null, // Notícias gerais (pode incluir política)
          language,
          page: 1,
          pageSize: Math.floor(pageSize * 0.3), // 30% de notícias gerais
          country: language === 'pt' ? 'br' : 'us'
        }).catch(() => []) // Se falhar, retornar array vazio
      ]);

      // Combinar e remover duplicatas (por URL)
      // Priorizar notícias de business (vêm primeiro)
      const allNews = [...businessNews, ...generalNews];
      const uniqueNews = [];
      const seenUrls = new Set();

      // Filtrar e priorizar notícias relevantes para contabilidade
      const relevantKeywords = [
        'economia', 'política', 'dinheiro', 'finanças', 'negócios', 'empresas',
        'imposto', 'tributação', 'receita', 'fisco', 'trabalhista', 'contabilidade',
        'salário', 'mercado', 'investimento', 'orçamento', 'déficit', 'superávit',
        'governo', 'congresso', 'senado', 'câmara', 'ministério', 'fazenda'
      ];

      for (const news of allNews) {
        // Verificar se é duplicado
        if (news.link && seenUrls.has(news.link)) {
          continue;
        }

        // Verificar relevância para contabilidade
        const titleLower = (news.title || '').toLowerCase();
        const summaryLower = (news.summary || '').toLowerCase();
        const isRelevant = relevantKeywords.some(keyword => 
          titleLower.includes(keyword) || summaryLower.includes(keyword)
        );

        // Priorizar notícias relevantes, mas incluir todas se não houver muitas relevantes
        if (news.link) {
          seenUrls.add(news.link);
        }

        // Adicionar notícia (relevantes primeiro devido à ordem do array)
        uniqueNews.push({
          ...news,
          relevanceScore: isRelevant ? 1 : 0 // Score para ordenação
        });
      }

      // Ordenar por relevância (relevantes primeiro)
      uniqueNews.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));

      // Se temos resultados suficientes, retornar
      if (uniqueNews.length >= Math.min(10, pageSize)) {
        // Remover o score antes de retornar
        return uniqueNews.slice(0, pageSize).map(({ relevanceScore, ...news }) => news);
      }

      // Se não temos resultados suficientes, usar "everything" como fallback
      console.log(`Top headlines retornou apenas ${uniqueNews.length} notícias. Usando "everything" como fallback.`);
      return await searchEverything({
        searchTerm: '', // Vazio - a função já tem termos padrão focados em contabilidade
        category: 'all',
        language,
        page,
        pageSize
      });
    } catch (error) {
      // Se top headlines falhar completamente, tentar "everything"
      console.log('Erro ao buscar top headlines, usando "everything" como fallback:', error.message);
      return await searchEverything({
        searchTerm: '',
        category: 'all',
        language,
        page,
        pageSize
      });
    }
  } catch (error) {
    console.error('Erro ao buscar notícias:', error);
    throw error;
  }
}

export const newsApiService = {
  getNews,
  getTopHeadlines,
  searchEverything,
  clearCache,
  CATEGORY_MAPPING
};


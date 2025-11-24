import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Newspaper, Calendar, ExternalLink, Search } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { newsApi } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface NewsItem {
  id: number;
  title: string;
  summary: string;
  content: string;
  category: "fiscal" | "trabalhista" | "contabil" | "geral";
  date: Date;
  author: string;
  link?: string;
  featured: boolean;
}

const News = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchNews() {
    try{
      setLoading(true);
      
      // Preparar filtros baseados no estado atual
      const filters: any = {
        categoria: selectedCategory !== "all" ? selectedCategory : undefined,
        idioma: "pt", // Priorizar português
        page: 1,
        pageSize: 50 // Buscar mais itens para ter variedade
      };

      // Se há termo de busca, usar search, senão usar list
      let response;
      if (searchTerm && searchTerm.trim()) {
        response = await newsApi.search(searchTerm.trim(), {
          categoria: selectedCategory !== "all" ? selectedCategory : undefined,
          idioma: "pt"
        });
      } else {
        response = await newsApi.list(filters);
      }

      // Extrair dados da resposta (pode ser array direto ou objeto com data)
      const newsData = Array.isArray(response) ? response : (response.data || response);
      
      // Converter para o formato esperado pelo componente
      const formattedNews = newsData.map((item: any, index: number) => {
        // Garantir que sempre haja um título válido
        let title = item.title;
        if (!title || title.trim() === '' || title === 'Sem título' || title === '[Removed]' || title === 'null') {
          // Usar descrição como título se disponível
          if (item.summary && item.summary.trim() !== '') {
            title = item.summary.substring(0, 100).trim();
            if (title.length === 100) title += '...';
          } else if (item.description && item.description.trim() !== '') {
            title = item.description.substring(0, 100).trim();
            if (title.length === 100) title += '...';
          } else if (item.content && item.content.trim() !== '') {
            title = item.content.substring(0, 100).trim();
            if (title.length === 100) title += '...';
          } else {
            title = item.source || item.author || 'Notícia sem título';
          }
        }

        return {
          id: item.id || `news-${Date.now()}-${index}`,
          title: title,
          summary: item.summary || item.description || 'Sem descrição disponível',
          content: item.content || item.description || item.summary || 'Sem conteúdo disponível',
          category: item.category || 'geral',
          date: item.date ? new Date(item.date) : (item.publishedAt ? new Date(item.publishedAt) : new Date()),
          author: item.author || item.source || 'Fonte desconhecida',
          link: item.link || item.url || null,
          featured: item.featured || false
        };
      });

      setNewsItems(formattedNews);
    } catch (err: any) {
      console.warn('Erro ao buscar notícias: ', err);
      setNewsItems([]);

      // Verificar se é erro de autorização (403) ou conectividade
      if (err.message?.includes('403:') || err.message?.includes('Acesso negado')) {
        toast({
          title: "Acesso Negado",
          description: "Você não tem permissão para acessar a área de notícias.",
          variant: "destructive"
        });
      } else if (err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError')) {
        toast({
          title: "Erro de Conectividade",
          description: "Backend não está rodando. Inicie o servidor com 'npm run dev:backend'",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Erro",
          description: err.message || "Erro ao buscar notícias",
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchNews();
  }, []);
  
  /* const newsItems: NewsItem[] = [
    {
      id: 1,
      title: "Novas Regras do eSocial para 2024",
      summary: "Conheça as principais mudanças que entram em vigor no eSocial a partir de janeiro de 2024",
      content: "O eSocial passa por importantes atualizações em 2024, incluindo novas obrigações para empresas e alterações nos prazos de envio de informações...",
      category: "trabalhista",
      date: new Date(2024, 1, 15),
      author: "Receita Federal",
      link: "https://www.gov.br/esocial",
      featured: true
    },
    {
      id: 2,
      title: "Alterações no Simples Nacional",
      summary: "Mudanças nos anexos e alíquotas do Simples Nacional para empresas optantes",
      content: "As empresas optantes pelo Simples Nacional devem ficar atentas às novas regras que alteram as alíquotas e anexos do regime tributário...",
      category: "fiscal",
      date: new Date(2024, 1, 10),
      author: "Ministério da Fazenda",
      link: "https://www.gov.br/simplesnacional",
      featured: true
    },
    {
      id: 3,
      title: "Prazos para Entrega da ECD 2024",
      summary: "Escrituração Contábil Digital deve ser entregue até 31 de maio",
      content: "A Receita Federal estabeleceu o prazo para entrega da ECD referente ao ano-calendário de 2023...",
      category: "contabil",
      date: new Date(2024, 1, 5),
      author: "Receita Federal",
      featured: false
    },
    {
      id: 4,
      title: "Mudanças na Legislação Trabalhista",
      summary: "Novas regras para contratos de trabalho e jornada flexível",
      content: "O Ministério do Trabalho publicou novas diretrizes sobre contratos de trabalho e modalidades de jornada flexível...",
      category: "trabalhista",
      date: new Date(2024, 0, 25),
      author: "Ministério do Trabalho",
      featured: false
    },
    {
      id: 5,
      title: "Atualização do CNAE para 2024",
      summary: "Nova versão da Classificação Nacional de Atividades Econômicas",
      content: "O IBGE publicou a versão atualizada do CNAE com novas atividades econômicas e reclassificações...",
      category: "geral",
      date: new Date(2024, 0, 20),
      author: "IBGE",
      featured: false
    },
    {
      id: 6,
      title: "Prazo para DCTFWeb Prorrogado",
      summary: "Receita Federal prorroga prazo para entrega da DCTFWeb",
      content: "O prazo para entrega da Declaração de Débitos e Créditos Tributários Federais foi prorrogado até o dia 15 de março...",
      category: "fiscal",
      date: new Date(2024, 0, 18),
      author: "Receita Federal",
      link: "https://www.gov.br/receitafederal",
      featured: false
    }
  ]; */

  

  const filteredNews = newsItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.summary.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredNews = newsItems.filter(item => item.featured);
  const regularNews = filteredNews.filter(item => !item.featured);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "fiscal": return "bg-blue-100 text-blue-800";
      case "trabalhista": return "bg-green-100 text-green-800";
      case "contabil": return "bg-purple-100 text-purple-800";
      case "geral": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "fiscal": return "Fiscal";
      case "trabalhista": return "Trabalhista";
      case "contabil": return "Contábil";
      case "geral": return "Geral";
      default: return "Geral";
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Notícias e Atualizações</h1>
          <p className="text-muted-foreground">Mantenha-se atualizado com as últimas novidades fiscais e trabalhistas</p>
        </div>

        {/* Filtros */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar notícias..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="w-full md:w-48">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as categorias</SelectItem>
                    <SelectItem value="fiscal">Fiscal</SelectItem>
                    <SelectItem value="trabalhista">Trabalhista</SelectItem>
                    <SelectItem value="contabil">Contábil</SelectItem>
                    <SelectItem value="geral">Geral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notícias em Destaque */}
        {featuredNews.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Em Destaque</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {featuredNews.map((item) => (
                <Card key={item.id} className="gradient-card border-primary/20">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Badge className={getCategoryColor(item.category)}>
                        {getCategoryLabel(item.category)}
                      </Badge>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4 mr-1" />
                        {format(item.date, "dd/MM/yyyy", { locale: ptBR })}
                      </div>
                    </div>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                    <CardDescription>{item.summary}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      {item.content.substring(0, 150)}...
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Por: {item.author}</span>
                      {item.link && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={item.link} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Leia mais
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Todas as Notícias */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Todas as Notícias</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {regularNews.map((item) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Badge className={getCategoryColor(item.category)}>
                      {getCategoryLabel(item.category)}
                    </Badge>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-1" />
                      {format(item.date, "dd/MM/yyyy", { locale: ptBR })}
                    </div>
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <CardDescription className="text-sm">{item.summary}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {item.content.substring(0, 100)}...
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Por: {item.author}</span>
                    {item.link && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={item.link} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredNews.length === 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Newspaper className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Nenhuma notícia encontrada</h3>
                  <p className="text-muted-foreground">
                    Tente ajustar os filtros ou termos de busca
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default News;
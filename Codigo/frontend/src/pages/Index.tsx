
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, Users, FileText, Calendar, Shield, TrendingUp, ArrowRight } from "lucide-react";
import { SEO } from "@/components/SEO";
import heroImage from "@/assets/hero-accounting.jpg";

const Index = () => {
  const features = [
    {
      icon: Users,
      title: "Gestão de Clientes",
      description: "Controle completo de clientes e seus dados"
    },
    {
      icon: FileText,
      title: "Relatórios Avançados",
      description: "Relatórios detalhados de serviços prestados"
    },
    {
      icon: Calculator,
      title: "Calculadoras Tributárias",
      description: "Calcule direitos trabalhistas e tributos"
    },
    {
      icon: Calendar,
      title: "Agenda Tributária",
      description: "Calendário interativo com prazos importantes"
    },
    {
      icon: Shield,
      title: "Segurança Total",
      description: "Dados protegidos com criptografia avançada"
    },
    {
      icon: TrendingUp,
      title: "Análises Inteligentes",
      description: "Dashboards com insights do seu negócio"
    }
  ];

  return (
    <>
      <SEO />
      <div className="min-h-screen">
      {/* Hero Section */}
      <section 
        className="relative min-h-screen flex items-center justify-center text-white overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(rgba(46, 125, 50, 0.8), rgba(46, 125, 50, 0.9)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="text-center space-y-4 sm:space-y-6 relative z-10 max-w-4xl px-4 py-20">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-heading font-bold leading-tight animate-fade-in">
            Conttare <span className="block text-secondary animate-bounce-in" style={{ animationDelay: '0.3s' }}>Contabilidade</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl opacity-90 max-w-2xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '0.5s' }}>
            Sua solução completa em gestão contábil, tributária e trabalhista.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center pt-4 w-full max-w-md sm:max-w-none mx-auto">
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto text-sm sm:text-base lg:text-lg px-6 sm:px-8 py-3 sm:py-4 shadow-floating hover:shadow-elevated transition-smooth">
                Acessar Sistema
                <ArrowRight className="ml-2 w-4 sm:w-5 h-4 sm:h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Funcionalidades Completas
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
              Todas as ferramentas que seu escritório contábil precisa em um só lugar
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="gradient-card shadow-card border-0 transition-smooth hover:shadow-elevated group animate-slide-up" style={{ animationDelay: `${index * 150}ms` }}>
                  <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center group-hover:scale-110 transition-bounce">
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-xl text-foreground">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-center text-muted-foreground">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 lg:py-20 gradient-primary text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6">
            Pronto para transformar seu escritório?
          </h2>
          <p className="text-base sm:text-lg lg:text-xl opacity-90 mb-6 sm:mb-8 leading-relaxed">
            Junte-se a centenas de escritórios que já modernizaram sua gestão
            com a Conttare Contabilidade.
          </p>
          <Link to="/login">
            <Button size="lg" variant="secondary" className="text-sm sm:text-base lg:text-lg px-6 sm:px-8 py-3 sm:py-4 shadow-floating hover:shadow-elevated transition-smooth">
              Acessar Sistema
              <ArrowRight className="ml-2 w-4 sm:w-5 h-4 sm:h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
    </>
  );
};

export default Index;

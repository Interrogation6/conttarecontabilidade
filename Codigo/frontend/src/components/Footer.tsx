
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Clock } from "lucide-react";

const Footer = () => {
  return (
    <footer className="mt-auto bg-card text-card-foreground border-t">
      {/* faixa de destaque sutil no topo do rodapé */}
      <div className="h-0.5 w-full gradient-primary" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Logo e Descrição */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-3">
              <div className="w-7 h-7 bg-primary/15 rounded-lg flex items-center justify-center">
                <span className="text-primary font-bold text-xs">CC</span>
              </div>
              <div>
                <span className="font-bold text-lg text-foreground">Conttare</span>
                <div className="text-xs text-muted-foreground -mt-0.5">Contabilidade</div>
              </div>
            </div>
            <p className="text-muted-foreground mb-3 max-w-md text-sm">
              Seu escritório contábil de confiança. Oferecemos soluções completas em gestão tributária, 
              contábil e trabalhista para empresas de todos os portes.
            </p>
            <div className="flex space-x-3">
              <div className="flex items-center space-x-2 text-xs">
                <Clock className="w-4 h-4" />
                <span>Seg-Sex: 8h-18h</span>
              </div>
            </div>
          </div>

          {/* Links Rápidos */}
          <div>
            <h3 className="font-semibold text-base mb-3">Links Rápidos</h3>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link to="/dashboard" className="text-muted-foreground hover:text-foreground transition-smooth">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/calculators" className="text-muted-foreground hover:text-foreground transition-smooth">
                  Calculadoras
                </Link>
              </li>
              <li>
                <Link to="/tax-calendar" className="text-muted-foreground hover:text-foreground transition-smooth">
                  Agenda Tributária
                </Link>
              </li>
              <li>
                <Link to="/news" className="text-muted-foreground hover:text-foreground transition-smooth">
                  Notícias
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-muted-foreground hover:text-foreground transition-smooth">
                  Contato
                </Link>
              </li>
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h3 className="font-semibold text-base mb-3">Contato</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center space-x-2 text-sm">
                <Phone className="w-4 h-4 text-primary" />
                <span>(34) 3831-6201</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Mail className="w-4 h-4 text-primary" />
                <span>conttare@terra.com.br</span>
              </div>
              <div className="flex items-start space-x-2 text-sm">
                <MapPin className="w-4 h-4 text-primary mt-0.5" />
                <span className="leading-snug">Rua Cel. Rabêlo, 1450<br />Centro - Patrocínio-MG - CEP: 38740-000</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t mt-4 pt-4 text-center">
          <p className="text-muted-foreground text-xs">
            © 2024 Conttare Contabilidade. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

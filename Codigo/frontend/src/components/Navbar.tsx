
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, User, LogOut, Calculator, FileText, Users, Calendar, Clock, MessageSquare, Phone, ChevronDown } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const Navbar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: FileText },
    { name: "Clientes", path: "/manage-clients", icon: Users },
    { name: "Funcionários", path: "/manage-employees", icon: Users },
    { name: "Serviços", path: "/manage-services", icon: FileText },
    { name: "Relatórios", path: "/reports", icon: FileText },
    { name: "Calculadoras", path: "/calculators", icon: Calculator },
    { name: "Agenda Tributária", path: "/tax-calendar", icon: Calendar },
    { name: "Agenda de Atendimento", path: "/appointment-schedule", icon: Clock },
    { name: "Notícias", path: "/news", icon: FileText },
    { name: "Chat", path: "/chatbot", icon: MessageSquare },
    { name: "Contato", path: "/contact", icon: Phone }
  ];

  const isActive = (path: string) => location.pathname === path;

  const primaryPaths = new Set(["/dashboard", "/manage-clients", "/manage-employees", "/manage-services"]);
  const primaryItems = navItems.filter(item => primaryPaths.has(item.path));
  const secondaryItems = navItems.filter(item => !primaryPaths.has(item.path));

  return (
    <nav className="fixed top-0 w-full z-50 bg-card/95 backdrop-blur-md border-b shadow-card">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-3 transition-smooth hover:opacity-90 mr-4">
            <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-base">CC</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl text-primary leading-none">Conttare</span>
              <span className="text-sm text-muted-foreground leading-none hidden sm:inline">Contabilidade</span>
            </div>
          </Link>

          {/* Desktop Navigation - compact */}
          <TooltipProvider>
            <div className="hidden lg:flex items-center">
              <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-full border">
                {primaryItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Tooltip key={item.path}>
                      <TooltipTrigger asChild>
                        <Link
                          to={item.path}
                          className={`px-2 xl:px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium transition-smooth flex items-center gap-2 ${
                            active
                              ? "bg-card shadow-card text-foreground"
                              : "text-foreground/80 hover:bg-card"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="hidden xl:inline">{item.name}</span>
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">{item.name}</TooltipContent>
                    </Tooltip>
                  );
                })}

                {/* Mais (secondary) */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant={secondaryItems.some(i => isActive(i.path)) ? "default" : "ghost"} size="sm" className="rounded-full">
                      <span className="mr-1 hidden xl:inline">Mais</span>
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56">
                    <DropdownMenuLabel>Navegação</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {secondaryItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <DropdownMenuItem asChild key={item.path}>
                          <Link to={item.path} className={`flex items-center gap-2 ${isActive(item.path) ? "text-primary" : ""}`}>
                            <Icon className="w-4 h-4" />
                            <span>{item.name}</span>
                          </Link>
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </TooltipProvider>

          {/* User Actions */}
          <div className="flex items-center gap-2 pl-3 border-l">
            <Link to="/admin-profile">
              <Button variant="outline" size="sm" className="hidden sm:flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>{localStorage.getItem('auth_login') || 'Usuário'}</span>
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('auth_role');
                localStorage.removeItem('auth_login');
                window.location.href = '/login';
              }}
              title="Sair"
            >
              <LogOut className="w-4 h-4" />
            </Button>

            <ThemeToggle />

            {/* Mobile Menu */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="lg:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <div className="flex flex-col space-y-4 mt-6">
                  <div className="text-center pb-4 border-b">
                    <div className="font-bold text-lg text-primary">Conttare Contabilidade</div>
                    <div className="text-sm text-muted-foreground">Sistema de Gestão</div>
                  </div>
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsOpen(false)}
                        className={`px-4 py-3 rounded-lg text-sm font-medium transition-smooth flex items-center space-x-3 ${
                          isActive(item.path)
                            ? "bg-primary text-primary-foreground shadow-elevated"
                            : "text-foreground hover:bg-accent hover:text-accent-foreground"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

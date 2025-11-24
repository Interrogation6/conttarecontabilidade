import React, { useState, useEffect } from "react";
import { MessageSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "next-themes";

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Detectar tema inicial e também observar mudanças no DOM
    const checkDarkMode = () => {
      const isDarkMode = document.documentElement.classList.contains('dark');
      setIsDark(isDarkMode);
    };
    
    checkDarkMode();
    
    // Observar mudanças na classe dark do documento
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    
    return () => observer.disconnect();
  }, [theme, resolvedTheme]);

  // Atualizar quando o tema mudar via next-themes
  useEffect(() => {
    if (mounted) {
      const isDarkMode = (theme ?? resolvedTheme) === "dark";
      setIsDark(isDarkMode);
    }
  }, [theme, resolvedTheme, mounted]);
  
  // URL do iframe com parâmetro de tema se disponível
  const iframeSrc = `https://app.chatgptbuilder.io/webchat/?p=1300599${isDark ? '&theme=dark' : ''}`;

  // Se ainda não montou, retornar versão sem tema para evitar hidratação
  if (!mounted) {
    return (
      <>
        {!isOpen && (
          <Button
            onClick={() => setIsOpen(true)}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 h-12 w-12 sm:h-14 sm:w-14 rounded-full shadow-lg z-50 hover:scale-110 transition-transform"
            size="icon"
            aria-label="Abrir chat"
          >
            <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6" />
          </Button>
        )}
      </>
    );
  }

  return (
    <>
      {/* Botão flutuante do chat - só aparece quando o chat está fechado */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 h-12 w-12 sm:h-14 sm:w-14 rounded-full shadow-lg z-50 hover:scale-110 transition-transform dark:shadow-primary/50"
          size="icon"
          aria-label="Abrir chat"
        >
          <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6" />
        </Button>
      )}

      {/* Janela do chat */}
      {isOpen && (
        <div 
          className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-[calc(100vw-2rem)] sm:w-96 h-[500px] max-h-[calc(100vh-3rem)] z-50 shadow-2xl rounded-lg overflow-hidden border animate-in slide-in-from-bottom-5 duration-300 ${
            isDark 
              ? 'border-primary/30 bg-[hsl(122_22%_14%)] text-[hsl(77_100%_98%)] shadow-primary/20' 
              : 'border-border bg-card text-card-foreground'
          }`}
        >
          <Card className={`h-full flex flex-col border-0 ${isDark ? 'bg-[hsl(122_22%_14%)] text-[hsl(77_100%_98%)]' : 'bg-card text-card-foreground'}`}>
            <CardHeader className={`pb-3 pt-4 px-4 border-b bg-primary text-primary-foreground ${isDark ? 'border-primary/50' : 'border-border'}`}>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
                  Assistente Virtual
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/20 dark:hover:bg-primary-foreground/30"
                  aria-label="Fechar chat"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className={`flex-1 p-0 overflow-hidden relative ${isDark ? 'bg-[hsl(122_22%_14%)]' : 'bg-card'}`}>
              <div 
                className={`w-full h-full relative ${isDark ? 'bg-[hsl(122_22%_14%)]' : 'bg-card'}`}
                style={{
                  backgroundColor: isDark ? 'hsl(122 22% 14%)' : undefined,
                }}
              >
                {/* Overlay escuro para modo escuro */}
                {isDark && (
                  <div 
                    className="absolute inset-0 bg-[hsl(122_22%_14%)] pointer-events-none z-10"
                    style={{
                      mixBlendMode: 'multiply',
                      opacity: 0.3,
                    }}
                  />
                )}
                <iframe
                  src={iframeSrc}
                  key={isDark ? 'dark' : 'light'}
                  className="w-full h-full border-0"
                  title="Chatbot Assistente Virtual"
                  allow="microphone; camera"
                  style={{
                    backgroundColor: isDark ? 'hsl(122 22% 14%)' : '#ffffff',
                    colorScheme: isDark ? 'dark' : 'light',
                    filter: isDark ? 'brightness(0.6) contrast(1.2) saturate(0.8)' : 'none',
                  }}
                />
                {/* Overlay adicional para escurecer mais */}
                {isDark && (
                  <div 
                    className="absolute inset-0 bg-[hsl(122_22%_14%)] pointer-events-none z-20"
                    style={{
                      mixBlendMode: 'overlay',
                      opacity: 0.2,
                    }}
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};

export default ChatWidget;

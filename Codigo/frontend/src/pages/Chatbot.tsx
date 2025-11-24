import React, { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";
import { useTheme } from "next-themes";

const Chatbot = () => {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkDarkMode = () => {
      const isDarkMode = document.documentElement.classList.contains('dark');
      setIsDark(isDarkMode);
    };
    
    checkDarkMode();
    
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (mounted) {
      const isDarkMode = (theme ?? resolvedTheme) === "dark";
      setIsDark(isDarkMode);
    }
  }, [theme, resolvedTheme, mounted]);
  
  // URL do iframe com parâmetro de tema se disponível
  const iframeSrc = `https://app.chatgptbuilder.io/webchat/?p=1300599${isDark ? '&theme=dark' : ''}`;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Chatbot - Tira Dúvidas</h1>
          <p className="text-muted-foreground">Assistente virtual para suas dúvidas fiscais e trabalhistas</p>
        </div>

        <Card className={`h-[700px] flex flex-col ${isDark ? 'bg-[hsl(122_22%_14%)] text-[hsl(77_100%_98%)] border-primary/30' : 'bg-card text-card-foreground border-border'}`}>
          <CardHeader className={`border-b ${isDark ? 'border-primary/50' : 'border-border'}`}>
            <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-[hsl(77_100%_98%)]' : 'text-foreground'}`}>
              <MessageSquare className="w-5 h-5" />
              Chat com Assistente Virtual
            </CardTitle>
          </CardHeader>
          
          <CardContent className={`flex-1 p-0 overflow-hidden relative ${isDark ? 'bg-[hsl(122_22%_14%)]' : 'bg-card'}`}>
            <div className={`w-full h-full relative ${isDark ? 'bg-[hsl(122_22%_14%)]' : 'bg-card'}`}>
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
                className="w-full h-full border-0 rounded-b-lg"
                title="Chatbot Assistente Virtual"
                allow="microphone; camera"
                style={{
                  minHeight: '600px',
                  backgroundColor: isDark ? 'hsl(122 22% 14%)' : 'transparent',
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
    </Layout>
  );
};

export default Chatbot;
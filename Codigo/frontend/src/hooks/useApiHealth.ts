import { useState, useEffect } from 'react';
import { clientsApi } from '@/services/api';

export const useApiHealth = () => {
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        setIsLoading(true);
        await clientsApi.health();
        setIsHealthy(true);
      } catch (error) {
        console.warn('API health check failed:', error);
        setIsHealthy(false);
      } finally {
        setIsLoading(false);
      }
    };

    // Verificar saúde da API apenas uma vez no início
    checkHealth();
    
    // Verificar saúde da API a cada 30 segundos apenas se não estiver carregando
    const interval = setInterval(() => {
      if (!isLoading) {
        checkHealth();
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, [isLoading]);

  return { isHealthy, isLoading };
};

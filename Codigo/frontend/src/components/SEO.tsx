import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
}

export const SEO = ({ 
  title = "Conttare Contabilidade - Sistema de Gestão Contábil",
  description = "Sua solução completa em gestão contábil, tributária e trabalhista. Modernize seu escritório contábil com tecnologia de ponta.",
  keywords = "contabilidade, gestão tributária, sistema contábil, escritório contábil, relatórios financeiros",
  image = "/hero-accounting.jpg",
  url = window.location.href
}: SEOProps) => {
  useEffect(() => {
    // Update title
    document.title = title;

    // Update meta tags
    const updateMetaTag = (name: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let element = document.querySelector(selector) as HTMLMetaElement;
      
      if (!element) {
        element = document.createElement('meta');
        if (isProperty) {
          element.setAttribute('property', name);
        } else {
          element.setAttribute('name', name);
        }
        document.head.appendChild(element);
      }
      
      element.content = content;
    };

    // Standard meta tags
    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);

    // Open Graph meta tags
    updateMetaTag('og:title', title, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:image', image, true);
    updateMetaTag('og:url', url, true);
    updateMetaTag('og:type', 'website', true);

    // Twitter Card meta tags
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', image);
    updateMetaTag('twitter:card', 'summary_large_image');

    // Structured Data for Local Business
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "AccountingService",
      "name": "Conttare Contabilidade",
      "description": description,
      "url": url,
      "logo": image,
      "serviceType": ["Contabilidade", "Gestão Tributária", "Consultoria Empresarial"],
      "areaServed": "Brasil"
    };

    let jsonLdScript = document.querySelector('#structured-data') as HTMLScriptElement;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'structured-data';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }
    jsonLdScript.textContent = JSON.stringify(structuredData);

  }, [title, description, keywords, image, url]);

  return null;
};
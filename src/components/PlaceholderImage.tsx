import React, { useState } from 'react';

interface PlaceholderImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackText?: string;
  fallbackColor?: string;
}

const PlaceholderImage: React.FC<PlaceholderImageProps> = ({
  src,
  alt,
  className = '',
  fallbackText,
  fallbackColor = '#3b82f6'
}) => {
  const [hasError, setHasError] = useState(!src);
  const [isLoading, setIsLoading] = useState(!!src);

  const generatePlaceholderSVG = (text: string, color: string): string => {
    // Clean text from problematic UTF-16 characters
    const cleanText = text.replace(/[\uD800-\uDFFF]/g, '');
    
    const svgContent = `
      <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
        <rect width="100" height="100" fill="${color}"/>
        <text 
          x="50" 
          y="50" 
          font-family="Arial, sans-serif" 
          font-size="36" 
          font-weight="bold" 
          text-anchor="middle" 
          dy="0.35em" 
          fill="white"
        >
          ${cleanText}
        </text>
      </svg>
    `;
    
    try {
      // Properly encode Unicode characters
      const encodedSvg = encodeURIComponent(svgContent);
      return `data:image/svg+xml;charset=utf-8,${encodedSvg}`;
    } catch (error) {
      console.warn('Failed to encode SVG, using fallback:', error);
      // Fallback: simple text without encoding
      return `data:image/svg+xml;charset=utf-8,<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="${color}"/><text x="50" y="50" font-family="Arial, sans-serif" font-size="36" font-weight="bold" text-anchor="middle" dy="0.35em" fill="white">${cleanText}</text></svg>`;
    }
  };

  const getPlaceholderText = (): string => {
    if (fallbackText) return fallbackText.charAt(0).toUpperCase();
    if (alt) return alt.charAt(0).toUpperCase();
    return '?';
  };

  const generateColorFromText = (text: string): string => {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 60%, 50%)`;
  };

  const handleImageLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleImageError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  if (hasError || !src) {
    const placeholderText = getPlaceholderText();
    const color = fallbackColor === '#3b82f6' 
      ? generateColorFromText(alt || fallbackText || '?')
      : fallbackColor;
    
    return (
      <img
        src={generatePlaceholderSVG(placeholderText, color)}
        alt={alt}
        className={className}
      />
    );
  }

  return (
    <>
      {isLoading && (
        <div className={`${className} bg-gray-200 animate-pulse flex items-center justify-center`}>
          <div className="text-gray-400 text-xs">...</div>
        </div>
      )}
      <img
        src={src}
        alt={alt}
        className={`${className} ${isLoading ? 'hidden' : 'block'}`}
        onLoad={handleImageLoad}
        onError={handleImageError}
      />
    </>
  );
};

export default PlaceholderImage;

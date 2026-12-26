import { useState } from 'react';
import { IceCreamCone } from 'lucide-react';
import { isValidImageUrl } from '../services/pricing';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackColor?: string;
  label?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackColor = '#F68F9C',
  label,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = isValidImageUrl(src) ? src : '';

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#FFF5E9] text-[#54352F] ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, ${fallbackColor}33 0%, transparent 65%), radial-gradient(circle at 80% 75%, #75DCCB26 0%, transparent 60%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <IceCreamCone className="h-9 w-9 text-[#54352F]/70" strokeWidth={1.6} />
        {label ? <span className="px-4 text-center text-xs font-medium text-[#54352F]/80">{label}</span> : null}
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

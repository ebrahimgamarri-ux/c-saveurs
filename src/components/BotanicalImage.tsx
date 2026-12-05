import { useState } from 'react';
import { Sprout } from 'lucide-react';

interface BotanicalImageProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  aspectClass?: string;
}

export function BotanicalImage({
  src,
  alt,
  caption,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: BotanicalImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div
        className={`relative overflow-hidden border border-[#DFD8CA] bg-[#EBE6DF] ${aspectClass}`}
      >
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#EFEAE0] p-6 text-center">
            <Sprout className="h-8 w-8 text-[#14532D]" strokeWidth={1.5} />
            <p className="font-serif text-lg text-[#1C1917]">{alt}</p>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2 font-serif text-xs italic text-[#57534E]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

import React, { useEffect, useState } from 'react';

interface SparkAssetProps {
  id: string;
  label: string;
  className?: string;
  preferredExt?: 'webp' | 'svg';
}

export const SparkAsset: React.FC<SparkAssetProps> = ({
  id,
  label,
  className = 'w-16 h-16',
  preferredExt = 'webp',
}) => {
  const [ext, setExt] = useState<'webp' | 'svg' | 'fallback'>(preferredExt);

  useEffect(() => {
    setExt(preferredExt);
  }, [id, preferredExt]);

  const handleError = () => {
    if (ext === 'webp') {
      setExt('svg');
    } else if (ext === 'svg') {
      setExt('fallback');
    }
  };

  const src =
    ext === 'fallback'
      ? '/symbols/spark-core/need_help_now.webp'
      : `/symbols/spark-core/${id}.${ext}`;

  return (
    <img
      src={src}
      alt={label}
      className={`${className} object-contain select-none`}
      onError={handleError}
    />
  );
};

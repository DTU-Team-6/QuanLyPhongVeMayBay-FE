import { useState } from 'react';

export default function AirlineLogo({ airline, className = '' }) {
  const src = airline?.logoUrl?.trim();
  const [loaded, setLoaded] = useState(null);
  const [failed, setFailed] = useState(null);
  const showLogo = Boolean(src && loaded === src && failed !== src);

  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded ${className}`}>
      {!showLogo && (
        <span className="absolute inset-0 grid place-items-center text-[11px] font-bold">
          {airline?.maHang || '✈'}
        </span>
      )}
      {src && failed !== src && (
        <img
          key={src}
          src={src}
          alt=""
          className={`absolute inset-0 size-full object-contain p-0.5 ${showLogo ? '' : 'invisible'}`}
          onLoad={() => setLoaded(src)}
          onError={() => setFailed(src)}
        />
      )}
    </span>
  );
}

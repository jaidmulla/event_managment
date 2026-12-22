import { useState } from 'react';
import { useData } from '../../context/DataContext';
import type { ServiceItem } from '../../types/models';
import { ServiceIcon } from './BrandIcons';
import './DynamicServiceIcon.css';

type Props = { service: Pick<ServiceItem, 'iconKey' | 'iconMediaId'>; size?: number; fallbackSrc?: string };

export function DynamicServiceIcon({ service, size = 24, fallbackSrc }: Props) {
  const { mediaMap } = useData();
  const media = service.iconMediaId ? mediaMap[service.iconMediaId] : undefined;
  const src = media?.mimeType === 'image/gif' && media.dataUrl?.startsWith('data:image/gif;base64,')
    ? media.dataUrl : undefined;
  return <ServiceIconDisplay key={service.iconKey + ':' + (service.iconMediaId ?? 'default')} iconKey={service.iconKey} size={size} src={src} fallbackSrc={fallbackSrc} />;
}

function ServiceIconDisplay({ iconKey, size, src, fallbackSrc }: { iconKey: ServiceItem['iconKey']; size: number; src?: string; fallbackSrc?: string }) {
  const [failed, setFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);
  return (
    <span className={`dynamic-service-icon${src && !failed ? ' has-gif' : ''}`} aria-hidden="true">
      {src && !failed && <img className="dynamic-service-icon__gif" src={src} alt="" decoding="async" loading="lazy" onError={() => setFailed(true)} />}
      <span className="dynamic-service-icon__fallback">
        {fallbackSrc && !fallbackFailed
          ? <img className="dynamic-service-icon__png" src={fallbackSrc} alt="" width={size} height={size} decoding="async" onError={() => setFallbackFailed(true)} />
          : <ServiceIcon iconKey={iconKey} size={size} />}
      </span>
    </span>
  );
}

'use client';

import { MapPinned } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui';
import { loadKakaoMapSdk } from '@/lib/kakao-map/loader';

export interface KakaoMapPoint {
  id: string | number;
  name: string;
  latitude: number;
  longitude: number;
}

interface KakaoMapProps {
  items: KakaoMapPoint[];
}

type LoadStatus = 'loading' | 'ready' | 'missing-key' | 'error';

export function KakaoMap({ items }: KakaoMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (items.length === 0) return;

    let cancelled = false;

    loadKakaoMapSdk()
      .then((kakaoMaps) => {
        if (cancelled || !mapRef.current) return;

        const first = items[0];
        const map = new kakaoMaps.Map(mapRef.current, {
          center: new kakaoMaps.LatLng(first.latitude, first.longitude),
          level: items.length === 1 ? 4 : 6,
        });

        const bounds = new kakaoMaps.LatLngBounds();
        items.forEach((item) => {
          const position = new kakaoMaps.LatLng(item.latitude, item.longitude);
          new kakaoMaps.Marker({ map, position, title: item.name });
          bounds.extend(position);
        });

        if (items.length > 1) {
          map.setBounds(bounds);
        }

        setLoadStatus('ready');
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : '';
        setLoadStatus(message === 'KAKAO_MAP_APP_KEY_MISSING' ? 'missing-key' : 'error');
      });

    return () => {
      cancelled = true;
    };
  }, [items, retryCount]);

  const status = items.length === 0 ? 'empty' : loadStatus;

  const handleRetry = () => {
    setLoadStatus('loading');
    setRetryCount((count) => count + 1);
  };

  return (
    <section aria-label='일정 지도'>
      <div ref={mapRef} className='relative h-56 overflow-hidden rounded-2xl bg-violet-50'>
        {status !== 'ready' ? (
          <div className='absolute inset-0 flex flex-col items-center justify-center px-5 text-center text-violet-700'>
            <MapPinned aria-hidden='true' size={32} />
            <p className='mt-3 text-sm font-semibold'>
              {status === 'empty'
                ? '표시할 위치 정보가 없어요'
                : status === 'loading'
                  ? '지도를 불러오는 중이에요'
                  : status === 'missing-key'
                    ? 'Kakao Map 영역'
                    : '지도를 불러오지 못했어요'}
            </p>
            <p className='mt-1 text-xs leading-5 text-gray-500'>
              {status === 'empty'
                ? '좌표가 등록된 장소가 추가되면 지도에 표시돼요.'
                : status === 'loading'
                  ? '잠시만 기다려 주세요.'
                  : status === 'missing-key'
                    ? '카카오 지도 키가 설정되지 않아 아래 장소 목록으로 일정을 확인할 수 있어요.'
                    : '네트워크 또는 도메인 설정을 확인한 뒤 다시 시도해 주세요.'}
            </p>
            {status === 'error' ? (
              <Button className='mt-3' size='sm' variant='outline' onClick={handleRetry}>
                다시 시도
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
      {items.length > 0 ? (
        <ol aria-label='지도에 표시된 장소' className='mt-3 flex gap-2 overflow-x-auto pb-1'>
          {items.map((item, index) => (
            <li key={item.id} className='shrink-0 rounded-full bg-gray-100 px-3 py-1.5 text-xs text-gray-700'>
              {index + 1}. {item.name}
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

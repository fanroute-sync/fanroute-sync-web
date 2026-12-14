const KAKAO_SDK_SCRIPT_SELECTOR = 'script[data-kakao-map-sdk="true"]';

let kakaoMapsPromise: Promise<typeof window.kakao.maps> | null = null;

function waitForKakaoMapsReady(): Promise<typeof window.kakao.maps> {
  return new Promise((resolve, reject) => {
    if (typeof window.kakao?.maps?.load !== 'function') {
      reject(new Error('KAKAO_MAP_SDK_UNAVAILABLE'));
      return;
    }
    window.kakao.maps.load(() => {
      if (!window.kakao?.maps) {
        reject(new Error('KAKAO_MAP_SDK_UNAVAILABLE'));
        return;
      }
      resolve(window.kakao.maps);
    });
  });
}

export function loadKakaoMapSdk(
  appKey: string | undefined = process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY
): Promise<typeof window.kakao.maps> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('KAKAO_MAP_CLIENT_ONLY'));
  }

  if (typeof window.kakao?.maps?.load === 'function') {
    return waitForKakaoMapsReady();
  }

  const trimmedKey = appKey?.trim();
  if (!trimmedKey) {
    return Promise.reject(new Error('KAKAO_MAP_APP_KEY_MISSING'));
  }

  if (kakaoMapsPromise) {
    return kakaoMapsPromise;
  }

  kakaoMapsPromise = new Promise<typeof window.kakao.maps>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(KAKAO_SDK_SCRIPT_SELECTOR);
    const script = existingScript ?? document.createElement('script');

    const handleLoad = () => {
      waitForKakaoMapsReady()
        .then(resolve)
        .catch((error: unknown) => {
          kakaoMapsPromise = null;
          reject(error);
        });
    };

    const handleError = () => {
      script.remove();
      kakaoMapsPromise = null;
      reject(new Error('KAKAO_MAP_SDK_LOAD_FAILED'));
    };

    script.addEventListener('load', handleLoad, { once: true });
    script.addEventListener('error', handleError, { once: true });

    if (!existingScript) {
      script.async = true;
      script.dataset.kakaoMapSdk = 'true';
      script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(trimmedKey)}&autoload=false`;
      document.head.appendChild(script);
    }
  });

  return kakaoMapsPromise;
}

export function resetKakaoMapSdkLoaderForTest() {
  kakaoMapsPromise = null;
}

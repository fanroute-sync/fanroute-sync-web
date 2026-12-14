import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadKakaoMapSdk, resetKakaoMapSdkLoaderForTest } from '@/lib/kakao-map/loader';

describe('loadKakaoMapSdk', () => {
  afterEach(() => {
    resetKakaoMapSdkLoaderForTest();
    document.querySelectorAll('script[data-kakao-map-sdk="true"]').forEach((node) => node.remove());
    delete (window as { kakao?: unknown }).kakao;
  });

  it('rejects with KAKAO_MAP_APP_KEY_MISSING when app key is empty', async () => {
    await expect(loadKakaoMapSdk('')).rejects.toThrow('KAKAO_MAP_APP_KEY_MISSING');
  });

  it('injects Kakao SDK script with autoload=false and resolves after maps.load', async () => {
    const loadSpy = vi.fn((callback: () => void) => callback());
    const promise = loadKakaoMapSdk('test-kakao-key');

    const script = document.querySelector<HTMLScriptElement>('script[data-kakao-map-sdk="true"]');
    expect(script).not.toBeNull();
    expect(script?.src).toBe('https://dapi.kakao.com/v2/maps/sdk.js?appkey=test-kakao-key&autoload=false');

    (window as { kakao?: unknown }).kakao = { maps: { load: loadSpy } };
    script?.dispatchEvent(new Event('load'));

    const maps = await promise;
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(maps).toBe(window.kakao.maps);
  });

  it('removes failed script tag and rejects on load error', async () => {
    const promise = loadKakaoMapSdk('broken-key');
    const script = document.querySelector<HTMLScriptElement>('script[data-kakao-map-sdk="true"]');
    expect(script).not.toBeNull();

    script?.dispatchEvent(new Event('error'));

    await expect(promise).rejects.toThrow('KAKAO_MAP_SDK_LOAD_FAILED');
    expect(document.querySelector('script[data-kakao-map-sdk="true"]')).toBeNull();
  });
});

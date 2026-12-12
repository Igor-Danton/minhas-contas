/** Short, readable description of the phone and browser, for support over the phone. */
export function deviceDescription(ua: string = navigator.userAgent): string {
  const android = /Android\s([\d.]+)/.exec(ua);
  const ios = /OS (\d+)_(\d+)/.exec(ua);
  const system = android
    ? `Android ${android[1]}`
    : ios && /iPhone|iPad/.test(ua)
      ? `iPhone (iOS ${ios[1]}.${ios[2]})`
      : /Windows/.test(ua)
        ? 'Windows'
        : /Mac OS X/.test(ua)
          ? 'Mac'
          : /Linux/.test(ua)
            ? 'Linux'
            : 'sistema desconhecido';
  const browser = /SamsungBrowser\/([\d]+)/.exec(ua)
    ? `Samsung Internet ${/SamsungBrowser\/([\d]+)/.exec(ua)?.[1]}`
    : /Edg\/([\d]+)/.exec(ua)
      ? `Edge ${/Edg\/([\d]+)/.exec(ua)?.[1]}`
      : /Chrome\/([\d]+)/.exec(ua)
        ? `Chrome ${/Chrome\/([\d]+)/.exec(ua)?.[1]}`
        : /Firefox\/([\d]+)/.exec(ua)
          ? `Firefox ${/Firefox\/([\d]+)/.exec(ua)?.[1]}`
          : /Safari/.test(ua)
            ? 'Safari'
            : 'navegador desconhecido';
  return `${system}, ${browser}`;
}

export function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

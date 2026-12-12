declare const __APP_VERSION__: string;

/** Comes from package.json at build time (SemVer). Shown in Mais → Sobre. */
export const APP_VERSION: string =
  typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0-dev';

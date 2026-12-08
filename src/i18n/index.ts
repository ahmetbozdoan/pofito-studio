import {createContext, useContext} from 'react';
import {tr, type App, type Content, type Info} from '../content';
import {de} from './de';
import {en} from './en';

/**
 * Site dilleri. Türkçe kök adreste (/, /pofito/), diğerleri kendi önekinde (/en/, /de/pofito/).
 * Uygulama sayfalarının adresi her dilde aynı; bilgi sayfalarının adı dile göre değişir.
 */
export type Lang = 'tr' | 'en' | 'de';
export const LANGS: Lang[] = ['tr', 'en', 'de'];
export const bundles: Record<Lang, Content> = {tr, en, de};
/** og:locale ve hreflang için. */
export const LOCALE: Record<Lang, string> = {tr: 'tr_TR', en: 'en_US', de: 'de_DE'};

export const prefix = (lang: Lang) => (lang === 'tr' ? '' : `/${lang}`);
export const homePath = (lang: Lang) => `${prefix(lang)}/`;
export const appPath = (app: App, lang: Lang) => `${prefix(lang)}/${app.slug}/`;
export const infoPath = (page: Info, lang: Lang) => `${prefix(lang)}/${page.slug}/`;

/** Sayfanın kimliği: ana sayfa, bir uygulama (slug) ya da bir bilgi sayfası (anahtar). */
export type PageRef = {kind: 'home'} | {kind: 'app'; slug: string} | {kind: 'info'; key: Info['key']};

/** Aynı sayfanın verilen dildeki adresi (dil seçici ve hreflang). */
export function pathFor(ref: PageRef, lang: Lang) {
  if (ref.kind === 'home') return homePath(lang);
  if (ref.kind === 'app') return `${prefix(lang)}/${ref.slug}/`;
  return infoPath(bundles[lang].info.find((i) => i.key === ref.key)!, lang);
}

/** Adres yolunu çözer: dil ve sayfa. Bilinmeyen sayfa ana sayfa sayılır. */
export function parsePath(pathname: string): {lang: Lang; app: App | null; info: Info | null} {
  const parts = pathname.replace(/^\/+|\/+$/g, '').split('/');
  const lang: Lang = parts[0] === 'en' || parts[0] === 'de' ? parts[0] : 'tr';
  const slug = lang === 'tr' ? parts[0] : (parts[1] ?? '');
  const c = bundles[lang];
  return {lang, app: c.apps.find((a) => a.slug === slug) ?? null, info: c.info.find((i) => i.slug === slug) ?? null};
}

export const LangContext = createContext<Lang>('tr');
export const useLang = () => useContext(LangContext);
export const useContent = () => bundles[useLang()];

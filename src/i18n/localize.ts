import {tr, type App, type AppSection, type Faq} from '../content';

/** Bir uygulamanın çevrilen yazıları; görseller, bağlantılar ve kimlikler Türkçe kayıttan gelir. */
export type AppText = {
  name?: string;
  category: string;
  kind: string;
  tagline: string;
  summary: string;
  body: string;
  facts: string[];
  videoTitle: string;
  /** Bu dilde ayrı bir YouTube videosu varsa kimliği; yoksa Türkçe kayıttaki video. */
  video?: string;
  /** actions sırasıyla düğme yazıları. */
  actions?: string[];
  note?: string;
  join?: {title: string; body: string; steps: [label: string, hint: string][]};
  /** stills sırasıyla [başlık, açıklama]. */
  stills: [title: string, body: string][];
  teaches?: string;
  title?: string;
  sections?: AppSection[];
  faq?: Faq[];
};

/** App Store bağlantısının ülkesiz hâli: herkesi kendi ülkesinin mağazasına götürür (/tr/ yalnız Türkçe sayfalarda). */
export const globalStoreUrl = (url: string) => url.replace('apps.apple.com/tr/', 'apps.apple.com/');

export function localizeApps(texts: Record<string, AppText>): App[] {
  return tr.apps.map((app) => {
    const t = texts[app.id];
    if (!t) throw new Error(`Çeviri eksik: ${app.id}`);
    if (t.stills.length !== app.stills.length || !!app.sections !== !!t.sections || !!app.faq !== !!t.faq) throw new Error(`Çeviri eksik ya da fazla: ${app.id}`);
    return {
      ...app,
      appStore: app.appStore && {...app.appStore, url: globalStoreUrl(app.appStore.url)},
      name: t.name ?? app.name,
      category: {...app.category, label: t.category},
      kind: t.kind,
      tagline: t.tagline,
      summary: t.summary,
      body: t.body,
      facts: t.facts,
      videoTitle: t.videoTitle,
      video: t.video ?? app.video,
      actions: app.actions.map((a, i) => ({...a, label: t.actions?.[i] ?? a.label})),
      note: app.note && t.note,
      join: app.join && t.join && {title: t.join.title, body: t.join.body, steps: app.join.steps.map((s, i) => ({...s, label: t.join!.steps[i][0], hint: t.join!.steps[i][1]}))},
      stills: app.stills.map((s, i) => ({...s, title: t.stills[i][0], body: t.stills[i][1]})),
      teaches: app.teaches && t.teaches,
      title: app.title && t.title,
      sections: app.sections && t.sections,
      faq: app.faq && t.faq,
    };
  });
}

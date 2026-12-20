import type { SiteLocale } from "../i18n-prefix-seo";
import { en, type Messages } from "./en";

const LOADERS: Record<Exclude<SiteLocale, "en">, () => Promise<Messages>> = {
  zh: () => import("./zh").then((m) => m.zh),
  "zh-tw": () => import("./zh-tw").then((m) => m.zhTw),
  es: () => import("./es").then((m) => m.es),
  de: () => import("./de").then((m) => m.de),
  fr: () => import("./fr").then((m) => m.fr),
  ja: () => import("./ja").then((m) => m.ja),
  ko: () => import("./ko").then((m) => m.ko),
  pt: () => import("./pt").then((m) => m.pt),
  it: () => import("./it").then((m) => m.it),
  nl: () => import("./nl").then((m) => m.nl),
  ru: () => import("./ru").then((m) => m.ru),
  pl: () => import("./pl").then((m) => m.pl),
  tr: () => import("./tr").then((m) => m.tr),
  vi: () => import("./vi").then((m) => m.vi),
  id: () => import("./id").then((m) => m.id),
};

const CACHE: Partial<Record<SiteLocale, Messages>> = { en };

export async function loadMessages(locale: SiteLocale): Promise<Messages> {
  const hit = CACHE[locale];
  if (hit) return hit;
  if (locale === "en") return en;
  const loaded = await LOADERS[locale]();
  CACHE[locale] = loaded;
  return loaded;
}

export function seedMessages(locale: SiteLocale, messages?: Messages): Messages {
  if (messages && !CACHE[locale]) CACHE[locale] = messages;
  return CACHE[locale] ?? messages ?? en;
}

export function getMessages(locale: SiteLocale): Messages {
  return CACHE[locale] ?? en;
}

export function fmt(tpl: string, vars: Record<string, string | number>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

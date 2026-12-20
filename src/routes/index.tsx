import { createFileRoute } from "@tanstack/react-router";
import { DirectoryView } from "../components/directory";
import { getMessages, loadMessages } from "../lib/i18n";
import { buildMultilingualHeadLinks, type SiteLocale } from "../lib/i18n-prefix-seo";

const ORIGIN = "https://assetruff.windseed.app";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const locale = context.getLocale() as SiteLocale;
    const messages = await loadMessages(locale);
    return { locale, messages };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? "en";
    const m = loaderData?.messages ?? getMessages(locale);
    return {
      meta: [
        { title: `AssetRuff — ${m.brandTag}` },
        { name: "description", content: m.heroSubtitle },
        { property: "og:title", content: `AssetRuff — ${m.brandTag}` },
        { property: "og:description", content: m.heroSubtitle },
        { property: "og:type", content: "website" },
      ],
      links: buildMultilingualHeadLinks(ORIGIN, "/", locale),
    };
  },
  component: IndexPage,
});

function IndexPage() {
  const { locale } = Route.useLoaderData();
  return <DirectoryView locale={locale} />;
}

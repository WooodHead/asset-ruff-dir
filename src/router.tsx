import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { createLocaleRouterRewrite, type SiteLocale } from "./lib/i18n-prefix-seo";
import { MissingPage } from "./components/missing";

export interface RouterContext {
  getLocale: () => SiteLocale;
}

export function getRouter() {
  let activeLocale: SiteLocale = "en";
  return createRouter({
    routeTree,
    context: { getLocale: () => activeLocale } satisfies RouterContext,
    rewrite: createLocaleRouterRewrite(
      () => activeLocale,
      (locale) => { activeLocale = locale; },
    ),
    notFoundMode: "root",
    defaultNotFoundComponent: () => <MissingPage />,
    scrollRestoration: true,
    scrollRestorationBehavior: "instant",
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}

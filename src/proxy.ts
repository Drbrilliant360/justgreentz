import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// next-intl locale routing. (This file is named middleware.ts on Next.js <= 15.)
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Studio, admin, Next internals, files with an extension
  // and the share image (crawlers must get it without a locale redirect).
  matcher: "/((?!api|studio|admin|_next|_vercel|.*opengraph-image|.*\\..*).*)",
};

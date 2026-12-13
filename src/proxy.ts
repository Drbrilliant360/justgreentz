import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// next-intl locale routing. (This file is named middleware.ts on Next.js <= 15.)
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Studio, admin, Next internals and files with an extension.
  matcher: "/((?!api|studio|admin|_next|_vercel|.*\\..*).*)",
};

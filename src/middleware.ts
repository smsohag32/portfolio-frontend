import { NextRequest, NextResponse } from "next/server";

/**
 * UX gate for private areas. The cookie is readable by the client, so this
 * is not the security boundary: every write endpoint on the API verifies the
 * JWT independently.
 */
function readUser(req: NextRequest): { role?: string } | null {
   const raw = req.cookies.get("sohag")?.value;
   if (!raw || !req.cookies.get("token")?.value) return null;
   try {
      return JSON.parse(decodeURIComponent(raw));
   } catch {
      return null;
   }
}

export function middleware(req: NextRequest) {
   const { pathname, search } = req.nextUrl;
   const user = readUser(req);
   const isAdmin = user?.role === "admin";

   if (isAdmin) return NextResponse.next();

   const login = new URL("/sohag/login", req.url);
   login.searchParams.set("next", `${pathname}${search}`);
   return NextResponse.redirect(login);
}

export const config = {
   matcher: ["/admin/:path*"],
};

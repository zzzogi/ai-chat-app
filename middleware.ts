import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

// Built from the edge-safe config only — see auth.config.ts for why.
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  if (!req.auth) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
});

// Only page routes — API routes check auth() themselves and return a JSON
// 401 instead of a redirect, since a fetch() caller can't follow one.
export const config = {
  matcher: ["/", "/chat/:path*"],
};

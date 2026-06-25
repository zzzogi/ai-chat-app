import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe subset of the auth config — no Prisma, no bcrypt. Middleware
 * runs in the Edge runtime by default and can't load either, so it builds
 * its own NextAuth instance from just this file. The full config (auth.ts)
 * extends this with the Credentials provider for use in Server
 * Components/Route Handlers, which run on Node and can use Prisma freely.
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    session: ({ session, token }) => {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};

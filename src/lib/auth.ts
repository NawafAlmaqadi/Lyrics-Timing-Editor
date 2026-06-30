import { PrismaAdapter } from "@auth/prisma-adapter";
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "./prisma";
export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as NextAuthOptions["adapter"],
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID ? [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! })] : []),
  ],
  session: { strategy: "database" },
  callbacks: { session({ session, user }) { if (session.user) (session.user as any).id = user.id; return session; } },
  pages: { signIn: "/auth/signin" },
};
declare module "next-auth" {
  interface Session { user: { id: string; name?: string|null; email?: string|null; image?: string|null } }
}

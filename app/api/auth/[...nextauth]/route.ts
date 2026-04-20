import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Django API",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

        try {
          const tokenRes = await fetch(`${API_URL}/auth/jwt/create/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              username: credentials.username,
              password: credentials.password,
            }),
          });

          if (!tokenRes.ok) throw new Error("Invalid credentials");
          const tokens = await tokenRes.json();

          const userRes = await fetch(`${API_URL}/auth/users/me/`, {
            headers: { Authorization: `Bearer ${tokens.access}` },
          });

          if (!userRes.ok) throw new Error("Failed to fetch user profile");
          const user = await userRes.json();

          return {
            id: user.id.toString(),
            name: user.username,
            role: user.role,
            accessToken: tokens.access,
            refreshToken: tokens.refresh,
          };
        } catch (error) {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Manual refresh triggered by the client
      if (trigger === "update" && session?.accessToken) {
        token.accessToken = session.accessToken;
      }

      if (user) {
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      // Also propagate the refresh token so the client interceptor can use it
      session.refreshToken = token.refreshToken; 
      if (session.user) {
        session.user.role = token.role;
        session.user.id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24,
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
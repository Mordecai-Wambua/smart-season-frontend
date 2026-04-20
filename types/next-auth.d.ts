import { DefaultSession } from "next-auth";

declare module "next-auth" {
  // 1. Extend the session object
  interface Session {
    accessToken?: string;
    refreshToken?: string;
    user: {
      id: string;
      role: "ADMIN" | "FIELD_AGENT";
    } & DefaultSession["user"];
  }

  // 2. Extend the user object returned from the authorize callback
  interface User {
    id: string;
    name: string;
    role: "ADMIN" | "FIELD_AGENT";
    accessToken: string;
    refreshToken: string;
  }
}

declare module "next-auth/jwt" {
  // 3. Extend the JWT token
  interface JWT {
    id: string;
    role: "ADMIN" | "FIELD_AGENT";
    accessToken: string;
    refreshToken: string;
  }
}
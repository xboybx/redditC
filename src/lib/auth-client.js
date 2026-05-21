import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
    baseURL: process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || "http://localhost:3000"
});

export const { signIn, signUp, useSession, signOut } = authClient;

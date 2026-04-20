"use client";

import { SessionProvider, useSession, signOut } from "next-auth/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { useState, useLayoutEffect } from "react";
import { setAuthToken, api } from "@/lib/api";
import axios from "axios";

function AuthAxiosInterceptor({ children }: { children: React.ReactNode }) {
  const { data: session, update } = useSession();

  useLayoutEffect(() => {
    if (session?.accessToken) {
      setAuthToken(session.accessToken as string);
    } else {
      setAuthToken(null);
    }
  }, [session]);

  useLayoutEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const prevRequest = error?.config;

        if (error?.response?.status === 401 && !prevRequest?._retry) {
          prevRequest._retry = true;

          try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
            const res = await axios.post(`${API_URL}/auth/jwt/refresh/`, {
              refresh: session?.refreshToken
            });

            const newAccessToken = res.data.access;

            await update({ accessToken: newAccessToken });

            prevRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
            return api(prevRequest);
          } catch (refreshError) {
            signOut({ callbackUrl: "/login" });
          }
        }

        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, [session?.refreshToken, update]);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 1,
      },
    },
  }));

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <AuthAxiosInterceptor>
          {children}
        </AuthAxiosInterceptor>
      </QueryClientProvider>
    </SessionProvider>
  );
}
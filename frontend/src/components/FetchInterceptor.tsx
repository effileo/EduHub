"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

export function FetchInterceptor() {
  const isIntercepted = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined" && !isIntercepted.current) {
      isIntercepted.current = true;
      const originalFetch = window.fetch;
      const supabase = createClient();
      
      window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
        let url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
        
        // Intercept relative /api/ calls
        if (url.startsWith("/api/")) {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';
          url = `${apiUrl}${url}`;
          
          const { data } = await supabase.auth.getSession();
          const token = data.session?.access_token;
          
          init = init || {};
          
          // Only modify headers if it's a plain object (fetch API accepts Headers object too)
          const newHeaders = new Headers(init.headers);
          if (token) {
            newHeaders.set("Authorization", `Bearer ${token}`);
          }
          init.headers = newHeaders;
          
          if (typeof input === "string" || input instanceof URL) {
            input = url;
          } else {
            // Reconstruct the Request object with the new URL
            input = new Request(url, input);
          }
        }
        
        return originalFetch(input, init);
      };
    }
  }, []);

  return null;
}

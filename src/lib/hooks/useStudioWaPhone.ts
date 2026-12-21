"use client";

import { useQuery } from "@tanstack/react-query";
import { appEnv } from "@/lib/env";

export const PUBLIC_STUDIO_CONTACT_QUERY_KEY = ["public-studio-contact"] as const;

interface PublicContactResponse {
  studioName?: string;
  waPhone?: string;
}

async function fetchPublicContact(): Promise<PublicContactResponse> {
  const res = await fetch("/api/public/contact", { cache: "no-store" });
  if (!res.ok) return { waPhone: appEnv.adminWaPhone };
  return (await res.json()) as PublicContactResponse;
}

export function useStudioWaPhone(overridePhone?: string | null): string {
  const { data } = useQuery({
    queryKey: PUBLIC_STUDIO_CONTACT_QUERY_KEY,
    queryFn: fetchPublicContact,
    staleTime: 60_000,
    enabled: !overridePhone,
  });
  return overridePhone?.trim() || data?.waPhone?.trim() || appEnv.adminWaPhone;
}

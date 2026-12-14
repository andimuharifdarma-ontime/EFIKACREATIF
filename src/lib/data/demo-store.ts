"use client";

import { useEffect, useState } from "react";
import type {
  ArticleItem,
  AuditLogItem,
  IncentiveRecord,
  LeadRecord,
  MeetingRecord,
  PaymentRecord,
  PortfolioItem,
  ProjectFileVersion,
  ProjectRecord,
  QuotationRecord,
  RevisionItem,
  ServiceItem,
  UserProfile,
} from "@/lib/domain/types";
import type { StudioSettingDto } from "@/lib/db/workspace-mapper";

export interface DemoAppState {
  me: UserProfile | null;
  profiles: UserProfile[];
  leads: LeadRecord[];
  quotations: QuotationRecord[];
  projects: ProjectRecord[];
  payments: PaymentRecord[];
  projectFiles: ProjectFileVersion[];
  revisions: RevisionItem[];
  meetings: MeetingRecord[];
  incentives: IncentiveRecord[];
  portfolios: PortfolioItem[];
  services: ServiceItem[];
  articles: ArticleItem[];
  settings: StudioSettingDto | null;
  auditLogs: AuditLogItem[];
  loaded: boolean;
}

function createEmptyState(): DemoAppState {
  return {
    me: null,
    profiles: [],
    leads: [],
    quotations: [],
    projects: [],
    payments: [],
    projectFiles: [],
    revisions: [],
    meetings: [],
    incentives: [],
    portfolios: [],
    services: [],
    articles: [],
    settings: null,
    auditLogs: [],
    loaded: false,
  };
}

let memoryState: DemoAppState = createEmptyState();
const listeners = new Set<() => void>();
let inflightFetch: Promise<void> | null = null;

function notify() {
  listeners.forEach((fn) => fn());
}

export async function refreshWorkspaceState(): Promise<void> {
  if (typeof window === "undefined") return;
  if (inflightFetch) return inflightFetch;

  inflightFetch = (async () => {
    try {
      const res = await fetch("/api/workspace", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as Partial<DemoAppState>;
        memoryState = { ...createEmptyState(), ...data, loaded: true };
      } else {
        memoryState = { ...createEmptyState(), loaded: true };
      }
    } catch {
      memoryState = { ...memoryState, loaded: true };
    } finally {
      inflightFetch = null;
      notify();
    }
  })();

  return inflightFetch;
}

export function updateDemoState(updater: (prev: DemoAppState) => DemoAppState): void {
  memoryState = updater(memoryState);
  notify();
}

export function resetDemoState(): void {
  memoryState = createEmptyState();
  notify();
}

export function useDemoState(): {
  state: DemoAppState;
  update: typeof updateDemoState;
  refresh: typeof refreshWorkspaceState;
  reset: typeof resetDemoState;
} {
  const [state, setState] = useState<DemoAppState>(() => memoryState);

  useEffect(() => {
    const onChange = () => setState(memoryState);
    listeners.add(onChange);
    void refreshWorkspaceState();
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  return {
    state,
    update: updateDemoState,
    refresh: refreshWorkspaceState,
    reset: resetDemoState,
  };
}

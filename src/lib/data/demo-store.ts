"use client";

import { useEffect, useState } from "react";
import type {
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
  UserProfile,
} from "@/lib/domain/types";
import { SEED_PORTFOLIOS } from "./seed-catalog";
import {
  SEED_AUDIT_LOGS,
  SEED_INCENTIVES,
  SEED_LEADS,
  SEED_MEETINGS,
  SEED_PAYMENTS,
  SEED_PROFILES,
  SEED_PROJECT_FILES,
  SEED_PROJECTS,
  SEED_QUOTATIONS,
  SEED_REVISIONS,
} from "./seed-workspace";

export interface DemoAppState {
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
  auditLogs: AuditLogItem[];
}

const STORAGE_KEY = "efika_creative_demo_state_v1";

function createInitialState(): DemoAppState {
  return {
    profiles: SEED_PROFILES,
    leads: SEED_LEADS,
    quotations: SEED_QUOTATIONS,
    projects: SEED_PROJECTS,
    payments: SEED_PAYMENTS,
    projectFiles: SEED_PROJECT_FILES,
    revisions: SEED_REVISIONS,
    meetings: SEED_MEETINGS,
    incentives: SEED_INCENTIVES,
    portfolios: SEED_PORTFOLIOS,
    auditLogs: SEED_AUDIT_LOGS,
  };
}

let memoryState: DemoAppState = createInitialState();
const listeners = new Set<() => void>();

function loadPersistedState(): DemoAppState {
  if (typeof window === "undefined") return memoryState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return memoryState;
    const parsed = JSON.parse(raw) as Partial<DemoAppState>;
    memoryState = { ...createInitialState(), ...parsed };
  } catch {
    memoryState = createInitialState();
  }
  return memoryState;
}

export function updateDemoState(updater: (prev: DemoAppState) => DemoAppState): void {
  memoryState = updater(memoryState);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
    } catch {
      // ignore storage quota errors
    }
  }
  listeners.forEach((fn) => fn());
}

export function resetDemoState(): void {
  memoryState = createInitialState();
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  listeners.forEach((fn) => fn());
}

export function useDemoState(): {
  state: DemoAppState;
  update: typeof updateDemoState;
  reset: typeof resetDemoState;
} {
  const [state, setState] = useState<DemoAppState>(() => memoryState);

  useEffect(() => {
    setState(loadPersistedState());
    const onChange = () => setState(memoryState);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  return { state, update: updateDemoState, reset: resetDemoState };
}

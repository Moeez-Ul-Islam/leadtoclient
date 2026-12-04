"use client";
import { useCallback, useEffect, useState } from "react";
import { loadWorkspace, updateDraftStatus } from "../lib/data/workspace-repository";
import type { Draft, Lead } from "../lib/domain/types";
import { sampleDrafts, sampleLeads, sampleSuppression } from "../lib/domain/sample-data";

export function useLeadToClientWorkspace(onError: (message: string) => void) {
  const [leads, setLeads] = useState<Lead[]>(sampleLeads);
  const [drafts, setDrafts] = useState<Draft[]>(sampleDrafts);
  const [suppression, setSuppression] = useState(sampleSuppression);
  const [liveNeon, setLiveNeon] = useState(false);
  const [selectedId, setSelectedId] = useState(sampleLeads[0].id);

  useEffect(() => {
    loadWorkspace().then((workspace) => {
      if (!workspace) return;
      setLeads(workspace.leads); setDrafts(workspace.drafts); setSuppression(workspace.suppression);
      setSelectedId(workspace.leads[0]?.id || ""); setLiveNeon(true);
    }).catch(() => onError("Neon data could not be loaded"));
  }, [onError]);

  const updateDraft = useCallback(async (id: string, status: "approved" | "rejected") => {
    if (liveNeon) await updateDraftStatus(id, status);
    setDrafts((current) => current.map((draft) => draft.id === id ? { ...draft, status } : draft));
  }, [liveNeon]);

  return { leads, drafts, suppression, liveNeon, selectedId, setSelectedId, updateDraft };
}

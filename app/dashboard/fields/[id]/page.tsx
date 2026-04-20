"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { getField, createFieldUpdate, updateField, getUsers, FieldUpdate } from "@/lib/api";
import {
  ArrowLeft, Calendar, User, Clock, AlertTriangle, Leaf, MessageSquare
} from "lucide-react";

export default function FieldDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const fieldId = params.id as string;

  const { data: session } = useSession();
  const userRole = session?.user?.role;

  // Form States
  const [note, setNote] = useState("");
  const [isIssue, setIsIssue] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>("");
  const [selectedPlantingDate, setSelectedPlantingDate] = useState<string>("");

  // 1. Fetch Field Data
  const { data: field, isLoading, isError } = useQuery({
    queryKey: ["field", fieldId],
    queryFn: () => getField(fieldId),
  });

  // 2. Fetch Users (Optimized: Only fetch if the user is an Admin)
  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
    enabled: userRole === "ADMIN",
  });
  const fieldAgents = users?.filter(user => user.role === "FIELD_AGENT") || [];

  // 3. Mutation: Add Timeline Update
  const addUpdateMutation = useMutation({
    mutationFn: createFieldUpdate,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["field", fieldId] });
      setNote("");
      setIsIssue(false);
    },
  });

  // 4. Mutation: Assign Agent (Admin Only)
  const assignAgentMutation = useMutation({
    mutationFn: (agentId: number) => updateField(fieldId, { agent: agentId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["field", fieldId] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] }); // Keep dashboard metrics fresh
      setSelectedAgentId("");
    },
  });

  // 5. Mutation: Set Planting Date (Admin Only)
  const setPlantingDateMutation = useMutation({
    mutationFn: (dateStr: string) => updateField(fieldId, { planting_date: dateStr }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["field", fieldId] });
      setSelectedPlantingDate("");
    },
  });

  // 6. Mutation: Promote Stage
  const promoteStageMutation = useMutation({
    mutationFn: (newStage: string) => updateField(fieldId, { stage: newStage }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["field", fieldId] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const handleSubmitUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!note.trim()) return;

    addUpdateMutation.mutate({
      field: parseInt(fieldId),
      note: note.trim(),
      is_issue: isIssue,
    });
  };

  const handleAssignAgent = () => {
    if (selectedAgentId) {
      assignAgentMutation.mutate(parseInt(selectedAgentId));
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-muted animate-pulse font-medium tracking-widest uppercase text-xs">
          Loading Field Profile...
        </div>
      </div>
    );
  }

  if (isError || !field) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl mb-4 text-foreground">Field Not Found</h2>
        <button onClick={() => router.back()} className="gregori-btn-outline">
          Go Back
        </button>
      </div>
    );
  }

  // Defensive check for nullable planting_date
  const formattedDate = field.planting_date
    ? new Date(field.planting_date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "Not planted yet";

  // Stage Progression Logic
  const stageProgression = ["READY", "PLANTED", "GROWING", "HARVESTED"];
  const currentStageIndex = stageProgression.indexOf(field.stage?.toUpperCase());
  const nextStage = currentStageIndex >= 0 ? stageProgression[currentStageIndex + 1] : null;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-5xl mx-auto">

      {/* Top Navigation */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-[10px] font-semibold tracking-widest uppercase text-muted hover:text-gregori-green transition-colors"
      >
        <ArrowLeft size={14} /> Back to Dashboard
      </button>

      {/* Header Section */}
      <header className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-8 border-b border-border">
        <div>
          <div className="flex items-center gap-4 mb-3">
            <h1 className="text-4xl lg:text-5xl font-serif text-foreground">{field.name}</h1>
            <StatusBadge status={field.status} />
          </div>
          <div className="text-sm text-muted flex flex-wrap items-center gap-3">
            <span className="uppercase tracking-widest">{field.crop_type}</span>
            <span className="w-1 h-1 rounded-full bg-(--border) inline-block"></span>
            <span>Current Stage: <span className="font-semibold text-gregori-green">{field.stage}</span></span>

            {nextStage && (
              <button
                onClick={() => promoteStageMutation.mutate(nextStage)}
                disabled={promoteStageMutation.isPending}
                className="ml-2 bg-background text-foreground hover:text-gregori-green border border-border hover:border-gregori-green text-[9px] uppercase tracking-widest font-bold py-1 px-3 rounded-full transition-colors disabled:opacity-50"
              >
                {promoteStageMutation.isPending ? "Updating..." : `Promote to ${nextStage}`}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

        {/* Left Column: Details & Input Form */}
        <div className="space-y-10 lg:col-span-1">

          {/* Details Card */}
          <section className="gregori-card space-y-6">
            <h3 className="text-[10px] font-semibold tracking-[0.15em] uppercase text-gregori-green border-b border-border pb-3">
              Field Specifications
            </h3>

            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <Calendar className="text-muted w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted">
                    {field.planting_date ? "Planted On" : "Planting Status"}
                  </p>
                  {field.planting_date ? (
                    <p className="text-sm font-medium text-foreground">{formattedDate}</p>
                  ) : (
                    userRole === "ADMIN" ? (
                      <div className="mt-1 flex flex-col gap-2">
                        <input
                          type="date"
                          value={selectedPlantingDate}
                          onChange={(e) => setSelectedPlantingDate(e.target.value)}
                          className="gregori-input py-2! px-3! text-xs w-full cursor-pointer"
                          disabled={setPlantingDateMutation.isPending}
                        />
                        {selectedPlantingDate && (
                          <button
                            onClick={() => setPlantingDateMutation.mutate(selectedPlantingDate)}
                            disabled={setPlantingDateMutation.isPending}
                            className="bg-gregori-green text-white text-[10px] uppercase tracking-widest font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity w-full flex justify-center disabled:opacity-50"
                          >
                            {setPlantingDateMutation.isPending ? "Setting..." : "Set Planting Date"}
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-foreground">{formattedDate}</p>
                    )
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <User className="text-muted w-4 h-4 mt-0.5 shrink-0" />
                <div className="flex-1 w-full">
                  <p className="text-xs text-muted">Assigned Agent</p>

                  {field.agent_name ? (
                    <p className="text-sm font-medium text-foreground">{field.agent_name}</p>
                  ) : (
                    // Dynamic Unassigned UI based on Role
                    userRole === "ADMIN" ? (
                      <div className="mt-1 flex flex-col gap-2">
                        <select
                          value={selectedAgentId}
                          onChange={(e) => setSelectedAgentId(e.target.value)}
                          className="gregori-input py-2! px-3! text-xs w-full cursor-pointer"
                          disabled={assignAgentMutation.isPending}
                        >
                          <option value="">-- Select Agent --</option>
                          {fieldAgents.map(agent => (
                            <option key={agent.id} value={agent.id}>{agent.username}</option>
                          ))}
                        </select>
                        {selectedAgentId && (
                          <button
                            onClick={handleAssignAgent}
                            disabled={assignAgentMutation.isPending}
                            className="bg-gregori-green text-white text-[10px] uppercase tracking-widest font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity w-full flex justify-center disabled:opacity-50"
                          >
                            {assignAgentMutation.isPending ? "Assigning..." : "Assign to Field"}
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-foreground">Unassigned</p>
                    )
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* New Update Form */}
          <section className="gregori-card bg-gregori-green text-white border-none relative overflow-hidden">
            {/* Subtle Background Pattern */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '16px 16px' }} />

            <div className="relative z-10">
              <h3 className="text-[10px] font-semibold tracking-[0.15em] uppercase text-white/70 mb-6 flex items-center gap-2">
                <MessageSquare size={14} /> Log Field Update
              </h3>

              <form onSubmit={handleSubmitUpdate} className="space-y-6">
                <div>
                  <textarea
                    required
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Enter observation notes, stage changes, or risk factors..."
                    className="w-full bg-white/5 border border-white/20 rounded-xl p-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/60 focus:bg-white/10 transition-all min-h-30 resize-none"
                    disabled={addUpdateMutation.isPending}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="is_issue"
                    checked={isIssue}
                    onChange={(e) => setIsIssue(e.target.checked)}
                    className="w-4 h-4 accent-amber-500 cursor-pointer shrink-0"
                    disabled={addUpdateMutation.isPending}
                  />
                  <label htmlFor="is_issue" className="text-sm text-white/80 cursor-pointer select-none">
                    Flag as Critical Issue
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={addUpdateMutation.isPending || !note.trim()}
                  className="w-full bg-white text-gregori-green text-[11px] font-bold tracking-[0.15em] uppercase px-8 py-4 hover:bg-opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {addUpdateMutation.isPending ? "Submitting..." : "Submit Update"}
                </button>
              </form>
            </div>
          </section>
        </div>

        {/* Right Column: Timeline */}
        <div className="lg:col-span-2">
          <h3 className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted mb-8 flex items-center gap-3">
            <div className="w-6 h-px bg-(--muted)"></div>
            Historical Timeline
          </h3>

          {field.updates.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-border rounded-2xl bg-white/50">
              <p className="text-sm text-muted">No updates have been logged for this field yet.</p>
            </div>
          ) : (
            <div className="relative border-l border-border ml-3 md:ml-4 space-y-10 pb-8">
              {field.updates.map((update) => (
                <TimelineItem key={update.id} update={update} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// Sub-Components
// ==========================================

function StatusBadge({ status }: { status: string }) {
  let badgeClasses = "px-3 py-1 text-[10px] uppercase tracking-widest font-bold rounded-full border ";

  if (status === "At Risk") {
    badgeClasses += "bg-amber-50 border-amber-200 text-amber-700";
  } else if (status === "Completed") {
    badgeClasses += "bg-gray-50 border-gray-200 text-gray-500";
  } else {
    badgeClasses += "bg-emerald-50 border-emerald-200 text-emerald-700";
  }

  return (
    <span className={badgeClasses}>
      {status}
    </span>
  );
}

// Strictly typed the update parameter to remove ESLint 'any' warnings
function TimelineItem({ update }: { update: FieldUpdate }) {
  const date = new Date(update.created_at);
  const formattedTime = date.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' });
  const formattedDate = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <div className="relative pl-8 md:pl-10">
      {/* Timeline Node */}
      <div className={`absolute -left-[1.3rem] top-1 w-10 h-10 rounded-full border-4 border-(--background) flex items-center justify-center shrink-0 ${update.is_issue ? "bg-amber-100 text-amber-600" : "bg-gregori-green text-white"
        }`}>
        {update.is_issue ? <AlertTriangle size={14} /> : <Leaf size={14} />}
      </div>

      {/* Content Card */}
      <div className={`gregori-card p-5 ${update.is_issue ? 'border-amber-200 bg-amber-50/30' : ''}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
          <span className="text-sm font-semibold text-foreground">
            {update.agent_name}
          </span>
          <div className="flex items-center gap-2 text-[10px] tracking-widest uppercase text-muted font-medium">
            <Clock size={12} /> {formattedDate} at {formattedTime}
          </div>
        </div>

        <p className="text-sm text-foreground font-light leading-relaxed whitespace-pre-wrap">
          {update.note}
        </p>
      </div>
    </div>
  );
}
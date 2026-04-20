"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createField, getUsers } from "@/lib/api";
import Link from "next/link";
import { ArrowLeft, AlertCircle, Sprout } from "lucide-react";
import { AxiosError } from "axios";

export default function NewFieldPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Form State
  const [name, setName] = useState("");
  const [cropType, setCropType] = useState("");
  const [plantingDate, setPlantingDate] = useState("");
  const [stage, setStage] = useState("READY");
  const [agentId, setAgentId] = useState<string>("");

  const [formError, setFormError] = useState<string | null>(null);

  const { data: users, isLoading: isLoadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });

  const fieldAgents = users?.filter((user) => user.role === "FIELD_AGENT") || [];

  const createMutation = useMutation({
    mutationFn: createField,
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      router.push(`/dashboard/fields/${data.id}`);
    },
    // Strictly typed for Django REST Framework validation errors
    onError: (err: AxiosError<Record<string, string[]>>) => {
      if (err.response?.data && typeof err.response.data === "object") {
        const errData = err.response.data;
        const firstErrorKey = Object.keys(errData)[0];

        if (firstErrorKey && Array.isArray(errData[firstErrorKey])) {
          const errorMessage = errData[firstErrorKey][0];
          const formattedKey =
            firstErrorKey.charAt(0).toUpperCase() +
            firstErrorKey.slice(1).replace("_", " ");
          setFormError(`${formattedKey}: ${errorMessage}`);
          return;
        }
      }

      setFormError("Failed to create field. Please check your connection and try again.");
    },
  });

  // Using React.FormEvent explicitly avoids the DOM namespace collision
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    createMutation.mutate({
      name,
      crop_type: cropType,
      planting_date: plantingDate ? plantingDate : undefined,
      stage,
      agent: agentId ? parseInt(agentId) : undefined,
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <Link
        href="/dashboard"
        className="flex items-center gap-2 text-[10px] font-semibold tracking-widest uppercase text-muted hover:text-gregori-green transition-colors w-fit"
      >
        <ArrowLeft size={14} /> Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-4xl font-serif text-foreground mb-2">
          Register New Field
        </h1>
        <p className="text-sm text-muted">
          Add a new agricultural plot to the system and assign it to an agent.
        </p>
      </div>

      <div className="gregori-card">
        {formError && (
          <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 leading-relaxed font-medium">
              {formError}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="gregori-label" htmlFor="name">
                Field Name / ID
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., North Acre Plot B"
                className="gregori-input"
                disabled={createMutation.isPending}
              />
            </div>

            <div>
              <label className="gregori-label" htmlFor="cropType">
                Crop Type
              </label>
              <input
                id="cropType"
                type="text"
                required
                value={cropType}
                onChange={(e) => setCropType(e.target.value)}
                placeholder="e.g., Maize"
                className="gregori-input"
                disabled={createMutation.isPending}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="gregori-label" htmlFor="plantingDate">
                Planting Date (Optional)
              </label>
              <input
                id="plantingDate"
                type="date"
                value={plantingDate}
                onChange={(e) => setPlantingDate(e.target.value)}
                className="gregori-input text-foreground"
                disabled={createMutation.isPending}
              />
            </div>

            <div>
              <label className="gregori-label" htmlFor="stage">
                Initial Stage
              </label>
              <select
                id="stage"
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="gregori-input cursor-pointer"
                disabled={createMutation.isPending}
              >
                <option value="READY">Ready</option>
                <option value="PLANTED">Planted</option>
                <option value="GROWING">Growing</option>
                <option value="HARVESTED">Harvested</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <label className="gregori-label" htmlFor="agentId">
              Assign Field Agent
            </label>
            <select
              id="agentId"
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              className="gregori-input cursor-pointer"
              disabled={createMutation.isPending || isLoadingUsers}
            >
              <option value="">-- Unassigned --</option>
              {fieldAgents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.username}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted mt-2 font-light">
              You can leave this unassigned and delegate it later.
            </p>
          </div>

          <div className="pt-8">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="gregori-btn w-full flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {createMutation.isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Sprout size={16} /> Register Field
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
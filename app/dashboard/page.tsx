"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboard, Field } from "@/lib/api";
import { AlertCircle, Leaf, ShieldAlert, CheckCircle2, ChevronRight, Calendar, User, Map } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/StatusBadge";
import React from "react";

export default function DashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard"],
    queryFn: getDashboard,
  });

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-muted animate-pulse font-medium tracking-widest uppercase text-xs">
          Loading Dashboard...
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-6 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-700">
        <AlertCircle size={20} className="shrink-0" />
        <span>Failed to load dashboard data. Please check your connection or try again later.</span>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

      {/* Header Section */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border">
        <div>
          <h1 className="text-4xl mb-2 text-foreground">Operations Overview</h1>
          <p className="text-sm text-muted">
            {data.insights.message}
          </p>
        </div>

        {data.role === "ADMIN" && (
          <Link href="/dashboard/fields/new" className="gregori-btn shrink-0">
            + New Field
          </Link>
        )}
      </header>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard
          title="Active Fields"
          value={data.status_breakdown.Active}
          icon={<Leaf className="text-emerald-500" />}
        />
        <MetricCard
          title="At Risk"
          value={data.status_breakdown["At Risk"]}
          icon={<ShieldAlert className="text-amber-500" />}
        />
        <MetricCard
          title="Completed"
          value={data.status_breakdown.Completed}
          icon={<CheckCircle2 className="text-gregori-green" />}
        />
      </div>

      {/* Field Cards List */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl text-foreground">
            {data.role === "ADMIN" ? "Recently Updated Fields" : "Your Recent Fields"}
          </h3>
          <span className="text-[10px] font-semibold tracking-widest text-muted uppercase">
            {data.fields.length} Showing
          </span>
        </div>

        {data.fields.length === 0 ? (
          <div className="gregori-card text-center py-16">
            <div className="w-16 h-16 bg-background rounded-full border border-border flex items-center justify-center mx-auto mb-4">
              <Map className="text-muted w-8 h-8" />
            </div>
            <h4 className="text-xl mb-2 text-foreground">No Fields Found</h4>
            <p className="text-sm text-muted max-w-md mx-auto">
              {data.role === "ADMIN"
                ? "There are no fields currently registered in the system."
                : "You do not have any active fields assigned to your account for this season."}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {data.fields.map((field) => (
              <FieldCard key={field.id} field={field} userRole={data.role} />
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

// ==========================================
// Sub-Components
// ==========================================

function MetricCard({ title, value, icon }: { title: string, value: number, icon: React.ReactNode }) {
  return (
    <div className="gregori-card flex items-center justify-between p-6">
      <div>
        <p className="gregori-label">{title}</p>
        <p className="text-4xl font-serif mt-2 text-foreground">{value}</p>
      </div>
      <div className="w-12 h-12 bg-background rounded-full border border-border flex items-center justify-center shrink-0">
        {icon}
      </div>
    </div>
  );
}

function FieldCard({ field, userRole }: { field: Field, userRole: string }) {
  // Defensive check for nullable planting_date
  const formattedDate = field.planting_date
    ? new Date(field.planting_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "Not planted yet";

  return (
    <Link
      href={`/dashboard/fields/${field.id}`}
      className="group bg-(--surface) border border-border rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md hover:border-gregori-green/30 transition-all cursor-pointer"
    >
      {/* Left: Basic Info */}
      <div className="flex items-center gap-5 flex-1">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${field.status === "At Risk" ? "bg-amber-100 text-amber-600" :
          field.status === "Completed" ? "bg-gray-100 text-gray-500" :
            "bg-emerald-50 text-emerald-600"
          }`}>
          {field.status === "At Risk" ? <ShieldAlert size={24} /> :
            field.status === "Completed" ? <CheckCircle2 size={24} /> :
              <Leaf size={24} />}
        </div>

        <div>
          <h4 className="text-xl font-serif text-foreground group-hover:text-gregori-green transition-colors mb-1">
            {field.name}
          </h4>
          <div className="flex items-center gap-3 text-xs text-muted font-medium">
            <span className="uppercase tracking-wider">{field.crop_type}</span>
            <span className="w-1 h-1 rounded-full bg-(--border)"></span>
            <span>Stage: {field.stage}</span>
          </div>
        </div>
      </div>

      {/* Middle: Dates & Assignment */}
      <div className="flex items-center gap-8 flex-wrap md:flex-nowrap md:w-auto text-sm text-muted border-t border-border pt-4 md:pt-0 md:border-t-0">
        <div className="flex items-center gap-2 min-w-35">
          <Calendar size={16} className="text-gregori-green opacity-50 shrink-0" />
          <span>{field.planting_date ? `Planted ${formattedDate}` : formattedDate}</span>
        </div>

        {/* Only show the assigned agent if the user is an ADMIN */}
        {userRole === "ADMIN" && (
          <div className="flex items-center gap-2 min-w-30">
            <User size={16} className="text-gregori-green opacity-50 shrink-0" />
            <span className="truncate">{field.agent_name || "Unassigned"}</span>
          </div>
        )}
      </div>

      {/* Right: Status Badge & Action */}
      <div className="flex items-center justify-between md:justify-end gap-6 shrink-0">
        <StatusBadge status={field.status} />

        <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center group-hover:bg-gregori-green group-hover:border-gregori-green transition-colors shrink-0">
          <ChevronRight size={16} className="text-muted group-hover:text-white transition-colors" />
        </div>
      </div>
    </Link>
  );
}


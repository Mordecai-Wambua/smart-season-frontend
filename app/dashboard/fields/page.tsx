"use client";

import React, { useState, useEffect } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getFields, Field, PaginatedFields } from "@/lib/api";
import Link from "next/link";
import {
  Search, Filter, Map, Leaf, ShieldAlert, CheckCircle2,
  Calendar, User, ChevronRight, AlertCircle, Plus, Users
} from "lucide-react";

import { StatusBadge } from "@/components/StatusBadge";


function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function FieldsDirectoryPage() {
  // 1. UI Input States (Updates instantly as user types)
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("");
  const [assignment, setAssignment] = useState("");
  const [page, setPage] = useState(1);

  // 2. Debounced Search State (Waits 500ms after the user stops typing)
  const debouncedSearch = useDebounce(searchInput, 500);

  // 3. Fetch fields using the DEBOUNCED search term
  const { data, isLoading, isError } = useQuery({
    queryKey: ["fields", { search: debouncedSearch, status, assignment, page }],
    queryFn: () => getFields({ search: debouncedSearch, status, assignment, page }),
    placeholderData: keepPreviousData,
  });

  // Handle DRF Pagination structure safely
  const isPaginated = (data: any): data is PaginatedFields => {
    return data && typeof data === 'object' && 'results' in data;
  };

  const fieldsList: Field[] = isPaginated(data) ? data.results : (Array.isArray(data) ? data : []);
  const totalCount = isPaginated(data) ? data.count : (Array.isArray(data) ? data.length : 0);
  const hasNext = isPaginated(data) ? data.next !== null : false;
  const hasPrevious = isPaginated(data) ? data.previous !== null : false;

  if (isLoading && !data) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-muted animate-pulse font-medium tracking-widest uppercase text-xs">
          Loading Directory...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-700">
        <AlertCircle size={20} />
        <span>Failed to load fields. Please check your connection or try again later.</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border">
        <div>
          <h1 className="text-4xl font-serif text-foreground mb-2">Master Field Directory</h1>
          <p className="text-sm text-muted">
            Search, filter, and manage all agricultural plots across the system.
          </p>
        </div>

        <Link href="/dashboard/fields/new" className="gregori-btn flex items-center gap-2 shrink-0">
          <Plus size={16} /> New Field
        </Link>
      </header>

      <div className="flex flex-col md:flex-row gap-4">
        {/* Search Bar */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-muted" />
          </div>
          <input
            type="text"
            placeholder="Search by field name or crop type..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPage(1);
            }}
            className="w-full pl-12 pr-4 py-3 bg-white border border-border rounded-xl text-sm focus:outline-none focus:border-gregori-green focus:ring-1 focus:ring-gregori-green transition-all"
          />
        </div>

        {/* Assignment Filter */}
        <div className="relative shrink-0 md:w-48">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Users className="h-4 w-4 text-muted" />
          </div>
          <select
            value={assignment}
            onChange={(e) => { setAssignment(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-8 py-3 bg-white border border-border rounded-xl text-sm appearance-none focus:outline-none focus:border-gregori-green focus:ring-1 focus:ring-gregori-green transition-all cursor-pointer"
          >
            <option value="">All Assignments</option>
            <option value="unassigned">Unassigned Only</option>
            <option value="assigned">Assigned Only</option>
          </select>
        </div>

        {/* Status Filter Dropdown */}
        <div className="relative shrink-0 md:w-48">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Filter className="h-4 w-4 text-muted" />
          </div>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-8 py-3 bg-white border border-border rounded-xl text-sm appearance-none focus:outline-none focus:border-gregori-green focus:ring-1 focus:ring-gregori-green transition-all cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="At Risk">At Risk</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between text-xs font-semibold tracking-widest text-muted uppercase">
          <span>Total Fields Found: {totalCount}</span>
        </div>

        {fieldsList.length === 0 ? (
          <div className="gregori-card text-center py-20">
            <div className="w-16 h-16 bg-background rounded-full border border-border flex items-center justify-center mx-auto mb-4">
              <Map className="text-muted w-8 h-8" />
            </div>
            <h4 className="text-xl mb-2 text-foreground">No fields found</h4>
            <p className="text-sm text-muted max-w-md mx-auto">
              Your current search or filter criteria yielded no results from the database.
            </p>
            {(debouncedSearch || status || assignment) && (
              <button
                onClick={() => { setSearchInput(""); setStatus(""); setAssignment(""); setPage(1); }}
                className="mt-6 text-xs font-semibold tracking-widest uppercase text-gregori-green hover:opacity-70 transition-opacity"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {fieldsList.map((field) => (
              <FieldDirectoryCard key={field.id} field={field} />
            ))}
          </div>
        )}
      </section>

      {/* Backend Pagination Controls */}
      {isPaginated(data) && (hasNext || hasPrevious) && (
        <div className="flex items-center justify-between pt-6 border-t border-border">
          <button
            disabled={!hasPrevious}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="gregori-btn-outline disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-xs font-semibold tracking-widest text-muted uppercase">
            Page {page}
          </span>
          <button
            disabled={!hasNext}
            onClick={() => setPage(p => p + 1)}
            className="gregori-btn-outline disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

// ==========================================
// Sub-Components
// ==========================================

function FieldDirectoryCard({ field }: { field: Field }) {
  const formattedDate = field.planting_date
    ? new Date(field.planting_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "Not planted yet";

  return (
    <Link
      href={`/dashboard/fields/${field.id}`}
      className="group bg-white border border-border rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md hover:border-gregori-green/30 transition-all cursor-pointer"
    >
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

      <div className="flex items-center gap-8 flex-wrap md:flex-nowrap md:w-auto text-sm text-muted border-t border-border pt-4 md:pt-0 md:border-t-0">
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-gregori-green opacity-50 shrink-0" />
          <span>{field.planting_date ? `Planted ${formattedDate}` : formattedDate}</span>
        </div>

        <div className="flex items-center gap-2 min-w-30">
          <User size={16} className="text-gregori-green opacity-50 shrink-0" />
          <span className="truncate">{field.agent_name || "Unassigned"}</span>
        </div>
      </div>

      <div className="flex items-center justify-between md:justify-end gap-6 shrink-0">
        <StatusBadge status={field.status} />

        <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center group-hover:bg-gregori-green group-hover:border-gregori-green transition-colors shrink-0">
          <ChevronRight size={16} className="text-muted group-hover:text-white transition-colors" />
        </div>
      </div>
    </Link>
  );
}

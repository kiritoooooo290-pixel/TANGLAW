"use client";

import { Search } from "lucide-react";

export function SearchBar({ value, onChange, placeholder = "Search lessons, posts, or topics" }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <Search className="h-4 w-4 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Search learning content and community posts"
        className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
      />
    </div>
  );
}

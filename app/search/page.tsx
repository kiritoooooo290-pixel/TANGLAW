"use client";

import { Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SearchBar } from "@/components/SearchBar";
import { circuitLessons, subjects } from "@/lib/mockData";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { SearchItem } from "@/lib/types";

type SearchResult = SearchItem & {
  href: string;
  searchableContent: string;
};

const learningResults: SearchResult[] = [
  ...subjects.map((subject) => ({
    id: `subject:${subject.id}`,
    type: "Subject" as const,
    title: subject.name,
    description: subject.description,
    href: `/learn/${subject.id}`,
    searchableContent: `${subject.name} ${subject.description}`,
  })),
  ...circuitLessons.map((lesson) => ({
    id: `lesson:${lesson.id}`,
    type: "Lesson" as const,
    title: lesson.title,
    description: `${lesson.subject} · ${lesson.difficulty} · ${lesson.duration}`,
    href: `/learn/circuit-analysis/${lesson.id}`,
    searchableContent: [
      lesson.title,
      lesson.subject,
      lesson.difficulty,
      lesson.duration,
      lesson.explanation,
      ...lesson.keyConcepts,
      ...lesson.equations,
      ...lesson.examples,
      lesson.challenge,
    ].join(" "),
  })),
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [communityResults, setCommunityResults] = useState<SearchResult[]>([]);
  const [isLoadingCommunity, setIsLoadingCommunity] = useState(isSupabaseConfigured());
  const [communityError, setCommunityError] = useState(
    isSupabaseConfigured() ? null : "Community search is unavailable until Supabase is configured.",
  );

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let active = true;
    const loadCommunityPosts = async () => {
      const { data, error } = await getSupabaseClient()
        .from("community_posts")
        .select("id, title, category, author, content")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (!active) return;
      if (error) {
        setCommunityError(`Unable to search community posts: ${error.message}`);
        setIsLoadingCommunity(false);
        return;
      }

      setCommunityResults(data.map((post) => ({
        id: `post:${post.id}`,
        type: "Post",
        title: post.title,
        description: `${post.category} · by ${post.author}\n${post.content}`,
        href: `/community/${post.id}`,
        searchableContent: `${post.title} ${post.category} ${post.author} ${post.content}`,
      })));
      setCommunityError(null);
      setIsLoadingCommunity(false);
    };

    void loadCommunityPosts();
    return () => {
      active = false;
    };
  }, []);

  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return [];

    const searchableResults = [...learningResults, ...communityResults];
    return searchableResults.filter((item) => {
      const content = `${item.title} ${item.type} ${item.searchableContent}`.toLowerCase();
      return terms.every((term) => content.includes(term));
    });
  }, [communityResults, query]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3 text-sky-700">
            <Search className="h-6 w-6" />
            <p className="text-sm font-medium uppercase tracking-[0.14em]">Search</p>
          </div>

          <div className="mt-6">
            <SearchBar value={query} onChange={setQuery} placeholder="Search community and learning content" />
          </div>

          {query.trim() && communityError && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{communityError}</p>}

          {query.trim() && (
            <div className="mt-8 space-y-4">
              {isLoadingCommunity && <p role="status" className="text-sm text-slate-500">Loading community posts...</p>}
              {results.length > 0 ? results.map((result) => (
                <Link key={result.id} href={result.href} className="block rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-sky-200 hover:bg-sky-50/50">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-sky-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-700">{result.type}</span>
                    <Sparkles className="h-4 w-4 text-slate-400" />
                  </div>
                  <h2 className="mt-3 text-xl font-semibold text-slate-900">{result.title}</h2>
                  <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm leading-6 text-slate-600">{result.description}</p>
                </Link>
              )) : !isLoadingCommunity && (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-slate-500">
                  No results found for “{query}”.
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

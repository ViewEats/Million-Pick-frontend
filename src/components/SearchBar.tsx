"use client";

import { useState } from "react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  hasSearched?: boolean;
}

const POPULAR_QUERIES = [
  "맛집",
  "스테이크",
  "라멘",
  "스시",
  "한식 맛집",
  "이탈리안",
  "냉면",
  "삼겹살",
];

export default function SearchBar({ onSearch, isLoading, hasSearched }: SearchBarProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    } else if (hasSearched) {
      onSearch("");
    }
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="음식 검색... (예: 스테이크, 라멘, 한식 맛집)"
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
        />
        <button
          type="submit"
          disabled={isLoading || (!query.trim() && !hasSearched)}
          className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white text-sm font-semibold rounded-xl transition-colors"
        >
          {isLoading ? "검색 중..." : "검색"}
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        {POPULAR_QUERIES.map((q) => (
          <button
            key={q}
            onClick={() => {
              setQuery(q);
              onSearch(q);
            }}
            disabled={isLoading}
            className="px-3 py-1 text-xs bg-gray-100 hover:bg-orange-100 hover:text-orange-600 text-gray-600 rounded-full transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

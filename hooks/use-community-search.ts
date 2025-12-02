"use client";

import { useState, useCallback, useEffect } from "react";
import { debounce } from "lodash";

export interface SearchResult {
  result_type: "post" | "comment" | "user";
  id: string;
  title: string;
  content: string;
  author_name: string;
  author_username: string;
  author_avatar_url: string;
  category_name: string;
  created_at: string;
  like_count: number;
  comment_count: number;
  view_count: number;
  post_slug: string;
  rank: number;
}

export interface GroupedResults {
  posts: SearchResult[];
  comments: SearchResult[];
  users: SearchResult[];
}

export interface SearchResponse {
  results: SearchResult[];
  grouped: GroupedResults;
  total: number;
}

export function useCommunitySearch() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [groupedResults, setGroupedResults] = useState<GroupedResults>({
    posts: [],
    comments: [],
    users: [],
  });
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query: string, limit: number = 20) => {
      if (!query.trim() || query.trim().length < 2) {
        setResults([]);
        setGroupedResults({ posts: [], comments: [], users: [] });
        setTotal(0);
        setError(null);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const searchParams = new URLSearchParams({
          q: query.trim(),
          limit: limit.toString(),
        });

        const response = await fetch(`/api/community/search?${searchParams}`);

        if (!response.ok) {
          throw new Error("검색 요청이 실패했습니다.");
        }

        const data: SearchResponse = await response.json();

        setResults(data.results || []);
        setGroupedResults(
          data.grouped || { posts: [], comments: [], users: [] }
        );
        setTotal(data.total || 0);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "검색 중 오류가 발생했습니다."
        );
        setResults([]);
        setGroupedResults({ posts: [], comments: [], users: [] });
        setTotal(0);
      } finally {
        setIsLoading(false);
      }
    }, 300), // 300ms debounce
    []
  );

  // immediate search function (no debounce)
  const searchImmediate = useCallback(
    async (query: string, limit: number = 20) => {
      if (!query.trim() || query.trim().length < 2) {
        setResults([]);
        setGroupedResults({ posts: [], comments: [], users: [] });
        setTotal(0);
        setError(null);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const searchParams = new URLSearchParams({
          q: query.trim(),
          limit: limit.toString(),
        });

        const response = await fetch(`/api/community/search?${searchParams}`);

        if (!response.ok) {
          throw new Error("검색 요청이 실패했습니다.");
        }

        const data: SearchResponse = await response.json();

        setResults(data.results || []);
        setGroupedResults(
          data.grouped || { posts: [], comments: [], users: [] }
        );
        setTotal(data.total || 0);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "검색 중 오류가 발생했습니다."
        );
        setResults([]);
        setGroupedResults({ posts: [], comments: [], users: [] });
        setTotal(0);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // cleanup debounced function on unmount
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const clearResults = useCallback(() => {
    setResults([]);
    setGroupedResults({ posts: [], comments: [], users: [] });
    setTotal(0);
    setError(null);
    setIsLoading(false);
    debouncedSearch.cancel();
  }, [debouncedSearch]);

  return {
    // state
    isLoading,
    results,
    groupedResults,
    total,
    error,
    // actions
    search: debouncedSearch,
    searchImmediate,
    clearResults,
  };
}

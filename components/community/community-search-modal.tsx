"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Search,
  FileText,
  MessageCircle,
  User,
  Hash,
  Calendar,
  Eye,
  Heart,
  MessageSquare,
} from "lucide-react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCommunitySearch, SearchResult } from "@/hooks/use-community-search";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";

interface CommunitySearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommunitySearchModal({
  open,
  onOpenChange,
}: CommunitySearchModalProps) {
  const [query, setQuery] = useState("");
  const {
    isLoading,
    results,
    groupedResults,
    total,
    error,
    search,
    clearResults,
  } = useCommunitySearch();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  // search when query changes
  useEffect(() => {
    if (query.trim()) {
      search(query);
    } else {
      clearResults();
    }
  }, [query, search, clearResults]);

  // focus input when modal opens
  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // clear query when modal closes
  useEffect(() => {
    if (!open) {
      setQuery("");
      clearResults();
    }
  }, [open, clearResults]);

  const handleSelect = useCallback(
    (result: SearchResult) => {
      onOpenChange(false);

      if (result.result_type === "post" || result.result_type === "comment") {
        router.push(`/community/${result.post_slug}`);
      } else if (result.result_type === "user") {
        router.push(`/community/profile/${result.author_username}`);
      }
    },
    [router, onOpenChange]
  );

  const formatDate = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), {
      addSuffix: true,
      locale: ko,
    });
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case "post":
        return <FileText className="h-4 w-4" />;
      case "comment":
        return <MessageCircle className="h-4 w-4" />;
      case "user":
        return <User className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getResultTypeLabel = (type: string) => {
    switch (type) {
      case "post":
        return "게시글";
      case "comment":
        return "댓글";
      case "user":
        return "사용자";
      default:
        return "게시글";
    }
  };

  const highlightText = (text: string, searchQuery: string) => {
    if (!searchQuery.trim()) return text;

    const regex = new RegExp(
      `(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
      "gi"
    );
    const parts = text.split(regex);

    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark
          key={index}
          className="bg-yellow-200 dark:bg-yellow-900 rounded px-0.5"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="커뮤니티 검색"
      description="게시글, 댓글, 사용자를 검색할 수 있습니다"
      className="max-w-2xl shadow-[0_0_40px_rgba(34,197,94,0.4)] animate-in fade-in-0 zoom-in-95 duration-500 data-[state=open]:shadow-[0_0_60px_rgba(34,197,94,0.6)] transition-shadow"
      position="top"
      showCloseButton={true}
    >
      <CommandInput
        ref={inputRef}
        placeholder="게시글, 댓글, 사용자 검색..."
        value={query}
        onValueChange={setQuery}
      />

      <CommandList className="max-h-[400px]">
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-muted border-t-foreground"></div>
              검색 중...
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-red-500">{error}</div>
          </div>
        )}

        {!isLoading &&
          !error &&
          query.trim() &&
          groupedResults.posts.length === 0 &&
          groupedResults.comments.length === 0 &&
          groupedResults.users.length === 0 && (
            <CommandEmpty>
              <div className="flex flex-col items-center gap-2 py-4">
                <Search className="h-8 w-8 text-muted-foreground" />
                <div className="text-sm font-medium">검색 결과가 없습니다</div>
                <div className="text-xs text-muted-foreground">
                  다른 키워드로 시도해보세요
                </div>
              </div>
            </CommandEmpty>
          )}

        {!isLoading &&
          !error &&
          (groupedResults.posts.length > 0 ||
            groupedResults.comments.length > 0 ||
            groupedResults.users.length > 0) && (
            <>
              {groupedResults.posts.length > 0 && (
                <div className="px-2 py-1">
                  <div className="text-sm font-semibold text-muted-foreground mb-2">
                    게시글
                  </div>
                  {groupedResults.posts.map((result) => (
                    <div
                      key={`post-${result.id}`}
                      onClick={() => handleSelect(result)}
                      className="flex flex-col items-start gap-2 p-3 cursor-pointer hover:bg-muted/50 rounded-md"
                    >
                      <div className="flex items-start gap-2 w-full">
                        <div className="flex-shrink-0 mt-0.5">
                          {getResultIcon(result.result_type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="text-xs">
                              {getResultTypeLabel(result.result_type)}
                            </Badge>
                            {result.category_name && (
                              <Badge variant="outline" className="text-xs">
                                <Hash className="h-3 w-3 mr-1" />
                                {result.category_name}
                              </Badge>
                            )}
                          </div>
                          <div className="font-medium text-sm mb-1 truncate">
                            {highlightText(result.title, query)}
                          </div>
                          <div className="text-xs text-muted-foreground mb-2 line-clamp-2">
                            {highlightText(result.content, query)}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Avatar className="h-4 w-4">
                                <AvatarImage src={result.author_avatar_url} />
                                <AvatarFallback className="text-xs">
                                  {result.author_username?.[0] ||
                                    result.author_name?.[0] ||
                                    "?"}
                                </AvatarFallback>
                              </Avatar>
                              <span>
                                {highlightText(
                                  result.author_username || result.author_name,
                                  query
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(result.created_at)}
                            </div>
                            <div className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {result.view_count}
                            </div>
                            <div className="flex items-center gap-1">
                              <Heart className="h-3 w-3" />
                              {result.like_count}
                            </div>
                            <div className="flex items-center gap-1">
                              <MessageSquare className="h-3 w-3" />
                              {result.comment_count}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {groupedResults.comments.length > 0 && (
                <div className="px-2 py-1">
                  <div className="text-sm font-semibold text-muted-foreground mb-2">
                    댓글
                  </div>
                  {groupedResults.comments.map((result) => (
                    <div
                      key={`comment-${result.id}`}
                      onClick={() => handleSelect(result)}
                      className="flex flex-col items-start gap-2 p-3 cursor-pointer hover:bg-muted/50 rounded-md"
                    >
                      <div className="flex items-start gap-2 w-full">
                        <div className="flex-shrink-0 mt-0.5">
                          {getResultIcon(result.result_type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="text-xs">
                              {getResultTypeLabel(result.result_type)}
                            </Badge>
                            <div className="text-xs text-muted-foreground">
                              in
                            </div>
                            <div className="text-xs font-medium truncate">
                              {result.title}
                            </div>
                          </div>
                          <div className="text-sm mb-2 line-clamp-3">
                            {highlightText(result.content, query)}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Avatar className="h-4 w-4">
                                <AvatarImage src={result.author_avatar_url} />
                                <AvatarFallback className="text-xs">
                                  {result.author_username?.[0] ||
                                    result.author_name?.[0] ||
                                    "?"}
                                </AvatarFallback>
                              </Avatar>
                              <span>
                                {highlightText(
                                  result.author_username || result.author_name,
                                  query
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(result.created_at)}
                            </div>
                            <div className="flex items-center gap-1">
                              <Heart className="h-3 w-3" />
                              {result.like_count}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {groupedResults.users.length > 0 && (
                <div className="px-2 py-1">
                  <div className="text-sm font-semibold text-muted-foreground mb-2">
                    사용자
                  </div>
                  {groupedResults.users.map((result) => (
                    <div
                      key={`user-${result.id}`}
                      onClick={() => handleSelect(result)}
                      className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50 rounded-md"
                    >
                      <div className="flex-shrink-0">
                        {getResultIcon(result.result_type)}
                      </div>
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={result.author_avatar_url} />
                        <AvatarFallback>
                          {result.author_username?.[0] ||
                            result.author_name?.[0] ||
                            "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">
                          {highlightText(
                            result.author_username || result.author_name,
                            query
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          @{result.author_username}
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {getResultTypeLabel(result.result_type)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              {total > results.length && (
                <div className="border-t px-3 py-2 text-center">
                  <div className="text-xs text-muted-foreground">
                    {results.length}개 결과 표시 (전체 {total}개)
                  </div>
                </div>
              )}
            </>
          )}
      </CommandList>
    </CommandDialog>
  );
}

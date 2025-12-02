"use client";

import React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
  searchParams?: Record<string, string>;
}

export function Pagination({ 
  currentPage, 
  totalPages, 
  baseUrl,
  searchParams = {}
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const createUrl = (page: number) => {
    const params = new URLSearchParams({
      ...searchParams,
      page: page.toString()
    });
    return `${baseUrl}?${params.toString()}`;
  };

  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, currentPage - delta); 
         i <= Math.min(totalPages - 1, currentPage + delta); 
         i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, "...");
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push("...", totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  const visiblePages = getVisiblePages();

  return (
    <nav
      role="navigation"
      aria-label="pagination"
      className="flex items-center justify-center space-x-2"
    >
      {/* Previous Button */}
      {currentPage > 1 ? (
        <Link href={createUrl(currentPage - 1)}>
          <Button
            variant="outline"
            size="sm"
            className="h-9 w-9 p-0"
            aria-label="이전 페이지"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="h-9 w-9 p-0"
          disabled
          aria-label="이전 페이지"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      )}

      {/* Page Numbers */}
      <div className="flex items-center space-x-1">
        {visiblePages.map((page, index) => {
          if (page === "...") {
            return (
              <div
                key={`dots-${index}`}
                className="flex h-9 w-9 items-center justify-center"
              >
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">더 많은 페이지</span>
              </div>
            );
          }

          const pageNumber = page as number;
          const isActive = pageNumber === currentPage;

          return (
            <Link key={pageNumber} href={createUrl(pageNumber)}>
              <Button
                variant={isActive ? "default" : "outline"}
                size="sm"
                className={cn(
                  "h-9 w-9 p-0",
                  isActive && "pointer-events-none"
                )}
                aria-label={`페이지 ${pageNumber}`}
                aria-current={isActive ? "page" : undefined}
              >
                {pageNumber}
              </Button>
            </Link>
          );
        })}
      </div>

      {/* Next Button */}
      {currentPage < totalPages ? (
        <Link href={createUrl(currentPage + 1)}>
          <Button
            variant="outline"
            size="sm"
            className="h-9 w-9 p-0"
            aria-label="다음 페이지"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </Link>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="h-9 w-9 p-0"
          disabled
          aria-label="다음 페이지"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      )}
    </nav>
  );
}

interface PaginationInfoProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  limit: number;
}

export function PaginationInfo({ 
  currentPage, 
  totalPages, 
  totalCount, 
  limit 
}: PaginationInfoProps) {
  const start = (currentPage - 1) * limit + 1;
  const end = Math.min(currentPage * limit, totalCount);

  return (
    <div className="flex items-center justify-between text-sm text-muted-foreground">
      <div>
        전체 {totalCount.toLocaleString()}개 중 {start.toLocaleString()}-{end.toLocaleString()}개 표시
      </div>
      <div>
        페이지 {currentPage} / {totalPages}
      </div>
    </div>
  );
}
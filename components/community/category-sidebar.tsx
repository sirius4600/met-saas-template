"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Category } from "@/types/postType";
import { cn } from "@/lib/utils";
import { Hash, Home, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CategorySidebarProps {
  categories: Category[];
}

export function CategorySidebar({ categories }: CategorySidebarProps) {
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("category")
    ? parseInt(searchParams.get("category")!)
    : null;
  const [isExpanded, setIsExpanded] = useState(false);

  // 현재 선택된 카테고리 찾기
  const currentCategory = selectedCategory 
    ? categories.find(cat => cat.id === selectedCategory)
    : null;
  
  const currentCategoryName = currentCategory ? currentCategory.name : "전체 게시글";

  return (
    <nav className="space-y-1">
      <div className="lg:px-3 lg:py-2">
        {/* 모바일에서 현재 카테고리를 보여주는 토글 버튼 */}
        <div className="lg:hidden">
          <Button
            variant="outline"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full justify-between h-10 px-3"
          >
            <span className="text-sm font-medium">{currentCategoryName}</span>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
          
          {/* 모바일 카테고리 드롭다운 */}
          {isExpanded && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-background border rounded-lg shadow-lg max-h-60 overflow-y-auto">
              <div className="p-2 space-y-1">
                {/* 전체 카테고리 */}
                <Link
                  href="/community"
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent hover:text-accent-foreground",
                    selectedCategory === null
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-muted-foreground"
                  )}
                  onClick={() => setIsExpanded(false)}
                >
                  <Home className="h-4 w-4" />
                  전체 게시글
                </Link>

                {/* 개별 카테고리 */}
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/community?category=${category.id}`}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent hover:text-accent-foreground",
                      selectedCategory === category.id
                        ? "bg-accent text-accent-foreground font-medium"
                        : "text-muted-foreground"
                    )}
                    onClick={() => setIsExpanded(false)}
                  >
                    <Hash className="h-4 w-4" />
                    <span className="flex-1">{category.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 데스크톱에서 항상 보이는 헤더 */}
        <h2 className="hidden lg:block mb-3 px-2 text-lg font-semibold tracking-tight">
          카테고리
        </h2>

        {/* 데스크톱 카테고리 목록 */}
        <div className="hidden lg:block space-y-1">
          {/* 전체 카테고리 */}
          <Link
            href="/community"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent hover:text-accent-foreground",
              selectedCategory === null
                ? "bg-accent text-accent-foreground font-medium"
                : "text-muted-foreground"
            )}
          >
            <Home className="h-4 w-4" />
            전체 게시글
          </Link>

          {/* 개별 카테고리 */}
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/community?category=${category.id}`}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent hover:text-accent-foreground",
                selectedCategory === category.id
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground"
              )}
            >
              <Hash className="h-4 w-4" />
              <span className="flex-1">{category.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

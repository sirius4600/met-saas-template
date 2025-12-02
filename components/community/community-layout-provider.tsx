import React, { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CategorySidebar } from "@/components/community/category-sidebar";
import { PenTool } from "lucide-react";
import { getCategories } from "@/services/community";

interface CommunityLayoutProviderProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
}

async function CategoriesSidebar() {
  const categories = await getCategories();
  
  return (
    <div className="hidden lg:block lg:col-span-2">
      <div className="sticky top-20 space-y-6">
        {/* 데스크톱 커뮤니티 헤더 */}
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold">커뮤니티</h1>
            <p className="text-muted-foreground text-xs mt-1">
              함께 소통하고 정보를 공유해보세요
            </p>
          </div>
          <Link href="/community/new">
            <Button className="w-full gap-2" size="sm">
              <PenTool className="h-4 w-4" />
              글쓰기
            </Button>
          </Link>
        </div>

        <CategorySidebar categories={categories} />
      </div>
    </div>
  );
}

function CategoriesSidebarFallback() {
  return (
    <div className="hidden lg:block lg:col-span-2">
      <div className="sticky top-20 space-y-6">
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold">커뮤니티</h1>
            <p className="text-muted-foreground text-xs mt-1">
              함께 소통하고 정보를 공유해보세요
            </p>
          </div>
          <Link href="/community/new">
            <Button className="w-full gap-2" size="sm">
              <PenTool className="h-4 w-4" />
              글쓰기
            </Button>
          </Link>
        </div>
        
        {/* 로딩 스켈레톤 */}
        <div className="space-y-2">
          <div className="h-4 bg-muted rounded animate-pulse" />
          <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
          <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
        </div>
      </div>
    </div>
  );
}

export function CommunityLayoutProvider({ 
  children, 
  sidebar 
}: CommunityLayoutProviderProps) {
  return (
    <div className="mx-auto py-4 container">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 왼쪽 카테고리 사이드바 */}
        <Suspense fallback={<CategoriesSidebarFallback />}>
          <CategoriesSidebar />
        </Suspense>

        {/* 메인 컨텐츠 영역 */}
        <div className="col-span-1 lg:col-span-7">
          {children}
        </div>

        {/* 오른쪽 사이드바 */}
        {sidebar && (
          <div className="col-span-1 lg:col-span-3">
            <div className="sticky top-20">
              {sidebar}
            </div>
          </div>
        )}
      </div>

      {/* 모바일 floating 글쓰기 버튼 */}
      <div className="fixed bottom-6 right-6 z-50 lg:hidden">
        <Link href="/community/new">
          <Button
            size="lg"
            className="h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <PenTool className="h-6 w-6" />
            <span className="sr-only">글쓰기</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
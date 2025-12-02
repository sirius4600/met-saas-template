import React, { Suspense } from "react";
import { CommunityLayoutProvider } from "@/components/community/community-layout-provider";
import { CommunitySearchWrapper } from "@/components/community/community-search-wrapper";
import { PostListContent } from "@/components/community/post-list-content";
import { PopularPostsSidebar } from "@/components/community/popular-posts-sidebar";
import { PostListSkeleton } from "@/components/community/post-list-skeleton";
import { SidebarSkeleton } from "@/components/community/sidebar-skeleton";
import type { Metadata } from "next";

interface CommunityPageProps {
  searchParams?: Promise<{
    category?: string;
    page?: string;
    q?: string;
  }>;
}

export async function generateMetadata({ searchParams }: CommunityPageProps): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const searchQuery = resolvedSearchParams?.q || "";
  const currentPage = resolvedSearchParams?.page ? parseInt(resolvedSearchParams.page) : 1;

  const title = searchQuery
    ? `"${searchQuery}" 검색 결과 | Nexit 커뮤니티`
    : currentPage > 1
    ? `커뮤니티 ${currentPage}페이지 | Nexit`
    : "커뮤니티 | Nexit";

  const description = searchQuery
    ? `"${searchQuery}"에 대한 커뮤니티 검색 결과입니다.`
    : "개발자들의 지식과 노하우를 함께 나누는 공간입니다.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}


export default async function CommunityPage({
  searchParams,
}: CommunityPageProps) {
  const resolvedSearchParams = await searchParams;
  const categoryId = resolvedSearchParams?.category
    ? parseInt(resolvedSearchParams.category)
    : undefined;
  const currentPage = resolvedSearchParams?.page
    ? parseInt(resolvedSearchParams.page)
    : 1;
  const searchQuery = resolvedSearchParams?.q || "";
  const limit = 10;

  return (
    <CommunityLayoutProvider
      sidebar={
        <Suspense fallback={<SidebarSkeleton />}>
          <PopularPostsSidebar />
        </Suspense>
      }
    >
      {/* 모바일 헤더 */}
      <div className="lg:hidden mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold">커뮤니티</h1>
            <p className="text-muted-foreground text-sm">
              함께 소통하고 정보를 공유해보세요
            </p>
          </div>
          <CommunitySearchWrapper />
        </div>
      </div>

      {/* 데스크톱 검색 정보 */}
      {searchQuery && (
        <div className="hidden lg:flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">
              &lsquo;<span className="font-medium">{searchQuery}</span>&rsquo; 검색 결과
            </div>
          </div>
        </div>
      )}

      <Suspense fallback={<PostListSkeleton />}>
        <PostListContent
          categoryId={categoryId}
          currentPage={currentPage}
          searchQuery={searchQuery}
          limit={limit}
        />
      </Suspense>
    </CommunityLayoutProvider>
  );
}

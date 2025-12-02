"use client";

import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PostCard } from "@/components/community/post-card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Post } from "@/types/postType";

interface UserPostsTabsProps {
  isOwnProfile: boolean;
  publishedPosts: Post[];
  draftPosts: Post[];
}

export function UserPostsTabs({
  isOwnProfile,
  publishedPosts,
  draftPosts,
}: UserPostsTabsProps) {
  const [publishedPage, setPublishedPage] = useState(1);
  const [draftPage, setDraftPage] = useState(1);

  const POSTS_PER_PAGE = 10;

  // 페이지네이션을 위한 게시글 분할
  const getPagedPosts = (posts: Post[], page: number) => {
    const startIndex = (page - 1) * POSTS_PER_PAGE;
    const endIndex = startIndex + POSTS_PER_PAGE;
    return posts.slice(startIndex, endIndex);
  };

  const publishedTotalPages = Math.ceil(publishedPosts.length / POSTS_PER_PAGE);
  const draftTotalPages = Math.ceil(draftPosts.length / POSTS_PER_PAGE);

  const currentPublishedPosts = getPagedPosts(publishedPosts, publishedPage);
  const currentDraftPosts = getPagedPosts(draftPosts, draftPage);

  const renderPagination = (
    currentPage: number,
    totalPages: number,
    onPageChange: (page: number) => void
  ) => {
    if (totalPages <= 1) return null;

    return (
      <div className="flex justify-center items-center gap-2 mt-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        <span className="text-sm text-muted-foreground">
          {currentPage} / {totalPages}
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    );
  };

  if (!isOwnProfile) {
    // 본인 프로필이 아닌 경우 탭 없이 발행된 글만 표시
    return (
      <div>
        <div className="mb-4">
          <h3 className="text-lg font-semibold">
            작성한 게시글 ({publishedPosts.length})
          </h3>
        </div>

        {publishedPosts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            아직 작성한 게시글이 없습니다.
          </div>
        ) : (
          <div className="space-y-4">
            {currentPublishedPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}

        {renderPagination(publishedPage, publishedTotalPages, setPublishedPage)}
      </div>
    );
  }

  return (
    <Tabs defaultValue="published">
      <TabsList className="w-full">
        <TabsTrigger value="published">
          발행된 글 ({publishedPosts.length})
        </TabsTrigger>
        <TabsTrigger value="draft">임시저장 ({draftPosts.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="published" className="mt-6">
        {publishedPosts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            아직 발행한 게시글이 없습니다.
          </div>
        ) : (
          <div className="space-y-4">
            {currentPublishedPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}

        {renderPagination(publishedPage, publishedTotalPages, setPublishedPage)}
      </TabsContent>

      <TabsContent value="draft" className="mt-6">
        {draftPosts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            임시저장된 게시글이 없습니다.
          </div>
        ) : (
          <div className="space-y-4">
            {currentDraftPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}

        {renderPagination(draftPage, draftTotalPages, setDraftPage)}
      </TabsContent>
    </Tabs>
  );
}

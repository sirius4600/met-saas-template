"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, MessageCircle, Calendar, FileText } from "lucide-react";
import { format } from "date-fns";
import { Post } from "@/types/postType";

interface AuthorPostsSidebarProps {
  author: {
    id: string;
    username?: string;
    name?: string;
    avatar_url?: string;
  };
  authorPosts: Post[];
  totalPostCount: number;
  totalStars: number;
}

export function AuthorPostsSidebar({
  author,
  authorPosts,
  totalPostCount,
  totalStars,
}: AuthorPostsSidebarProps) {
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "yyyy.MM.dd");
  };

  return (
    <div className="space-y-6">
      {/* 작성자 정보 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">작성자</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            {author.username ? (
              <Link href={`/community/profile/${encodeURIComponent(author.username)}`}>
                <Avatar className="h-12 w-12 hover:opacity-80 transition-opacity cursor-pointer">
                  <AvatarImage src={author.avatar_url} />
                  <AvatarFallback>
                    {author.username?.[0] || author.name?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
              </Link>
            ) : (
              <Avatar className="h-12 w-12">
                <AvatarImage src={author.avatar_url} />
                <AvatarFallback>
                  {author.username?.[0] || author.name?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
            )}
            <div>
              {author.username ? (
                <Link href={`/community/profile/${encodeURIComponent(author.username)}`}>
                  <p className="font-medium hover:text-primary transition-colors cursor-pointer">
                    {author.username || author.name || "익명"}
                  </p>
                </Link>
              ) : (
                <p className="font-medium">
                  {author.username || author.name || "익명"}
                </p>
              )}
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  <span>{totalPostCount}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span>{totalStars}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 작성자의 다른 글들 */}
      {authorPosts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">다른 게시글</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {authorPosts.slice(0, 5).map((post) => (
              <Link
                key={post.id}
                href={`/community/${encodeURIComponent(post.slug)}`}
                className="block group"
              >
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    {post.category && (
                      <Badge variant="secondary" className="text-xs shrink-0">
                        {post.category.name}
                      </Badge>
                    )}
                    <h4 className="font-medium text-sm leading-5 group-hover:text-primary transition-colors line-clamp-2 flex-1">
                      {post.title}
                    </h4>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        {post.like_count || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="h-3 w-3" />
                        {post.comment_count || 0}
                      </span>
                    </div>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(post.created_at)}
                    </span>
                  </div>
                </div>

                {/* 구분선 (마지막 아이템 제외) */}
                {post !==
                  authorPosts.slice(0, 5)[
                    authorPosts.slice(0, 5).length - 1
                  ] && <div className="border-b mt-3" />}
              </Link>
            ))}

            {authorPosts.length > 5 && (
              <div className="pt-2 border-t">
                <Link
                  href={`/community?author=${author.id}`}
                  className="text-sm text-primary hover:underline"
                >
                  더 많은 게시글 보기 ({authorPosts.length - 5}개 더)
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 작성자의 글이 없는 경우 */}
      {authorPosts.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">다른 게시글</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              아직 작성한 다른 게시글이 없습니다.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import React from "react";
import Link from "next/link";
import { Calendar, PenTool } from "lucide-react";
import { BoostButton } from "./boost-button";
import { ShareDialog } from "./share-dialog";
import { StarButton } from "./star-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CommentSection } from "@/components/community/comment-section";
import { BackButton } from "@/components/community/back-button";
import { tiptapJsonToHtml } from "@/lib/tiptap-utils";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Post, Comment } from "@/types/postType";

interface PostContentProps {
  post: Post;
  comments: Comment[];
  user: any;
}

export function PostContent({ post, comments, user }: PostContentProps) {
  // 날짜 포맷팅 함수
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "yyyy년 MM월 dd일", { locale: ko });
  };

  // Tiptap JSON을 HTML로 변환
  const contentHtml = tiptapJsonToHtml(post.content);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-6">
        {/* 상단 메타 정보와 버튼들 - 한 줄에 배치 */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <Badge variant="secondary" className="text-xs">
              {post.category?.name || "일반"}
            </Badge>
            {/* 조회수 - 커뮤니티 초기 활성화를 위해 일시적으로 숨김 */}
            {/* <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Eye className="h-3 w-3" />
              조회 {post.view_count || 0}
            </div> */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {formatDate(post.created_at)}
              {post.updated_at !== post.created_at && (
                <span className="ml-1">(수정됨)</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 편집 버튼 (작성자만) */}
            {user?.id === post.author_id && (
              <Link href={`/community/${encodeURIComponent(post.slug)}/edit`}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-muted-foreground hover:text-foreground"
                >
                  <PenTool className="h-3 w-3" />
                  편집
                </Button>
              </Link>
            )}

            {/* 목록으로 버튼 */}
            <BackButton />
          </div>
        </div>

        {/* 제목 */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold leading-tight">{post.title}</h1>

          {/* 요약 */}
          {post.excerpt && (
            <p className="text-lg text-muted-foreground leading-relaxed">
              {post.excerpt}
            </p>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-8">
        {/* 포스트 내용 */}
        <article className="prose prose-lg max-w-none">
          <div
            className="tiptap ProseMirror"
            dangerouslySetInnerHTML={{ __html: contentHtml }}
          />
        </article>

        {/* 태그 섹션 */}
        {post.tags && post.tags.length > 0 && (
          <>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          </>
        )}

        <Separator />

        {/* 포스트 액션 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <StarButton
              postId={post.id}
              initialStarCount={post.like_count || 0}
            />
            <BoostButton
              postId={post.id}
              initialBoostCount={post.boost_count || 0}
            />
          </div>

          <div className="flex items-center gap-2">
            <ShareDialog title={post.title} excerpt={post.excerpt} />
          </div>
        </div>

        <Separator />

        {/* 댓글 섹션 */}
        <CommentSection
          postId={post.id}
          initialComments={comments}
          user={user}
        />
      </CardContent>
    </Card>
  );
}

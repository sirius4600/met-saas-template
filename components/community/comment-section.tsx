"use client";

import React, { useState, useMemo } from "react";
import { User } from "@supabase/supabase-js";
import { Comment } from "@/types/postType";
import {
  createComment,
  deleteComment,
  updateComment,
  toggleCommentLike,
} from "@/services/community";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Star, MessageCircle, Trash2, Send, Edit } from "lucide-react";
import { cn, formatCommentTime } from "@/lib/utils";
import { TextareaAutoHeight } from "../ui/textarea-autoheight";
import Link from "next/link";
import SigninDialog from "@/components/user/signin-dialog";

const CONTENT_TOKEN_REGEX = /(\n|https?:\/\/[^\s]+)/g;

function CommentContent({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  const tokens = content.split(CONTENT_TOKEN_REGEX);

  return (
    <p className={cn("break-words", className)}>
      {tokens.map((token, index) => {
        if (!token) {
          return null;
        }

        if (token === "\n") {
          return <br key={`br-${index}`} />;
        }

        if (token.startsWith("http://") || token.startsWith("https://")) {
          return (
            <a
              key={`link-${index}`}
              href={token}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline break-words"
            >
              {token}
            </a>
          );
        }

        return <React.Fragment key={`text-${index}`}>{token}</React.Fragment>;
      })}
    </p>
  );
}

interface CommentSectionProps {
  postId: string;
  initialComments: Comment[];
  user?: User | null;
}

export function CommentSection({
  postId,
  initialComments,
  user,
}: CommentSectionProps) {
  const [comments, setComments] = useState(initialComments);
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [isEditingSubmitting, setIsEditingSubmitting] = useState(false);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  // 댓글 정렬
  const sortedComments = useMemo(() => {
    const sorted = [...comments];
    if (sortOrder === "newest") {
      sorted.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    } else {
      sorted.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    }

    // 대댓글은 항상 등록순으로 정렬
    sorted.forEach((comment) => {
      if (comment.replies && comment.replies.length > 0) {
        comment.replies.sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      }
    });

    return sorted;
  }, [comments, sortOrder]);

  const handleSubmitComment = async () => {
    if (!user) {
      alert("로그인이 필요합니다.");
      return;
    }

    if (!newComment.trim()) {
      alert("댓글 내용을 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      const comment = await createComment(postId, newComment.trim());
      setComments([comment, ...comments]);
      setNewComment("");
    } catch (error) {
      console.error("댓글 작성 실패:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitReply = async (parentId: string) => {
    if (!user) {
      alert("로그인이 필요합니다.");
      return;
    }

    if (!replyContent.trim()) {
      return;
    }

    setIsSubmittingReply(true);
    try {
      const reply = await createComment(postId, replyContent.trim(), parentId);

      // 기존 댓글에 답글 추가
      setComments(
        comments.map((comment) =>
          comment.id === parentId
            ? { ...comment, replies: [...(comment.replies || []), reply] }
            : comment
        )
      );

      setReplyContent("");
      setReplyTo(null);
    } catch (error) {
      console.error("답글 작성 실패:", error);
      alert("답글 작성에 실패했습니다.");
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleEditComment = async (commentId: string) => {
    if (!editingContent.trim()) {
      alert("댓글 내용을 입력해주세요.");
      return;
    }

    setIsEditingSubmitting(true);
    try {
      const updatedComment = await updateComment(
        commentId,
        editingContent.trim()
      );

      // 댓글 업데이트
      setComments(
        comments.map((comment) => {
          if (comment.id === commentId) {
            return updatedComment;
          }
          if (comment.replies) {
            return {
              ...comment,
              replies: comment.replies.map((reply) =>
                reply.id === commentId ? updatedComment : reply
              ),
            };
          }
          return comment;
        })
      );

      setEditingComment(null);
      setEditingContent("");
      alert("댓글이 수정되었습니다.");
    } catch (error) {
      console.error("댓글 수정 실패:", error);
      alert("댓글 수정에 실패했습니다.");
    } finally {
      setIsEditingSubmitting(false);
    }
  };

  const handleStartEdit = (commentId: string, currentContent: string) => {
    setEditingComment(commentId);
    setEditingContent(currentContent);
  };

  const handleCancelEdit = () => {
    setEditingComment(null);
    setEditingContent("");
  };

  const handleDeleteComment = async (
    commentId: string,
    isReply = false,
    parentId?: string
  ) => {
    if (!confirm("댓글을 삭제하시겠습니까?")) return;

    try {
      await deleteComment(commentId);

      if (isReply && parentId) {
        // 대댓글 삭제
        setComments(
          comments.map((comment) =>
            comment.id === parentId
              ? {
                  ...comment,
                  replies:
                    comment.replies?.filter(
                      (reply) => reply.id !== commentId
                    ) || [],
                }
              : comment
          )
        );
      } else {
        // 원댓글 삭제
        setComments(comments.filter((comment) => comment.id !== commentId));
      }

      alert("댓글이 삭제되었습니다.");
    } catch (error) {
      console.error("댓글 삭제 실패:", error);
      alert("댓글 삭제에 실패했습니다.");
    }
  };

  const handleToggleLike = async (commentId: string) => {
    if (!user) {
      alert("로그인이 필요합니다.");
      return;
    }

    try {
      const isLiked = await toggleCommentLike(commentId);

      // 좋아요 상태 업데이트
      setComments(
        comments.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              like_count: isLiked
                ? (comment.like_count || 0) + 1
                : (comment.like_count || 0) - 1,
            };
          }
          if (comment.replies) {
            return {
              ...comment,
              replies: comment.replies.map((reply) =>
                reply.id === commentId
                  ? {
                      ...reply,
                      like_count: isLiked
                        ? (reply.like_count || 0) + 1
                        : (reply.like_count || 0) - 1,
                    }
                  : reply
              ),
            };
          }
          return comment;
        })
      );
    } catch (error) {
      console.error("좋아요 토글 실패:", error);
      alert("좋아요 처리에 실패했습니다.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          <h3 className="text-lg font-semibold">
            댓글 ({sortedComments.length}개)
          </h3>
        </div>
        {sortedComments.length > 0 && (
          <Select
            value={sortOrder}
            onValueChange={(value: "newest" | "oldest") => setSortOrder(value)}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">최신순</SelectItem>
              <SelectItem value="oldest">등록순</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      {/* 댓글 작성 */}
      {user ? (
        <div className="border rounded-lg p-4">
          <div className="flex gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.user_metadata.avatar_url} />
              <AvatarFallback>
                {user.user_metadata.name?.[0] || user.email?.[0] || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <Textarea
                placeholder="댓글을 작성해주세요..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[80px]"
              />
              <div className="flex justify-end">
                <Button
                  onClick={handleSubmitComment}
                  disabled={isSubmitting || !newComment.trim()}
                  size="sm"
                >
                  {isSubmitting ? (
                    "작성 중..."
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-1" />
                      댓글 작성
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="border rounded-lg p-6 text-center">
          <p className="text-muted-foreground mb-4">
            댓글을 작성하려면 로그인이 필요합니다.
          </p>
          <SigninDialog variant="outline" text="로그인하기" />
        </div>
      )}

      {/* 댓글 목록 */}
      <div className="space-y-0">
        {sortedComments.map((comment, index) => (
          <div key={comment.id}>
            <div className="py-4">
              {/* 댓글 작성자 정보 */}
              <div className="flex items-start gap-3 mb-2">
                {comment.author?.username ? (
                  <Link
                    href={`/community/profile/${encodeURIComponent(
                      comment.author.username
                    )}`}
                  >
                    <Avatar className="h-8 w-8 hover:opacity-80 transition-opacity cursor-pointer">
                      <AvatarImage src={comment.author?.avatar_url} />
                      <AvatarFallback>
                        {comment.author?.username?.[0] ||
                          comment.author?.name?.[0] ||
                          "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                ) : (
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.author?.avatar_url} />
                    <AvatarFallback>
                      {comment.author?.username?.[0] ||
                        comment.author?.name?.[0] ||
                        "U"}
                    </AvatarFallback>
                  </Avatar>
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {comment.author?.username ? (
                      <Link
                        href={`/community/profile/${encodeURIComponent(
                          comment.author.username
                        )}`}
                      >
                        <span className="font-medium text-sm hover:text-primary transition-colors cursor-pointer">
                          {comment.author?.username ||
                            comment.author?.name ||
                            "익명"}
                        </span>
                      </Link>
                    ) : (
                      <span className="font-medium text-sm">
                        {comment.author?.username ||
                          comment.author?.name ||
                          "익명"}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {formatCommentTime(comment.created_at)}
                      {comment.updated_at !== comment.created_at && (
                        <span className="ml-1">(수정됨)</span>
                      )}
                    </span>
                  </div>
                  {editingComment === comment.id ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        className="min-h-[80px]"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleEditComment(comment.id)}
                          disabled={
                            isEditingSubmitting || !editingContent.trim()
                          }
                        >
                          {isEditingSubmitting ? "저장 중..." : "저장"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCancelEdit}
                        >
                          취소
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <CommentContent
                      content={comment.content}
                      className="text-sm leading-relaxed"
                    />
                  )}
                </div>
              </div>

              {/* 댓글 액션 */}
              <div className="flex items-center gap-3 mb-2 ml-11">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleToggleLike(comment.id)}
                  className="h-7 px-2"
                >
                  <Star className="h-3 w-3 mr-1" />
                  {comment.like_count || 0}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setReplyTo(replyTo === comment.id ? null : comment.id)
                  }
                  className="h-7 px-2"
                >
                  <MessageCircle className="h-3 w-3 mr-1" />
                  답글
                </Button>
                {user && comment.author_id === user.id && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        handleStartEdit(comment.id, comment.content)
                      }
                      className="h-7 px-2"
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      편집
                    </Button>
                    {editingComment === comment.id && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteComment(comment.id, false)}
                        className="h-7 px-2 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        삭제
                      </Button>
                    )}
                  </>
                )}
              </div>

              {/* 답글 작성 */}
              {replyTo === comment.id && user && (
                <div className="ml-11 mb-2">
                  <div className="flex gap-2">
                    <TextareaAutoHeight
                      placeholder="답글을 작성해주세요..."
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      className="min-h-[60px]"
                    />
                    <div className="flex flex-col gap-1">
                      <Button
                        size="sm"
                        onClick={() => handleSubmitReply(comment.id)}
                        disabled={isSubmittingReply || !replyContent.trim()}
                      >
                        {isSubmittingReply ? "작성 중..." : "작성"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setReplyTo(null);
                          setReplyContent("");
                        }}
                      >
                        취소
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* 답글 목록 */}
              {comment.replies && comment.replies.length > 0 && (
                <div className="ml-11 space-y-2 border-l-2 border-muted pl-4">
                  {comment.replies.map((reply) => (
                    <div key={reply.id} className="space-y-1">
                      <div className="flex items-start gap-3">
                        {reply.author?.username ? (
                          <Link
                            href={`/community/profile/${encodeURIComponent(
                              reply.author.username
                            )}`}
                          >
                            <Avatar className="h-6 w-6 hover:opacity-80 transition-opacity cursor-pointer">
                              <AvatarImage src={reply.author?.avatar_url} />
                              <AvatarFallback className="text-xs">
                                {reply.author?.username?.[0] ||
                                  reply.author?.name?.[0] ||
                                  "U"}
                              </AvatarFallback>
                            </Avatar>
                          </Link>
                        ) : (
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={reply.author?.avatar_url} />
                            <AvatarFallback className="text-xs">
                              {reply.author?.username?.[0] ||
                                reply.author?.name?.[0] ||
                                "U"}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {reply.author?.username ? (
                              <Link
                                href={`/community/profile/${encodeURIComponent(
                                  reply.author.username
                                )}`}
                              >
                                <span className="font-medium text-xs hover:text-primary transition-colors cursor-pointer">
                                  {reply.author?.username ||
                                    reply.author?.name ||
                                    "익명"}
                                </span>
                              </Link>
                            ) : (
                              <span className="font-medium text-xs">
                                {reply.author?.username ||
                                  reply.author?.name ||
                                  "익명"}
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {formatCommentTime(reply.created_at)}
                              {reply.updated_at !== reply.created_at && (
                                <span className="ml-1">(수정됨)</span>
                              )}
                            </span>
                          </div>
                          {editingComment === reply.id ? (
                            <div className="space-y-2">
                              <Textarea
                                value={editingContent}
                                onChange={(e) =>
                                  setEditingContent(e.target.value)
                                }
                                className="min-h-[60px] text-xs"
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleEditComment(reply.id)}
                                  disabled={
                                    isEditingSubmitting ||
                                    !editingContent.trim()
                                  }
                                >
                                  {isEditingSubmitting ? "저장 중..." : "저장"}
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={handleCancelEdit}
                                >
                                  취소
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <CommentContent
                              content={reply.content}
                              className="text-xs leading-relaxed"
                            />
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 ml-9">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleLike(reply.id)}
                          className="h-5 px-1 text-xs"
                        >
                          <Star className="h-3 w-3 mr-1" />
                          {reply.like_count || 0}
                        </Button>
                        {user && reply.author_id === user.id && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                handleStartEdit(reply.id, reply.content)
                              }
                              className="h-5 px-1 text-xs"
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              편집
                            </Button>
                            {editingComment === reply.id && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  handleDeleteComment(
                                    reply.id,
                                    true,
                                    comment.id
                                  )
                                }
                                className="h-5 px-1 text-xs text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-3 w-3 mr-1" />
                                삭제
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {index < sortedComments.length - 1 && <Separator />}
          </div>
        ))}
      </div>

      {sortedComments.length === 0 && (
        <div className="py-12 text-center">
          <MessageCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">아직 댓글이 없습니다.</p>
          <p className="text-sm text-muted-foreground">
            첫 번째 댓글을 작성해보세요!
          </p>
        </div>
      )}
    </div>
  );
}

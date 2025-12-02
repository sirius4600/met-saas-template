"use server";

import { createClient } from "@/lib/supabase/server";
import {
  Category,
  Comment,
  Post,
  PostLike,
  CommentLike,
} from "@/types/postType";
import { revalidatePath } from "next/cache";
import { extractTextFromTiptapJson } from "@/lib/tiptap-utils";

// ===== 카테고리 관련 함수 =====

// 모든 카테고리 조회
export const getCategories = async (): Promise<Category[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("id", { ascending: true });

  if (error) throw error;
  return data || [];
};

// 특정 카테고리 조회
export const getCategoryById = async (id: number): Promise<Category | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data;
};

export async function revalidateCommunityPostPaths(slug: string) {
  revalidatePath("/community");
  revalidatePath(`/community/${slug}`);
}

// ===== 커뮤니티 포스트 관련 함수 =====

// 카테고리별 포스트 조회 (페이지네이션 포함)
export const getPostsByCategory = async (
  categoryId?: number,
  page: number = 1,
  limit: number = 10
): Promise<{ posts: Post[]; totalCount: number }> => {
  const supabase = await createClient();
  let query = supabase
    .from("posts")
    .select(
      `
      *,
      category:categories(id, name, description),
      author:profiles(id, name, avatar_url, username)
    `
    )
    .eq("status", "published");

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  // 전체 카운트 조회
  let countQuery = supabase
    .from("posts")
    .select("*", { count: "exact", head: true })
    .eq("status", "published");

  if (categoryId) {
    countQuery = countQuery.eq("category_id", categoryId);
  }

  const { count } = await countQuery;

  // 페이지네이션 적용
  const offset = (page - 1) * limit;
  const { data: posts, error } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;

  return {
    posts: posts || [],
    totalCount: count || 0,
  };
};

// 인기 포스트 조회 (좋아요 순)
export const getPopularPosts = async (limit: number = 5): Promise<Post[]> => {
  const supabase = await createClient();
  const { data: posts, error } = await supabase
    .from("posts")
    .select(
      `
      *,
      category:categories(id, name, description),
      author:profiles(id, name, avatar_url, username)
    `
    )
    .eq("status", "published")
    .order("like_count", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return posts || [];
};

// 포스트 조회 (slug로)
export const getCommunityPost = async (slug: string): Promise<Post | null> => {
  const supabase = await createClient();
  const { data: post, error } = await supabase
    .from("posts")
    .select(
      `
      *,
      category:categories(id, name, description),
      author:profiles(id, name, avatar_url, username)
    `
    )
    .eq("slug", slug)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }

  return post;
};

// 작성자의 다른 포스트 조회
export const getPostsByAuthor = async (
  authorId: string,
  excludePostId?: string,
  limit: number = 10
): Promise<Post[]> => {
  const supabase = await createClient();

  let query = supabase
    .from("posts")
    .select(
      `
      *,
      category:categories(id, name, description),
      author:profiles(id, name, avatar_url, username)
    `
    )
    .eq("author_id", authorId)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(limit);

  // 현재 게시글 제외
  if (excludePostId) {
    query = query.neq("id", excludePostId);
  }

  const { data: posts, error } = await query;

  if (error) throw error;
  return posts || [];
};

// 커뮤니티 포스트 수정
export const updateCommunityPost = async (
  postId: string,
  data: {
    title?: string;
    excerpt?: string;
    content?: any;
    featured_image?: string | null;
    category_id?: number;
    tags?: string[];
    status?: "draft" | "published";
  }
): Promise<Post> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("로그인이 필요합니다.");

  // content가 있는 경우 content_text도 함께 업데이트
  const updateData = {
    ...data,
    ...(data.content && {
      content_text: extractTextFromTiptapJson(data.content),
    }),
    updated_at: new Date().toISOString(),
  };

  const { data: post, error } = await supabase
    .from("posts")
    .update(updateData)
    .eq("id", postId)
    .eq("author_id", user.id) // 작성자만 수정 가능
    .select(
      `
      *,
      category:categories(id, name, description),
      author:profiles(id, name, avatar_url, username)
    `
    )
    .single();

  if (error) throw error;

  await revalidateCommunityPostPaths(post.slug);
  return post;
};

// 커뮤니티 포스트 삭제
export const deleteCommunityPost = async (postId: string): Promise<void> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("로그인이 필요합니다.");

  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .eq("author_id", user.id); // 작성자만 삭제 가능

  if (error) throw error;

  revalidatePath("/community");
};

// ===== 댓글 관련 함수 =====

// 포스트 댓글 조회
export const getPostComments = async (postId: string): Promise<Comment[]> => {
  const supabase = await createClient();
  const { data: comments, error } = await supabase
    .from("comments")
    .select(
      `
      *,
      author:profiles(id, name, avatar_url, username)
    `
    )
    .eq("post_id", postId)
    .is("parent_id", null)
    .order("created_at", { ascending: false });

  if (error) throw error;

  if (!comments || comments.length === 0) {
    return [];
  }

  // 대댓글 조회
  const { data: replies, error: repliesError } = await supabase
    .from("comments")
    .select(
      `
      *,
      author:profiles(id, name, avatar_url, username)
    `
    )
    .eq("post_id", postId)
    .not("parent_id", "is", null)
    .order("created_at", { ascending: true });

  if (repliesError) throw repliesError;

  // 댓글과 대댓글 조합
  const commentsWithReplies = comments.map((comment) => ({
    ...comment,
    replies: replies?.filter((reply) => reply.parent_id === comment.id) || [],
  }));

  return commentsWithReplies;
};

// 댓글 작성 (server action)
export const createComment = async (
  postId: string,
  content: string,
  parentId?: string
): Promise<Comment> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("로그인이 필요합니다.");

  const { data: comment, error } = await supabase
    .from("comments")
    .insert({
      post_id: postId,
      author_id: user.id,
      content,
      parent_id: parentId || null,
    })
    .select(
      `
      *,
      author:profiles(id, name, avatar_url, username)
    `
    )
    .single();

  if (error) throw error;

  revalidatePath("/community");
  return comment;
};

// 댓글 수정 (server action)
export const updateComment = async (
  commentId: string,
  content: string
): Promise<Comment> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("로그인이 필요합니다.");

  const { data: comment, error } = await supabase
    .from("comments")
    .update({
      content,
      updated_at: new Date().toISOString(),
    })
    .eq("id", commentId)
    .eq("author_id", user.id) // 작성자만 수정 가능
    .select(
      `
      *,
      author:profiles(id, name, avatar_url, username)
    `
    )
    .single();

  if (error) throw error;

  revalidatePath("/community");
  return comment;
};

// 댓글 삭제 (server action)
export const deleteComment = async (commentId: string): Promise<void> => {
  const supabase = await createClient();
  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId);

  if (error) throw error;
  revalidatePath("/community");
};

// ===== 좋아요 관련 함수 =====

// 포스트 좋아요 토글 (server action)
export const togglePostLike = async (postId: string): Promise<boolean> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("로그인이 필요합니다.");

  // 기존 좋아요 확인
  const { data: existingLike } = await supabase
    .from("post_likes")
    .select("id")
    .eq("post_id", postId)
    .eq("user_id", user.id)
    .single();

  if (existingLike) {
    // 좋아요 취소
    const { error } = await supabase
      .from("post_likes")
      .delete()
      .eq("id", existingLike.id);

    if (error) throw error;
    revalidatePath("/community");
    return false;
  } else {
    // 좋아요 추가
    const { error } = await supabase.from("post_likes").insert({
      post_id: postId,
      user_id: user.id,
    });

    if (error) throw error;
    revalidatePath("/community");
    return true;
  }
};

// 댓글 좋아요 토글 (server action)
export const toggleCommentLike = async (
  commentId: string
): Promise<boolean> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("로그인이 필요합니다.");

  // 기존 좋아요 확인
  const { data: existingLike } = await supabase
    .from("comment_likes")
    .select("id")
    .eq("comment_id", commentId)
    .eq("user_id", user.id)
    .single();

  if (existingLike) {
    // 좋아요 취소
    const { error } = await supabase
      .from("comment_likes")
      .delete()
      .eq("id", existingLike.id);

    if (error) throw error;
    revalidatePath("/community");
    return false;
  } else {
    // 좋아요 추가
    const { error } = await supabase.from("comment_likes").insert({
      comment_id: commentId,
      user_id: user.id,
    });

    if (error) throw error;
    revalidatePath("/community");
    return true;
  }
};

// 사용자의 포스트 좋아요 상태 확인
export const checkPostLikeStatus = async (
  postId: string,
  userId: string
): Promise<boolean> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("post_likes")
    .select("id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .single();

  return !!data;
};

// 사용자의 댓글 좋아요 상태 확인
export const checkCommentLikeStatus = async (
  commentId: string,
  userId: string
): Promise<boolean> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("comment_likes")
    .select("id")
    .eq("comment_id", commentId)
    .eq("user_id", userId)
    .single();

  return !!data;
};

// ===== 사용자 프로필 관련 함수 =====

// 사용자 프로필 정보 조회 (username으로)
export const getUserProfile = async (username: string) => {
  const supabase = await createClient();

  // 사용자 기본 정보 조회
  const { data: user, error: userError } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();

  if (userError) {
    if (userError.code === "PGRST116") return null;
    throw userError;
  }

  // 사용자가 받은 총 스타 수 계산 (작성한 포스트 & 댓글의 좋아요 합산)
  const { data: postLikeCounts, error: postLikeCountsError } = await supabase
    .from("posts")
    .select("like_count")
    .eq("author_id", user.id)
    .eq("status", "published");

  const { data: commentLikeCounts, error: commentLikeCountsError } = await supabase
    .from("comments")
    .select("like_count")
    .eq("author_id", user.id);

  if (postLikeCountsError) throw postLikeCountsError;
  if (commentLikeCountsError) throw commentLikeCountsError;

  const totalPostStars = (postLikeCounts || []).reduce(
    (sum, post) => sum + (post.like_count || 0),
    0
  );
  const totalCommentStars = (commentLikeCounts || []).reduce(
    (sum, comment) => sum + (comment.like_count || 0),
    0
  );

  // 사용자의 게시글 수 계산
  const { count: postCount, error: postCountError } = await supabase
    .from("posts")
    .select("*", { count: "exact", head: true })
    .eq("author_id", user.id)
    .eq("status", "published");

  if (postCountError) throw postCountError;

  // 사용자의 댓글 수 계산
  const { count: commentCount, error: commentCountError } = await supabase
    .from("comments")
    .select("*", { count: "exact", head: true })
    .eq("author_id", user.id);

  if (commentCountError) throw commentCountError;

  return {
    ...user,
    total_stars: totalPostStars + totalCommentStars,
    post_count: postCount || 0,
    comment_count: commentCount || 0,
  };
};

// 현재 로그인한 사용자 정보 조회
export const getCurrentUser = async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
};

// 사용자가 작성한 게시글 조회 (상태별, 페이지네이션 지원)
export const getUserPosts = async (
  username: string,
  page: number = 1,
  limit: number = 10,
  status?: "published" | "draft"
): Promise<{ posts: Post[]; totalCount: number }> => {
  const supabase = await createClient();

  // 먼저 사용자 정보 조회
  const { data: user, error: userError } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .single();

  if (userError) {
    if (userError.code === "PGRST116") return { posts: [], totalCount: 0 };
    throw userError;
  }

  // 현재 로그인한 사용자 확인
  const currentUser = await getCurrentUser();
  const isOwnProfile = currentUser?.id === user.id;

  // 기본 쿼리
  let query = supabase
    .from("posts")
    .select(
      `
      *,
      category:categories(id, name, description),
      author:profiles(id, name, avatar_url, username)
    `
    )
    .eq("author_id", user.id);

  // 상태 필터링
  if (status) {
    query = query.eq("status", status);
  } else {
    // 본인 프로필이 아닌 경우에만 published 상태만 표시
    if (!isOwnProfile) {
      query = query.eq("status", "published");
    }
  }

  // 전체 카운트 조회를 위한 별도 쿼리
  let countQuery = supabase
    .from("posts")
    .select("*", { count: "exact", head: true })
    .eq("author_id", user.id);

  if (status) {
    countQuery = countQuery.eq("status", status);
  } else if (!isOwnProfile) {
    countQuery = countQuery.eq("status", "published");
  }

  const { count } = await countQuery;

  // 페이지네이션 적용
  const offset = (page - 1) * limit;
  const { data: posts, error: postsError } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (postsError) throw postsError;

  return {
    posts: posts || [],
    totalCount: count || 0,
  };
};

// ===== Boost 관련 함수 =====

// 포스트 boost 카운트 업데이트
export const updatePostBoostCount = async (
  postId: string,
  boostCount: number
): Promise<Post> => {
  const { createAdminClient } = await import("@/lib/supabase/admin");
  const supabase = createAdminClient();

  const { data: post, error } = await supabase
    .from("posts")
    .update({
      boost_count: boostCount,
      updated_at: new Date().toISOString(),
    })
    .eq("id", postId)
    .select(
      `
      *,
      category:categories(id, name, description),
      author:profiles(id, name, avatar_url, username)
    `
    )
    .single();

  if (error) throw error;

  revalidatePath("/community");
  revalidatePath(`/community/${post.slug}`);
  return post;
};

// ===== 검색 관련 함수 =====

// 커뮤니티 포스트 검색 (페이지네이션 포함)
export const searchCommunityPosts = async (
  query: string,
  page: number = 1,
  limit: number = 10,
  categoryId?: number
): Promise<{ posts: Post[]; totalCount: number }> => {
  const supabase = await createClient();

  let searchQuery = supabase
    .from("posts")
    .select(
      `
      *,
      category:categories(id, name, description),
      author:profiles(id, name, avatar_url, username)
    `,
      { count: "exact" }
    )
    .eq("status", "published");

  if (categoryId) {
    searchQuery = searchQuery.eq("category_id", categoryId);
  }

  if (query.trim()) {
    searchQuery = searchQuery.or(
      `title.ilike.%${query}%,content_text.ilike.%${query}%`
    );
  }

  const { count } = await searchQuery;

  const offset = (page - 1) * limit;
  const { data: posts, error } = await searchQuery
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;

  return {
    posts: posts || [],
    totalCount: count || 0,
  };
};

// ===== 조회수 관련 함수 =====

// 포스트 조회수 증가 (쿠키 기반 30분 중복 방지)
export const incrementPostViewCount = async (
  postId: string
): Promise<boolean> => {
  const supabase = await createClient();

  try {
    const { error } = await supabase.rpc("increment_post_view_count", {
      post_uuid: postId,
    });

    if (error) {
      console.error("조회수 업데이트 실패:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("조회수 증가 중 오류:", error);
    return false;
  }
};

import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

interface SearchResult {
  result_type: "post" | "comment" | "user";
  id: string;
  title: string;
  content: string;
  author_name: string;
  author_username: string;
  author_avatar_url: string;
  category_name: string;
  created_at: string;
  like_count: number;
  comment_count: number;
  view_count: number;
  post_slug: string;
  rank: number;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const limit = parseInt(searchParams.get("limit") || "20");

    if (!query || query.trim().length === 0) {
      return NextResponse.json({
        results: [],
        grouped: { posts: [], comments: [], users: [] },
        total: 0,
      });
    }

    // 쿼리가 너무 짧으면 빈 결과 반환
    if (query.trim().length < 2) {
      return NextResponse.json({
        results: [],
        grouped: { posts: [], comments: [], users: [] },
        total: 0,
      });
    }

    const supabase = await createClient();
    const searchQuery = query.trim();

    // textSearch를 위한 쿼리 처리 (띄어쓰기를 OR로 변환)
    const textSearchQuery = searchQuery
      .split(/\s+/)
      .filter((word) => word.length > 0)
      .join(" | ");

    // 병렬로 검색 실행
    const [
      titleSearchResult,
      contentSearchResult,
      commentsResult,
      usersResult,
    ] = await Promise.all([
      // 1. 포스트 제목 검색
      supabase
        .from("posts")
        .select(
          `
          id,
          title,
          excerpt,
          slug,
          created_at,
          like_count,
          comment_count,
          view_count,
          category:categories(name),
          author:profiles(id, name, username, avatar_url)
        `
        )
        .eq("status", "published")
        .ilike("title", `%${searchQuery}%`)
        .order("created_at", { ascending: false })
        .limit(10),

      // 2. 포스트 내용 검색
      supabase
        .from("posts")
        .select(
          `
          id,
          title,
          excerpt,
          slug,
          created_at,
          like_count,
          comment_count,
          view_count,
          category:categories(name),
          author:profiles(id, name, username, avatar_url)
        `
        )
        .eq("status", "published")
        .textSearch("content_text", textSearchQuery)
        .order("created_at", { ascending: false })
        .limit(10),

      // 3. 댓글 검색
      supabase
        .from("comments")
        .select(
          `
          id,
          content,
          created_at,
          like_count,
          post:posts(id, title, slug, comment_count, view_count),
          author:profiles(id, name, username, avatar_url)
        `
        )
        .textSearch("content", textSearchQuery)
        .order("created_at", { ascending: false })
        .limit(8),

      // 4. 사용자 검색
      supabase
        .from("profiles")
        .select(
          `
          id,
          name,
          username,
          avatar_url
        `
        )
        .or(`name.ilike.%${searchQuery}%,username.ilike.%${searchQuery}%`)
        .limit(5),
    ]);

    if (titleSearchResult.error) {
      console.error("Title search error:", titleSearchResult.error);
    }
    if (contentSearchResult.error) {
      console.error("Content search error:", contentSearchResult.error);
    }
    if (commentsResult.error) {
      console.error("Comments search error:", commentsResult.error);
    }
    if (usersResult.error) {
      console.error("Users search error:", usersResult.error);
    }

    // 포스트 결과 합치기 및 중복 제거
    const allPostsData = [
      ...(titleSearchResult.data || []),
      ...(contentSearchResult.data || []),
    ];

    // ID 기준으로 중복 제거
    const uniquePostsData = allPostsData.filter(
      (post, index, arr) => arr.findIndex((p) => p.id === post.id) === index
    );

    // 결과 변환
    const posts: SearchResult[] = uniquePostsData.map((post, index) => ({
      result_type: "post" as const,
      id: post.id,
      title: post.title,
      content: post.excerpt || "",
      author_name:
        (post.author as any)?.username || (post.author as any)?.name || "", // username을 우선 표시
      author_username: (post.author as any)?.username || "",
      author_avatar_url: (post.author as any)?.avatar_url || "",
      category_name: (post.category as any)?.name || "",
      created_at: post.created_at,
      like_count: post.like_count || 0,
      comment_count: post.comment_count || 0,
      view_count: post.view_count || 0,
      post_slug: post.slug,
      rank: index + 1,
    }));

    const comments: SearchResult[] = (commentsResult.data || []).map(
      (comment, index) => ({
        result_type: "comment" as const,
        id: comment.id,
        title: (comment.post as any)?.title || "",
        content: comment.content,
        author_name:
          (comment.author as any)?.username ||
          (comment.author as any)?.name ||
          "", // username을 우선 표시
        author_username: (comment.author as any)?.username || "",
        author_avatar_url: (comment.author as any)?.avatar_url || "",
        category_name: "",
        created_at: comment.created_at,
        like_count: comment.like_count || 0,
        comment_count: (comment.post as any)?.comment_count || 0,
        view_count: (comment.post as any)?.view_count || 0,
        post_slug: (comment.post as any)?.slug || "",
        rank: index + 1,
      })
    );

    // 사용자 검색 결과에서 최신 포스트 가져오기
    const userPosts: SearchResult[] = [];
    if (usersResult.data && usersResult.data.length > 0) {
      for (const [userIndex, user] of usersResult.data.entries()) {
        const { data: userPostsData } = await supabase
          .from("posts")
          .select(
            `
            id,
            title,
            excerpt,
            slug,
            created_at,
            like_count,
            comment_count,
            view_count,
            category:categories(name)
          `
          )
          .eq("author_id", user.id)
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(1);

        if (userPostsData && userPostsData.length > 0) {
          const post = userPostsData[0];
          userPosts.push({
            result_type: "user" as const,
            id: post.id,
            title: post.title,
            content: post.excerpt || "",
            author_name: user.username || user.name || "", // username을 우선 표시
            author_username: user.username || "",
            author_avatar_url: user.avatar_url || "",
            category_name: (post.category as any)?.name || "",
            created_at: post.created_at,
            like_count: post.like_count || 0,
            comment_count: post.comment_count || 0,
            view_count: post.view_count || 0,
            post_slug: post.slug,
            rank: userIndex + 1,
          });
        }
      }
    }

    // 모든 결과 합치기
    const allResults = [...posts, ...comments, ...userPosts]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, limit);

    const groupedResults = {
      posts,
      comments,
      users: userPosts,
    };

    return NextResponse.json({
      results: allResults,
      grouped: groupedResults,
      total: allResults.length,
    });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: "검색 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

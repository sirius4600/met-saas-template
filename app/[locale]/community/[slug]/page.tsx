import React, { Suspense } from "react";
import Link from "next/link";
import { getCommunityPost } from "@/services/community";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { CommunityLayoutProvider } from "@/components/community/community-layout-provider";
import { ViewTracker } from "@/components/blog/view-tracker";
import { AuthorSidebarContent } from "@/components/community/author-sidebar-content";
import { PostContentWrapper } from "@/components/community/post-content-wrapper";
import { AuthorSidebarSkeleton } from "@/components/community/author-sidebar-skeleton";
import { PostContentSkeleton } from "@/components/community/post-content-skeleton";
import type { Metadata } from "next";

// Tiptap 스타일 임포트 (서버 컴포넌트에서는 CSS만 임포트)
import "@/components/tiptap/tiptap-node/paragraph-node/paragraph-node.scss";
import "@/components/tiptap/tiptap-node/code-block-node/code-block-node.scss";
import "@/components/tiptap/tiptap-node/list-node/list-node.scss";
import "@/components/tiptap/tiptap-node/image-node/image-node.scss";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

// 컨텐츠에서 첫 번째 이미지 추출
function getFirstImageFromContent(content: any): string | null {
  if (!content?.content) return null;

  for (const block of content.content) {
    if (block.type === "image" && block.attrs?.src) {
      return block.attrs.src;
    }
  }
  return null;
}

// 컨텐츠에서 텍스트 추출 (메타 설명용)
function extractTextFromContent(content: any, maxLength: number = 160): string {
  if (typeof content === "string") {
    return content.substring(0, maxLength);
  }

  if (content?.content) {
    const textContent = content.content
      .filter((block: any) => block.type === "paragraph")
      .map((block: any) =>
        block.content?.map((text: any) => text.text).join("")
      )
      .join(" ")
      .trim();

    return textContent.substring(0, maxLength);
  }

  return "";
}

// 메타데이터 생성
export async function generateMetadata({ params }: PostPageProps) {
  const resolvedParams = await params;
  const decodedSlug = decodeURIComponent(resolvedParams.slug);

  try {
    const post = await getCommunityPost(decodedSlug);

    if (!post || post.status === "draft") {
      return {
        title: "게시글을 찾을 수 없습니다",
        description: "요청하신 게시글을 찾을 수 없습니다.",
      };
    }

    const metaDescription =
      post.excerpt || extractTextFromContent(post.content, 160) || post.title;
    const primaryImage =
      post.featured_image || getFirstImageFromContent(post.content);

    return {
      title: `${post.title} | Nexit 커뮤니티`,
      description: metaDescription,
      keywords: post.tags ? post.tags.join(", ") : undefined,
      openGraph: {
        title: post.title,
        description: metaDescription,
        type: "article",
        publishedTime: post.published_at || post.created_at,
        modifiedTime: post.updated_at,
        authors: [post.author?.name || post.author?.username || "익명"],
        tags: post.tags,
        images: primaryImage
          ? [
              {
                url: primaryImage,
                width: 1200,
                height: 630,
                alt: post.title,
              },
            ]
          : [],
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: metaDescription,
        images: primaryImage ? [primaryImage] : [],
      },
      alternates: {
        canonical: `/community/${encodeURIComponent(post.slug)}`,
      },
    } satisfies Metadata;
  } catch (error) {
    console.error("메타데이터 생성 실패:", error);
    return {
      title: "커뮤니티 게시글",
      description: "커뮤니티 게시글을 확인해보세요.",
    };
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const resolvedParams = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // URL 디코딩 (한글 URL 지원)
  const decodedSlug = decodeURIComponent(resolvedParams.slug);

  const post = await getCommunityPost(decodedSlug);

  if (!post || post.status === "draft") {
    return (
      <div className="mx-auto py-4 container">
        <div className="flex flex-col items-center justify-center py-40">
          <h1 className="text-2xl font-bold">게시글을 찾을 수 없습니다</h1>
          <p className="text-muted-foreground">
            잘못된 주소이거나, 이미 삭제된 게시글입니다.
          </p>
          <Link href="/community" className="mt-4">
            <Button>커뮤니티로 돌아가기</Button>
          </Link>
        </div>
      </div>
    );
  }

  // JSON-LD 구조화된 데이터
  const primaryImage =
    post.featured_image || getFirstImageFromContent(post.content);
  const metaDescription =
    post.excerpt || extractTextFromContent(post.content, 160) || post.title;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": post.title,
    "description": metaDescription,
    "image": primaryImage || undefined,
    "datePublished": post.published_at || post.created_at,
    "dateModified": post.updated_at,
    "author": {
      "@type": "Person",
      "name": post.author?.name || post.author?.username || "익명",
      "image": post.author?.avatar_url || undefined,
    },
    "publisher": {
      "@type": "Organization",
      "name": "Nexit 커뮤니티",
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `/community/${encodeURIComponent(post.slug)}`,
    },
    "keywords": post.tags ? post.tags.join(", ") : undefined,
    "articleSection": post.category?.name || "일반",
    "interactionStatistic": [
      {
        "@type": "InteractionCounter",
        "interactionType": "https://schema.org/LikeAction",
        "userInteractionCount": post.like_count || 0,
      },
    ],
  };

  return (
    <>
      {/* 조회수 추적 컴포넌트 */}
      <ViewTracker postId={post.id} />

      {/* JSON-LD 구조화된 데이터 */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd, null, 0) }}
      />

      <CommunityLayoutProvider
        sidebar={
          <Suspense fallback={<AuthorSidebarSkeleton />}>
            <AuthorSidebarContent
              post={post}
              authorId={post.author_id}
              authorUsername={post.author?.username || ""}
            />
          </Suspense>
        }
      >
        <Suspense fallback={<PostContentSkeleton />}>
          <PostContentWrapper post={post} user={user} />
        </Suspense>
      </CommunityLayoutProvider>
    </>
  );
}

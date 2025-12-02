"use client";

import React, { use } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CommunityPostEditor } from "@/components/community/post-editor";
import { createClient } from "@/lib/supabase/client";
import {
  getCommunityPost,
  getCategories,
  revalidateCommunityPostPaths,
} from "@/services/community";
import { useState, useEffect } from "react";
import { useUpdatePost } from "@/hooks/post-hook";

interface EditCommunityPostProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function EditCommunityPost({ params }: EditCommunityPostProps) {
  const { slug: paramSlug } = use(params);
  const router = useRouter();
  const [post, setPost] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const updatePost = useUpdatePost();

  const decodedSlug = decodeURIComponent(paramSlug);

  useEffect(() => {
    const loadData = async () => {
      try {
        const supabase = createClient();
        const {
          data: { user: currentUser },
        } = await supabase.auth.getUser();
        setUser(currentUser);

        const [postData, categoriesData] = await Promise.all([
          getCommunityPost(decodedSlug),
          getCategories(),
        ]);

        if (!postData) {
          toast.error("게시글을 찾을 수 없습니다.");
          router.push("/community");
          return;
        }

        // 작성자 권한 체크
        if (currentUser?.id !== postData.author_id) {
          toast.error("편집 권한이 없습니다.");
          router.push(`/community/${decodedSlug}`);
          return;
        }

        setPost(postData);
        setCategories(categoriesData);
      } catch (error) {
        console.error("데이터 로딩 실패:", error);
        toast.error("데이터를 불러오는데 실패했습니다.");
        router.push("/community");
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [decodedSlug, router]);

  const handleSave = async (data: {
    title: string;
    content: any;
    featured_image?: string | null;
    category_id?: number;
    tags?: string[];
    n8n_workflow?: any;
    status: "draft" | "published";
  }) => {
    if (!post?.id) return;

    try {
      const sanitizedContent =
        data.content === undefined
          ? undefined
          : JSON.parse(JSON.stringify(data.content));
      const featuredImage =
        data.featured_image && data.featured_image.trim()
          ? data.featured_image.trim()
          : null;

      const updatedPost = await updatePost.mutateAsync({
        postId: post.id,
        postData: {
          title: data.title,
          slug: post.slug,
          content: sanitizedContent,
          featuredImage,
          categoryId: data.category_id,
          tags: data.tags,
          n8n_workflow: data.n8n_workflow,
          status: data.status,
        },
      });

      try {
        await revalidateCommunityPostPaths(updatedPost.slug);
      } catch (revalidateError) {
        console.error("커뮤니티 경로 리밸리데이트 실패:", revalidateError);
      }

      const isDraft = updatedPost.status === "draft";
      toast.success(
        isDraft ? "게시글이 임시저장되었습니다." : "게시글이 성공적으로 수정되었습니다!"
      );
      router.push(
        isDraft ? "/community" : `/community/${encodeURIComponent(updatedPost.slug)}`
      );
    } catch (error) {
      console.error("게시글 수정 실패:", error);
      toast.error("게시글 수정에 실패했습니다.");
    }
  };

  const handleCancel = () => {
    router.push(`/community/${decodedSlug}`);
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-background z-50 flex items-center justify-center">
        <div className="text-center">로딩 중...</div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="fixed inset-0 bg-background z-50 flex items-center justify-center">
        <div className="text-center">게시글을 찾을 수 없습니다.</div>
      </div>
    );
  }

  const initialData = {
    id: post.id,
    title: post.title,
    content: post.content || null,
    featured_image: post.featured_image || "",
    category_id: post.category_id,
    tags: post.tags || [],
  };

  return (
    <CommunityPostEditor
      mode="edit"
      initialData={initialData}
      categories={categories}
      onSave={handleSave}
      onCancel={handleCancel}
      isLoading={updatePost.isPending}
    />
  );
}

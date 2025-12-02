"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CommunityPostEditor } from "@/components/community/post-editor";
import { useCreatePost } from "@/hooks/post-hook";
import { createClient } from "@/lib/supabase/client";
import { useQuery } from "@tanstack/react-query";

// 카테고리 목록 조회
const useCategories = () => {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("id");

      if (error) throw error;
      return data || [];
    },
  });
};

export default function NewCommunityPost() {
  const router = useRouter();
  const createPost = useCreatePost();
  const { data: categories = [], isLoading: categoriesLoading } =
    useCategories();

  const handleSave = async (postData: any) => {
    try {
      const result = await createPost.mutateAsync({
        title: postData.title,
        content: postData.content,
        featuredImage: postData.featured_image,
        categoryId: postData.category_id,
        tags: postData.tags,
        status: postData.status,
      });

      if (postData.status === "published") {
        toast.success("게시글이 발행되었습니다!");
      } else {
        toast.success("게시글이 임시저장되었습니다!");
      }

      router.push(`/community/${result.slug}`);
    } catch (error) {
      console.error("게시글 저장 실패:", error);
      toast.error("게시글 저장에 실패했습니다.");
    }
  };

  const handleCancel = () => {
    router.push("/community");
  };

  if (categoriesLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:col-span-12">
      <CommunityPostEditor
        mode="create"
        categories={categories}
        onSave={handleSave}
        onCancel={handleCancel}
        isLoading={createPost.isPending}
      />
    </div>
  );
}

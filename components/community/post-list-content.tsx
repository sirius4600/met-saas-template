import { getPostsByCategory, searchCommunityPosts } from "@/services/community";
import { PostList } from "@/components/community/post-list";
import { Pagination } from "@/components/ui/pagination";
import { CommunitySearchWrapper } from "@/components/community/community-search-wrapper";

interface PostListContentProps {
  categoryId?: number;
  currentPage: number;
  searchQuery: string;
  limit: number;
}

export async function PostListContent({
  categoryId,
  currentPage,
  searchQuery,
  limit,
}: PostListContentProps) {
  const getPostsPromise = searchQuery
    ? searchCommunityPosts(searchQuery, currentPage, limit, categoryId)
    : getPostsByCategory(categoryId, currentPage, limit);

  const { posts, totalCount } = await getPostsPromise;
  const totalPages = Math.ceil(totalCount / limit);

  return (
    <>
      <PostList initialPosts={posts} />

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="mt-8 flex justify-center items-center relative">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            baseUrl="/community"
            searchParams={{
              ...(categoryId && { category: categoryId.toString() }),
              ...(searchQuery && { q: searchQuery }),
            }}
          />
          <div className="absolute right-0 hidden lg:block">
            <CommunitySearchWrapper />
          </div>
        </div>
      )}
    </>
  );
}

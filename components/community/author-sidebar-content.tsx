import { 
  getPostsByAuthor, 
  getUserProfile 
} from "@/services/community";
import { AuthorPostsSidebar } from "@/components/community/author-posts-sidebar";

interface AuthorSidebarContentProps {
  post: any;
  authorId: string;
  authorUsername: string;
}

export async function AuthorSidebarContent({ 
  post, 
  authorId, 
  authorUsername 
}: AuthorSidebarContentProps) {
  const [authorPosts, authorProfile] = await Promise.all([
    getPostsByAuthor(authorId, post.id, 5),
    getUserProfile(authorUsername),
  ]);

  return (
    <AuthorPostsSidebar
      author={{
        id: authorId,
        username: post.author?.username,
        name: post.author?.name,
        avatar_url: post.author?.avatar_url,
      }}
      authorPosts={authorPosts}
      totalPostCount={authorProfile?.post_count || 0}
      totalStars={authorProfile?.total_stars || 0}
    />
  );
}
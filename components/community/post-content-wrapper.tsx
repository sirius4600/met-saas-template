import { getPostComments } from "@/services/community";
import { PostContent } from "@/components/community/post-content";

interface PostContentWrapperProps {
  post: any;
  user: any;
}

export async function PostContentWrapper({ 
  post, 
  user 
}: PostContentWrapperProps) {
  const comments = await getPostComments(post.id);
  return <PostContent post={post} comments={comments} user={user} />;
}
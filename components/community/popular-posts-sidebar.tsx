import { getPopularPosts } from "@/services/community";
import { SidebarContent } from "@/components/community/sidebar-content";

export async function PopularPostsSidebar() {
  const popularPosts = await getPopularPosts(5);
  return <SidebarContent popularPosts={popularPosts} />;
}
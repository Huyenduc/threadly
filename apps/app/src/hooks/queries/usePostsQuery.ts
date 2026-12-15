import { useQuery } from "@tanstack/react-query";
import { getPosts } from "@/api/posts";
import { QUERY_KEYS } from "@/constants/queryKeys";

export function usePostsQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.POSTS.ALL,
    queryFn: () => getPosts({ limit: 20 }),
  });
}

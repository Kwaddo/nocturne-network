import { useQuery } from "@tanstack/react-query";
import { groupsClient } from "@/lib/api/clients";
import { Comment } from "@/types/entities/posts.entity";

export const useGroupComments = (
  groupId: number | undefined,
  postId: number
) => {
  const { data, isLoading, isError } = useQuery<{ comments: Comment[] }>({
    queryKey: ["groupComments", groupId, postId],
    queryFn: async () => {
      const response = await groupsClient.getComments.query({
        query: { group_id: groupId ?? 0, post_id: postId },
      });
      if (response.status === 200) return { comments: response.body };
      throw new Error(`Failed to fetch comments: ${response.status}`);
    },
    enabled: !!postId && !!groupId,
  });

  const commentsArray = Object.entries(data?.comments || []);
  return {
    comments: commentsArray.map(([, comment]) => comment),
    isLoading,
    isError,
  };
};

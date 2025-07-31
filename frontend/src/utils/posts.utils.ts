import { Dispatch, SetStateAction, RefObject } from "react";
import { ReactionRequest } from "@/types/dto/posts.dto";
import { GroupReactionRequest } from "@/types/dto/group.dto";
import { User } from "@/types/entities/auth.entity";
import { StdioNull } from "child_process";

export const handleDelete = (
  postId: number,
  deletePost: (postId: number) => void,
  setShowDeleteConfirm: (val: number | null) => void
) => {
  deletePost(postId);
  setShowDeleteConfirm(null);
};

export const toggleReactionsForPost = (
  postId: number,
  setReactionsOpenMap: Dispatch<SetStateAction<Record<number, boolean>>>
) => {
  setReactionsOpenMap((prev) => ({ ...prev, [postId]: !prev[postId] }));
};

export const handleReactionClick = (
  postId: number,
  reactionType: string,
  user: User | StdioNull,
  addReaction?: (params: ReactionRequest) => void,
  addGroupPostReaction?: (params: GroupReactionRequest) => void,
  groupId?: number,
  setReactionsOpenMap?: Dispatch<SetStateAction<Record<number, boolean>>>
) => {
  if (!user) return;

  if (addGroupPostReaction) {
    addGroupPostReaction({
      group_id: groupId ?? 0,
      id: postId,
      type: "post",
      reaction: reactionType,
    });
  } else if (addReaction) {
    addReaction({
      id: postId,
      type: "post",
      reaction: reactionType,
    });
  }

  if (setReactionsOpenMap) {
    setReactionsOpenMap((prev) => ({ ...prev, [postId]: false }));
  }
};

export const toggleCommentsForPost = (
  postId: number,
  setCommentsOpenMap: Dispatch<SetStateAction<Record<number, boolean>>>
) => {
  setCommentsOpenMap((prev) => ({ ...prev, [postId]: !prev[postId] }));
};

export const trackFocusedPost = (
  scrollRef: RefObject<HTMLDivElement | null>,
  setFocusedPostId: (id: number | null) => void,
  setReactionsOpenMap: Dispatch<SetStateAction<Record<number, boolean>>>,
  setCommentsOpenMap: Dispatch<SetStateAction<Record<number, boolean>>>,
  setZMap: Dispatch<SetStateAction<Record<number, number>>>
) => {
  if (!scrollRef?.current) return;

  const container = scrollRef.current;
  const cards = container.querySelectorAll("[data-post-id]");
  let closestId: number | null = null;
  let closestDistance = Number.POSITIVE_INFINITY;

  cards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const distance = Math.abs(center - window.innerWidth / 2);

    if (distance < closestDistance) {
      closestDistance = distance;
      closestId = Number(card.getAttribute("data-post-id"));
    }
  });

  setFocusedPostId(closestId);

  setReactionsOpenMap((prev) => {
    const updated = { ...prev };
    Object.keys(updated).forEach((postIdStr) => {
      const postId = Number(postIdStr);
      if (postId !== closestId) {
        updated[postId] = false;
      }
    });
    return updated;
  });

  setCommentsOpenMap((prev) => {
    const updated = { ...prev };
    Object.keys(updated).forEach((postIdStr) => {
      const postId = Number(postIdStr);
      if (postId !== closestId) {
        updated[postId] = false;
      }
    });
    return updated;
  });

  setZMap((prev) => {
    const updated = { ...prev };
    if (closestId !== null) updated[closestId] = -1;
    return updated;
  });
};

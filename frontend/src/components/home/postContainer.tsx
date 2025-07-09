import {
  useState,
  useRef,
  useEffect,
  useCallback,
  RefObject,
  Dispatch,
  SetStateAction,
} from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import PostCard from "@/components/posts/postCard";
import { Post } from "@/types/entities/posts.entity";
import { usePostEffects } from "@/hooks/usePostEffects";
import { ReactionRequest } from "@/types/dto/posts.dto";
import { GroupPostReactionRequest } from "@/types/dto/group.dto";

interface PostContainerProps {
  posts: Post[];
  deletePost: (postId: number) => void;
  isDeletingPost: boolean;
  addReaction?: (params: ReactionRequest) => void;
  addGroupPostReaction?: (params: GroupPostReactionRequest) => void;
  groupId?: number;
  isAddingReaction: boolean;
  hasNextPage: boolean;
  isLoadingMore: boolean;
  fetchNextPage: () => void;
  sliderRef: RefObject<HTMLDivElement | null>;
  profileBtnRef: RefObject<HTMLButtonElement | null>;
  isProfileOpen: boolean;
  setIsProfileOpen: Dispatch<SetStateAction<boolean>>;
}

const PostContainer = ({
  posts,
  deletePost,
  isDeletingPost,
  addReaction,
  hasNextPage,
  isLoadingMore,
  fetchNextPage,
  sliderRef,
  profileBtnRef,
  isProfileOpen,
  setIsProfileOpen,
  groupId,
  addGroupPostReaction,
}: PostContainerProps) => {
  const { user } = useAuth();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [focusedPostId, setFocusedPostId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(
    null
  );
  const [reactionsOpenMap, setReactionsOpenMap] = useState<
    Record<number, boolean>
  >({});
  const [zMap, setZMap] = useState<Record<number, number>>({});

  usePostEffects({
    scrollRef,
    sliderRef,
    profileBtnRef,
    isProfileOpen,
    hasNextPage,
    isLoadingMore,
    fetchNextPage,
    posts,
    setIsProfileOpen,
  });

  const handleDelete = (postId: number) => {
    deletePost(postId);
    setShowDeleteConfirm(null);
  };

  const toggleReactionsForPost = (postId: number) => {
    setReactionsOpenMap((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleReactionClick = (postId: number, reactionType: string) => {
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
    setReactionsOpenMap((prev) => ({ ...prev, [postId]: false }));
  };

  const trackFocusedPost = useCallback(() => {
    if (!scrollRef.current) return;

    const container = scrollRef.current;
    const cards = container.querySelectorAll("[data-post-id]");

    let closestId: number | null = null;
    let closestDistance = Infinity;

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const distance = Math.abs(center - window.innerWidth / 2);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestId = Number(card.getAttribute("data-post-id"));
      }
    });

    setFocusedPostId((prevId) => {
      if (prevId !== closestId) {
        setZMap((prev) => {
          const updated = { ...prev };
          if (prevId !== null) updated[prevId] = -1;
          if (closestId !== null) updated[closestId] = -1;
          return updated;
        });
      }
      return closestId;
    });
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      trackFocusedPost();

      const { scrollLeft, scrollWidth, clientWidth } = el;
      if (
        scrollLeft + clientWidth >= scrollWidth - 100 &&
        hasNextPage &&
        !isLoadingMore
      ) {
        fetchNextPage();
      }
    };

    el.addEventListener("scroll", handleScroll);

    const timeout = setTimeout(trackFocusedPost, 50);

    return () => {
      clearTimeout(timeout);
      el.removeEventListener("scroll", handleScroll);
    };
  }, [
    trackFocusedPost,
    posts.length,
    hasNextPage,
    isLoadingMore,
    fetchNextPage,
  ]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        damping: 30,
        mass: 0.7,
        duration: 1,
        delay: 0.5,
      }}
      ref={scrollRef}
      className="flex-1 relative overflow-x-auto overflow-y-hidden scrollBar-Style snap-x snap-mandatory"
    >
      <div
        className="pb-[10rem] absolute h-full flex items-center gap-6 px-[calc(50%-165px)] min-w-max"
        style={{
          scrollSnapType: "x mandatory",
          scrollPadding: "0 calc(50% - 165px)",
        }}
      >
        {posts.map((post) => {
          const canDeletePost =
            user &&
            (user.username === post.username || user.id === post.user_id);
          const isFocused = focusedPostId === post.id;

          return (
            <PostCard
              key={post.id}
              post={post}
              isFocused={isFocused}
              canDeletePost={canDeletePost}
              showDeleteConfirm={showDeleteConfirm}
              setShowDeleteConfirm={setShowDeleteConfirm}
              onDelete={handleDelete}
              isDeleting={isDeletingPost}
              reactionsOpenMap={reactionsOpenMap}
              toggleReactionsForPost={toggleReactionsForPost}
              handleReactionClick={handleReactionClick}
              zIndex={zMap[post.id] ?? -1}
              setZIndex={(z) => setZMap((prev) => ({ ...prev, [post.id]: z }))}
            />
          );
        })}
      </div>
    </motion.div>
  );
};

export default PostContainer;

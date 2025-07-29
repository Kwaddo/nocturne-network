import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type RefObject,
  type Dispatch,
  type SetStateAction,
} from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import PostCard from "@/components/posts/postCard";
import type { Post } from "@/types/entities/posts.entity";
import { usePostEffects } from "@/hooks/usePostEffects";
import type { ReactionRequest } from "@/types/dto/posts.dto";
import type { GroupReactionRequest } from "@/types/dto/group.dto";
import { LuArrowLeftToLine } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router-dom";

interface PostContainerProps {
  posts: Post[];
  newPost?: number;
  deletePost: (postId: number) => void;
  isDeletingPost: boolean;
  addReaction?: (params: ReactionRequest) => void;
  addGroupPostReaction?: (params: GroupReactionRequest) => void;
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
  newPost,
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
  const [commentsOpenMap, setCommentsOpenMap] = useState<
    Record<number, boolean>
  >({});

  const location = useLocation();
  const navigate = useNavigate();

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

  console.log("nice", posts);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(location.search);
      const postIdParam = params.get("post");
      if (postIdParam) {
        const postIdNum = Number(postIdParam);
        if (!isNaN(postIdNum)) {
          setFocusedPostId(postIdNum);
          setTimeout(() => {
            const el = scrollRef.current;
            if (!el) return;
            const card = el.querySelector(`[data-post-id="${postIdNum}"]`);
            if (card && "scrollIntoView" in card) {
              (card as HTMLElement).scrollIntoView({
                behavior: "smooth",
                inline: "center",
                block: "nearest",
              });
            }
            params.delete("post");
            navigate(
              {
                pathname: location.pathname,
                search: params.toString(),
              },
              { replace: true }
            );
          }, 300);
        }
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [location.search, posts.length, navigate, location.pathname]);

  useEffect(() => {
    if (newPost !== undefined && newPost !== null) {
      setFocusedPostId(newPost);
      setTimeout(() => {
        const el = scrollRef.current;
        if (!el) return;
        const card = el.querySelector(`[data-post-id="${newPost}"]`);
        if (card && "scrollIntoView" in card) {
          (card as HTMLElement).scrollIntoView({
            behavior: "smooth",
            inline: "center",
            block: "nearest",
          });
        }
      }, 300);
    }
  }, [newPost, posts.length]);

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

    setFocusedPostId((prevId) => {
      if (prevId !== closestId) {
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
          if (prevId !== null) updated[prevId] = -1;
          if (closestId !== null) updated[closestId] = -1;
          return updated;
        });
      }
      return closestId;
    });
  }, []);

  const toggleCommentsForPost = (postId: number) => {
    setCommentsOpenMap((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  useEffect(() => {
    if (focusedPostId !== null) {
      setReactionsOpenMap((prev) => {
        const updated = { ...prev };
        Object.keys(updated).forEach((postIdStr) => {
          const postId = Number(postIdStr);
          if (postId !== focusedPostId && updated[postId]) {
            updated[postId] = false;
          }
        });
        return updated;
      });

      setCommentsOpenMap((prev) => {
        const updated = { ...prev };
        Object.keys(updated).forEach((postIdStr) => {
          const postId = Number(postIdStr);
          if (postId !== focusedPostId && updated[postId]) {
            updated[postId] = false;
          }
        });
        return updated;
      });

      setShowDeleteConfirm((prev) => {
        if (prev !== null && prev !== focusedPostId) {
          return null;
        }
        return prev;
      });
    }
  }, [focusedPostId]);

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

  const focusedIndex = posts.findIndex((post) => post.id === focusedPostId);

  const scrollToFirstPost = () => {
    if (!scrollRef.current || posts.length === 0) return;

    scrollRef.current.scrollTo({
      left: 0,
      behavior: "smooth",
    });

    setTimeout(() => {
      if (posts.length > 0) {
        setFocusedPostId(posts[0].id);
      }
    }, 300);
  };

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
      {posts.length === 0 ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl text-gray-400">
            no posts available... sorgy :(
          </span>
        </div>
      ) : (
        <>
          {focusedIndex >= 10 && (
            <div
              className="
            fixed
            top-1/2
            md:left-4
            lg:left-8
            left-2
            z-30
            flex flex-col items-center
            transform -translate-y-1/2
          "
            >
              <button
                onClick={scrollToFirstPost}
                aria-label="Go to first post"
                title="Return to start"
                className="
                flex items-center justify-center
                w-10 h-10 md:w-12 md:h-12
                text-whitesmoke hover:text-neonBlue
                hover:scale-110 cursor-pointer
              "
              >
                <LuArrowLeftToLine size={28} />
              </button>
            </div>
          )}

          <div
            className="pb-[10rem] absolute h-full flex items-center gap-6 px-[calc((100vw-280px)/2)] min-w-max"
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
                  groupId={groupId}
                  isFocused={isFocused}
                  canDeletePost={canDeletePost}
                  showDeleteConfirm={showDeleteConfirm}
                  setShowDeleteConfirm={setShowDeleteConfirm}
                  onDelete={handleDelete}
                  isDeleting={isDeletingPost}
                  reactionsOpenMap={reactionsOpenMap}
                  toggleReactionsForPost={toggleReactionsForPost}
                  handleReactionClick={handleReactionClick}
                  commentsOpenMap={commentsOpenMap}
                  toggleCommentsForPost={toggleCommentsForPost}
                  zIndex={zMap[post.id] ?? -1}
                  setZIndex={(z) =>
                    setZMap((prev) => ({ ...prev, [post.id]: z }))
                  }
                  data-post-id={post.id}
                />
              );
            })}
          </div>
        </>
      )}
    </motion.div>
  );
};

export default PostContainer;

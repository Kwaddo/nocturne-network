import {
  useState,
  useRef,
  useEffect,
  type RefObject,
  type Dispatch,
  type SetStateAction,
} from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import PostCard from "@/components/common/posts/postCard";
import type { Post } from "@/types/entities/posts.entity";
import { usePostEffects } from "@/hooks/usePostEffects";
import type { ReactionRequest } from "@/types/dto/posts.dto";
import type { GroupReactionRequest } from "@/types/dto/group.dto";
import { LuArrowLeftToLine } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router-dom";
import {
  handleDelete,
  toggleReactionsForPost,
  handleReactionClick,
  toggleCommentsForPost,
  trackFocusedPost,
} from "@/utils/posts.utils";
import { Globe } from "@/components/magicui/globe";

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
  goToPage?: (page: number) => Promise<void>;
  currentPage?: number;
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
  goToPage,
  currentPage = 1,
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

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(location.search);
    const postIdParam = params.get("post");
    const pageParam = params.get("page");

    if (!postIdParam) return;

    const postIdNum = Number(postIdParam);
    if (isNaN(postIdNum)) return;

    const targetPage = pageParam ? Number(pageParam) : 1;
    const isValidPage = !isNaN(targetPage) && targetPage > 0;

    const postExists = posts.some((p) => p.id === postIdNum);

    if (postExists) {
      setFocusedPostId(postIdNum);
      setTimeout(() => {
        if (cancelled) return;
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
        params.delete("page");
        navigate(
          {
            pathname: location.pathname,
            search: params.toString(),
          },
          { replace: true }
        );
      }, 300);
    } else if (isValidPage && targetPage !== 1 && goToPage) {
      goToPage(targetPage).then(() => {
        if (cancelled) return;
      });
    } else if (hasNextPage && fetchNextPage) {
      fetchNextPage();
    }

    return () => {
      cancelled = true;
    };
  }, [
    location.search,
    posts,
    hasNextPage,
    fetchNextPage,
    goToPage,
    navigate,
    location.pathname,
  ]);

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

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      trackFocusedPost(
        scrollRef,
        setFocusedPostId,
        setReactionsOpenMap,
        setCommentsOpenMap,
        setZMap
      );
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
  }, [posts.length, hasNextPage, isLoadingMore, fetchNextPage]);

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
          <Globe />
          <span className="text-3xl text-[var(--text)] z-10">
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
                text-[var(--text)] hover:text-[var(--neon-color)]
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
                  currentPage={currentPage}
                  groupId={groupId}
                  isFocused={isFocused}
                  canDeletePost={canDeletePost}
                  showDeleteConfirm={showDeleteConfirm}
                  setShowDeleteConfirm={setShowDeleteConfirm}
                  onDelete={(postId) =>
                    handleDelete(postId, deletePost, setShowDeleteConfirm)
                  }
                  isDeleting={isDeletingPost}
                  reactionsOpenMap={reactionsOpenMap}
                  toggleReactionsForPost={(postId) =>
                    toggleReactionsForPost(postId, setReactionsOpenMap)
                  }
                  handleReactionClick={(postId, reactionType) =>
                    user
                      ? handleReactionClick(
                          postId,
                          reactionType,
                          user,
                          addReaction,
                          addGroupPostReaction,
                          groupId,
                          setReactionsOpenMap
                        )
                      : undefined
                  }
                  commentsOpenMap={commentsOpenMap}
                  toggleCommentsForPost={(postId) =>
                    toggleCommentsForPost(postId, setCommentsOpenMap)
                  }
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

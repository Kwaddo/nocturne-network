import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useGroups } from "@/hooks/useGroups";
import { useGroupPosts } from "@/hooks/useGroupPosts";
import { usePosts } from "@/hooks/usePosts";
import { Group as GroupType } from "@/types/entities/group.entity";
import Stars from "@/components/ui/stars";
import { useStars } from "@/contexts/StarsContext";
import Header from "@/components/ui/header";
import BottomNav from "@/components/ui/bottomNav";
import ProfileSlider from "@/components/ui/profileSlider";
import ChatContainer from "@/components/home/ChatContainer";
import NotificationContainer from "@/components/home/notificationContainer";
import CreatePostButton from "@/components/home/createPostButton";
import CreatePostPopup from "@/components/home/createPostPopup";
import PostDisplay from "@/components/posts/Post";
import PostSidebar from "@/components/posts/postSidebar";
import { AnimatePresence, motion } from "framer-motion";
import { Trash } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const GroupPage = () => {
  const { id } = useParams<{ id: string }>();
  const groupId = id ? parseInt(id) : undefined;
  const { user } = useAuth();

  const {
    userGroups: groups,
    isUserGroupsLoading: isLoading,
    userGroupsError: error,
  } = useGroups();

  const {
    groupPosts,
    createPost,
    deletePost,
    isDeletingPost,
    isLoadingMore,
    hasNextPage,
    fetchNextPage,
  } = useGroupPosts(groupId);

  const { addReaction, isAddingReaction } = usePosts();

  // State
  const [group, setGroup] = useState<GroupType | null>(null);
  const [imageError, setImageError] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [currentPostIndex, setCurrentPostIndex] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [focusedPostId, setFocusedPostId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(
    null
  );
  const [reactionsOpenMap, setReactionsOpenMap] = useState<
    Record<number, boolean>
  >({});
  const [zMap, setZMap] = useState<Record<number, number>>({});

  // Refs
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatBtnRef = useRef<HTMLButtonElement | null>(null);
  const notificationBtnRef = useRef<HTMLButtonElement | null>(null);
  const location = useLocation();
  const isInitialLoad = useRef(true);

  // Stars
  const { stars600, stars1100 } = useStars();

  // Reaction emojis (same as Home.tsx)
  const reactionEmojis: Record<string, string> = {
    LIKE: "👍",
    LOVE: "❤️",
    HAHA: "😂",
    WOW: "😮",
    SAD: "😢",
    ANGRY: "😡",
  };

  // Focus tracking (same as Home.tsx)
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

  // Handlers (same as Home.tsx)
  const handleCreatePost = (formData: FormData) => {
    createPost(formData);
  };

  const handleDelete = (postId: number) => {
    if (group) {
      deletePost(group.id, postId);
    }
    setShowDeleteConfirm(null);
  };

  const toggleReactionsForPost = (postId: number) => {
    setReactionsOpenMap((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleReactionClick = (postId: number, reactionType: string) => {
    if (!user) return;
    addReaction({ id: postId, type: "post", reaction: reactionType });
    setReactionsOpenMap((prev) => ({ ...prev, [postId]: false }));
  };

  // Effects
  useEffect(() => {
    if (location.state?.fromNavigation) {
      isInitialLoad.current = false;
    }
  }, [location]);

  useEffect(() => {
    if (!id || isLoading) return;

    const foundGroup = groups?.find((g) => g.id === parseInt(id));
    setGroup(foundGroup || null);
    setImageError(false);
  }, [id, groups, isLoading]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        sliderRef.current &&
        !sliderRef.current.contains(target) &&
        profileBtnRef.current &&
        !profileBtnRef.current.contains(target)
      ) {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen || isChatOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileOpen, isChatOpen]);

  // Focus tracking effect (same as Home.tsx)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => trackFocusedPost();
    el.addEventListener("scroll", handleScroll);

    const timeout = setTimeout(() => {
      trackFocusedPost();
    }, 50);

    return () => {
      clearTimeout(timeout);
      el.removeEventListener("scroll", handleScroll);
    };
  }, [trackFocusedPost, groupPosts.length]);

  // Navigation functions
  const nextPost = useCallback(async () => {
    if (isNavigating || isPopupOpen || isLoadingMore) return;

    setIsNavigating(true);

    if (currentPostIndex === groupPosts.length - 1) {
      if (hasNextPage) {
        await fetchNextPage();
        setCurrentPostIndex((prev) => prev + 1);
      } else {
        setCurrentPostIndex(0);
      }
    } else {
      setCurrentPostIndex((prev) => prev + 1);
    }

    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [
    currentPostIndex,
    groupPosts.length,
    isNavigating,
    isPopupOpen,
    isLoadingMore,
    hasNextPage,
    fetchNextPage,
  ]);

  const prevPost = useCallback(() => {
    if (isNavigating || isPopupOpen || isLoadingMore) return;

    setIsNavigating(true);

    if (currentPostIndex === 0) {
      setCurrentPostIndex(groupPosts.length - 1);
    } else {
      setCurrentPostIndex((prev) => prev - 1);
    }

    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [
    currentPostIndex,
    groupPosts.length,
    isNavigating,
    isPopupOpen,
    isLoadingMore,
  ]);

  useEffect(() => {
    const shouldPreload = currentPostIndex >= groupPosts.length - 3;

    if (shouldPreload && hasNextPage && !isLoadingMore) {
      fetchNextPage();
    }
  }, [
    currentPostIndex,
    groupPosts.length,
    hasNextPage,
    isLoadingMore,
    fetchNextPage,
  ]);

  useEffect(() => {
    if (groupPosts.length > 0 && currentPostIndex >= groupPosts.length) {
      setCurrentPostIndex(groupPosts.length - 1);
    }
  }, [groupPosts.length, currentPostIndex]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isNavigating || isPopupOpen || isLoadingMore) return;
      if (event.key === "ArrowLeft") {
        prevPost();
      } else if (event.key === "ArrowRight") {
        nextPost();
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (isNavigating || isPopupOpen || isLoadingMore) return;
      event.preventDefault();
      if (event.deltaY > 0) {
        nextPost();
      } else if (event.deltaY < 0) {
        prevPost();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("wheel", handleWheel);
    };
  }, [nextPost, prevPost, isNavigating, isPopupOpen, isLoadingMore]);

  // Loading states
  if (isLoading) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
        <Stars topValue={600} stars={stars600} />
        <Stars topValue={1100} stars={stars1100} />
        <Header
          onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
          onChatToggle={() => setIsChatOpen((prev) => !prev)}
          onNotificationToggle={() => setIsNotificationOpen((prev) => !prev)}
          profileBtnRef={profileBtnRef}
          chatBtnRef={chatBtnRef}
          notificationBtnRef={notificationBtnRef}
          isProfileOpen={isProfileOpen}
          isChatOpen={isChatOpen}
          isNotificationOpen={isNotificationOpen}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-white">Loading group...</div>
        </div>
        <motion.div
          className="flex justify-center"
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
        >
          <BottomNav />
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
        <Stars topValue={600} stars={stars600} />
        <Stars topValue={1100} stars={stars1100} />
        <Header
          onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
          onChatToggle={() => setIsChatOpen((prev) => !prev)}
          onNotificationToggle={() => setIsNotificationOpen((prev) => !prev)}
          profileBtnRef={profileBtnRef}
          chatBtnRef={chatBtnRef}
          notificationBtnRef={notificationBtnRef}
          isProfileOpen={isProfileOpen}
          isChatOpen={isChatOpen}
          isNotificationOpen={isNotificationOpen}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-red-400">Error: {error}</div>
        </div>
        <motion.div
          className="flex justify-center"
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
        >
          <BottomNav />
        </motion.div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
        <Stars topValue={600} stars={stars600} />
        <Stars topValue={1100} stars={stars1100} />
        <Header
          onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
          onChatToggle={() => setIsChatOpen((prev) => !prev)}
          onNotificationToggle={() => setIsNotificationOpen((prev) => !prev)}
          profileBtnRef={profileBtnRef}
          chatBtnRef={chatBtnRef}
          notificationBtnRef={notificationBtnRef}
          isProfileOpen={isProfileOpen}
          isChatOpen={isChatOpen}
          isNotificationOpen={isNotificationOpen}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-white">Group not found</div>
        </div>
        <motion.div
          className="flex justify-center"
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
        >
          <BottomNav />
        </motion.div>
      </div>
    );
  }

  const showImage = group.avatar && !imageError;
  const showLetter = !group.avatar || imageError;

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-gradient-to-b from-[#00060a] via-[#000406] to-[#00131c] overflow-hidden">
      <Stars topValue={600} stars={stars600} />
      <Stars topValue={1100} stars={stars1100} />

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
        className="flex flex-col flex-1 w-full"
      >
        <Header
          onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
          onChatToggle={() => setIsChatOpen((prev) => !prev)}
          onNotificationToggle={() => setIsNotificationOpen((prev) => !prev)}
          profileBtnRef={profileBtnRef}
          chatBtnRef={chatBtnRef}
          notificationBtnRef={notificationBtnRef}
          isProfileOpen={isProfileOpen}
          isChatOpen={isChatOpen}
          isNotificationOpen={isNotificationOpen}
        />

        <AnimatePresence>
          {isProfileOpen && (
            <motion.div
              key="profileSlider"
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="absolute right-0 z-100"
            >
              <div ref={sliderRef}>
                <ProfileSlider />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Group Header */}
        <div className="p-6 pb-2">
          <div className="relative z-10 max-w-4xl mx-auto">
            <div className="bg-black/40 backdrop-blur-md border border-neonBlueBorder rounded-lg p-6 mb-6">
              <div className="flex items-center gap-4 mb-4">
                {showImage && (
                  <img
                    key={group.id}
                    src={`http://localhost:8080${group.avatar}`}
                    alt={group.title}
                    className="w-16 h-16 rounded-full object-cover border-2 border-neonBlueBorder"
                    onError={() => setImageError(true)}
                  />
                )}
                {showLetter && (
                  <div className="w-16 h-16 rounded-full bg-gray-600 flex items-center justify-center text-white font-bold text-xl border-2 border-neonBlueBorder">
                    {(group.title || "G").charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h1 className="text-3xl font-bold text-neonBlue">
                    {group.title}
                  </h1>
                  <p className="text-gray-400">
                    Created {new Date(group.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {group.description && (
                <p className="text-gray-300">{group.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Posts Display (same structure as Home.tsx) */}
        <div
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
            {groupPosts.map((post) => {
              const canDeletePost =
                user &&
                (user.username === post.username || user.id === post.user_id);
              const isFocused = focusedPostId === post.id;

              return (
                <div
                  key={post.id}
                  data-post-id={post.id}
                  className="relative w-[330px] h-[450px] transition-all flex-shrink-0 rounded-lg overflow-visible snap-center skew-card"
                  style={{ scrollSnapAlign: "center" }}
                >
                  {isFocused && canDeletePost && (
                    <div className="absolute left-0.5">
                      {showDeleteConfirm !== post.id ? (
                        <motion.button
                          initial={{ x: 0, opacity: 0.7 }}
                          animate={{ x: -20, opacity: 0.7 }}
                          whileHover={{ x: -25, opacity: 1 }}
                          onClick={() => setShowDeleteConfirm(post.id)}
                          disabled={isDeletingPost}
                          className="text-red-400 hover:text-red-300 cursor-pointer transition-all p-2"
                          title="Delete Post"
                        >
                          <Trash className="size-4" />
                        </motion.button>
                      ) : (
                        <motion.div
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.9, opacity: 0 }}
                          className="absolute left-full z-10 top-0 bg-gray-900/95 backdrop-blur-md rounded-lg p-1 shadow-xl flex gap-1 border border-gray-700"
                        >
                          <button
                            onClick={() => handleDelete(post.id)}
                            disabled={isDeletingPost}
                            className="bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 rounded transition-colors disabled:opacity-50"
                          >
                            {isDeletingPost ? "..." : "Delete"}
                          </button>
                          <button
                            onClick={() => setShowDeleteConfirm(null)}
                            disabled={isDeletingPost}
                            className="bg-gray-600 hover:bg-gray-700 text-white text-xs px-2 py-1 rounded transition-colors disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        </motion.div>
                      )}
                    </div>
                  )}

                  {isFocused && (
                    <motion.div
                      initial={{ x: 0, opacity: 0 }}
                      animate={{ x: -27.5, opacity: 1 }}
                      onAnimationComplete={() =>
                        setZMap((prev) => ({ ...prev, [post.id]: 20 }))
                      }
                      className="relative transition-all"
                      style={{ zIndex: zMap[post.id] ?? -1 }}
                    >
                      <PostSidebar
                        reactionEmojis={reactionEmojis}
                        showReactions={!!reactionsOpenMap[post.id]}
                        isAddingReaction={isAddingReaction}
                        onReactionClick={(type) =>
                          handleReactionClick(post.id, type)
                        }
                        toggleReactions={() => toggleReactionsForPost(post.id)}
                        postId={post.id}
                      />
                    </motion.div>
                  )}

                  <PostDisplay {...post} />
                </div>
              );
            })}
          </div>
        </div>

        <CreatePostButton onClick={() => setIsPopupOpen(true)} />
        <CreatePostPopup
          isOpen={isPopupOpen}
          onSubmit={handleCreatePost}
          onClose={() => setIsPopupOpen(false)}
          groupId={group.id}
        />

        <motion.div
          className="flex justify-center"
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
        >
          <BottomNav />
        </motion.div>

        <ChatContainer
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
        />

        <NotificationContainer
          isOpen={isNotificationOpen}
          onClose={() => setIsNotificationOpen(false)}
        />
      </motion.div>
    </div>
  );
};

export default GroupPage;

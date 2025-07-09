import { useState, useRef, useEffect, useCallback } from "react";
import { usePosts } from "@/hooks/usePosts";
import Stars from "@/components/ui/stars";
import { AnimatePresence, motion } from "framer-motion";
import { useStars } from "@/contexts/StarsContext";
import CreatePostButton from "@/components/home/createPostButton";
import CreatePostPopup from "@/components/home/createPostPopup";
import Header from "@/components/ui/header";
import BottomNav from "@/components/ui/bottomNav";
import ProfileSlider from "@/components/ui/profileSlider";
import ChatContainer from "@/components/home/ChatContainer";
import NotificationContainer from "@/components/home/notificationContainer";
import { useHomePageEffects } from "@/hooks/useHomePageEffects";
import { useAuth } from "@/contexts/AuthContext";
import PostCard from "@/components/posts/postCard";

const HomePage = () => {
  const {
    posts,
    createPost,
    isLoadingMore,
    hasNextPage,
    fetchNextPage,
    deletePost,
    isDeletingPost,
    addReaction,
  } = usePosts();
  const { user } = useAuth();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { stars600, stars1100 } = useStars();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatBtnRef = useRef<HTMLButtonElement | null>(null);
  const [focusedPostId, setFocusedPostId] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(
    null
  );
  const [reactionsOpenMap, setReactionsOpenMap] = useState<
    Record<number, boolean>
  >({});
  const [zMap, setZMap] = useState<Record<number, number>>({});
  const notificationBtnRef = useRef<HTMLButtonElement | null>(null);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  useHomePageEffects({
    scrollRef,
    sliderRef,
    profileBtnRef,
    chatBtnRef,
    isProfileOpen,
    isChatOpen,
    hasNextPage,
    isLoadingMore,
    fetchNextPage,
    posts,
    setIsProfileOpen,
  });

  const handleCreatePost = (formData: FormData) => {
    createPost(formData);
  };

  const handleDelete = (postId: number) => {
    deletePost(postId);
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

    const handleScroll = () => trackFocusedPost();
    el.addEventListener("scroll", handleScroll);

    const timeout = setTimeout(() => {
      trackFocusedPost();
    }, 50);

    return () => {
      clearTimeout(timeout);
      el.removeEventListener("scroll", handleScroll);
    };
  }, [trackFocusedPost, posts.length]);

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
            {posts.map((post) => {
              if (!post) return null;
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
        </div>

        <CreatePostButton onClick={() => setIsPopupOpen(true)} />
        <CreatePostPopup
          isOpen={isPopupOpen}
          onSubmit={handleCreatePost}
          onClose={() => setIsPopupOpen(false)}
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

export default HomePage;

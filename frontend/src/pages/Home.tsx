import { useEffect, useState, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import { usePosts } from "@/hooks/usePosts";
import PostDisplay from "@/components/posts/Post";
import Stars from "@/components/ui/stars";
import { AnimatePresence, motion } from "framer-motion";
import { useStars } from "@/contexts/StarsContext";
import CreatePostButton from "@/components/home/createPostButton";
import CreatePostPopup from "@/components/home/createPostPopup";
import Header from "@/components/ui/header";
import BottomNav from "@/components/ui/bottomNav";
import ProfileSlider from "@/components/ui/profileSlider";
import ChatContainer from "@/components/home/ChatContainer";

const HomePage = () => {
  const {
    posts,
    error,
    createPost,
    deletePost,
    isDeletingPost,
    isLoading,
    isLoadingMore,
    hasNextPage,
    fetchNextPage,
  } = usePosts();

  const [currentPostIndex, setCurrentPostIndex] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { stars600, stars1100 } = useStars();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatBtnRef = useRef<HTMLButtonElement | null>(null);
  const location = useLocation();
  const isInitialLoad = useRef(true);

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

  const nextPost = useCallback(async () => {
    if (isNavigating || isPopupOpen || isLoadingMore) return;

    setIsNavigating(true);

    if (currentPostIndex === posts.length - 1) {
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
    posts.length,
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
      setCurrentPostIndex(posts.length - 1);
    } else {
      setCurrentPostIndex((prev) => prev - 1);
    }

    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [
    currentPostIndex,
    posts.length,
    isNavigating,
    isPopupOpen,
    isLoadingMore,
  ]);

  useEffect(() => {
    const shouldPreload = currentPostIndex >= posts.length - 3;

    if (shouldPreload && hasNextPage && !isLoadingMore) {
      fetchNextPage();
    }
  }, [
    currentPostIndex,
    posts.length,
    hasNextPage,
    isLoadingMore,
    fetchNextPage,
  ]);

  useEffect(() => {
    if (posts.length > 0 && currentPostIndex >= posts.length) {
      setCurrentPostIndex(posts.length - 1);
    }
  }, [posts.length, currentPostIndex]);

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

  const handleCreatePost = (formData: FormData) => {
    createPost(formData);
  };

  const handleDeletePost = (postId: number) => {
    deletePost(postId);
  };

  const handlePostSelect = async (index: number) => {
    if (isPopupOpen || isLoadingMore) return;

    while (index >= posts.length && hasNextPage && !isLoadingMore) {
      await fetchNextPage();
    }

    if (index < posts.length) {
      setCurrentPostIndex(index);
    }
  };

  useEffect(() => {
    if (location.state?.fromNavigation) {
      isInitialLoad.current = false;
    }
  }, [location]);

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
      <Stars topValue={600} stars={stars600} />
      <Stars topValue={1100} stars={stars1100} />

      {isInitialLoad.current ? (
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
          onAnimationComplete={() => {
            isInitialLoad.current = false;
          }}
        >
          <Header
            onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
            onChatToggle={() => setIsChatOpen((prev) => !prev)}
            profileBtnRef={profileBtnRef}
            chatBtnRef={chatBtnRef}
            isProfileOpen={isProfileOpen}
            isChatOpen={isChatOpen}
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

          <div className="flex-1 p-6">
            <h2 className="text-2xl font-bold text-[#BFBFBF] mb-6 text-center">
              Recent Posts
            </h2>

            {error && (
              <div className="text-center text-red-400 mb-4">
                Error: {error}
              </div>
            )}

            <div className="w-full max-w-2xl mx-auto">
              <div className="relative flex items-center justify-center">
                <button
                  onClick={prevPost}
                  className={`absolute left-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors ${
                    posts.length === 0 || isPopupOpen || isLoadingMore
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                  disabled={posts.length === 0 || isPopupOpen || isLoadingMore}
                >
                  ←
                </button>

                <div className="w-80 min-w-[500px] mx-12">
                  {posts.length > 0 ? (
                    <PostDisplay
                      {...posts[currentPostIndex]}
                      onDeletePost={handleDeletePost}
                      isDeletingPost={isDeletingPost}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-[#BFBFBF]">
                      {isLoading ? "Loading posts..." : "No posts available"}
                    </div>
                  )}
                </div>

                <button
                  onClick={nextPost}
                  className={`absolute right-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors ${
                    posts.length === 0 || isPopupOpen || isLoadingMore
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                  disabled={posts.length === 0 || isPopupOpen || isLoadingMore}
                >
                  {/* UPDATED: Show loading indicator when loading more */}
                  {isLoadingMore && currentPostIndex === posts.length - 1 ? (
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    "→"
                  )}
                </button>
              </div>

              {posts.length > 0 && (
                <>
                  <p className="text-center text-[#BFBFBF]/70 text-sm mt-4">
                    Post {currentPostIndex + 1} of {posts.length}
                    {hasNextPage && " (more available)"}
                    {isLoadingMore && " • Loading..."}
                  </p>

                  <div className="flex justify-center space-x-2 mt-2 flex-wrap">
                    {posts
                      .slice(0, Math.min(20, posts.length))
                      .map((_, index) => (
                        <button
                          key={index}
                          onClick={() => handlePostSelect(index)}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            index === currentPostIndex
                              ? "bg-[#00527A]"
                              : "bg-gray-400"
                          } ${
                            isPopupOpen || isLoadingMore
                              ? "cursor-not-allowed opacity-50"
                              : "cursor-pointer"
                          }`}
                          disabled={isPopupOpen || isLoadingMore}
                        />
                      ))}

                    {posts.length > 20 && (
                      <span className="text-[#BFBFBF]/70 text-xs flex items-center">
                        ... (+{posts.length - 20})
                      </span>
                    )}

                    {hasNextPage && (
                      <span className="text-[#BFBFBF]/70 text-xs flex items-center">
                        {isLoadingMore ? "●●●" : "+"}
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          <CreatePostButton onClick={() => setIsPopupOpen(true)} />
          <CreatePostPopup
            isOpen={isPopupOpen}
            onSubmit={handleCreatePost}
            onClose={() => setIsPopupOpen(false)}
          />
        </motion.div>
      ) : (
        <div className="flex flex-col flex-1 w-full">
          <Header
            onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
            onChatToggle={() => setIsChatOpen((prev) => !prev)}
            profileBtnRef={profileBtnRef}
            chatBtnRef={chatBtnRef}
            isProfileOpen={isProfileOpen}
            isChatOpen={isChatOpen}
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

          <div className="flex-1 p-6">
            <h2 className="text-2xl font-bold text-[#BFBFBF] mb-6 text-center">
              Recent Posts
            </h2>

            {error && (
              <div className="text-center text-red-400 mb-4">
                Error: {error}
              </div>
            )}

            <div className="w-full max-w-2xl mx-auto">
              <div className="relative flex items-center justify-center">
                <button
                  onClick={prevPost}
                  className={`absolute left-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors ${
                    posts.length === 0 || isPopupOpen || isLoadingMore
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                  disabled={posts.length === 0 || isPopupOpen || isLoadingMore}
                >
                  ←
                </button>

                <div className="w-80 min-w-[500px] mx-12">
                  {posts.length > 0 ? (
                    <PostDisplay
                      {...posts[currentPostIndex]}
                      onDeletePost={handleDeletePost}
                      isDeletingPost={isDeletingPost}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-[#BFBFBF]">
                      {isLoading ? "Loading posts..." : "No posts available"}
                    </div>
                  )}
                </div>

                <button
                  onClick={nextPost}
                  className={`absolute right-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors ${
                    posts.length === 0 || isPopupOpen || isLoadingMore
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                  disabled={posts.length === 0 || isPopupOpen || isLoadingMore}
                >
                  {isLoadingMore && currentPostIndex === posts.length - 1 ? (
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    "→"
                  )}
                </button>
              </div>

              {posts.length > 0 && (
                <>
                  <p className="text-center text-[#BFBFBF]/70 text-sm mt-4">
                    Post {currentPostIndex + 1} of {posts.length}
                    {hasNextPage && " (more available)"}
                    {isLoadingMore && " • Loading..."}
                  </p>

                  <div className="flex justify-center space-x-2 mt-2 flex-wrap">
                    {posts
                      .slice(0, Math.min(20, posts.length))
                      .map((_, index) => (
                        <button
                          key={index}
                          onClick={() => handlePostSelect(index)}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            index === currentPostIndex
                              ? "bg-[#00527A]"
                              : "bg-gray-400"
                          } ${
                            isPopupOpen || isLoadingMore
                              ? "cursor-not-allowed opacity-50"
                              : "cursor-pointer"
                          }`}
                          disabled={isPopupOpen || isLoadingMore}
                        />
                      ))}

                    {posts.length > 20 && (
                      <span className="text-[#BFBFBF]/70 text-xs flex items-center">
                        ... (+{posts.length - 20})
                      </span>
                    )}

                    {hasNextPage && (
                      <span className="text-[#BFBFBF]/70 text-xs flex items-center">
                        {isLoadingMore ? "●●●" : "+"}
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          <CreatePostButton onClick={() => setIsPopupOpen(true)} />
          <CreatePostPopup
            isOpen={isPopupOpen}
            onSubmit={handleCreatePost}
            onClose={() => setIsPopupOpen(false)}
          />
        </div>
      )}

      {isInitialLoad.current ? (
        <motion.div
          className="flex justify-center"
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
        >
          <BottomNav />
        </motion.div>
      ) : (
        <div className="flex justify-center">
          <BottomNav />
        </div>
      )}

      <ChatContainer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default HomePage;

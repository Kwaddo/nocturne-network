import { useEffect, useState, useCallback, useRef } from "react";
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
  const { posts, error, createPost } = usePosts();
  const [currentPostIndex, setCurrentPostIndex] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { stars600, stars1100 } = useStars();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatBtnRef = useRef<HTMLButtonElement | null>(null); // ADD: Chat button ref

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Check for profile slider
      if (
        sliderRef.current &&
        !sliderRef.current.contains(target) &&
        profileBtnRef.current &&
        !profileBtnRef.current.contains(target)
      ) {
        setIsProfileOpen(false);
      }

      // ADD: Check for chat container (optional - if you want to close chat when clicking outside)
      // You can remove this if you want the chat to stay open until manually closed
      /*
      if (
        isChatOpen &&
        chatBtnRef.current &&
        !chatBtnRef.current.contains(target) &&
        // Add chat container ref check here if needed
      ) {
        setIsChatOpen(false);
      }
      */
    };

    if (isProfileOpen || isChatOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileOpen, isChatOpen]);

  const nextPost = useCallback(() => {
    if (isNavigating || isPopupOpen) return;
    setIsNavigating(true);
    setCurrentPostIndex((prev) => (prev + 1) % posts.length);
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [posts.length, isNavigating, isPopupOpen]);

  const prevPost = useCallback(() => {
    if (isNavigating || isPopupOpen) return;
    setIsNavigating(true);
    setCurrentPostIndex((prev) => (prev - 1 + posts.length) % posts.length);
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [posts.length, isNavigating, isPopupOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isNavigating || isPopupOpen) return;
      if (event.key === "ArrowLeft") {
        prevPost();
      } else if (event.key === "ArrowRight") {
        nextPost();
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (isNavigating || isPopupOpen) return;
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
  }, [nextPost, prevPost, isNavigating, isPopupOpen]);

  const handleCreatePost = (formData: FormData) => {
    createPost(formData);
  };

  return (
    <div className="flex flex-col relative min-h-screen overflow-hidden bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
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
          onChatToggle={() => setIsChatOpen((prev) => !prev)} // ADD: Chat toggle handler
          profileBtnRef={profileBtnRef}
          chatBtnRef={chatBtnRef} // ADD: Chat button ref
          isProfileOpen={isProfileOpen}
          isChatOpen={isChatOpen} // ADD: Chat state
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
            <div className="text-center text-red-400 mb-4">Error: {error}</div>
          )}

          <div className="w-full max-w-2xl mx-auto">
            <div className="relative flex items-center justify-center">
              <button
                onClick={prevPost}
                className={`absolute left-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors ${
                  posts.length === 0 || isPopupOpen
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                disabled={posts.length === 0 || isPopupOpen}
              >
                ←
              </button>

              <div className="w-80 min-w-[500px] mx-12">
                {posts.length > 0 ? (
                  <PostDisplay {...posts[currentPostIndex]} />
                ) : (
                  <div className="flex items-center justify-center h-full text-[#BFBFBF]">
                    No posts available
                  </div>
                )}
              </div>
              <button
                onClick={nextPost}
                className={`absolute right-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors ${
                  posts.length === 0 || isPopupOpen
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                disabled={posts.length === 0 || isPopupOpen}
              >
                →
              </button>
            </div>

            {posts.length > 0 && (
              <>
                <p className="text-center text-[#BFBFBF]/70 text-sm mt-4">
                  Post {currentPostIndex + 1} of {posts.length}
                </p>

                <div className="flex justify-center space-x-2 mt-2">
                  {posts.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => !isPopupOpen && setCurrentPostIndex(index)}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        index === currentPostIndex
                          ? "bg-[#00527A]"
                          : "bg-gray-400"
                      } ${
                        isPopupOpen
                          ? "cursor-not-allowed opacity-50"
                          : "cursor-pointer"
                      }`}
                      disabled={isPopupOpen}
                    />
                  ))}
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

      <motion.div
        className="flex justify-center"
        initial={{ y: 200 }}
        animate={{ y: 0 }}
        transition={{ duration: 1 }}
      >
        <BottomNav />
      </motion.div>

      {/* REMOVE: Fixed positioned chat button - now in header */}
      {/* KEEP: Chat container */}
      <ChatContainer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* REMOVE: Duplicate CreatePostPopup - already exists above */}
    </div>
  );
};

export default HomePage;

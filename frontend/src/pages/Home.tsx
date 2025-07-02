import { useState, useRef } from "react";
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
import { useHomePageEffects } from "@/hooks/useHomePageEffects";

const HomePage = () => {
  const { posts, createPost, isLoadingMore, hasNextPage, fetchNextPage } = usePosts();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { stars600, stars1100 } = useStars();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatBtnRef = useRef<HTMLButtonElement | null>(null);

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
  });

  const handleCreatePost = (formData: FormData) => {
    createPost(formData);
  };

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-gradient-to-b from-[#00060a] via-[#000406] to-[#00131c] overflow-hidden">
      <Stars topValue={600} stars={stars600} />
      <Stars topValue={1100} stars={stars1100} />

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", damping: 30, mass: 0.7, duration: 1, delay: 0.5 }}
        className="flex flex-col flex-1 w-full"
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
            {posts.length > 0 ? (
              posts.map((post) => (
                <div
                  key={post.id}
                  className="w-[330px] h-[500px] bg-gradient-to-b from-[#00060a] via-[#001523] to-[#002535] flex-shrink-0 rounded-lg overflow-hidden snap-center skew-card"
                  style={{
                    scrollSnapAlign: "center",
                  }}
                >
                  <PostDisplay {...post} />
                </div>
              ))
            ) : (
              <div className="text-[#BFBFBF] flex items-center justify-center w-full h-full">
                No posts available
              </div>
            )}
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

        <ChatContainer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      </motion.div>
    </div>
  );
};

export default HomePage;

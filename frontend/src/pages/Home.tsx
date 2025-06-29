import { useEffect, useState, useRef } from "react";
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
  const { posts, createPost } = usePosts();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { stars600, stars1100 } = useStars();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatBtnRef = useRef<HTMLButtonElement | null>(null);
  const postsContainerRef = useRef<HTMLDivElement>(null);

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

  // Center on first post on load
  useEffect(() => {
    if (postsContainerRef.current && posts.length > 0) {
      const container = postsContainerRef.current;
      const postWidth = 500 + 16; // width + gap
      const scrollTo = postWidth * 0 - (container.offsetWidth - postWidth) / 2;
      container.scrollLeft = scrollTo;
    }
  }, [posts]);

  // Fullscreen scroll handling unless over bottom nav
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      const overNav = (e.target as HTMLElement)?.closest(".no-horizontal-scroll");
      if (overNav) return;

      if (postsContainerRef.current) {
        postsContainerRef.current.scrollLeft += e.deltaY;
      }
    };

    window.addEventListener("wheel", handleWheel);
    return () => {
      window.removeEventListener("wheel", handleWheel);
    };
  }, []);

  const handleCreatePost = (formData: FormData) => {
    createPost(formData);
  };

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-[#00060a] overflow-hidden">
      <Stars topValue={600} stars={stars600} />
      <Stars topValue={1100} stars={stars1100} />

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

      <div className="flex-1 relative overflow-x-auto scrollBar-Style">
        <div
          ref={postsContainerRef}
          className="absolute pb-[10rem] h-full inset-0 overflow-x-auto scroll-smooth snap-x snap-mandatory flex items-center gap-4 px-6 min-w-max"
        >
          {posts.length > 0 ? (
            posts.map((post, index) => (
              <motion.div
                key={post.id}
                className="snap-start w-[500px] shrink-0"
                initial={{ x: "100vw", opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 30,
                  delay: index * 0.1,
                }}
              >
                <PostDisplay {...post} />
              </motion.div>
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
        className="flex justify-center no-horizontal-scroll"
        initial={{ y: 200 }}
        animate={{ y: 0 }}
        transition={{ duration: 1 }}
      >
        <BottomNav />
      </motion.div>

      <ChatContainer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default HomePage;

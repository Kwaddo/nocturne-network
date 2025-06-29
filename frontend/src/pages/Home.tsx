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
  const { posts, createPost, isLoadingMore, hasNextPage, fetchNextPage } =
    usePosts();

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const { stars600, stars1100 } = useStars();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPostRendered, setIsPostRendered] = useState(false);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      if (
        scrollLeft + clientWidth >= scrollWidth - 200 &&
        hasNextPage &&
        !isLoadingMore
      ) {
        fetchNextPage();
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [hasNextPage, isLoadingMore, fetchNextPage]);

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
          className="flex-1 relative overflow-x-auto scrollBar-Style h-auto"
          ref={scrollRef}
        >
          <div className="absolute pb-[10rem] h-full inset-0 postContainer overflow-x-auto scrollBar-Style scroll-smooth snap-x snap-mandatory flex items-center gap-4 px-6 min-w-max">
            {posts.length > 0 ? (
              posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  className="w-[330px] h-[500px] bg-black flex-shrink-0 rounded-lg overflow-hidden"
                  initial={{ x: "100vw", opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 250,
                    damping: 25,
                    delay: isPostRendered ? 0 : index * 0.1,
                  }}
                  style={{
                    transformStyle: "preserve-3d",
                    transition: "transform 0.1s ease-out",
                  }}
                  onLoad={() => setIsPostRendered(true)}
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const centerX = rect.left + rect.width / 2;
                    const centerY = rect.top + rect.height / 2;
                    const rotateX = (e.clientY - centerY) / 50;
                    const rotateY = (centerX - e.clientX) / 50;

                    e.currentTarget.style.transform = `
      perspective(1000px) 
      rotateX(${rotateX}deg) 
      rotateY(${rotateY}deg) 
      scale(1.02)
      translateZ(100px)
    `;
                    e.currentTarget.style.boxShadow =
                      "0 20px 40px rgba(0, 0, 0, 0.4)";
                  }}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const centerX = rect.left + rect.width / 2;
                    const centerY = rect.top + rect.height / 2;
                    const rotateX = (e.clientY - centerY) / 50;
                    const rotateY = (centerX - e.clientX) / 50;

                    e.currentTarget.style.transform = `
      perspective(1000px) 
      rotateX(${rotateX}deg) 
      rotateY(${rotateY}deg) 
      scale(1.02)
      translateZ(100px)
    `;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = `
      perspective(1000px) 
      rotateX(0deg) 
      rotateY(0deg) 
      scale(1)
      translateZ(0px)
    `;
                    e.currentTarget.style.boxShadow = "none";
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

            {isLoadingMore && (
              <div className="text-white px-4 text-sm">
                Loading more posts...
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

        <ChatContainer
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
        />
      </motion.div>
    </div>
  );
};

export default HomePage;

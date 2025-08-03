import { usePosts } from "@/hooks/usePosts";
import { useModals } from "@/hooks/useModals";
import Stars from "@/components/ui/stars";
import { AnimatePresence, motion } from "framer-motion";
import { useStars } from "@/contexts/StarsContext";
import CreatePostButton from "@/components/common/createPostButton";
import CreatePostPopup from "@/components/common/popups/createPostPopup";
import Header from "@/components/ui/header";
import BottomNav from "@/components/ui/bottomNav";
import ProfileSlider from "@/components/ui/profileSlider";
import ChatContainer from "@/components/common/chatContainer";
import NotificationContainer from "@/components/common/notificationContainer";
import PostContainer from "@/components/common/postContainer";
import { useState, useEffect } from "react";

const HomePage = () => {
  const {
    posts,
    createPost,
    isLoadingMore,
    hasNextPage,
    fetchNextPage,
    deletePost,
    isDeletingPost,
    isAddingReaction,
    addReaction,
  } = usePosts();

  const {
    isPopupOpen,
    isChatOpen,
    isProfileOpen,
    isNotificationOpen,
    sliderRef,
    profileBtnRef,
    chatBtnRef,
    notificationBtnRef,
    toggleProfile,
    toggleChat,
    toggleNotification,
    openPopup,
    closePopup,
    closeChat,
    closeNotification,
    setIsProfileOpen,
  } = useModals();

  const { stars600, stars1100 } = useStars();
  const [newPost, setNewPost] = useState<number | undefined>(undefined);
  const [pendingScrollToFirst, setPendingScrollToFirst] = useState(false);

  const [startChatUserId, setStartChatUserId] = useState<number | null>(null);
  const [startChatUsername, setStartChatUsername] = useState<string | null>(
    null
  );
  const [startChatAvatar, setStartChatAvatar] = useState<string | null>(null);

  const handleCreatePost = async (formData: FormData) => {
    await createPost(formData);
    setTimeout(() => {
      setPendingScrollToFirst(true);
    }, 300);
  };

  const handleChatToggle = (
    userId?: number,
    username?: string,
    avatar?: string
  ) => {
    setStartChatUserId(userId ?? null);
    setStartChatUsername(username ?? null);
    setStartChatAvatar(avatar ?? null);
    toggleChat();
  };

  useEffect(() => {
    if (pendingScrollToFirst && posts.length > 0) {
      const newestPost = posts.reduce((a, b) => (a.id > b.id ? a : b));
      setNewPost(newestPost.id);
      setPendingScrollToFirst(false);
    }
  }, [posts, pendingScrollToFirst]);

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-gradient-to-b from-[var(--from-home)] via-[var(--via-home)] to-[var(--to-home)] overflow-hidden">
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
          onProfileToggle={toggleProfile}
          onChatToggle={toggleChat}
          onNotificationToggle={toggleNotification}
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

        <PostContainer
          posts={posts}
          newPost={newPost}
          deletePost={deletePost}
          isDeletingPost={isDeletingPost}
          addReaction={addReaction}
          isAddingReaction={isAddingReaction}
          hasNextPage={hasNextPage}
          isLoadingMore={isLoadingMore}
          fetchNextPage={fetchNextPage}
          sliderRef={sliderRef}
          profileBtnRef={profileBtnRef}
          isProfileOpen={isProfileOpen}
          setIsProfileOpen={setIsProfileOpen}
        />

        <CreatePostButton onClick={openPopup} />
        <CreatePostPopup
          isOpen={isPopupOpen}
          onSubmit={handleCreatePost}
          onClose={closePopup}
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
          onClose={closeChat}
          startChatUserId={startChatUserId}
          newUsername={startChatUsername}
          newAvatar={startChatAvatar}
        />
        <NotificationContainer
          isOpen={isNotificationOpen}
          onClose={closeNotification}
          onOpenChat={handleChatToggle} // <-- pass handler
        />
      </motion.div>
    </div>
  );
};

export default HomePage;

import { ReactNode, useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Stars from "@/components/ui/stars";
import Header from "@/components/ui/header";
import BottomNav from "@/components/ui/bottomNav";
import ProfileSlider from "@/components/ui/profileSlider";
import ChatContainer from "@/components/common/chatContainer";
import NotificationContainer from "@/components/common/notificationContainer";
import CreatePostButton from "@/components/common/createPostButton";
import CreatePostPopup from "@/components/common/popups/createPostPopup";
import { useModals } from "@/hooks/useModals";
import { useStars } from "@/contexts/StarsContext";

interface UniversalLayoutProps {
  children: ReactNode;
  groupId?: number;
  showCreatePostButton?: boolean;
  showBottomNav?: boolean;
  showProfileSlider?: boolean;
  bottomNavGroupId?: number;
  onCreatePost?: (formData: FormData) => Promise<void> | void;
  className?: string;
  isLoading?: boolean;
  loadingMessage?: string;
  error?: string | null;
  showStars?: boolean;
}

const UniversalLayout = ({
  children,
  groupId,
  showCreatePostButton = true,
  showBottomNav = true,
  showProfileSlider = true,
  bottomNavGroupId,
  onCreatePost,
  className = "",
  isLoading = false,
  loadingMessage = "Loading...",
  error = null,
  showStars = true,
}: UniversalLayoutProps) => {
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
  } = useModals();

  const { stars600, stars1100 } = useStars();

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const [startChatUserId, setStartChatUserId] = useState<number | null>(null);
  const [startChatUsername, setStartChatUsername] = useState<string | null>(
    null
  );
  const [startChatAvatar, setStartChatAvatar] = useState<string | null>(null);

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

  const handleCreatePost = async (formData: FormData) => {
    if (onCreatePost) {
      await onCreatePost(formData);
    }
  };

  useEffect(() => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

    const handleClickOutside = (event: MouseEvent) => {
      if (!isChatOpen || isMobile) return;

      const target = event.target as Node;

      const isClickInChatContainer = chatContainerRef.current?.contains(target);
      const isClickOnChatButton = chatBtnRef?.current?.contains(target);

      if (!isClickInChatContainer && !isClickOnChatButton) {
        closeChat();
      }
    };

    if (isChatOpen && !isMobile) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isChatOpen, closeChat, chatBtnRef]);

  if (isLoading) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
        {showStars && (
          <>
            <Stars topValue={600} stars={stars600} />
            <Stars topValue={1100} stars={stars1100} />
          </>
        )}
        <Header
          onProfileToggle={toggleProfile}
          onChatToggle={toggleChat}
          handleChatToggle={handleChatToggle}
          onNotificationToggle={toggleNotification}
          profileBtnRef={profileBtnRef}
          chatBtnRef={chatBtnRef}
          notificationBtnRef={notificationBtnRef}
          isProfileOpen={isProfileOpen}
          isChatOpen={isChatOpen}
          isNotificationOpen={isNotificationOpen}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-white">{loadingMessage}</div>
        </div>
        {showBottomNav && (
          <motion.div
            className="flex justify-center"
            initial={{ y: 200 }}
            animate={{ y: 0 }}
            transition={{ duration: 1 }}
          >
            <BottomNav groupId={bottomNavGroupId} />
          </motion.div>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
        {showStars && (
          <>
            <Stars topValue={600} stars={stars600} />
            <Stars topValue={1100} stars={stars1100} />
          </>
        )}
        <Header
          onProfileToggle={toggleProfile}
          onChatToggle={toggleChat}
          handleChatToggle={handleChatToggle}
          onNotificationToggle={toggleNotification}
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
        {showBottomNav && (
          <motion.div
            className="flex justify-center"
            initial={{ y: 200 }}
            animate={{ y: 0 }}
            transition={{ duration: 1 }}
          >
            <BottomNav groupId={bottomNavGroupId} />
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col w-full min-h-screen bg-gradient-to-b from-[var(--from-home)] via-[var(--via-home)] to-[var(--to-home)] overflow-hidden ${className}`}
    >
      {showStars && (
        <>
          <Stars topValue={600} stars={stars600} />
          <Stars topValue={1100} stars={stars1100} />
        </>
      )}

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
        <div ref={headerRef}>
          <Header
            onProfileToggle={toggleProfile}
            onChatToggle={toggleChat}
            handleChatToggle={handleChatToggle}
            onNotificationToggle={toggleNotification}
            profileBtnRef={profileBtnRef}
            chatBtnRef={chatBtnRef}
            notificationBtnRef={notificationBtnRef}
            isProfileOpen={isProfileOpen}
            isChatOpen={isChatOpen}
            isNotificationOpen={isNotificationOpen}
          />
        </div>

        {showProfileSlider && (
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
        )}

        {children}

        {showCreatePostButton && onCreatePost && (
          <CreatePostButton onClick={openPopup} />
        )}

        {onCreatePost && (
          <CreatePostPopup
            isOpen={isPopupOpen}
            onSubmit={handleCreatePost}
            onClose={closePopup}
            groupId={groupId}
          />
        )}

        {showBottomNav && (
          <motion.div
            className="flex justify-center"
            initial={{ y: 200 }}
            animate={{ y: 0 }}
            transition={{ duration: 1 }}
          >
            <BottomNav groupId={bottomNavGroupId} />
          </motion.div>
        )}

        <div ref={chatContainerRef}>
          <ChatContainer
            isOpen={isChatOpen}
            onClose={closeChat}
            startChatUserId={startChatUserId}
            newUsername={startChatUsername}
            newAvatar={startChatAvatar}
          />
        </div>

        <NotificationContainer
          isOpen={isNotificationOpen}
          onClose={closeNotification}
        />
      </motion.div>
    </div>
  );
};

export default UniversalLayout;

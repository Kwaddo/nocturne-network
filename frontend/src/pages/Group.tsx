import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useGroups } from "@/contexts/GroupsContext";
import { useGroupPosts } from "@/hooks/useGroupPosts";
import { useModals } from "@/hooks/useModals";
import { Group as GroupType } from "@/types/entities/group.entity";
import Stars from "@/components/ui/stars";
import { useStars } from "@/contexts/StarsContext";
import Header from "@/components/ui/header";
import BottomNav from "@/components/ui/bottomNav";
import ProfileSlider from "@/components/ui/profileSlider";
import ChatContainer from "@/components/common/chatContainer";
import NotificationContainer from "@/components/common/notificationContainer";
import CreatePostButton from "@/components/common/createPostButton";
import CreatePostPopup from "@/components/common/popups/createPostPopup";
import PostContainer from "@/components/common/postContainer";
import GroupContainer from "@/components/group/groupContainer";
import { AnimatePresence, motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { MessageCircle } from "lucide-react";

const GroupPage = () => {
  const { id } = useParams<{ id: string }>();
  const groupId = id ? parseInt(id) : undefined;

  const {
    userGroups: groups,
    isUserGroupsLoading: isLoading,
    userGroupsError: error,
    getGroupMembers,
  } = useGroups();

  const {
    groupPosts,
    createPost,
    deletePost,
    isDeletingPost,
    isLoadingMore,
    hasNextPage,
    fetchNextPage,
    addReaction,
    isAddingReaction,
  } = useGroupPosts(groupId);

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

  const [group, setGroup] = useState<GroupType | null>(null);
  const { stars600, stars1100 } = useStars();
  const members = getGroupMembers(groupId || 0);
  const [showMobileGroupChat, setShowMobileGroupChat] = useState(false);
  const isMobile = window.innerWidth < 1024;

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

  useEffect(() => {
    if (pendingScrollToFirst && groupPosts.length > 0) {
      const newestPost = groupPosts.reduce((a, b) => (a.id > b.id ? a : b));
      setNewPost(newestPost.id);
      setPendingScrollToFirst(false);
    }
  }, [groupPosts, pendingScrollToFirst]);

  const handleDeletePost = (postId: number) => {
    if (group) {
      deletePost(postId);
    }
  };

  useEffect(() => {
    if (!id || isLoading) return;

    const foundGroup = groups?.find((g) => g.id === parseInt(id));
    setGroup(foundGroup || null);
  }, [id, groups, isLoading]);

  if (isLoading) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
        <Stars topValue={600} stars={stars600} />
        <Stars topValue={1100} stars={stars1100} />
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

  // Chat handler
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
          posts={groupPosts}
          newPost={newPost}
          deletePost={handleDeletePost}
          isDeletingPost={isDeletingPost}
          groupId={group.id}
          addGroupPostReaction={addReaction}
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
          groupId={group.id}
        />

        {isMobile && (
          <>
            <button
              className="fixed left-1 top-1/2 z-50 bg-[#000F1A] text-white rounded-full p-3 shadow-lg flex items-center gap-2"
              onClick={() => setShowMobileGroupChat((v) => !v)}
              style={{ transition: "all 0.2s" }}
            >
              {showMobileGroupChat ? (
                <>
                  <FiX className="w-5 h-5" />
                </>
              ) : (
                <>
                  <MessageCircle className="w-5 h-5" />
                </>
              )}
            </button>
            <AnimatePresence>
              {showMobileGroupChat && (
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 40 }}
                  transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 30,
                    duration: 0.7,
                  }}
                  className="fixed inset-0 z-40 flex items-center justify-center"
                  style={{ background: "rgba(0,0,0,0.7)" }}
                >
                  <GroupContainer
                    group={group}
                    members={members}
                    isLoading={isLoading}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}

        {!isMobile && (
          <motion.div
            className="flex justify-center"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 30,
              duration: 0.7,
            }}
          >
            <GroupContainer
              group={group}
              members={members}
              isLoading={isLoading}
            />
          </motion.div>
        )}
        <BottomNav groupId={group.id} />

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

export default GroupPage;

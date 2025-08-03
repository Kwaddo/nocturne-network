import { useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { usePosts } from "@/hooks/usePosts";
import { useModals } from "@/hooks/useModals";
import { useIsMobile } from "@/hooks/useMobile";
import ProfileLayout from "@/components/profile/profileLayout";
import UniversalLayout from "@/components/layout/universalLayout";
import ChatContainer from "@/components/common/chatContainer";

const ProfilePage = () => {
  const { username } = useParams<{ username: string }>();

  const [visibleOption, setVisibleOption] = useState<
    null | "edit" | "reacted" | "posts"
  >(null);
  const [pendingOption, setPendingOption] = useState<
    null | "edit" | "reacted" | "posts"
  >(null);
  const isMobile = useIsMobile();
  const optionRef = useRef<HTMLDivElement | null>(null);
  const [isCardShifted, setIsCardShifted] = useState(false);

  const handleOptionClick = (option: null | "edit" | "reacted" | "posts") => {
    if (visibleOption === option) {
      setVisibleOption(null);
    } else if (visibleOption) {
      setPendingOption(option);
      setVisibleOption(null);
    } else {
      setIsCardShifted(true);
      setVisibleOption(option);
    }
  };

  const { createPost } = usePosts();
  const {
    chatBtnRef,
    handleChatToggle,
    isChatOpen,
    startChatUserId,
    startChatUsername,
    startChatAvatar,
    closeChat,
  } = useModals();

  const handleCreatePost = (formData: FormData) => {
    createPost(formData);
  };

  return (
    <UniversalLayout onCreatePost={handleCreatePost} className="h-full">
      <ProfileLayout
        isMobile={isMobile}
        isCardShifted={isCardShifted}
        visibleOption={visibleOption}
        pendingOption={pendingOption}
        setIsCardShifted={setIsCardShifted}
        setVisibleOption={setVisibleOption}
        setPendingOption={setPendingOption}
        handleOptionClick={handleOptionClick}
        optionRef={optionRef}
        username={username}
        onChatToggle={handleChatToggle}
        chatBtnRef={chatBtnRef}
      />

      <ChatContainer
        isOpen={isChatOpen}
        onClose={closeChat}
        startChatUserId={startChatUserId}
        newUsername={startChatUsername}
        newAvatar={startChatAvatar}
      />
    </UniversalLayout>
  );
};

export default ProfilePage;

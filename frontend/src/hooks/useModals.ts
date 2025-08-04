import { useState, useRef, useEffect } from "react";

export const useModals = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [startChatUserId, setStartChatUserId] = useState<number | null>(null);
  const [startChatUsername, setStartChatUsername] = useState<string | null>(
    null
  );
  const [startChatAvatar, setStartChatAvatar] = useState<string | null>(null);

  const sliderRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatBtnRef = useRef<HTMLButtonElement | null>(null);
  const profileMessageBtnRef = useRef<HTMLButtonElement | null>(null);
  const notificationBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;

      if (
        isProfileOpen &&
        sliderRef.current &&
        !sliderRef.current.contains(target) &&
        profileBtnRef.current &&
        !profileBtnRef.current.contains(target)
      ) {
        setIsProfileOpen(false);
      }

      if (isChatOpen && !isMobile) {
        const isClickInChatContainer =
          chatContainerRef.current?.contains(target);
        const isClickOnHeaderChatButton = chatBtnRef.current?.contains(target);
        const isClickOnProfileMessageButton =
          profileMessageBtnRef.current?.contains(target);

        if (
          !isClickInChatContainer &&
          !isClickOnHeaderChatButton &&
          !isClickOnProfileMessageButton
        ) {
          setIsChatOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isProfileOpen, isChatOpen]);

  const toggleProfile = () => setIsProfileOpen((prev) => !prev);
  const toggleChat = () => setIsChatOpen((prev) => !prev);
  const toggleNotification = () => setIsNotificationOpen((prev) => !prev);
  const openPopup = () => setIsPopupOpen(true);
  const closePopup = () => setIsPopupOpen(false);
  const closeChat = () => setIsChatOpen(false);
  const closeNotification = () => setIsNotificationOpen(false);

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

  return {
    isPopupOpen,
    isChatOpen,
    isProfileOpen,
    isNotificationOpen,
    sliderRef,
    profileBtnRef,
    chatBtnRef,
    profileMessageBtnRef,
    notificationBtnRef,
    chatContainerRef,
    toggleProfile,
    toggleChat,
    toggleNotification,
    openPopup,
    closePopup,
    closeChat,
    closeNotification,
    setIsProfileOpen,
    handleChatToggle,
    startChatUserId,
    startChatUsername,
    startChatAvatar,
  };
};

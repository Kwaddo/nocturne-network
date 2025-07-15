import { useState, useRef } from "react";

export const useModals = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const sliderRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatBtnRef = useRef<HTMLButtonElement | null>(null);
  const notificationBtnRef = useRef<HTMLButtonElement | null>(null);

  const toggleProfile = () => setIsProfileOpen((prev) => !prev);
  const toggleChat = () => setIsChatOpen((prev) => !prev);
  const toggleNotification = () => setIsNotificationOpen((prev) => !prev);
  const openPopup = () => setIsPopupOpen(true);
  const closePopup = () => setIsPopupOpen(false);
  const closeChat = () => setIsChatOpen(false);
  const closeNotification = () => setIsNotificationOpen(false);

  return {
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
  };
};

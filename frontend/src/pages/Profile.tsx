import { usePosts } from "@/hooks/usePosts";
import { useModals } from "@/hooks/useModals";
import Stars from "@/components/ui/stars";
import { AnimatePresence, motion } from "framer-motion";
import { useStars } from "@/contexts/StarsContext";
import CreatePostButton from "@/components/home/createPostButton";
import CreatePostPopup from "@/components/home/createPostPopup";
import Header from "@/components/ui/header";
import BottomNav from "@/components/ui/bottomNav";
import ProfileSlider from "@/components/ui/profileSlider";
import ChatContainer from "@/components/home/ChatContainer";
import NotificationContainer from "@/components/home/notificationContainer";
import { useState, useEffect, useRef } from "react";
import { EditComponent } from "@/components/profile/editProfile";
import { PostsComponent } from "@/components/profile/posts";
import { ReactedComponent } from "@/components/profile/reactedPosts";
import { useIsMobile } from "@/hooks/useMobile";
import ProfileLayout from "@/components/profile/profileLayout";
import { useParams } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";

// useIsMobile.ts

const ProfilePage = () => {
    const { username } = useParams<{ username: string }>();

    const [visibleOption, setVisibleOption] = useState<null | "edit" | "reacted" | "posts">(null);
    const [pendingOption, setPendingOption] = useState<null | "edit" | "reacted" | "posts">(null);
    const isMobile = useIsMobile();
    const optionRef = useRef<HTMLDivElement | null>(null);

    const [isCardShifted, setIsCardShifted] = useState(false);

    const {createdPosts, reactedPosts} = useProfile(username)

    useEffect(() => {
        if (visibleOption && isMobile && optionRef.current) {
            optionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [visibleOption, isMobile]);

    const handleOptionClick = (option: null | "edit" | "reacted" | "posts") => {
        if (visibleOption === option) {
            setVisibleOption(null); // Deselect
        } else if (visibleOption) {
            setPendingOption(option); // Wait for exit before switching
            setVisibleOption(null);
        } else {
            setIsCardShifted(true);
            setVisibleOption(option);
        }
    };

    console.log("testing profile page", username, createdPosts, reactedPosts);
    

    const renderOptionComponent = () => {
        switch (visibleOption) {
            case "edit": return <EditComponent />;
            case "posts": return <PostsComponent posts={createdPosts} username={username} />;
            case "reacted": return <ReactedComponent reacted={reactedPosts} />;
            default: return null;
        }
    };


    const {
        createPost,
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
    } = useModals();

    const { stars600, stars1100 } = useStars();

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
                className="flex flex-col flex-1 w-full h-full"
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

                <ProfileLayout
                    isMobile={isMobile}
                    isCardShifted={isCardShifted}
                    visibleOption={visibleOption}
                    pendingOption={pendingOption}
                    setIsCardShifted={setIsCardShifted}
                    setVisibleOption={setVisibleOption}
                    setPendingOption={setPendingOption}
                    handleOptionClick={handleOptionClick}
                    renderOptionComponent={renderOptionComponent}
                    optionRef={optionRef}
                    username={username}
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

                <ChatContainer isOpen={isChatOpen} onClose={closeChat} />
                <NotificationContainer
                    isOpen={isNotificationOpen}
                    onClose={closeNotification}
                />
            </motion.div>
        </div>
    );
};

export default ProfilePage;
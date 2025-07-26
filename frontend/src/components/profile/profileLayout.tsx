// components/profile/ProfileLayout.tsx
import { motion, AnimatePresence } from "framer-motion";
import ProfileCard from "./profileCard";
import { useProfile } from "@/hooks/useProfile";
import { RefObject, useCallback } from "react";
import { EditComponent } from "./editProfile";
import { PostsComponent } from "./posts";
import { ReactedComponent } from "./reactedPosts";

interface ProfileLayoutProps {
    isMobile: boolean;
    isCardShifted: boolean;
    visibleOption: null | "edit" | "reacted" | "posts";
    pendingOption: null | "edit" | "reacted" | "posts";
    setIsCardShifted: (value: boolean) => void;
    setVisibleOption: (option: null | "edit" | "reacted" | "posts") => void;
    setPendingOption: (option: null | "edit" | "reacted" | "posts") => void;
    handleOptionClick: (option: null | "edit" | "reacted" | "posts") => void;
    optionRef: React.RefObject<HTMLDivElement | null>;
    username: string | undefined;
    onChatToggle?: () => void;
    chatBtnRef?: React.RefObject<HTMLButtonElement> | null;
}

const ProfileLayout = ({
    isMobile,
    isCardShifted,
    visibleOption,
    pendingOption,
    setIsCardShifted,
    setVisibleOption,
    setPendingOption,
    handleOptionClick,
    optionRef,
    username,
    onChatToggle,
    chatBtnRef,
}: ProfileLayoutProps) => {

    const { followers, following } = useProfile(username)

    const renderOptionComponent = useCallback(() => {
        console.log(visibleOption);

        switch (visibleOption) {
            case "edit": return <EditComponent />;
            case "posts": return <PostsComponent username={username} />;
            case "reacted": return <ReactedComponent username={username} />;
            default: return null;
        }
    }, [visibleOption, username]);

    return (
        <div className="flex flex-col lg:flex-row items-center justify-center gap-5 w-fullpx-5 absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2">
            <ProfileCard
                isMobile={isMobile}
                isCardShifted={isCardShifted}
                visibleOption={visibleOption}
                handleOptionClick={handleOptionClick}
                followingCount={following}
                followersCount={followers}
                username={username}
                chatBtnRef={chatBtnRef}
                onChatToggle={onChatToggle}
            />

            <AnimatePresence
                onExitComplete={() => {
                    if (pendingOption) {
                        setIsCardShifted(true);
                        setVisibleOption(pendingOption);
                        setPendingOption(null);
                    } else {
                        setIsCardShifted(false);
                    }
                }}
            >
                {visibleOption && (
                    <motion.div
                        ref={optionRef}
                        key={visibleOption}
                        initial={isMobile ? { y: -30, opacity: 0 } : { x: -300, opacity: 0, scale: 0.5 }}
                        animate={isMobile ? { y: 0, opacity: 1 } : { x: 10, opacity: 1, scale: 1 }}
                        exit={isMobile ? { y: -30, opacity: 0 } : { x: -300, opacity: 0, scale: 0.5 }}
                        transition={{ duration: 0.3 }}
                        className="w-full lg:w-[30rem] z-1"
                    >
                        {renderOptionComponent()}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProfileLayout;
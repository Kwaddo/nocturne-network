import { motion, AnimatePresence } from "framer-motion";
import ProfileCard from "./profileCard";
import { useProfile } from "@/hooks/useProfile";
import { useCallback } from "react";
import { EditComponent } from "./editProfile";
import { PostsComponent } from "./posts";
import { ReactedComponent } from "./reactedPosts";
import { Drawer, DrawerContent } from "@/components/ui/drawer";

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
    const { followers, following } = useProfile(username);

    const renderOptionComponent = useCallback(() => {
        console.log(visibleOption);

        switch (visibleOption) {
            case "edit":
                return <EditComponent isMobile={isMobile} />;
            case "posts":
                return <PostsComponent username={username} />;
            case "reacted":
                return <ReactedComponent username={username} />;
            default:
                return null;
        }
    }, [visibleOption, username]);

    return (
        <div className="flex items-center justify-center gap-5 w-full absolute top-[43%] left-[50%] -translate-x-1/2 -translate-y-1/2">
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
                {visibleOption && !isMobile && (
                    <motion.div
                        ref={optionRef}
                        key={visibleOption} 
                        initial={{ x: -300, opacity: 0, scale: 0.5 }}
                        animate={{ x: 40, opacity: 1, scale: 1 }}
                        exit={{ x: -300, opacity: 0, scale: 0.5 }}
                        transition={{ duration: 0.3 }}
                    >
                        {renderOptionComponent()}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mobile Drawer (outside AnimatePresence) */}
            {visibleOption && isMobile && (
                <Drawer
                    open={!!visibleOption}
                    onOpenChange={(open: boolean) => {
                        if (!open) {
                            setVisibleOption(null);
                            setIsCardShifted(false);
                        }
                    }}
                >
                    <DrawerContent className="h-[60vh] max-h-[90vh]">
                        <div className="absolute inset-1 flex flex-col">
                            <div className="mx-auto mt-2 h-1 w-1/3 rounded-full bg-gray-400" />
                            <div className="flex flex-col flex-1 overflow-y-auto pt-2 text-center">
                                {renderOptionComponent()}
                            </div>
                        </div>
                    </DrawerContent>
                </Drawer>
            )}

        </div>
    );
};

export default ProfileLayout;

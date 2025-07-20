// components/profile/ProfileLayout.tsx
import { motion, AnimatePresence } from "framer-motion";
import ProfileCard from "./profileCard";
import { useProfile } from "@/hooks/useProfile";

interface ProfileLayoutProps {
    isMobile: boolean;
    isCardShifted: boolean;
    visibleOption: null | "edit" | "reacted" | "posts";
    pendingOption: null | "edit" | "reacted" | "posts";
    setIsCardShifted: (value: boolean) => void;
    setVisibleOption: (option: null | "edit" | "reacted" | "posts") => void;
    setPendingOption: (option: null | "edit" | "reacted" | "posts") => void;
    handleOptionClick: (option: null | "edit" | "reacted" | "posts") => void;
    renderOptionComponent: () => React.ReactNode;
    optionRef: React.RefObject<HTMLDivElement | null>;
    username: string | undefined;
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
    renderOptionComponent,
    optionRef,
    username,
}: ProfileLayoutProps) => {

    const {followers, following} = useProfile(username)

    return (
        <div className="flex flex-col lg:flex-row items-center justify-center gap-5 w-full mt-5 px-5">
            <ProfileCard
                isMobile={isMobile}
                isCardShifted={isCardShifted}
                visibleOption={visibleOption}
                handleOptionClick={handleOptionClick}
                followingCount={following}
                followersCount={followers}
                username={username}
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
                        animate={isMobile ? { y: 0, opacity: 1 } : { x: 0, opacity: 1, scale: 1 }}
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
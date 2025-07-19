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
import { Check, Grid3x2, Lock, MessageSquareText, Smile, Unlock, UserPlus, UserRoundPen } from "lucide-react";
import { FaUsers } from "react-icons/fa";
import { EditComponent } from "@/components/profile/editProfile";
import { PostsComponent } from "@/components/profile/posts";
import { ReactedComponent } from "@/components/profile/reactedPosts";
import { GroupsComponent } from "@/components/profile/groups";
import { useIsMobile } from "@/hooks/useIsMobile";

// useIsMobile.ts

const ProfilePage = () => {
    const [visibleOption, setVisibleOption] = useState<null | "edit" | "reacted" | "posts" | "groups">(null);
    const [pendingOption, setPendingOption] = useState<null | "edit" | "reacted" | "posts" | "groups">(null);
    const [followed, setFollowed] = useState(false);
    const [isPublic, setIsPublic] = useState(true);
    const isMobile = useIsMobile();
    const optionRef = useRef<HTMLDivElement | null>(null);

    const toggleVisibility = () => setIsPublic(!isPublic);
    const [isCardShifted, setIsCardShifted] = useState(false);

    useEffect(() => {
        if (visibleOption && isMobile && optionRef.current) {
            optionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [visibleOption, isMobile]);

    const handleOptionClick = (option: null | "edit" | "reacted" | "posts" | "groups") => {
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

    const renderOptionComponent = () => {
        switch (visibleOption) {
            case "edit": return <EditComponent />;
            case "posts": return <PostsComponent />;
            case "reacted": return <ReactedComponent />;
            case "groups": return <GroupsComponent />;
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

                <div className="flex flex-col lg:flex-row items-center justify-center gap-5 w-full mt-5 px-5">
                    <motion.div
                        initial={false}
                        animate={!isMobile && isCardShifted ? { x: -200 } : { x: 0 }}
                        transition={{ type: "spring", stiffness: 70, damping: 18 }}
                        className="relative flex flex-col justify-center items-center z-10"
                        layout={!isMobile}
                    >
                        {/* === PROFILE CARD === */}
                        <div className="w-130 h-130 rounded-2xl flex flex-col bg-profileBg backdrop-blur-md border-t border-t-neonBlueBorder backdrop-opacity-100">
                            {/* Avatar + Name */}
                            <div className="flex justify-center-safe">
                                <div className="flex flex-col items-center w-40 ml-10 mt-6 gap-1">
                                    <img src="http://localhost:8080/uploads/avatarMedia/1751535530196882941_top-down-sprite-pokemon-diamon-pearl.png" className="w-40 h-40 bg-black object-cover rounded-full" />
                                </div>
                                <div className="flex flex-col items-center flex-1 mt-4 gap-2">
                                    <div className="flex flex-col items-center">
                                        <div className="flex items-center gap-4">
                                            <h3 className="text-5xl mt-7">MOA</h3>
                                            <button
                                                onClick={toggleVisibility}
                                                className="relative w-6 h-6"
                                                title={isPublic ? "Click to make private" : "Click to make public"}
                                            >
                                                <AnimatePresence mode="wait">
                                                    <motion.div
                                                        key={isPublic ? "unlock" : "lock"}
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: 5 }}
                                                        transition={{ duration: 0.25, ease: "easeInOut" }}
                                                        className="absolute cursor-pointer"
                                                    >
                                                        {isPublic ? <Unlock className="text-white" size={22} /> : <Lock className="text-white" size={22} />}
                                                    </motion.div>
                                                </AnimatePresence>
                                            </button>
                                        </div>
                                        <p className="text-white/60">Moataz Ibrahim</p>
                                    </div>

                                    <div className="text-sm text-white/60 flex justify-center-safe gap-2 mt-4 w-full">
                                        <p className="hover:text-neonBlue transition-all cursor-pointer hover:underline">Followers <span>20</span></p>
                                        <span>|</span>
                                        <p className="hover:text-neonBlue transition-all cursor-pointer hover:underline">Following <span>243</span></p>
                                    </div>
                                    {/* Follow / Message */}
                                    <div className="mt-3 w-full flex justify-center-safe gap-5 relative mr-2">
                                        <motion.button
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setFollowed(!followed)}
                                            className="overflow-hidden flex items-center justify-center w-27 px-4 py-2 rounded-full text-xs font-semibold transition-colors duration-300 bg-black text-white"
                                        >
                                            <AnimatePresence mode="wait">
                                                {followed ? (
                                                    <motion.div
                                                        key="followed"
                                                        initial={{ y: 20, opacity: 0 }}
                                                        animate={{ y: 0, opacity: 1 }}
                                                        exit={{ y: -20, opacity: 0 }}
                                                        transition={{ duration: 0.2 }}
                                                        className="flex items-center gap-2"
                                                    >
                                                        <Check className="w-4 h-4" />
                                                        Followed
                                                    </motion.div>
                                                ) : (
                                                    <motion.div
                                                        key="follow"
                                                        initial={{ y: -20, opacity: 0 }}
                                                        animate={{ y: 0, opacity: 1 }}
                                                        exit={{ y: 20, opacity: 0 }}
                                                        transition={{ duration: 0.2 }}
                                                        className="flex items-center gap-2"
                                                    >
                                                        <UserPlus className="w-4 h-4" />
                                                        Follow
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </motion.button>
                                        <button className="flex items-center gap-2 px-4 py-2 rounded-full w-27 text-xs font-semibold bg-black text-white">
                                            <MessageSquareText className="w-4 h-4" />
                                            Message
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <span className="h-px bg-gradient-to-r from-transparent mt-8 via-gray-400/40 to-transparent"></span>
                            {/* About */}
                            <div className="w-full h-20 p-8 flex-1">
                                <h3 className="text-lg mb-1">ABOUT ME</h3>
                                <p className="text-[0.75em] text-white/70">
                                    Hey! I'm someone who finds joy in the small things — like perfectly brewed coffee, rainy mornings, and random deep conversations at 2 AM. I'm a bit of a tech nerd, a design enthusiast, and always curious about how things work (and how to make them better). When I'm not working or building stuff, you’ll probably find me exploring music, sketching weird ideas, or trying to convince myself that “just one more episode” won’t ruin my sleep schedule. Let's connect — I'm always up for learning, laughing, or collaborating on something awesome.
                                </p>
                            </div>
                            <div className="self-center mb-3 text-white/70 text-xs">Member From 10-10-2010</div>
                        </div>

                        {/* Option Buttons */}
                        <div className="flex flex-col gap-5 w-20 items-center justify-center absolute -right-20">
                            {([
                                { id: "edit", label: "Edit Profile", icon: <UserRoundPen /> },
                                { id: "posts", label: "Posts", icon: <Grid3x2 /> },
                                { id: "reacted", label: "Reacted Posts", icon: <><Grid3x2 className="absolute" /><Smile className="absolute w-4 h-4 top-[10px] right-[8px] bg-profileBg rounded-full" /></> },
                                { id: "groups", label: "Groups", icon: <FaUsers className="w-6 h-6" /> },
                            ] as { id: "edit" | "reacted" | "posts" | "groups", label: string, icon: React.ReactNode }[]).map(({ id, label, icon }) => (
                                <div key={id} className="flex items-center justify-center flex-col gap-1.5 text-[0.7em] group">
                                    <p className={`transition-all ${visibleOption === id ? "text-neonBlue" : "group-hover:text-neonBlue"}`}>{label}</p>
                                    <div
                                        onClick={() => handleOptionClick(id)}
                                        className={`w-13 h-13 bg-profileBg backdrop-blur-md rounded-full border transition-all flex items-center justify-center cursor-pointer
                  ${visibleOption === id ? "border-neonBlueBorder text-neonBlue" : "border-gray-500 text-gray-400 group-hover:border-neonBlueBorder group-hover:text-neonBlue"}`}
                                    >
                                        {icon}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* === SELECTED OPTION SECTION === */}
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
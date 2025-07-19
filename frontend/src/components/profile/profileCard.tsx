// components/profile/ProfileCard.tsx
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Unlock, Check, UserPlus, MessageSquareText } from "lucide-react";
import ProfileOptions from "./profileOptions";
import { useState } from "react";

interface ProfileCardProps {
    isMobile: boolean;
    isCardShifted: boolean;
    visibleOption: null | "edit" | "reacted" | "posts";
    handleOptionClick: (option: null | "edit" | "reacted" | "posts") => void;
}

const ProfileCard = ({
    isMobile,
    isCardShifted,
    visibleOption,
    handleOptionClick,
}: ProfileCardProps) => {
    const [followed, setFollowed] = useState(false);
    const [isPublic, setIsPublic] = useState(true);

    const toggleVisibility = () => setIsPublic(!isPublic);

    return (
        <motion.div
            initial={false}
            animate={!isMobile && isCardShifted ? { x: -200 } : { x: 0 }}
            transition={{ type: "spring", stiffness: 70, damping: 18 }}
            className="relative flex flex-col justify-center items-center z-10"
            layout={!isMobile}
        >
            <div className="w-130 h-130 rounded-2xl flex flex-col bg-profileBg backdrop-blur-md border-t border-t-neonBlueBorder backdrop-opacity-100">
                <div className="flex justify-center-safe">
                    <div className="flex flex-col items-center w-40 ml-10 mt-6 gap-1">
                        <img
                            src="http://localhost:8080/uploads/avatarMedia/1751535530196882941_top-down-sprite-pokemon-diamon-pearl.png"
                            className="w-40 h-40 bg-black object-cover rounded-full"
                        />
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

                <div className="w-full h-20 p-8 flex-1">
                    <h3 className="text-lg mb-1">ABOUT ME</h3>
                    <p className="text-[0.75em] text-white/70">
                        Hey! I'm someone who finds joy in the small things — like perfectly brewed coffee, rainy mornings, and random deep conversations at 2 AM. I'm a bit of a tech nerd, a design enthusiast, and always curious about how things work (and how to make them better). When I'm not working or building stuff, you'll probably find me exploring music, sketching weird ideas, or trying to convince myself that "just one more episode" won't ruin my sleep schedule. Let's connect — I'm always up for learning, laughing, or collaborating on something awesome.
                    </p>
                </div>
                <div className="self-center mb-3 text-white/70 text-xs">Member From 10-10-2010</div>
            </div>

            <ProfileOptions
                visibleOption={visibleOption}
                handleOptionClick={handleOptionClick}
            />
        </motion.div>
    );
};

export default ProfileCard;
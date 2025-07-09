import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { Heart, MessageSquare, Share2 } from "lucide-react";
import { useState } from "react";

type PostSidebarProps = {
    reactionEmojis: Record<string, string>;
    showReactions: boolean;
    isAddingReaction: boolean;
    onReactionClick: (type: string) => void;
    toggleReactions: () => void;
    postId?: number;
    zIndex?: number;
    onToggleComments?: () => void;
    showComments: boolean;
};

const PostSidebar = ({
    reactionEmojis,
    showReactions,
    isAddingReaction,
    onReactionClick,
    toggleReactions,
    zIndex = -1,
    onToggleComments,
    showComments,
}: PostSidebarProps) => {
    const { user } = useAuth();
    const [reacted, setReacted] = useState(false);
    const wrapperVariants = {
        hidden: { x: 5, opacity: 0 },
        visible: {
            x: 1,
            opacity: 1,
            transition: {
                staggerChildren: 0.06,
                delayChildren: 0.05,
            },
        },
    };
    const emojiVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 },
    };

    return (
        <div
            className="absolute mt-80 right-0 flex flex-col items-center gap-2"
            style={{ zIndex }}
        >
            <div className="relative">
                <button
                    className={`p-2 rounded-full transition-all cursor-pointer hover:text-neonBlue duration-200 ${showReactions || reacted ? "text-neonBlue" : "text-white"
                        }`}
                    onClick={toggleReactions}
                    disabled={isAddingReaction || !user}
                >
                    {isAddingReaction ? (
                        <div className="size-4.5 flex items-center justify-center">...</div>
                    ) : (
                        <Heart
                            className={`size-4.5 ${showReactions || reacted ? "fill-neonBlue" : "fill-none"
                                }`}
                        />
                    )}
                </button>

                {/* Reactions popup */}
                {showReactions && user && (
                    <motion.div
                        className="absolute bottom-full left-1/2 -translate-x-1/2 rounded-full p-2 pl-[3px] flex flex-col"
                        variants={wrapperVariants}
                        initial="hidden"
                        animate="visible"
                        style={{ zIndex: 999 }}
                    >
                        {Object.entries(reactionEmojis).map(([type, emoji]) => (
                            <motion.button
                                key={type}
                                variants={emojiVariants}
                                onClick={() => {
                                    onReactionClick(type);
                                    setReacted(true);
                                }}
                                className="text-md cursor-pointer scale-90 hover:scale-110 duration-200"
                                disabled={isAddingReaction}
                                title={type}
                            >
                                {emoji}
                            </motion.button>
                        ))}
                    </motion.div>
                )}
            </div>

            <button
                className={`${showComments ? "text-neonBlue" : "text-white"} p-2 hover:text-neonBlue cursor-pointer transition-colors duration-200`}
                onClick={onToggleComments}
            >
                <MessageSquare className={`size-4.5 ${showComments ? "fill-neonBlue" : "fill-none"}`} />
            </button>

            <button className="p-2 text-white hover:text-neonBlue cursor-pointer transition-colors duration-200">
                <Share2 className="size-4.5" />
            </button>
        </div>
    );
};

export default PostSidebar;

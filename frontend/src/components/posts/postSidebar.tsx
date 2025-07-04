import { useAuth } from "@/contexts/AuthContext";
import { Heart, MessageSquare, Share2 } from "lucide-react";

type PostSidebarProps = {
    reactions: [string, number][];
    reactionEmojis: Record<string, string>;
    showReactions: boolean;
    isAddingReaction: boolean;
    onReactionClick: (type: string) => void;
    toggleReactions: () => void;
    postId?: number;
};

const PostSidebar = ({
    reactions,
    reactionEmojis,
    showReactions,
    isAddingReaction,
    onReactionClick,
    toggleReactions,
}: PostSidebarProps) => {
    const { user } = useAuth();
    const hasReactions = reactions.length > 0;

    return (
        <>
            {/* Main action buttons */}
            <div className="absolute right-0 top-[50%] flex flex-col items-center gap-2 z-10">
                <div className="relative">
                    <button
                        className={`p-2 rounded-full transition-all duration-200 ${showReactions ? 'bg-white/10' : 'hover:bg-white/5'}`}
                        onClick={toggleReactions}
                        disabled={isAddingReaction || !user}
                    >
                        {isAddingReaction ? (
                            <div className="size-5 flex items-center justify-center">...</div>
                        ) : (
                            <Heart className={`size-5 ${showReactions ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                        )}
                    </button>

                    {/* Reactions popup */}
                    {showReactions && user && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 bg-gray-900/90 backdrop-blur-sm rounded-full p-2 shadow-xl flex gap-2 border border-gray-700 animate-fade-in-up">
                            {Object.entries(reactionEmojis).map(([type, emoji]) => (
                                <button
                                    key={type}
                                    onClick={() => onReactionClick(type)}
                                    className="text-2xl hover:scale-125 transform transition-all duration-200 p-1 rounded-full hover:bg-white/10"
                                    disabled={isAddingReaction}
                                    title={type}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <button className="p-2 rounded-full hover:bg-white/5 transition-colors duration-200">
                    <MessageSquare className="size-5 text-white" />
                </button>

                <button className="p-2 rounded-full hover:bg-white/5 transition-colors duration-200">
                    <Share2 className="size-5 text-white" />
                </button>
            </div>

            {/* Reactions footer */}
            {hasReactions && (
                <div className="absolute z-10 bottom-0 left-[-6rem] w-full flex justify-center py-2">
                    <div className="px-4 py-2 flex gap-4">
                        {reactions.map(([reaction, count], index) => (
                            <span
                                key={index}
                                className="text-white flex items-center gap-1 text-sm font-medium"
                            >
                                <span className="text-lg">{reactionEmojis[reaction.toUpperCase()] || "🤔"}</span>
                                <span>{count}</span>
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
}

export default PostSidebar;
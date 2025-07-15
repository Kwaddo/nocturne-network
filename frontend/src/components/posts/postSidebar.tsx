import { useAuth } from "@/contexts/AuthContext";
import { Heart, MessageSquare, Share2 } from "lucide-react";
import { useState } from "react";

type PostSidebarProps = {
    reactionEmojis: Record<string, string>;
    showReactions: boolean;
    isAddingReaction: boolean;
    onReactionClick: (type: string) => void;
    toggleReactions: () => void;
    postId?: number;
};

const PostSidebar = ({
    reactionEmojis,
    showReactions,
    isAddingReaction,
    onReactionClick,
    toggleReactions,
}: PostSidebarProps) => {
    const { user } = useAuth();
    const [reacted, setReacted] = useState(false);

    return (
        <>
            <div className="absolute mt-80 left-0 flex flex-col items-center gap-2">
                <div className="relative">
                    <button
                        className={`p-2 rounded-full transition-all cursor-pointer hover:text-neonBlue duration-200 ${showReactions || reacted ? 'text-neonBlue' : 'text-white'}`}
                        onClick={toggleReactions}
                        disabled={isAddingReaction || !user}
                    >
                        {isAddingReaction ? (
                            <div className="size-4.5 flex items-center justify-center">...</div>
                        ) : (
                            <Heart className={`size-4.5 ${showReactions || reacted ? 'fill-neonBlue' : 'fill-none'}`} />
                        )}
                    </button>

                    {/* Reactions popup */}
                    {showReactions && user && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 rounded-full p-2 flex animate-fade-in-up gap-1">
                            {Object.entries(reactionEmojis).map(([type, emoji]) => (
                                <button
                                    key={type}
                                    onClick={
                                        () => {
                                            onReactionClick(type);
                                            setReacted(true);
                                        }
                                    }
                                    className="text-2xl scale-80 cursor-pointer hover:scale-100 transform transition-all duration-200"
                                    disabled={isAddingReaction}
                                    title={type}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <button className="p-2 text-white hover:text-neonBlue cursor-pointer transition-colors duration-200">
                    <MessageSquare className="size-4.5" />
                </button>

                <button className="p-2 text-white hover:text-neonBlue cursor-pointer transition-colors duration-200">
                    <Share2 className="size-4.5" />
                </button>
            </div>
        </>
    );
}

export default PostSidebar;
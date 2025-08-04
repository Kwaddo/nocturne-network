import { useAuth } from "@/contexts/AuthContext";
import { useConnection } from "@/hooks/useConnection";
import { motion } from "framer-motion";
import { MessageCircle, UserRoundPlus, UserRoundX } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

interface ConnectionUser {
    id: number;
    from_user_id?: number;
    from_username?: string;
    from_user_avatar?: string;
    to_username?: string;
    to_user_avatar?: string;
    isCloseFriend?: boolean;
    is_close_friend?: boolean;
}

interface FollowingListProps {
    listType: "followers" | "following" | "star" | null;
    setListType: (type: "followers" | "following" | "star" | null) => void;
    showFollowOption: boolean;
    username: string | undefined;
}

const FollowingLists = ({ listType, setListType, username, showFollowOption }: FollowingListProps) => {

    const [searchTerm, setSearchTerm] = useState<string>("");

    const { user } = useAuth();

    const {
        followingList,
        followersList: fetchedFollowersList,
        toggleCloseFriend,
        removeFollower,
        unfollow,
    } = useConnection(username as string);

    const [followersList, setFollowersList] = useState<ConnectionUser[]>([]);
    const [isToggling, setIsToggling] = useState<number | null>(null);

    useEffect(() => {
        if (!fetchedFollowersList) return;

        const normalized = fetchedFollowersList.map(user => ({
            ...user,
            isCloseFriend: user.is_close_friend ?? user.is_close_friend ?? false,
        }));

        if (isToggling === null) {
            setFollowersList(normalized);
        }
    }, [fetchedFollowersList, isToggling]);

    const handleToggleCloseFriend = async (userId: number) => {
        setIsToggling(userId);

        setFollowersList(prev =>
            prev.map(user =>
                user.from_user_id === userId
                    ? { ...user, isCloseFriend: !user.isCloseFriend }
                    : user
            )
        );

        try {
            await toggleCloseFriend(userId);
        } catch {
            setFollowersList(prev =>
                prev.map(user =>
                    user.from_user_id === userId
                        ? { ...user, isCloseFriend: !user.isCloseFriend }
                        : user
                )
            );
        } finally {
            setTimeout(() => {
                setIsToggling(null);
            }, 1000);
        }
    };

    return (
        <motion.div
            key={listType}
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: 280, scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            transition={{ duration: 0.25, stiffness: 100 }}
            className={`absolute left-1/2 max-xl:max-w-45 max-w-60 max-h-70 h-65 ${showFollowOption ? "top-22" : "top-10"}  -translate-x-1/2 mt-2 w-72 backdrop-blur-2xl bg-[var(--from-post)]/90 border-b  border-b-[var(--neon-border)] rounded-xl shadow-lg z-5 p-3`}
        >
            <div className="flex justify-between items-center mb-2 ml-2">
                <span className="font-semibold text-white/80 text-[0.9rem]">
                    {listType === "followers" && "Followers"}
                    {listType === "following" && "Following"}
                    {listType === "star" && "Close Friends"}
                </span>
                <button onClick={() => setListType(null)} className="hover:text-red-500 transition-colors cursor-pointer text-xl">×</button>
            </div>
            {/* Search Bar */}
            <div className="mb-2">
                <input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`peer w-full bg-transparent outline-none placeholder-whitesmoke mt-3 text-slate-300 text-xs
                            border-b border-[var(--neon-border)] focus:border-[var(--neon-color)] rounded-md px-3 py-2 mb-1 transition duration-300 ease
                            shadow-sm focus:shadow`}
                    autoFocus
                />
            </div>
            <div className="max-h-60 overflow-y-auto overflow-x-hidden scrollBar-Style2">
                {/* Render your list here */}
                {listType === "followers" && followersList
                    .filter(follower =>
                        follower.from_username?.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map(follower => (
                        <Link
                            to={`/profile/${follower.from_username}`}
                            key={follower.id}
                            className="w-full"
                            onClick={() => setListType(null)}
                        >
                            <div className="w-full p-2 flex items-center justify-between gap-2 cursor-pointer bg-[var(--nav)]/90 hover:bg-[var(--nav)] rounded-md">
                                <div className="w-full flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)] flex items-center justify-center overflow-hidden">
                                        {follower.from_user_avatar ? (
                                            <img
                                                src={"https://localhost:8080" + follower.from_user_avatar}
                                                className="w-8 h-8 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-[var(--border-100)] max-xl:text-xs font-semibold">
                                                {follower.from_username?.charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-white py-1 text-sm font-semibold">{follower.from_username}</div>
                                </div>

                                {
                                    username === user?.username &&
                                    <UserRoundX
                                        className="hover:text-[var(--neon-color)]"
                                        size={18}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            if (typeof follower.from_user_id === "number") {
                                                removeFollower(follower.from_user_id);
                                            }
                                        }}
                                    />
                                }
                            </div>
                        </Link>

                    ))
                }

                {listType === "following" && followingList
                    .filter(following =>
                        following.to_username.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map(following => (
                        <Link
                            to={`/profile/${following.to_username}`}
                            key={following.id}
                            className="w-full"
                            onClick={() => setListType(null)}
                        >
                            <div className="w-full px-2 flex items-center justify-between gap-2 cursor-pointer bg-[var(--nav)]/90 hover:bg-[var(--nav)] p-1 rounded-md">
                                <div className="w-full flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)] flex items-center justify-center overflow-hidden">
                                        {following.to_user_avatar ? (
                                            <img
                                                src={"https://localhost:8080" + following.to_user_avatar}
                                                className="w-8 h-8 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-white font-semibold">
                                                {following.to_username.charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-white py-1 text-sm font-semibold">{following.to_username}</div>
                                </div>

                                {
                                    username === user?.username &&
                                    <UserRoundX
                                        className="hover:text-[var(--neon-color)]"
                                        size={18}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            unfollow(following.to_user_id);
                                        }}
                                    />
                                }
                            </div>
                        </Link>
                    ))
                }

                {listType === "star" && (
                    <>
                        <div className="mb-1 text-xs text-white font-bold">Close Friends</div>
                        {followersList
                            .filter(
                                (user) =>
                                    user.isCloseFriend &&
                                    user.from_username?.toLowerCase().includes(searchTerm.toLowerCase())
                            )
                            .map((user) => (
                                <div
                                    key={user.id}
                                    className="w-full pl-3 flex items-center justify-between gap-2 cursor-pointer bg-[var(--nav)]/90 hover:bg-[var(--nav)] p-2 rounded-md"
                                >
                                    <div className="w-full flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)] flex items-center justify-center overflow-hidden">
                                            {user.from_user_avatar ? (
                                                <img
                                                    src={"https://localhost:8080" + user.from_user_avatar}
                                                    className="w-8 h-8 rounded-full object-cover"
                                                />
                                            ) : (
                                                <span className="text-[var(--text)] font-semibold">
                                                    {user.from_username?.charAt(0).toUpperCase()}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-white py-1 text-sm font-semibold">{user.from_username}</div>
                                    </div>
                                    <div className="flex items-center justify-between w-15">
                                        <MessageCircle size={16} className="text-white hover:scale-110 transition-all" />
                                        <UserRoundX
                                            size={16}
                                            className="cursor-pointer text-white hover:scale-110 transition-all"
                                            onClick={() => handleToggleCloseFriend(user.from_user_id!)}
                                        />
                                    </div>
                                </div>
                            ))}

                        <div className="mt-3 mb-1 text-xs text-white font-bold">All Followers</div>
                        {followersList
                            .filter(
                                (user) =>
                                    !user.isCloseFriend &&
                                    user.from_username?.toLowerCase().includes(searchTerm.toLowerCase())
                            )
                            .map((user) => (
                                <div
                                    key={user.id}
                                    className="w-full pl-3 flex items-center justify-between gap-2 cursor-pointer bg-[var(--nav)]/90 hover:bg-[var(--nav)] p-2 rounded-md"
                                >
                                    <div className="w-full flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)] flex items-center justify-center overflow-hidden">
                                            {user.from_user_avatar ? (
                                                <img
                                                    src={"https://localhost:8080" + user.from_user_avatar}
                                                    className="w-8 h-8 rounded-full object-cover"
                                                />
                                            ) : (
                                                <span className="text-[var(--text)] font-semibold">
                                                    {user.from_username?.charAt(0).toUpperCase()}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-white py-1 text-sm font-semibold">{user.from_username}</div>
                                    </div>
                                    <div className="flex items-center justify-between w-15">
                                        <MessageCircle size={16} className="text-white hover:scale-110 transition-all"/>
                                        <UserRoundPlus
                                            size={16}
                                            className="cursor-pointer text-white hover:scale-110 transition-all"
                                            onClick={() => handleToggleCloseFriend(user.from_user_id!)}
                                        />
                                    </div>
                                </div>
                            ))}
                    </>
                )}
            </div>
        </motion.div>
    );
};

export default FollowingLists;

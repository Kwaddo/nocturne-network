import { useConnection } from "@/hooks/useConnection";
import { motion } from "framer-motion";
import { MessageCircle, UserRoundX } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";


interface FollowingListProps {
    listType: "followers" | "following" | "star" | null;
    setListType: (type: "followers" | "following" | "star" | null) => void;
    showFollowOption: boolean;
    username: string | undefined;
}

const FollowingLists = ({ listType, setListType, username, showFollowOption }: FollowingListProps) => {

    const [searchTerm, setSearchTerm] = useState<string>("");

    const { followingList, followersList } = useConnection(username as string);


    return (
        <motion.div
            key={listType}
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: 250, scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            transition={{ duration: 0.25, stiffness: 100 }}
            className={`absolute left-1/2 max-xl:max-w-45 max-w-60 max-h-70 h-65 ${showFollowOption ? "top-22" : "top-12"}  -translate-x-1/2 mt-2 w-72 bg-profileBg backdrop-blur-md border-t border-t-neonBlueBorder rounded-xl shadow-lg z-5 p-3`}
        >
            <div className="flex justify-between items-center mb-2 ml-2">
                <span className="font-semibold text-white/80 text-sm">
                    {listType === "followers" && "Followers"}
                    {listType === "following" && "Following"}
                    {listType === "star" && "Special"}
                </span>
                <button onClick={() => setListType(null)} className="text-red-500 text-xl">×</button>
            </div>
            {/* Search Bar */}
            <div className="mb-2">
                <input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`peer w-full bg-transparent outline-none placeholder-whitesmoke text-slate-300 text-xs
                            border-b border-neonBlueBorder focus:border-neonBlue rounded-md px-3 py-2 mb-1 transition duration-300 ease
                            shadow-sm focus:shadow`}
                    autoFocus
                />
            </div>
            <div className="max-h-60 overflow-y-auto overflow-x-hidden scrollBar-Style2">
                {/* Render your list here */}
                {listType === "followers" && followersList
                    .filter(user =>
                        user.from_username.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map(user => (
                        <Link to={`/profile/${user.from_username}`} key={user.id} className="w-full">
                            <div className="w-full pl-3 flex items-center justify-between gap-2 cursor-pointer hover:bg-gray-700 p-1 rounded-md">
                                <div className="w-full flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#003852] to-[#000F1A] flex items-center justify-center overflow-hidden">
                                        {user.from_user_avatar ? (
                                            <img
                                                src={"https://localhost:8080" + user.from_user_avatar}
                                                className="w-8 h-8 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-white font-semibold">
                                                {user.from_username.charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-white py-1 text-sm font-semibold">{user.from_username}</div>
                                </div>
                                <div className="flex items-center justify-between w-15">
                                    <MessageCircle size={16} />
                                    <UserRoundX size={16} />
                                </div>
                            </div>
                        </Link>
                    ))
                }

                {listType === "following" && followingList
                    .filter(user =>
                        user.to_username.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map(user => (
                        <Link to={`/profile/${user.to_username}`} key={user.id} className="w-full">
                            <div className="w-full flex items-center gap-2 cursor-pointer hover:bg-gray-700 p-1 rounded-md">
                                <div className="w-full flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#003852] to-[#000F1A] flex items-center justify-center overflow-hidden">
                                        {user.to_user_avatar ? (
                                            <img
                                                src={"https://localhost:8080" + user.to_user_avatar}
                                                className="w-8 h-8 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-white font-semibold">
                                                {user.to_username.charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-white py-1 text-sm font-semibold">{user.to_username}</div>
                                </div>
                                <div className="flex items-center justify-between w-15">
                                    <MessageCircle size={16} />
                                    <UserRoundX size={16} />
                                </div>
                            </div>
                        </Link>
                    ))
                }

                {listType === "star" && followersList
                    .filter(user =>
                        user.from_username.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map(user => (
                        <Link to={`/profile/${user.from_username}`} key={user.id} className="w-full">
                            <div className="w-full pl-3 flex items-center justify-between gap-2 cursor-pointer hover:bg-gray-700 p-1 rounded-md">
                                <div className="w-full flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#003852] to-[#000F1A] flex items-center justify-center overflow-hidden">
                                        {user.from_user_avatar ? (
                                            <img
                                                src={"https://localhost:8080" + user.from_user_avatar}
                                                className="w-8 h-8 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-white font-semibold">
                                                {user.from_username.charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-white py-1 text-sm font-semibold">{user.from_username}</div>
                                </div>
                                <div className="flex items-center justify-between w-15">
                                    <MessageCircle size={16} />
                                    <UserRoundX size={16} />
                                </div>
                            </div>
                        </Link>
                    ))
                }
            </div>
        </motion.div>
    )
}

export default FollowingLists;
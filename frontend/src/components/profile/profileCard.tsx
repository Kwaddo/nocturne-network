// components/profile/ProfileCard.tsx
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Unlock, Check, UserPlus, MessageSquareText } from "lucide-react";
import ProfileOptions from "./profileOptions";
import { RefObject, useEffect, useState } from "react";
import { formatDate } from "@/lib/date";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { useConnection } from "@/hooks/useConnection";
import { RiUserStarLine } from 'react-icons/ri';

interface ProfileCardProps {
    isMobile: boolean;
    isCardShifted: boolean;
    visibleOption: null | "edit" | "reacted" | "posts";
    handleOptionClick: (option: null | "edit" | "reacted" | "posts") => void;
    followersCount: number | undefined;
    followingCount: number | undefined;
    username: string | undefined;
    onChatToggle?: () => void;
    chatBtnRef?: RefObject<HTMLButtonElement> | null;
}

const ProfileCard = ({
    isMobile,
    isCardShifted,
    visibleOption,
    handleOptionClick,
    followersCount,
    followingCount,
    username,
    onChatToggle,
    chatBtnRef,
}: ProfileCardProps) => {
    const [followed, setFollowed] = useState(false);
    const [isPublic, setIsPublic] = useState(false);
    const [searchTerm, setSearchTerm] = useState<string>("");

    const { is_following, user_info, message } = useProfile(username)

    const [listType, setListType] = useState<null | "followers" | "following" | "star">(null);

    const { user } = useAuth()

    const userProfileInfo = user_info ? user_info : user
    const { followingList, followersList } = useConnection(username as string);

    const handleFollowingListClick = () => {
        if (listType === "following") {
            setListType(null);
            return;
        }
        setListType("following");
    };

    const handleFollowerListClick = () => {
        if (listType === "followers") {
            setListType(null);
            return;
        }
        setListType("followers");
    };

    const handleStarClick = () => {
        if (listType === "star") {
            setListType(null);
            return;
        }
        setListType("star");
    };

    useEffect(() => {
        if (userProfileInfo?.type) {
            setIsPublic(userProfileInfo.type === "PUBLIC");
        }

        if (is_following) {
            setFollowed(is_following)
        }
    }, [user?.type]);

    let showFollowOption = username !== user?.username

    return (
        <motion.div
            initial={false}
            animate={!isMobile && isCardShifted ? { x: -50 } : { x: 0 }}
            transition={{ type: "spring", stiffness: 70, damping: 18 }}
            className="relative flex flex-col justify-center items-center z-10"
            layout={!isMobile}
        >
            <div className="w-130 h-130 rounded-2xl flex flex-col bg-profileBg backdrop-blur-md border-t border-t-neonBlueBorder backdrop-opacity-100">
                <div className="flex justify-center-safe">
                    <div className={`flex justify-center items-center ${userProfileInfo?.avatar ? 'bg-none' : 'bg-gradient-to-b from-[#003852] to-[#000F1A]'} w-40 h-40 rounded-full ml-10 mt-10 gap-1`}>
                        {
                            userProfileInfo?.avatar ?
                                <img
                                    src={"https://localhost:8080" + userProfileInfo?.avatar}
                                    className="w-40 h-40 bg-black object-cover rounded-full"
                                /> :
                                <span className="text-white text-3xl font-semibold">
                                    {userProfileInfo?.username.charAt(0).toUpperCase()}
                                </span>
                        }

                    </div>
                    <div className="flex flex-col items-center flex-1 mt-4 gap-2">
                        <div className="flex flex-col items-center">
                            <div className="flex items-center gap-4">
                                <h3 className="text-5xl mt-7">{userProfileInfo?.username}</h3>
                                <div
                                    className="relative w-6 h-6"
                                >
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={isPublic ? "unlock" : "lock"}
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 5 }}
                                            transition={{ duration: 0.25, ease: "easeInOut" }}
                                            className="absolute top-[50%] left-[50%]"
                                        >
                                            {isPublic ? <Unlock className="text-white" size={22} /> : <Lock className="text-white" size={22} />}
                                        </motion.div>
                                    </AnimatePresence>
                                </div>
                            </div>
                            <p className="text-white/60">{userProfileInfo?.nickname ? userProfileInfo?.nickname : userProfileInfo?.first_name + ' ' + userProfileInfo?.last_name}</p>
                        </div>

                        <div className="flex relative w-full items-center justify-center">
                            <div className="text-sm text-white/60 relative flex justify-center-safe items-center gap-2 mt-4 w-full">
                                <p className="hover:text-neonBlue transition-all cursor-pointer hover:underline" onClick={handleFollowerListClick}>Followers <span>{followersCount}</span></p>
                                <span>|</span>
                                <p className="hover:text-neonBlue transition-all cursor-pointer hover:underline" onClick={handleFollowingListClick}>Following <span>{followingCount}</span></p>
                                {
                                    !showFollowOption &&
                                    <div className="cursor-pointer" onClick={handleStarClick}>
                                        <RiUserStarLine size={20} />
                                    </div>
                                }
                            </div>
                            <AnimatePresence>
                                {listType && (
                                    <motion.div
                                        key={listType}
                                        initial={{ opacity: 0, y: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 0, scale: 0.95 }}
                                        transition={{ duration: 0.25, stiffness: 100 }}
                                        className={`absolute left-1/2 max-w-60 max-h-70 h-65 ${showFollowOption ? "top-22" : "top-12"}  -translate-x-1/2 mt-2 w-72 bg-profileBg border border-neonBlueBorder rounded-xl shadow-lg z-5 p-3`}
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
                            border-b border-neonBlueBorder focus:border-neonBlue rounded-md px-3 py-2 mb-3 transition duration-300 ease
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
                                                    <div className="w-full ml-2 flex items-center gap-2" key={user.id}>
                                                        {user.from_user_avatar ? (
                                                            <>
                                                                <div className={`w-8 h-8 rounded-full ${!user.from_user_avatar && 'bg-gradient-to-b from-[#003852] to-[#000F1A]'}  flex items-center justify-center`}>
                                                                    {user.from_user_avatar ?
                                                                        <img src={"https://localhost:8080" + user.from_user_avatar} className="w-8 h-8 rounded-full object-cover" /> :
                                                                        <span className="text-white font-semibold">
                                                                            {user.from_username.charAt(0).toUpperCase()}
                                                                        </span>}
                                                                </div>
                                                                <div className="text-white py-1">{user.from_username}</div>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className={`w-8 h-8 rounded-full bg-gradient-to-b from-[#003852] to-[#000F1A] flex items-center justify-center`}>
                                                                    <span className="text-white font-semibold">
                                                                        {user.from_username.charAt(0).toUpperCase()}
                                                                    </span>
                                                                </div>
                                                                <div className="text-white py-1 text-sm font-semibold">{user.from_username}</div>
                                                            </>
                                                        )}
                                                    </div>
                                                ))}
                                            {listType === "following" && followingList
                                                .filter(user =>
                                                    user.to_username.toLowerCase().includes(searchTerm.toLowerCase())
                                                )
                                                .map(user => (
                                                    <div className="w-full flex items-center gap-2" key={user.id}>
                                                        {user.to_user_avatar ? (
                                                            <>
                                                                <div className={`w-8 h-8 rounded-full ${!user.to_user_avatar && 'bg-gradient-to-b from-[#003852] to-[#000F1A]'}  flex items-center justify-center`}>
                                                                    {user.to_user_avatar ?
                                                                        <img src={"https://localhost:8080" + user.to_user_avatar} className="w-8 h-8 rounded-full object-cover" /> :
                                                                        <span className="text-white font-semibold">
                                                                            {user.to_username.charAt(0).toUpperCase()}
                                                                        </span>}
                                                                </div>
                                                                <div className="text-white py-1">{user.to_username}</div>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className={`w-8 h-8 rounded-full bg-gradient-to-b from-[#003852] to-[#000F1A] flex items-center justify-center`}>
                                                                    <span className="text-white font-semibold">
                                                                        {user.to_username.charAt(0).toUpperCase()}
                                                                    </span>
                                                                </div>
                                                                <div className="text-white py-1 text-sm font-semibold">{user.to_username}</div>
                                                            </>
                                                        )}
                                                    </div>
                                                ))}
                                            {listType === "star" && (
                                                <div className="text-white py-1">Special users here</div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {
                            showFollowOption && <div className="mt-3 w-full flex justify-center-safe gap-5 relative mr-2">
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
                                                className="flex items-center cursor-pointer gap-2"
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
                                                className="flex items-center cursor-pointer gap-2"
                                            >
                                                <UserPlus className="w-4 h-4" />
                                                Follow
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.button>
                                <button ref={chatBtnRef} className="flex items-center gap-2 px-4 py-2 cursor-pointer rounded-full w-27 text-xs font-semibold bg-black text-white" onClick={onChatToggle}>
                                    <MessageSquareText className="w-4 h-4" />
                                    Message
                                </button>
                            </div>
                        }
                    </div>
                </div>
                <span className="h-px bg-gradient-to-r from-transparent mt-8 via-gray-400/40 to-transparent"></span>
                <div className="flex flex-col items-center justify-center h-full">
                    {
                        !message ? (
                            <>
                                <div className="w-full h-20 p-8 flex-1">
                                    <h3 className="text-lg mb-1">ABOUT ME</h3>
                                    <p className="text-[0.75em] text-white/70">
                                        {userProfileInfo?.about_me ? userProfileInfo.about_me : 'User does not have an about me yet!'}
                                    </p>
                                </div>
                                <div className="self-center mb-3 text-white/70 text-xs">
                                    Member From {formatDate(userProfileInfo?.created_at)}
                                </div>
                            </>
                        ) : (
                            <div className="flex gap-2 text-xl text-white/60">
                                <Lock width={26} height={26} />
                                <span>
                                    {message}
                                </span>
                            </div>
                        )
                    }

                </div>
            </div>

            {
                !message &&
                <ProfileOptions
                    visibleOption={visibleOption}
                    handleOptionClick={handleOptionClick}
                    username={username}
                />
            }

        </motion.div>
    );
};

export default ProfileCard;
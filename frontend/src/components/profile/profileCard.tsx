import { motion, AnimatePresence } from "framer-motion";
import {
  Lock,
  Unlock,
  Check,
  MessageSquareText,
  UserRoundPlus,
  ClockFading,
} from "lucide-react";
import ProfileOptions from "./profileOptions";
import { RefObject, useEffect, useState } from "react";
import { formatDate } from "@/lib/date";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { RiUserStarLine } from "react-icons/ri";
import FollowingLists from "./followingLists";
import { useLocation } from "react-router-dom";
import { useConnection } from "@/hooks/useConnection";

interface ProfileCardProps {
  isMobile: boolean;
  isCardShifted: boolean;
  visibleOption: null | "edit" | "reacted" | "posts";
  handleOptionClick: (option: null | "edit" | "reacted" | "posts") => void;
  followersCount: number | undefined;
  followingCount: number | undefined;
  username: string | undefined;
  onChatToggle?: (userId?: number, username?: string, avatar?: string) => void;
  chatBtnRef?: RefObject<HTMLButtonElement | null>;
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
  const [pending, setPending] = useState(false);
  const [isPublic, setIsPublic] = useState(false);

  const { is_following, user_info, message } = useProfile(username);
  const [listType, setListType] = useState<
    null | "followers" | "following" | "star"
  >(null);

  const location = useLocation();

  useEffect(() => {
    setListType(null);
  }, [location.pathname]);

  const { user } = useAuth();
  const userProfileInfo = user_info ? user_info : user;
  const { sendFollowRequest, unfollow, cancelPending } = useConnection(
    username || "",
    user_info?.id,
    user_info?.type || ""
  );

  const handleFollowingListClick = () => {
    if (listType === "following") {
      setListType(null);
      return;
    }

    if (user_info?.type !== "PRIVATE" || is_following === 'FOLLOWING') {
      setListType("following");
    }
  };

  const handleFollowerListClick = () => {
    if (listType === "followers") {
      setListType(null);
      return;
    }

    if (user_info?.type !== "PRIVATE" || is_following === 'FOLLOWING') {
      setListType("followers");
    }
  };

  const handleStarClick = () => {
    if (listType === "star") {
      setListType(null);
      return;
    }

    if (user?.username === username) {
      setListType("star");
    }
  };

  useEffect(() => {
    if (userProfileInfo?.type) {
      setIsPublic(userProfileInfo.type === "PUBLIC");
    }
    if (is_following === "FOLLOWING") {
      setFollowed(true);
      setPending(false);
    } else if (is_following === "PENDING") {
      setFollowed(false);
      setPending(true);
    } else {
      setFollowed(false);
      setPending(false);
    }
  }, [is_following, user?.type, userProfileInfo?.type]);

  const showFollowOption = username !== user?.username;
  const showMessageButton = showFollowOption && followed; // Only show when following

  const handleFollowClick = async () => {
    if (!username) return;
    if (followed) {
      if (user_info?.id !== undefined) {
        await unfollow(user_info.id);
      }
    } else if (pending) {
      if (user_info?.id !== undefined) {
        await cancelPending(user_info.id);
      }
    } else {
      await sendFollowRequest(username);
    }
  };

  return (
    <motion.div
      initial={false}
      animate={!isMobile && isCardShifted ? { x: -20 } : { x: 0 }}
      transition={{ type: "spring", stiffness: 70, damping: 18 }}
      className="relative flex flex-col justify-center items-center z-10 bg-[var(--to-post)] rounded-2xl"
      layout={!isMobile}
    >
      <div className="max-xl:w-80 max-xl:h-110 w-130 h-130 rounded-2xl flex flex-col backdrop-blur-md border border-[var(--neon-border)] backdrop-opacity-100">
        <div className="flex justify-center-safe">
          <div
            className={`flex justify-center items-center ${
              userProfileInfo?.avatar
                ? "bg-none"
                : "bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)]"
            } max-xl:w-25 max-xl:h-25 w-40 h-40 rounded-full ml-10 mt-10 max-xl:ml-6 max-xl:mt-15 gap-1`}
          >
            {userProfileInfo?.avatar ? (
              <img
                src={"https://localhost:8080" + userProfileInfo?.avatar}
                className="max-xl:w-25 max-xl:h-25 w-40 h-40 object-cover rounded-full"
              />
            ) : (
              <span className="text-[var(--text)] text-5xl max-xl:text-3xl font-semibold">
                {userProfileInfo?.username.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex flex-col items-center flex-1 mt-4 gap-2">
            <div className="flex flex-col gap-2 items-center">
              <div className="flex items-center gap-4 mt-7">
                <h3 className="max-xl:text-[2.5em] text-5xl">
                  {userProfileInfo?.username}
                </h3>
                <div className="relative w-6 h-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={isPublic ? "unlock" : "lock"}
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="flex h-full items-center"
                    >
                      {isPublic ? (
                        <Unlock className="text-white" size={22} />
                      ) : (
                        <Lock className="text-white" size={22} />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
              <p className="text-white/60">
                {userProfileInfo?.nickname
                  ? userProfileInfo?.nickname
                  : userProfileInfo?.first_name +
                    " " +
                    userProfileInfo?.last_name}
              </p>
            </div>

            <div className="flex relative w-full items-center justify-center">
              <div className="text-sm max-xl:text-xs text-white/60 relative flex justify-center-safe items-center gap-2 mt-4 w-full">
                <p
                  className="hover:text-[var(--neon-color)] transition-all cursor-pointer hover:underline"
                  onClick={handleFollowerListClick}
                >
                  Followers <span>{followersCount}</span>
                </p>
                <span>|</span>
                <p
                  className="hover:text-[var(--neon-color)] transition-all cursor-pointer hover:underline"
                  onClick={handleFollowingListClick}
                >
                  Following <span>{followingCount}</span>
                </p>
                {!showFollowOption && (
                  <div className="cursor-pointer" onClick={handleStarClick}>
                    <RiUserStarLine size={20} />
                  </div>
                )}
              </div>
              <AnimatePresence>
                {listType && (
                  <FollowingLists
                    listType={listType}
                    setListType={setListType}
                    showFollowOption={showFollowOption}
                    username={username}
                  />
                )}
              </AnimatePresence>
            </div>

            {showFollowOption && (
              <div className="mt-2 max-xl:mt-2 w-full flex justify-center-safe gap-5 relative mr-2 max-xl:gap-2 max-xl:mr-1">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleFollowClick}
                  className={`overflow-hidden flex items-center justify-center cursor-pointer px-4 py-2 rounded-full text-xs font-semibold transition-colors duration-300 bg-black text-white ${
                    showMessageButton ? "max-xl:w-20 w-24" : "max-xl:w-32 w-36"
                  }`}
                  title={
                    followed
                      ? "Click to unfollow"
                      : pending
                      ? "Click to cancel request"
                      : ""
                  }
                >
                  <AnimatePresence mode="wait">
                    {followed ? (
                      <motion.div
                        key="followed"
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center cursor-pointer gap-[4px] group"
                      >
                        <Check className="w-4 h-4" />
                        <span className="relative">Followed</span>
                      </motion.div>
                    ) : pending ? (
                      <motion.div
                        key="pending"
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 20, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center cursor-pointer gap-2"
                      >
                        <ClockFading className="w-4 h-4" />
                        Pending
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
                        <UserRoundPlus className="w-4 h-4" />
                        Follow
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>

                {showMessageButton && (
                  <button
                    ref={chatBtnRef}
                    className="overflow-hidden flex items-center justify-center max-xl:w-20 w-24 px-4 py-2 rounded-full text-xs cursor-pointer bg-black text-white"
                    onClick={() =>
                      onChatToggle?.(
                        userProfileInfo?.id,
                        userProfileInfo?.username,
                        userProfileInfo?.avatar
                      )
                    }
                  >
                    <div className="flex items-center cursor-pointer gap-[5px] group">
                      <MessageSquareText className="max-xl:w-3 max-xl:h-3 w-4 h-4" />
                      Message
                    </div>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="relative flex flex-col items-center justify-between h-full">
          <span
            className={`absolute h-px w-full md:mt-5 bg-gradient-to-r from-transparent ${
              showFollowOption ? "xl:mt-5" : "my-5"
            } via-[var(--text)] to-transparent`}
          />
          {user_info?.type !== "PRIVATE" || is_following === 'FOLLOWING' || user?.username === username ? (
            <div className="flex flex-col gap-5 mt-2 items-center justify-between w-full h-full">
              <div
                className={`w-full justify-start flex flex-col ${
                  showFollowOption ? "max-xl:h-40" : "max-xl:h-45"
                } h-50 p-7 pt-6`}
              >
                <h3 className="text-xl mb-1">ABOUT ME</h3>
                <p className="text-[0.75em] overflow-auto custom-scroll h-full max-xl:text-[0.65em] max-md:text-[0.62em] text-white/70 break-all overflow-wrap-anywhere word-break-break-all">
                  {userProfileInfo?.about_me
                    ? userProfileInfo.about_me
                    : "User does not have an about me yet!"}
                </p>
              </div>
              <div className="self-center mb-3 text-white/70 text-[0.65em]">
                Member From {formatDate(userProfileInfo?.created_at as string)}
              </div>
            </div>
          ) : (
            <div className="flex gap-2  mt-20 text-xl text-white">
              <Lock width={26} height={26} />
              <span>{message}</span>
            </div>
          )}
        </div>
      </div>

      {(user_info?.type !== "PRIVATE" || is_following !== 'FOLLOWING') && (
        <ProfileOptions
          visibleOption={visibleOption}
          handleOptionClick={handleOptionClick}
          username={username}
        />
      )}
    </motion.div>
  );
};

export default ProfileCard;

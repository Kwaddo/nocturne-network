import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useGroups } from "@/hooks/useGroups";
import { useGroupPosts } from "@/hooks/useGroupPosts";
import { Group as GroupType } from "@/types/entities/group.entity";
import Stars from "@/components/ui/stars";
import { useStars } from "@/contexts/StarsContext";
import Header from "@/components/ui/header";
import BottomNav from "@/components/ui/bottomNav";
import ProfileSlider from "@/components/ui/profileSlider";
import ChatContainer from "@/components/home/ChatContainer";
import CreatePostButton from "@/components/home/createPostButton";
import CreatePostPopup from "@/components/home/createPostPopup";
import PostDisplay from "@/components/posts/Post";
import { AnimatePresence, motion } from "framer-motion";

const GroupPage = () => {
  const { id } = useParams<{ id: string }>();
  const groupId = id ? parseInt(id) : undefined;

  const {
    userGroups: groups,
    isUserGroupsLoading: isLoading,
    userGroupsError: error,
  } = useGroups();

  const {
    groupPosts,
    isLoading: isGroupPostsLoading,
    createPost,
    deletePost,
    isDeletingPost,
    isLoadingMore,
    hasNextPage,
    fetchNextPage,
  } = useGroupPosts(groupId);

  const [group, setGroup] = useState<GroupType | null>(null);
  const [imageError, setImageError] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [currentPostIndex, setCurrentPostIndex] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const { stars600, stars1100 } = useStars();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const profileBtnRef = useRef<HTMLButtonElement | null>(null);
  const chatBtnRef = useRef<HTMLButtonElement | null>(null);
  const location = useLocation();
  const isInitialLoad = useRef(true);

  useEffect(() => {
    if (location.state?.fromNavigation) {
      isInitialLoad.current = false;
    }
  }, [location]);

  useEffect(() => {
    if (!id || isLoading) return;

    const foundGroup = groups?.find((g) => g.id === parseInt(id));
    setGroup(foundGroup || null);
    setImageError(false);
  }, [id, groups, isLoading]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        sliderRef.current &&
        !sliderRef.current.contains(target) &&
        profileBtnRef.current &&
        !profileBtnRef.current.contains(target)
      ) {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen || isChatOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileOpen, isChatOpen]);

  const nextPost = useCallback(async () => {
    if (isNavigating || isPopupOpen || isLoadingMore) return;

    setIsNavigating(true);

    if (currentPostIndex === groupPosts.length - 1) {
      if (hasNextPage) {
        await fetchNextPage();
        setCurrentPostIndex((prev) => prev + 1);
      } else {
        setCurrentPostIndex(0);
      }
    } else {
      setCurrentPostIndex((prev) => prev + 1);
    }

    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [
    currentPostIndex,
    groupPosts.length,
    isNavigating,
    isPopupOpen,
    isLoadingMore,
    hasNextPage,
    fetchNextPage,
  ]);

  const prevPost = useCallback(() => {
    if (isNavigating || isPopupOpen || isLoadingMore) return;

    setIsNavigating(true);

    if (currentPostIndex === 0) {
      setCurrentPostIndex(groupPosts.length - 1);
    } else {
      setCurrentPostIndex((prev) => prev - 1);
    }

    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [
    currentPostIndex,
    groupPosts.length,
    isNavigating,
    isPopupOpen,
    isLoadingMore,
  ]);

  useEffect(() => {
    const shouldPreload = currentPostIndex >= groupPosts.length - 3;

    if (shouldPreload && hasNextPage && !isLoadingMore) {
      fetchNextPage();
    }
  }, [
    currentPostIndex,
    groupPosts.length,
    hasNextPage,
    isLoadingMore,
    fetchNextPage,
  ]);

  useEffect(() => {
    if (groupPosts.length > 0 && currentPostIndex >= groupPosts.length) {
      setCurrentPostIndex(groupPosts.length - 1);
    }
  }, [groupPosts.length, currentPostIndex]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isNavigating || isPopupOpen || isLoadingMore) return;
      if (event.key === "ArrowLeft") {
        prevPost();
      } else if (event.key === "ArrowRight") {
        nextPost();
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (isNavigating || isPopupOpen || isLoadingMore) return;
      event.preventDefault();
      if (event.deltaY > 0) {
        nextPost();
      } else if (event.deltaY < 0) {
        prevPost();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("wheel", handleWheel);
    };
  }, [nextPost, prevPost, isNavigating, isPopupOpen, isLoadingMore]);

  const handleCreatePost = (formData: FormData) => {
    createPost(formData);
  };

  const handleDeletePost = (postId: number) => {
    console.log("Deleting post with ID:", postId);
    if (group) {
      deletePost(group.id, postId);
    }
  };

  const handlePostSelect = async (index: number) => {
    if (isPopupOpen || isLoadingMore) return;

    while (index >= groupPosts.length && hasNextPage && !isLoadingMore) {
      await fetchNextPage();
    }

    if (index < groupPosts.length) {
      setCurrentPostIndex(index);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
        <Stars topValue={600} stars={stars600} />
        <Stars topValue={1100} stars={stars1100} />
        <Header
          onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
          onChatToggle={() => setIsChatOpen((prev) => !prev)}
          profileBtnRef={profileBtnRef}
          chatBtnRef={chatBtnRef}
          isProfileOpen={isProfileOpen}
          isChatOpen={isChatOpen}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-white">Loading group...</div>
        </div>
        <motion.div
          className="flex justify-center"
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
        >
          <BottomNav />
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
        <Stars topValue={600} stars={stars600} />
        <Stars topValue={1100} stars={stars1100} />
        <Header
          onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
          onChatToggle={() => setIsChatOpen((prev) => !prev)}
          profileBtnRef={profileBtnRef}
          chatBtnRef={chatBtnRef}
          isProfileOpen={isProfileOpen}
          isChatOpen={isChatOpen}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-red-400">Error: {error}</div>
        </div>
        <motion.div
          className="flex justify-center"
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
        >
          <BottomNav />
        </motion.div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
        <Stars topValue={600} stars={stars600} />
        <Stars topValue={1100} stars={stars1100} />
        <Header
          onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
          onChatToggle={() => setIsChatOpen((prev) => !prev)}
          profileBtnRef={profileBtnRef}
          chatBtnRef={chatBtnRef}
          isProfileOpen={isProfileOpen}
          isChatOpen={isChatOpen}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-white">Group not found</div>
        </div>
        <motion.div
          className="flex justify-center"
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
        >
          <BottomNav />
        </motion.div>
      </div>
    );
  }

  const showImage = group.avatar && !imageError;
  const showLetter = !group.avatar || imageError;

  const PostsContent = () => (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-[#BFBFBF] mb-6 text-center">
        {group.title} Posts
      </h2>

      <div className="relative flex items-center justify-center">
        <button
          onClick={prevPost}
          className={`absolute left-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors ${
            groupPosts.length === 0 || isPopupOpen || isLoadingMore
              ? "opacity-50 cursor-not-allowed"
              : ""
          }`}
          disabled={groupPosts.length === 0 || isPopupOpen || isLoadingMore}
        >
          ←
        </button>

        <div className="w-80 min-w-[500px] mx-12">
          {groupPosts.length > 0 ? (
            <PostDisplay
              {...groupPosts[currentPostIndex]}
              onDeletePost={handleDeletePost}
              isDeletingPost={isDeletingPost}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-[#BFBFBF] bg-[#00527A] rounded-md p-8">
              {isGroupPostsLoading
                ? "Loading group posts..."
                : "No posts in this group yet"}
            </div>
          )}
        </div>

        <button
          onClick={nextPost}
          className={`absolute right-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors ${
            groupPosts.length === 0 || isPopupOpen || isLoadingMore
              ? "opacity-50 cursor-not-allowed"
              : ""
          }`}
          disabled={groupPosts.length === 0 || isPopupOpen || isLoadingMore}
        >
          {isLoadingMore && currentPostIndex === groupPosts.length - 1 ? (
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
          ) : (
            "→"
          )}
        </button>
      </div>

      {groupPosts.length > 0 && (
        <>
          <p className="text-center text-[#BFBFBF]/70 text-sm mt-4">
            Post {currentPostIndex + 1} of {groupPosts.length}
            {hasNextPage && " (more available)"}
            {isLoadingMore && " • Loading..."}
          </p>

          <div className="flex justify-center space-x-2 mt-2 flex-wrap">
            {groupPosts
              .slice(0, Math.min(20, groupPosts.length))
              .map((_, index) => (
                <button
                  key={index}
                  onClick={() => handlePostSelect(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentPostIndex ? "bg-[#00527A]" : "bg-gray-400"
                  } ${
                    isPopupOpen || isLoadingMore
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer"
                  }`}
                  disabled={isPopupOpen || isLoadingMore}
                />
              ))}

            {groupPosts.length > 20 && (
              <span className="text-[#BFBFBF]/70 text-xs flex items-center">
                ... (+{groupPosts.length - 20})
              </span>
            )}

            {hasNextPage && (
              <span className="text-[#BFBFBF]/70 text-xs flex items-center">
                {isLoadingMore ? "●●●" : "+"}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#00060a] relative overflow-hidden">
      <Stars topValue={600} stars={stars600} />
      <Stars topValue={1100} stars={stars1100} />

      {isInitialLoad.current ? (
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
          className="flex flex-col flex-1 w-full"
          onAnimationComplete={() => {
            isInitialLoad.current = false;
          }}
        >
          <Header
            onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
            onChatToggle={() => setIsChatOpen((prev) => !prev)}
            profileBtnRef={profileBtnRef}
            chatBtnRef={chatBtnRef}
            isProfileOpen={isProfileOpen}
            isChatOpen={isChatOpen}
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

          <div className="flex-1 p-6">
            <div className="relative z-10 max-w-4xl mx-auto">
              {/* Group Header */}
              <div className="bg-black/40 backdrop-blur-md border border-neonBlueBorder rounded-lg p-6 mb-6">
                <div className="flex items-center gap-4 mb-4">
                  {showImage && (
                    <img
                      key={group.id}
                      src={`http://localhost:8080${group.avatar}`}
                      alt={group.title}
                      className="w-16 h-16 rounded-full object-cover border-2 border-neonBlueBorder"
                      onError={() => setImageError(true)}
                    />
                  )}
                  {showLetter && (
                    <div className="w-16 h-16 rounded-full bg-gray-600 flex items-center justify-center text-white font-bold text-xl border-2 border-neonBlueBorder">
                      {(group.title || "G").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h1 className="text-3xl font-bold text-neonBlue">
                      {group.title}
                    </h1>
                    <p className="text-gray-400">
                      Created {new Date(group.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {group.description && (
                  <p className="text-gray-300">{group.description}</p>
                )}
              </div>

              {/* Posts Display */}
              <PostsContent />
            </div>
          </div>

          <CreatePostButton onClick={() => setIsPopupOpen(true)} />
          <CreatePostPopup
            isOpen={isPopupOpen}
            onSubmit={handleCreatePost}
            onClose={() => setIsPopupOpen(false)}
            groupId={group.id}
          />
        </motion.div>
      ) : (
        <div className="flex flex-col flex-1 w-full">
          <Header
            onProfileToggle={() => setIsProfileOpen((prev) => !prev)}
            onChatToggle={() => setIsChatOpen((prev) => !prev)}
            profileBtnRef={profileBtnRef}
            chatBtnRef={chatBtnRef}
            isProfileOpen={isProfileOpen}
            isChatOpen={isChatOpen}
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

          <div className="flex-1 p-6">
            <div className="relative z-10 max-w-4xl mx-auto">
              {/* Group Header */}
              <div className="bg-black/40 backdrop-blur-md border border-neonBlueBorder rounded-lg p-6 mb-6">
                <div className="flex items-center gap-4 mb-4">
                  {showImage && (
                    <img
                      key={group.id}
                      src={`http://localhost:8080${group.avatar}`}
                      alt={group.title}
                      className="w-16 h-16 rounded-full object-cover border-2 border-neonBlueBorder"
                      onError={() => setImageError(true)}
                    />
                  )}
                  {showLetter && (
                    <div className="w-16 h-16 rounded-full bg-gray-600 flex items-center justify-center text-white font-bold text-xl border-2 border-neonBlueBorder">
                      {(group.title || "G").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h1 className="text-3xl font-bold text-neonBlue">
                      {group.title}
                    </h1>
                    <p className="text-gray-400">
                      Created {new Date(group.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {group.description && (
                  <p className="text-gray-300">{group.description}</p>
                )}
              </div>

              {/* Posts Display */}
              <PostsContent />
            </div>
          </div>

          <CreatePostButton onClick={() => setIsPopupOpen(true)} />
          <CreatePostPopup
            isOpen={isPopupOpen}
            onSubmit={handleCreatePost}
            onClose={() => setIsPopupOpen(false)}
            groupId={group.id}
          />
        </div>
      )}

      {/* Conditional animation for BottomNav */}
      {isInitialLoad.current ? (
        <motion.div
          className="flex justify-center"
          initial={{ y: 200 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
        >
          <BottomNav />
        </motion.div>
      ) : (
        <div className="flex justify-center">
          <BottomNav />
        </div>
      )}

      <ChatContainer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default GroupPage;

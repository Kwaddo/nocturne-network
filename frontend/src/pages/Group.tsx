import { useEffect, useState, useRef } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useGroups } from "@/hooks/useGroups";
import { Group as GroupType } from "@/types/entities/group.entity";
import Stars from "@/components/ui/stars";
import { useStars } from "@/contexts/StarsContext";
import Header from "@/components/ui/header";
import BottomNav from "@/components/ui/bottomNav";
import ProfileSlider from "@/components/ui/profileSlider";
import ChatContainer from "@/components/home/ChatContainer";
import { AnimatePresence, motion } from "framer-motion";

const GroupPage = () => {
  const { id } = useParams<{ id: string }>();
  const {
    userGroups: groups,
    isUserGroupsLoading: isLoading,
    userGroupsError: error,
  } = useGroups();
  const [group, setGroup] = useState<GroupType | null>(null);
  const [imageError, setImageError] = useState(false);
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

              {/* Work in Progress Message */}
              <div className="bg-black/40 backdrop-blur-md border border-neonBlueBorder rounded-lg p-12 text-center">
                <h2 className="text-4xl font-bold text-neonBlue mb-4">
                  WORK IN PROGRESS!
                </h2>
                <p className="text-gray-300 text-lg">
                  This group page is currently under development. Stay tuned for
                  exciting features!
                </p>
                <div className="mt-6 flex justify-center">
                  <div className="w-16 h-1 bg-neonBlue rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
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

              {/* Work in Progress Message */}
              <div className="bg-black/40 backdrop-blur-md border border-neonBlueBorder rounded-lg p-12 text-center">
                <h2 className="text-4xl font-bold text-neonBlue mb-4">
                  WORK IN PROGRESS!
                </h2>
                <p className="text-gray-300 text-lg">
                  This group page is currently under development. Stay tuned for
                  exciting features!
                </p>
                <div className="mt-6 flex justify-center">
                  <div className="w-16 h-1 bg-neonBlue rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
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

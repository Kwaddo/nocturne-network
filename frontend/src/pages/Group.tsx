import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { MessageCircle } from "lucide-react";
import { useGroups } from "@/contexts/GroupsContext";
import { useModals } from "@/hooks/useModals";
import { useGroupPosts } from "@/hooks/useGroupPosts";
import { Group as GroupType } from "@/types/entities/group.entity";
import PostContainer from "@/components/common/postContainer";
import GroupContainer from "@/components/group/groupContainer";
import UniversalLayout from "@/components/layout/universalLayout";

const GroupPage = () => {
  const { id } = useParams<{ id: string }>();
  const groupId = id ? parseInt(id) : undefined;

  const {
    userGroups: groups,
    isUserGroupsLoading: isLoading,
    userGroupsError: error,
    getGroupMembers,
  } = useGroups();

  const {
    groupPosts,
    createPost,
    deletePost,
    isDeletingPost,
    isLoadingMore,
    hasNextPage,
    fetchNextPage,
    addReaction,
    isAddingReaction,
    currentPage,
    goToPage,
  } = useGroupPosts(groupId);

  const { isProfileOpen, sliderRef, profileBtnRef, setIsProfileOpen } =
    useModals();

  const [group, setGroup] = useState<GroupType | null>(null);
  const members = getGroupMembers(groupId || 0);
  const [showMobileGroupChat, setShowMobileGroupChat] = useState(false);
  const isMobile = window.innerWidth < 1024;

  const [newPost, setNewPost] = useState<number | undefined>(undefined);
  const [pendingScrollToFirst, setPendingScrollToFirst] = useState(false);

  const handleCreatePost = async (formData: FormData) => {
    await createPost(formData);
    setTimeout(() => {
      setPendingScrollToFirst(true);
    }, 300);
  };

  useEffect(() => {
    if (pendingScrollToFirst && groupPosts.length > 0) {
      const newestPost = groupPosts.reduce((a, b) => (a.id > b.id ? a : b));
      setNewPost(newestPost.id);
      setPendingScrollToFirst(false);
    }
  }, [groupPosts, pendingScrollToFirst]);

  const handleDeletePost = (postId: number) => {
    if (group) {
      deletePost(postId);
    }
  };

  useEffect(() => {
    if (!id || isLoading) return;
    const foundGroup = groups?.find((g) => g.id === parseInt(id));
    setGroup(foundGroup || null);
  }, [id, groups, isLoading]);

  if (!isLoading && !error && !group) {
    return (
      <UniversalLayout
        isLoading={false}
        error="Group not found"
        showCreatePostButton={false}
      >
        <></>
      </UniversalLayout>
    );
  }

  return (
    <UniversalLayout
      isLoading={isLoading}
      loadingMessage="Loading group..."
      error={error}
      groupId={group?.id}
      bottomNavGroupId={group?.id}
      onCreatePost={handleCreatePost}
    >
      <PostContainer
        posts={groupPosts}
        goToPage={goToPage}
        currentPage={currentPage}
        newPost={newPost}
        deletePost={handleDeletePost}
        isDeletingPost={isDeletingPost}
        groupId={group?.id}
        addGroupPostReaction={addReaction}
        isAddingReaction={isAddingReaction}
        hasNextPage={hasNextPage}
        isLoadingMore={isLoadingMore}
        fetchNextPage={fetchNextPage}
        sliderRef={sliderRef}
        profileBtnRef={profileBtnRef}
        isProfileOpen={isProfileOpen}
        setIsProfileOpen={setIsProfileOpen}
      />

      {isMobile && group && (
        <>
          <button
            className="fixed left-1 top-1/2 z-50 bg-[#000F1A] text-white rounded-full p-3 shadow-lg flex items-center gap-2"
            onClick={() => setShowMobileGroupChat((v) => !v)}
            style={{ transition: "all 0.2s" }}
          >
            {showMobileGroupChat ? (
              <FiX className="w-5 h-5" />
            ) : (
              <MessageCircle className="w-5 h-5" />
            )}
          </button>
          <AnimatePresence>
            {showMobileGroupChat && (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 30,
                  duration: 0.7,
                }}
                className="fixed inset-0 z-40 flex items-center justify-center"
                style={{ background: "rgba(0,0,0,0.7)" }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowMobileGroupChat(false);
                  }
                }}
              >
                <div
                  className="max-w-md w-full mx-4"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  <GroupContainer
                    group={group}
                    members={members}
                    isLoading={isLoading}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {!isMobile && group && (
        <motion.div
          className="flex justify-center"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 30,
            duration: 0.7,
          }}
        >
          <GroupContainer
            group={group}
            members={members}
            isLoading={isLoading}
          />
        </motion.div>
      )}
    </UniversalLayout>
  );
};

export default GroupPage;

import { useState, useEffect } from "react";
import { usePosts } from "@/hooks/usePosts";
import { useModals } from "@/hooks/useModals";
import PostContainer from "@/components/common/postContainer";
import UniversalLayout from "@/components/layout/universalLayout";

const HomePage = () => {
  const {
    posts,
    createPost,
    isLoadingMore,
    hasNextPage,
    fetchNextPage,
    deletePost,
    isDeletingPost,
    isAddingReaction,
    addReaction,
    goToPage,
    currentPage,
  } = usePosts();

  const { isProfileOpen, sliderRef, profileBtnRef, setIsProfileOpen } =
    useModals();

  const [newPost, setNewPost] = useState<number | undefined>(undefined);
  const [pendingScrollToFirst, setPendingScrollToFirst] = useState(false);

  const handleCreatePost = async (formData: FormData) => {
    await createPost(formData);
    setTimeout(() => {
      setPendingScrollToFirst(true);
    }, 300);
  };

  useEffect(() => {
    if (pendingScrollToFirst && posts.length > 0) {
      const newestPost = posts.reduce((a, b) => (a.id > b.id ? a : b));
      setNewPost(newestPost.id);
      setPendingScrollToFirst(false);
    }
  }, [posts, pendingScrollToFirst]);

  return (
    <UniversalLayout onCreatePost={handleCreatePost}>
      <PostContainer
        posts={posts}
        currentPage={currentPage}
        goToPage={goToPage}
        newPost={newPost}
        deletePost={deletePost}
        isDeletingPost={isDeletingPost}
        addReaction={addReaction}
        isAddingReaction={isAddingReaction}
        hasNextPage={hasNextPage}
        isLoadingMore={isLoadingMore}
        fetchNextPage={fetchNextPage}
        sliderRef={sliderRef}
        profileBtnRef={profileBtnRef}
        isProfileOpen={isProfileOpen}
        setIsProfileOpen={setIsProfileOpen}
      />
    </UniversalLayout>
  );
};

export default HomePage;

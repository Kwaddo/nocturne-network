import PostDisplay from "../common/posts/postDisplay";
import ViewPostPopup from "@/components/common/popups/viewPostPopup";
import { Post } from "@/types/entities/posts.entity";
import { useProfile } from "@/hooks/useProfile";
import { useState } from "react";

interface PostsProps {
  username: string | undefined;
}

export function ReactedComponent({ username }: PostsProps) {
  const { reactedPosts } = useProfile(username);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const handlePostClick = (post: Post) => {
    setSelectedPost(post);
    setIsPopupOpen(true);
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
    setTimeout(() => {
      setSelectedPost(null);
    }, 400);
  };

  return (
    <div
      className="p-2 border border-[var(--neon-border)] max-md:bg-transparent shadow rounded-2xl flex flex-col 
      w-130 h-115 
      max-md:w-full
      max-lg:w-85 max-sm:h-full max-sm:overflow-y-auto max-sm:border-none"
    >
      <h3 className="text-xl font-semibold p-2">Reacted Posts</h3>

      <div
        className="w-full h-full 
        flex flex-wrap gap-2 
        max-md:justify-center items-start
        overflow-y-auto scrollBar-Style2
      "
      >
        {reactedPosts ? (
          reactedPosts?.map((post) => (
            <div
              key={post.id}
              onClick={() => handlePostClick(post)}
              className="cursor-pointer"
            >
              <PostDisplay
                {...post}
                isInProfile={true}
                reaction_type={post.reaction_type}
              />
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 w-full h-full flex items-center justify-center">
            No reacted posts found.
          </div>
        )}
      </div>

      {selectedPost && (
        <ViewPostPopup
          isOpen={isPopupOpen}
          onClose={handleClosePopup}
          post={selectedPost}
        />
      )}
    </div>
  );
}

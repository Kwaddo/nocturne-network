import { useEffect, useState, useCallback } from "react";
import { usePosts } from "@/hooks/usePosts";
import PostDisplay from "@/components/posts/Post";
import Header from "@/components/home/header";
import Footer from "@/components/home/footer";
import CreatePostButton from "@/components/home/createPostButton";
import CreatePostPopup from "@/components/home/createPostPopup";

const HomePage = () => {
  const { posts, createPost, isLoading, error } = usePosts();
  const [currentPostIndex, setCurrentPostIndex] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const nextPost = useCallback(() => {
    if (isNavigating || isPopupOpen) return;
    setIsNavigating(true);
    setCurrentPostIndex((prev) => (prev + 1) % posts.length);
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [posts.length, isNavigating, isPopupOpen]);

  const prevPost = useCallback(() => {
    if (isNavigating || isPopupOpen) return;
    setIsNavigating(true);
    setCurrentPostIndex((prev) => (prev - 1 + posts.length) % posts.length);
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [posts.length, isNavigating, isPopupOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isNavigating || isPopupOpen) return;
      if (event.key === "ArrowLeft") {
        prevPost();
      } else if (event.key === "ArrowRight") {
        nextPost();
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (isNavigating || isPopupOpen) return;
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
  }, [nextPost, prevPost, isNavigating, isPopupOpen]);

  const handleCreatePost = (formData: FormData) => {
    createPost(formData);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#1D1D1D]">
        <div className="text-white text-xl">Loading posts...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#1D1D1D]">
      <Header />

      <div className="flex-1 p-6">
        <h2 className="text-2xl font-bold text-[#BFBFBF] mb-6 text-center">
          Recent Posts
        </h2>

        {error && (
          <div className="text-center text-red-400 mb-4">Error: {error}</div>
        )}

        <div className="w-full max-w-2xl mx-auto">
          <div className="relative flex items-center justify-center">
            <button
              onClick={prevPost}
              className={`absolute left-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors ${
                posts.length === 0 || isPopupOpen
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
              disabled={posts.length === 0 || isPopupOpen}
            >
              ←
            </button>

            <div className="w-80 min-w-[500px] mx-12">
              {posts.length > 0 ? (
                <PostDisplay {...posts[currentPostIndex]} />
              ) : (
                <div className="flex items-center justify-center h-full text-[#BFBFBF]">
                  No posts available
                </div>
              )}
            </div>

            <button
              onClick={nextPost}
              className={`absolute right-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors ${
                posts.length === 0 || isPopupOpen
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
              disabled={posts.length === 0 || isPopupOpen}
            >
              →
            </button>
          </div>

          {posts.length > 0 && (
            <>
              <p className="text-center text-[#BFBFBF]/70 text-sm mt-4">
                Post {currentPostIndex + 1} of {posts.length}
              </p>

              <div className="flex justify-center space-x-2 mt-2">
                {posts.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => !isPopupOpen && setCurrentPostIndex(index)}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === currentPostIndex
                        ? "bg-[#00527A]"
                        : "bg-gray-400"
                    } ${
                      isPopupOpen
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer"
                    }`}
                    disabled={isPopupOpen}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <CreatePostButton onClick={() => setIsPopupOpen(true)} />
      <CreatePostPopup
        isOpen={isPopupOpen}
        onSubmit={handleCreatePost}
        onClose={() => setIsPopupOpen(false)}
      />
      <Footer />
    </div>
  );
};

export default HomePage;

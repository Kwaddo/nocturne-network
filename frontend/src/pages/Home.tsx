import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { usePosts } from "@/hooks/usePosts";
import PostDisplay from "@/components/posts/Post";
import Stars from "@/components/ui/stars";

const HomePage = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { posts, isLoading, error, refreshPosts } = usePosts();
  const navigate = useNavigate();
  const [currentPostIndex, setCurrentPostIndex] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);

  const mockPosts = [
    {
      id: 1,
      user_id: 1,
      username: "user123",
      content: "Just discovered this amazing social network called Nocturne!",
      comment_count: 5,
      categories: ["general"],
      media: "",
      reactions: { like: 12, love: 3 },
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      user_id: 2,
      username: "techgeek",
      content:
        "Working on a new project with React and Tailwind CSS. Loving the developer experience so far!",
      comment_count: 8,
      categories: ["tech", "development"],
      media: "",
      reactions: { like: 15, love: 7 },
      created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 3,
      user_id: 3,
      username: "designmaster",
      content:
        "The 3D skewing effect on this platform gives it such a unique look. Great design choice!",
      comment_count: 3,
      categories: ["design", "ui"],
      media: "",
      reactions: { like: 9, love: 2 },
      created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const displayPosts = posts.length > 0 ? posts : mockPosts;

  const nextPost = useCallback(() => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentPostIndex((prev) => (prev + 1) % displayPosts.length);
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [displayPosts.length, isNavigating]);

  const prevPost = useCallback(() => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentPostIndex(
      (prev) => (prev - 1 + displayPosts.length) % displayPosts.length
    );
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [displayPosts.length, isNavigating]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isNavigating) return;
      if (event.key === "ArrowLeft") {
        prevPost();
      } else if (event.key === "ArrowRight") {
        nextPost();
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (isNavigating) return;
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
  }, [nextPost, prevPost, isNavigating]);

  const handleLoginClick = () => {
    navigate("/auth");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#00060a]">
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#00060a]">
      <Stars topValue={600}/>
      <Stars topValue={1100}/>
      <div className="w-full h-[100px] bg-[#00527A] flex items-center justify-between px-6">
        <h1 className="text-3xl font-bold text-[#BFBFBF]">Nocturne</h1>

        <div className="flex items-center space-x-4">
          {isAuthenticated ? (
            <>
              <span className="text-[#BFBFBF]">
                Welcome, {user?.first_name}!
              </span>
              <button
                onClick={refreshPosts}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
              >
                Refresh
              </button>
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <span className="text-[#BFBFBF]">Browsing as Guest</span>
              <button
                onClick={handleLoginClick}
                className="bg-[#00527A] text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors border border-[#BFBFBF]"
              >
                Login / Sign Up
              </button>
            </>
          )}
        </div>
      </div>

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
              className="absolute left-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
              disabled={displayPosts.length === 0}
            >
              ←
            </button>

            <div className="w-80 min-w-[500px] mx-12">
              {displayPosts.length > 0 ? (
                <PostDisplay {...displayPosts[currentPostIndex]} />
              ) : (
                <div className="flex items-center justify-center h-full text-[#BFBFBF]">
                  No posts available
                </div>
              )}
            </div>

            <button
              onClick={nextPost}
              className="absolute right-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
              disabled={displayPosts.length === 0}
            >
              →
            </button>
          </div>

          {displayPosts.length > 0 && (
            <>
              <p className="text-center text-[#BFBFBF]/70 text-sm mt-4">
                Post {currentPostIndex + 1} of {displayPosts.length}
              </p>

              <div className="flex justify-center space-x-2 mt-2">
                {displayPosts.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentPostIndex(index)}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === currentPostIndex
                        ? "bg-[#00527A]"
                        : "bg-gray-400"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;

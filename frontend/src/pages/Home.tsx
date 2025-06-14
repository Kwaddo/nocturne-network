<<<<<<< HEAD
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import Post from "@/components/posts/Post";

const HomePage = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [currentPostIndex, setCurrentPostIndex] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);

  const posts = [
    {
      id: 1,
      username: "user123",
      content: "Just discovered this amazing social network called Nightglide!",
      timestamp: "2 hours ago",
    },
    {
      id: 2,
      username: "techgeek",
      content:
        "Working on a new project with React and Tailwind CSS. Loving the developer experience so far!",
      timestamp: "5 hours ago",
    },
    {
      id: 3,
      username: "designmaster",
      content:
        "The 3D skewing effect on this platform gives it such a unique look. Great design choice!",
      timestamp: "1 day ago",
    },
    {
      id: 1,
      username: "user123",
      content: "Just discovered this amazing social network called Nightglide!",
      timestamp: "2 hours ago",
    },
    {
      id: 2,
      username: "techgeek",
      content:
        "Working on a new project with React and Tailwind CSS. Loving the developer experience so far!",
      timestamp: "5 hours ago",
    },
    {
      id: 3,
      username: "designmaster",
      content:
        "The 3D skewing effect on this platform gives it such a unique look. Great design choice!",
      timestamp: "1 day ago",
    },
  ];

  useEffect(() => {
    fetch("http://localhost:8080/api/data")
      .then((response) => response.json())
      .then((data) => setMessage(data.message))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const nextPost = useCallback(() => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentPostIndex((prev) => (prev + 1) % posts.length);
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [posts.length, isNavigating]);

  const prevPost = useCallback(() => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentPostIndex((prev) => (prev - 1 + posts.length) % posts.length);
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [posts.length, isNavigating]);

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

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#1D1D1D]">
      <div className="w-full h-[100px] bg-[#00527A] flex items-center justify-between px-6">
        <h1 className="text-3xl font-bold text-[#BFBFBF]">Nightglide</h1>

        <div className="flex items-center space-x-4">
          {isAuthenticated ? (
            <>
              <span className="text-[#BFBFBF]">
                Welcome, {user?.first_name}!
              </span>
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

        <div className="w-full max-w-2xl mx-auto">
          <div className="relative flex items-center justify-center">
            <button
              onClick={prevPost}
              className="absolute left-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
            >
              ←
            </button>

            <div className="w-80 min-w-[320px] h-64 mx-12">
              <Post
                username={posts[currentPostIndex].username}
                content={posts[currentPostIndex].content}
                timestamp={posts[currentPostIndex].timestamp}
              />
            </div>

            <button
              onClick={nextPost}
              className="absolute right-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
            >
              →
            </button>
          </div>

          <p className="text-center text-[#BFBFBF]/70 text-sm mt-4">
            Post {currentPostIndex + 1} of {posts.length}
          </p>

          <div className="flex justify-center space-x-2 mt-2">
            {posts.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPostIndex(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentPostIndex ? "bg-[#00527A]" : "bg-gray-400"
                }`}
              />
            ))}
          </div>
        </div>

        {message && (
          <div className="mt-8 p-4 bg-[#818181] bg-opacity-10 rounded-md text-white max-w-4xl mx-auto">
            <p className="text-lg text-center">
              Message from Backend: {message}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
=======
import { useEffect, useState, useCallback, FC } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import Post from "../components/posts/Post";

const HomePage: FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [currentPostIndex, setCurrentPostIndex] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);

  const posts = [
    {
      id: 1,
      username: "user123",
      content: "Just discovered this amazing social network called SOCIOPORT!",
      timestamp: "2 hours ago",
    },
    {
      id: 2,
      username: "techgeek",
      content:
        "Working on a new project with React and Tailwind CSS. Loving the developer experience so far!",
      timestamp: "5 hours ago",
    },
    {
      id: 3,
      username: "designmaster",
      content:
        "The 3D skewing effect on this platform gives it such a unique look. Great design choice!",
      timestamp: "1 day ago",
    },
    {
      id: 1,
      username: "user123",
      content: "Just discovered this amazing social network called SOCIOPORT!",
      timestamp: "2 hours ago",
    },
    {
      id: 2,
      username: "techgeek",
      content:
        "Working on a new project with React and Tailwind CSS. Loving the developer experience so far!",
      timestamp: "5 hours ago",
    },
    {
      id: 3,
      username: "designmaster",
      content:
        "The 3D skewing effect on this platform gives it such a unique look. Great design choice!",
      timestamp: "1 day ago",
    },
  ];

  useEffect(() => {
    fetch("http://localhost:8080/api/data")
      .then((response) => response.json())
      .then((data) => setMessage(data.message))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const nextPost = useCallback(() => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentPostIndex((prev) => (prev + 1) % posts.length);
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [posts.length, isNavigating]);

  const prevPost = useCallback(() => {
    if (isNavigating) return;
    setIsNavigating(true);
    setCurrentPostIndex((prev) => (prev - 1 + posts.length) % posts.length);
    setTimeout(() => {
      setIsNavigating(false);
    }, 300);
  }, [posts.length, isNavigating]);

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

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#1D1D1D]">
      <div className="w-full h-[100px] bg-[#00527A] flex items-center justify-between px-6">
        <h1 className="text-3xl font-bold text-[#BFBFBF]">SOCIOPORT</h1>

        <div className="flex items-center space-x-4">
          {isAuthenticated ? (
            <>
              <span className="text-[#BFBFBF]">
                Welcome, {user?.first_name}!
              </span>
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

        <div className="w-full max-w-2xl mx-auto">
          <div className="relative flex items-center justify-center">
            <button
              onClick={prevPost}
              className="absolute left-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
            >
              ←
            </button>

            <div className="w-80 min-w-[320px] h-64 mx-12">
              <Post
                username={posts[currentPostIndex].username}
                content={posts[currentPostIndex].content}
                timestamp={posts[currentPostIndex].timestamp}
              />
            </div>

            <button
              onClick={nextPost}
              className="absolute right-0 z-10 bg-[#00527A] text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
            >
              →
            </button>
          </div>

          <p className="text-center text-[#BFBFBF]/70 text-sm mt-4">
            Post {currentPostIndex + 1} of {posts.length}
          </p>

          <div className="flex justify-center space-x-2 mt-2">
            {posts.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPostIndex(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentPostIndex ? "bg-[#00527A]" : "bg-gray-400"
                }`}
              />
            ))}
          </div>
        </div>

        {message && (
          <div className="mt-8 p-4 bg-[#818181] bg-opacity-10 rounded-md text-white max-w-4xl mx-auto">
            <p className="text-lg text-center">
              Message from Backend: {message}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
>>>>>>> moatazusama9/soc-13-implement-post-creation-and-viewing-api

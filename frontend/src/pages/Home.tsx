import { useEffect, useState, FC } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import Post from "../components/posts/Post";

const HomePage: FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");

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

        <div className="w-full max-w-7xl mx-auto">
          <div className="flex gap-6 overflow-x-auto pb-4 px-4 scrollbar-thin scrollbar-thumb-[#00527A] scrollbar-track-gray-700">
            {posts.map((post, index) => (
              <div
                key={`${post.id}-${index}`}
                className="flex-shrink-0 w-80 min-w-[320px]"
              >
                <Post
                  username={post.username}
                  content={post.content}
                  timestamp={post.timestamp}
                />
              </div>
            ))}
          </div>

          <p className="text-center text-[#BFBFBF]/70 text-sm mt-2">
            ← Scroll horizontally to see more posts →
          </p>
        </div>

        {message && (
          <div className="mt-8 p-4 bg-white bg-opacity-10 rounded-md text-white max-w-4xl mx-auto">
            <p className="text-lg">Message from Backend: {message}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;

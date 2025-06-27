import { FC } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const Header: FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const mediaUrl = "http://localhost:8080" + (user?.avatar || "");

  const navigate = useNavigate();

  const handleLoginClick = () => {
    navigate("/auth");
  };

  return (
    <div className="w-full h-16 bg-[#00527A] flex items-center justify-between px-6">
      <h1 className="text-3xl font-bold text-[#BFBFBF]">Nocturne</h1>

      <div className="flex items-center space-x-4">
        {isAuthenticated ? (
          <>
            <span className="text-[#BFBFBF]">Welcome, {user?.first_name}!</span>
            <img
              src={mediaUrl}
              alt="User Avatar"
              className="w-10 h-10 rounded-full"
            />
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
  );
};

export default Header;

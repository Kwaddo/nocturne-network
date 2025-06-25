import { useAuth } from "@/contexts/AuthContext";
import { Bell,  MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLoginClick = () => {
    navigate("/auth");
  };

  return (
    <div className="w-full h-18 bg-transparent border-b-1 border-gray-900 flex items-center justify-between px-6">
      <h1 className="text-3xl font-bold text-neonBlue">Nocturne</h1>

      <div className="flex items-center space-x-4">
        <button>
          <MessageCircle size={22} />
        </button>
        <button>
          <Bell size={22} />
        </button>
        {isAuthenticated ? (
          <>
            <span className="text-[#BFBFBF]">Welcome, {user?.first_name}!</span>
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

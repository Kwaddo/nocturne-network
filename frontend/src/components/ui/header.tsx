import { RefObject, useState, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { useNotifications } from "@/contexts/NotificationContext";
import { Search, Bell, MessageCircle, CircleUserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { SearchedUser } from "@/types/entities/profile.entity";
import {
  handleSearchClick,
  handleSearchClose,
  handleSearchChange,
  handleUserSelect,
} from "@/utils/header.utils";

const Header = ({
  onProfileToggle,
  onChatToggle,
  onNotificationToggle,
  isProfileOpen,
  isChatOpen,
  isNotificationOpen,
  profileBtnRef,
  chatBtnRef,
  notificationBtnRef,
}: {
  onProfileToggle: () => void;
  onChatToggle: () => void;
  onNotificationToggle: () => void;
  isProfileOpen: boolean;
  isChatOpen: boolean;
  isNotificationOpen: boolean;
  profileBtnRef: RefObject<HTMLButtonElement | null>;
  chatBtnRef?: RefObject<HTMLButtonElement | null>;
  notificationBtnRef?: RefObject<HTMLButtonElement | null>;
}) => {
  const { user } = useAuth();
  const useravatar = user?.avatar
    ? `https://localhost:8080${user.avatar}`
    : null;
  const { unreadCount } = useNotifications();
  const { searchUsers } = useProfile();
  const navigate = useNavigate();

  const [showSearch, setShowSearch] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState<SearchedUser[]>();
  const [isSearching, setIsSearching] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <header className="sticky top-0 z-50 w-full h-18 flex flex-col bg-transparent">
      <div className="flex items-center justify-between px-6 py-2">
        <Link to={"/"} className="">
          <h1 className="text-3xl font-bold text-[var(--neon-color)]">Nocturne</h1>
        </Link>
        <div className="flex items-center z-20 gap-2">
          {isMobile ? (
            <>
              {!showSearch && (
                <button
                  className="cursor-pointer p-3 transition-all duration-300 text-whitesmoke hover:text-[var(--neon-color)] hover:scale-110"
                  onClick={() =>
                    handleSearchClick(setShowSearch, searchInputRef)
                  }
                  aria-label="Search users"
                >
                  <Search size={24} />
                </button>
              )}
            </>
          ) : (
            <>
              {showSearch ? (
                <div className="relative w-full max-w-xs">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchValue}
                    onChange={(e) =>
                      handleSearchChange(
                        e,
                        setSearchValue,
                        setIsSearching,
                        setSearchResults,
                        searchUsers
                      )
                    }
                    placeholder="Search users..."
                    className="mx-auto px-3 py-2 rounded-lg border border-[var(--neon-color)] outline-none bg-[#001a2e] text-whitesmoke transition-all duration-300 w-full"
                    onBlur={() =>
                      handleSearchClose(setShowSearch, setSearchValue)
                    }
                    autoFocus
                    style={{ minWidth: "180px" }}
                  />
                  {searchValue && (
                    <div className="absolute left-0 w-full bg-[#001a2e] border border-[var(--neon-color)] rounded-xl mt-2 shadow-2xl z-50">
                      {isSearching ? null : searchResults?.length === 0 ? (
                        <div className="p-4 text-center text-whitesmoke text-sm">
                          No users found.
                        </div>
                      ) : (
                        <ul>
                          {searchResults?.map((user: SearchedUser, idx) => (
                            <li key={user.id}>
                              <button
                                type="button"
                                className={`flex items-center w-full px-4 py-3 gap-3 hover:bg-[var(--neon-color)]/80 hover:text-white transition-colors rounded-lg cursor-pointer ${
                                  idx !== searchResults.length - 1
                                    ? "border-b border-[var(--neon-border)]"
                                    : ""
                                }`}
                                onMouseDown={() =>
                                  handleUserSelect(
                                    user.username,
                                    setShowSearch,
                                    setSearchValue,
                                    navigate
                                  )
                                }
                                onTouchStart={() =>
                                  handleUserSelect(
                                    user.username,
                                    setShowSearch,
                                    setSearchValue,
                                    navigate
                                  )
                                }
                              >
                                {user.avatar ? (
                                  <img
                                    src={`https://localhost:8080${user.avatar}`}
                                    alt={user.username}
                                    className="w-8 h-8 rounded-full object-cover border border-[var(--neon-color)]"
                                  />
                                ) : (
                                  <CircleUserRound
                                    size={32}
                                    className="text-[var(--neon-color)]"
                                  />
                                )}
                                <span className="font-medium text-base">
                                  {user.username}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  className="cursor-pointer p-3 transition-all duration-300 text-whitesmoke hover:text-[var(--neon-color)] hover:scale-110"
                  onClick={() =>
                    handleSearchClick(setShowSearch, searchInputRef)
                  }
                  aria-label="Search users"
                >
                  <Search size={24} />
                </button>
              )}
            </>
          )}
          <button
            ref={chatBtnRef}
            className={`cursor-pointer p-3 transition-all duration-300 ${
              isChatOpen ? "text-[var(--neon-color)] scale-110" : "text-whitesmoke"
            } hover:text-[var(--neon-color)] hover:scale-110`}
            onClick={onChatToggle}
          >
            <MessageCircle size={24} />
          </button>
          <button
            ref={notificationBtnRef}
            className={`cursor-pointer p-3 hover:text-[var(--neon-color)] hover:scale-110 transition-all duration-300 relative ${
              isNotificationOpen ? "text-[var(--neon-color)] scale-110" : "text-whitesmoke"
            }`}
            onClick={onNotificationToggle}
          >
            <Bell size={24} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          <button
            ref={profileBtnRef}
            className={`cursor-pointer p-3 pr-0 transition-all duration-300 ${
              isProfileOpen ? "text-[var(--neon-color)] scale-110" : "text-whitesmoke"
            } hover:text-[var(--neon-color)] hover:scale-110`}
            onClick={onProfileToggle}
          >
            {useravatar ? (
              <img
                src={useravatar}
                alt="User avatar"
                className="w-6 h-6 rounded-full object-cover"
                onError={(e) => {
                  console.error("Failed to load avatar:", useravatar);
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <CircleUserRound size={24} />
            )}
          </button>
        </div>
      </div>
      {isMobile && (
        <div
          className={`w-full flex justify-center items-center`}
          style={{
            position: "static",
            zIndex: 40,
          }}
        >
          <div
            className={`transition-all duration-300 ${
              showSearch
                ? "opacity-100 scale-100 pointer-events-auto"
                : "opacity-0 scale-95 pointer-events-none"
            } flex justify-center`}
            style={{
              width: "100%",
              marginTop: "0.5rem",
            }}
          >
            {showSearch && (
              <div className="relative w-full max-w-xs">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchValue}
                  onChange={(e) =>
                    handleSearchChange(
                      e,
                      setSearchValue,
                      setIsSearching,
                      setSearchResults,
                      searchUsers
                    )
                  }
                  placeholder="Search users..."
                  className="mx-auto px-3 py-2 rounded-lg border border-[var(--neon-color)] outline-none bg-[#001a2e] text-whitesmoke transition-all duration-300 w-full"
                  onBlur={() =>
                    handleSearchClose(setShowSearch, setSearchValue)
                  }
                  autoFocus
                  style={{ minWidth: "180px" }}
                />
                {searchValue && (
                  <div className="absolute left-0 w-full bg-[#001a2e] border border-[var(--neon-color)] rounded-xl mt-2 shadow-2xl z-50">
                    {isSearching ? null : searchResults?.length === 0 ? (
                      <div className="p-4 text-center text-whitesmoke text-sm">
                        No users found.
                      </div>
                    ) : (
                      <ul>
                        {searchResults?.map((user: SearchedUser, idx) => (
                          <li key={user.id}>
                            <button
                              type="button"
                              className={`flex items-center w-full px-4 py-3 gap-3 hover:bg-[var(--neon-color)]/80 hover:text-white transition-colors rounded-lg ${
                                idx !== searchResults.length - 1
                                  ? "border-b border-[var(--neon-border)]"
                                  : ""
                              }`}
                              onMouseDown={() =>
                                handleUserSelect(
                                  user.username,
                                  setShowSearch,
                                  setSearchValue,
                                  navigate
                                )
                              }
                              onTouchStart={() =>
                                handleUserSelect(
                                  user.username,
                                  setShowSearch,
                                  setSearchValue,
                                  navigate
                                )
                              }
                            >
                              {user.avatar ? (
                                <img
                                  src={`https://localhost:8080${user.avatar}`}
                                  alt={user.username}
                                  className="w-8 h-8 rounded-full object-cover border border-[var(--neon-color)]"
                                />
                              ) : (
                                <CircleUserRound
                                  size={32}
                                  className="text-[var(--neon-color)]"
                                />
                              )}
                              <span className="font-medium text-base">
                                {user.username}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;

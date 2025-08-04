import { useRef, FC, useCallback, ChangeEvent } from "react";
import { Search, CircleUserRound, X, MessageCircle } from "lucide-react";
import { SearchedUser } from "@/types/entities/profile.entity";
import { motion, AnimatePresence } from "framer-motion";
import {
  handleSearchClick,
  handleSearchClose,
  handleSearchChange,
  handleUserSelect,
} from "@/utils/header.utils";
import { useNavigate } from "react-router-dom";

interface UserSearchBarProps {
  showSearch: boolean;
  setShowSearch: (v: boolean) => void;
  searchValue: string;
  setSearchValue: (v: string) => void;
  searchResults?: SearchedUser[];
  setSearchResults: (v: SearchedUser[]) => void;
  isSearching: boolean;
  setIsSearching: (v: boolean) => void;
  searchUsers: (query: string) => Promise<{ users: SearchedUser[] }>;
  isMobile: boolean;
  onChatToggle?: (userId?: number, username?: string, avatar?: string) => void;
}

const UserSearchBar: FC<UserSearchBarProps> = ({
  showSearch,
  setShowSearch,
  searchValue,
  setSearchValue,
  searchResults,
  setSearchResults,
  isSearching,
  setIsSearching,
  searchUsers,
  isMobile,
  onChatToggle,
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const handleDebouncedChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      const eventCopy = {
        ...e,
        target: { ...e.target, value: e.target.value },
      };
      debounceRef.current = setTimeout(() => {
        handleSearchChange(
          eventCopy,
          setSearchValue,
          setIsSearching,
          setSearchResults,
          searchUsers
        );
      }, 250);
      setSearchValue(e.target.value);
    },
    [setSearchValue, setIsSearching, setSearchResults, searchUsers]
  );

  const handleCloseSearch = () => {
    setShowSearch(false);
    setSearchValue("");
    setSearchResults([]);
  };

  const handleChatClick = (user: SearchedUser) => {
    if (onChatToggle) {
      onChatToggle(user.id, user.username, user.avatar || undefined);
    }
    handleCloseSearch();
  };

  if (isMobile) {
    return (
      <>
        <button
          className="cursor-pointer p-3 transition-all duration-300 text-[var(--border-100)] hover:text-[var(--neon-color)] hover:scale-110"
          onClick={() => handleSearchClick(setShowSearch, searchInputRef)}
          aria-label="Search users"
        >
          <Search size={24} />
        </button>

        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 25,
                duration: 0.3,
              }}
              className="absolute top-full left-0 right-0 mt-2 px-4"
            >
              <motion.div
                className="relative w-full max-w-xs mx-auto"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ delay: 0.1, duration: 0.2 }}
              >
                <div className="relative bg-[var(--to-post)] z-60">
                  <Search
                    size={20}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[var(--border-100)]"
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchValue}
                    onChange={handleDebouncedChange}
                    placeholder="Search users..."
                    className="pl-10 pr-10 py-2 rounded-lg border border-[var(--border-100)] bg-[var(--bg-primary)] outline-none text-whitesmoke transition-all duration-300 w-full focus:border-[var(--neon-color)] focus:shadow-[0_0_10px_var(--neon-border)]"
                    autoFocus
                    style={{ minWidth: "180px" }}
                  />
                  <button
                    onClick={handleCloseSearch}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[var(--border-100)] hover:text-[var(--neon-color)] transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <AnimatePresence>
                  {searchValue && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute left-0 w-full bg-[var(--to-post)] border border-[var(--neon-color)] border-t-0 rounded-b-xl top-[2.5rem] shadow-2xl z-50 overflow-hidden"
                    >
                      {isSearching ? (
                        <div className="p-4 text-center text-whitesmoke text-sm">
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{
                              duration: 1,
                              repeat: Infinity,
                              ease: "linear",
                            }}
                            className="inline-block w-4 h-4 border-2 border-[var(--neon-color)] border-t-transparent rounded-full"
                          />
                          <span className="ml-2">Searching...</span>
                        </div>
                      ) : searchResults?.length === 0 ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="p-4 text-center text-whitesmoke text-sm"
                        >
                          No users found.
                        </motion.div>
                      ) : (
                        <ul>
                          {searchResults?.map((user: SearchedUser, idx) => (
                            <motion.li
                              key={user.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05, duration: 0.2 }}
                            >
                              <div
                                className={`flex items-center w-full px-4 py-3 gap-3 hover:bg-[var(--neon-color)]/20 transition-all duration-200 ${
                                  idx !== (searchResults?.length || 0) - 1
                                    ? "border-b border-[var(--neon-color)]/30"
                                    : ""
                                }`}
                              >
                                <button
                                  type="button"
                                  className="flex items-center flex-1 gap-3 hover:text-[var(--neon-color)] transition-colors cursor-pointer"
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
                                      className="w-8 h-8 rounded-full object-cover"
                                    />
                                  ) : (
                                    <CircleUserRound
                                      size={32}
                                      className="text-[var(--border-100)]"
                                    />
                                  )}
                                  <span className="font-medium text-base text-whitesmoke">
                                    {user.username}
                                  </span>
                                </button>
                                {onChatToggle && (
                                  <button
                                    type="button"
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleChatClick(user);
                                    }}
                                    className="flex items-center justify-center p-1 hover:text-[var(--neon-color)] transition-all duration-200 cursor-pointer"
                                    title={`Message ${user.username}`}
                                    style={{ zIndex: 9999 }}
                                  >
                                    <MessageCircle size={24} />
                                  </button>
                                )}
                              </div>
                            </motion.li>
                          ))}
                        </ul>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  // Desktop version
  return (
    <div className="relative w-full max-w-xs">
      <Search
        size={20}
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[var(--border-100)]"
      />
      <input
        ref={searchInputRef}
        type="text"
        value={searchValue}
        onChange={handleDebouncedChange}
        placeholder="Search users..."
        className="pl-10 py-2 rounded-lg border-b border-[var(--border-100)] bg-[var(--bg-primary)] outline-none text-whitesmoke transition-all duration-300 w-full focus:border-[var(--neon-color)] "
        onBlur={() => handleSearchClose(setShowSearch, setSearchValue)}
        style={{ minWidth: "180px" }}
      />
      {searchValue && (
        <div className="absolute top-[2.5rem] left-0 w-full bg-[var(--bg-secondary)] border-t border-[var(--neon-color)] rounded-t-xl shadow-2xl z-50">
          {isSearching ? (
            <div className="p-4 text-center text-whitesmoke text-sm">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="inline-block w-4 h-4 border-2 border-[var(--neon-color)] border-t-transparent rounded-full"
              />
              <span className="ml-2">Searching...</span>
            </div>
          ) : searchResults?.length === 0 ? (
            <div className="p-4 text-center text-whitesmoke text-sm rounded-xl">
              No users found.
            </div>
          ) : (
            <ul>
              {searchResults?.map((user: SearchedUser) => (
                <li key={user.id}>
                  <div className="flex items-center w-full px-4 py-3 gap-3 scale-90 hover:scale-95 transition-all duration-200">
                    <button
                      type="button"
                      className="flex items-center flex-1 gap-3 hover:text-[var(--neon-color)] transition-colors cursor-pointer"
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
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className={`w-8 rounded-full h-8 ${
                            "bg-gradient-to-b from-[var(--from-profile)] to-[var(--to-post)] flex items-center justify-center"
                          }`}
                        >
                          <span className="text-[var(--border-100)] rounded-full text-[0.8em] font-semibold">
                            {user?.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <span className="font-medium text-base text-whitesmoke">
                        {user.username}
                      </span>
                    </button>
                    {onChatToggle && (
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleChatClick(user);
                        }}
                        className="flex items-center justify-center p-1 hover:text-[var(--neon-color)] transition-all duration-200 cursor-pointer"
                        title={`Message ${user.username}`}
                        style={{ zIndex: 9999 }}
                      >
                        <MessageCircle size={24} />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default UserSearchBar;

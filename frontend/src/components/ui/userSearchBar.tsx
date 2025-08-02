import { useRef, FC, useCallback, ChangeEvent } from "react";
import { Search, CircleUserRound } from "lucide-react";
import { SearchedUser } from "@/types/entities/profile.entity";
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
        {showSearch && (
          <div className="absolute top-full left-0 right-0 mt-2 px-4">
            <div className="relative w-full max-w-xs mx-auto">
              <input
                ref={searchInputRef}
                type="text"
                value={searchValue}
                onChange={handleDebouncedChange}
                placeholder="Search users..."
                className="mx-auto px-3 py-2 rounded-lg border border-[var(--border-100)] outline-none text-whitesmoke transition-all duration-300 w-full"
                onBlur={() => handleSearchClose(setShowSearch, setSearchValue)}
                autoFocus
                style={{ minWidth: "180px" }}
              />
              {searchValue && (
                <div className="absolute left-0 w-full border border-t-0 border-[var(--border-100)] rounded-b-xl top-[2.5rem] shadow-2xl z-50">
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
                            className={`flex items-center w-full px-4 py-3 gap-3 hover:bg-[var(--neon-color)]/80 hover:text-white transition-colors rounded-lg cursor-pointer ${idx !== searchResults.length - 1
                                ? "border-b border-[var(--border-100)]"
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
                                className="w-8 h-8 rounded-full object-cover"
                              />
                            ) : (
                              <CircleUserRound
                                size={32}
                                className="text-[var(--border-100)]"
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
          </div>
        )}
      </>
    );
  }

  // Desktop
  return (
    <div className="relative w-full max-w-xs">
      <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[var(--border-100)]" />
      <input
        ref={searchInputRef}
        type="text"
        value={searchValue}
        onChange={handleDebouncedChange}
        placeholder="Search users..."
        className="pl-10 py-2 rounded-lg border border-[var(--border-100)] outline-none text-whitesmoke transition-all duration-300 w-full"
        onBlur={() => handleSearchClose(setShowSearch, setSearchValue)}
        style={{ minWidth: "180px" }}
      />
      {searchValue && (
        <div className="absolute top-[2.5rem] left-0 w-full border border-[var(--border-100)] border-t-0 rounded-b-xl shadow-2xl z-50">
          {isSearching ? null : searchResults?.length === 0 ? (
            <div className="p-4 text-center text-whitesmoke text-sm rounded-xl">
              No users found.
            </div>
          ) : (
            <ul>
              {searchResults?.map((user: SearchedUser) => (
                <li key={user.id}>
                  <button
                    type="button"
                    className={`flex items-center w-full px-4 py-3 gap-3 hover:scale-95 scale-90 hover:text-[var(--neon-color)] transition-all rounded-lg cursor-pointer`}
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
                    <span className="font-medium text-base text-[var(--border-100)]">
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
  );
};

export default UserSearchBar;
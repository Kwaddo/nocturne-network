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

  // --- Thematic and logic upgrades start here ---
  if (isMobile) {
    return (
      <>
        {!showSearch && (
          <button
            className="cursor-pointer p-3 transition-all duration-300 text-whitesmoke hover:text-[var(--neon-color)] hover:scale-110"
            onClick={() => handleSearchClick(setShowSearch, searchInputRef)}
            aria-label="Search users"
          >
            <Search size={24} />
          </button>
        )}
        {showSearch && (
          <div className="relative w-full max-w-xs mx-auto">
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onChange={handleDebouncedChange}
              placeholder="Search users..."
              className="mx-auto px-3 py-2 rounded-lg border border-[var(--neon-color)] outline-none bg-[#001a2e] text-whitesmoke transition-all duration-300 w-full"
              onBlur={() => handleSearchClose(setShowSearch, setSearchValue)}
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
        )}
      </>
    );
  }

  // Desktop
  return (
    <>
      {showSearch ? (
        <div className="relative w-full max-w-xs">
          <input
            ref={searchInputRef}
            type="text"
            value={searchValue}
            onChange={handleDebouncedChange}
            placeholder="Search users..."
            className="mx-auto px-3 py-2 rounded-lg border border-[var(--neon-color)] outline-none bg-[#001a2e] text-whitesmoke transition-all duration-300 w-full"
            onBlur={() => handleSearchClose(setShowSearch, setSearchValue)}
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
          onClick={() => handleSearchClick(setShowSearch, searchInputRef)}
          aria-label="Search users"
        >
          <Search size={24} />
        </button>
      )}
    </>
  );
};

export default UserSearchBar;

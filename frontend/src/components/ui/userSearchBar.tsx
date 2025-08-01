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
                onChange={handleDebouncedChange}
                placeholder="Search users..."
                className="mx-auto px-3 py-2 rounded-lg border border-neonBlue outline-none bg-[#001a2e] text-whitesmoke transition-all duration-300 w-full"
                onBlur={() => handleSearchClose(setShowSearch, setSearchValue)}
                autoFocus
                style={{ minWidth: "180px" }}
              />
              {searchValue && !isSearching && (
                <div className="absolute left-0 w-full bg-[#001a2e] border border-neonBlue rounded-xl mt-2 shadow-2xl z-50">
                  {searchResults?.length === 0 ? (
                    <div className="p-4 text-center text-whitesmoke text-sm">
                      No users found.
                    </div>
                  ) : (
                    <ul>
                      {searchResults?.map((user: SearchedUser, idx) => (
                        <li key={user.id}>
                          <button
                            type="button"
                            className={`flex items-center w-full px-4 py-3 gap-3 hover:bg-neonBlue/80 hover:text-white transition-colors rounded-lg cursor-pointer ${
                              idx !== searchResults.length - 1
                                ? "border-b border-neonBlueBorder"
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
                                className="w-7 h-7 rounded-full object-cover"
                              />
                            ) : (
                              <span className="text-white w-7 h-7 rounded-full flex items-center justify-center bg-gradient-to-b from-[#003852] to-[#000F1A] text-xs font-semibold">
                                {user.username.charAt(0).toUpperCase()}
                              </span>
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
    );
  }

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
            className="mx-auto px-3 py-2 rounded-lg border border-neonBlue outline-none bg-[#001a2e] text-whitesmoke transition-all duration-300 w-full"
            onBlur={() => handleSearchClose(setShowSearch, setSearchValue)}
            autoFocus
            style={{ minWidth: "180px" }}
          />
          {searchValue && !isSearching && (
            <div className="absolute left-0 w-full bg-[#001a2e] border border-neonBlue rounded-xl mt-2 shadow-2xl z-50">
              {searchResults?.length === 0 ? (
                <div className="p-4 text-center text-whitesmoke text-sm">
                  No users found.
                </div>
              ) : (
                <ul>
                  {searchResults?.map((user: SearchedUser, idx) => (
                    <li key={user.id}>
                      <button
                        type="button"
                        className={`flex items-center w-full px-4 py-3 gap-3 hover:bg-neonBlue/80 hover:text-white transition-colors rounded-lg cursor-pointer ${
                          idx !== searchResults.length - 1
                            ? "border-b border-neonBlueBorder"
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
                            className="w-8 h-8 rounded-full object-cover border border-neonBlue"
                          />
                        ) : (
                          <CircleUserRound
                            size={32}
                            className="text-neonBlue"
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
          className="cursor-pointer p-3 transition-all duration-300 text-whitesmoke hover:text-neonBlue hover:scale-110"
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

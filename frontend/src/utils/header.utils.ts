import { ChangeEvent, RefObject } from "react";
import { SearchedUser } from "@/types/entities/profile.entity";

export const handleSearchClick = (
  setShowSearch: (val: boolean) => void,
  searchInputRef: RefObject<HTMLInputElement | null>
) => {
  setShowSearch(true);
  setTimeout(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, 150);
};

export const handleSearchClose = (
  setShowSearch: (val: boolean) => void,
  setSearchValue: (val: string) => void
) => {
  setShowSearch(false);
  setSearchValue("");
};

let lastSearchId = 0;

export const handleSearchChange = async (
  e: ChangeEvent<HTMLInputElement>,
  setSearchValue: (v: string) => void,
  setIsSearching: (v: boolean) => void,
  setSearchResults: (v: SearchedUser[]) => void,
  searchUsers: (query: string) => Promise<{ users: SearchedUser[] }>
) => {
  const value = e.target.value;
  setSearchValue(value);

  if (!value.trim()) {
    setSearchResults([]);
    return;
  }

  setIsSearching(true);
  const searchId = ++lastSearchId;
  try {
    const { users } = await searchUsers(value);
    if (searchId === lastSearchId) {
      setSearchResults(users);
    }
  } finally {
    if (searchId === lastSearchId) {
      setIsSearching(false);
    }
  }
};

export const handleUserSelect = async (
  username: string,
  setShowSearch: (val: boolean) => void,
  setSearchValue: (val: string) => void,
  navigate: (url: string) => void
) => {
  setShowSearch(false);
  setSearchValue("");
  await navigate(`/profile/${username}`);
};

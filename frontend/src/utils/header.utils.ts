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

export const handleSearchChange = async (
  e: ChangeEvent<HTMLInputElement>,
  setSearchValue: (val: string) => void,
  setIsSearching: (val: boolean) => void,
  setSearchResults: (results: SearchedUser[]) => void,
  searchUsers: (query: string) => Promise<{ users: SearchedUser[] }>
) => {
  setSearchValue(e.target.value);
  setIsSearching(true);
  if (e.target.value.trim() === "") {
    setSearchResults([]);
    setIsSearching(false);
    return;
  }
  const results = await searchUsers(e.target.value);
  setSearchResults(results.users);
  setIsSearching(false);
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

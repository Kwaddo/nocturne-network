import { useEffect, RefObject, useState } from "react";
import { Post } from "@/types/entities/posts.entity";

interface UseHomePageEffectsProps {
  scrollRef: RefObject<HTMLDivElement | null>;
  sliderRef: RefObject<HTMLDivElement | null>;
  profileBtnRef: RefObject<HTMLButtonElement | null>;
  isProfileOpen: boolean;
  hasNextPage: boolean;
  isLoadingMore: boolean;
  fetchNextPage: () => void;
  posts: Post[];
  setIsProfileOpen: (isOpen: boolean) => void;
}

export const usePostEffects = ({
  scrollRef,
  sliderRef,
  profileBtnRef,
  isProfileOpen,
  posts,
  setIsProfileOpen,
}: UseHomePageEffectsProps) => {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const stored = localStorage.getItem("theme");
    return stored === "dark" ? "dark" : "light";
  });

  // ✅ React to theme changes in localStorage instantly
  useEffect(() => {
    const updateTheme = () => {
      const stored = localStorage.getItem("theme");
      setTheme(stored === "dark" ? "dark" : "light");
    };

    window.addEventListener("storage", updateTheme);

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      window.removeEventListener("storage", updateTheme);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;

      if (
        isProfileOpen &&
        sliderRef.current &&
        !sliderRef.current.contains(target) &&
        profileBtnRef.current &&
        !profileBtnRef.current.contains(target)
      ) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isProfileOpen, sliderRef, profileBtnRef, setIsProfileOpen]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const updateEffects = () => {
      const cards = Array.from(
        container.querySelectorAll(".skew-card")
      ) as HTMLElement[];
      const containerRect = container.getBoundingClientRect();
      const centerX = containerRect.left + containerRect.width / 2;

      cards.forEach((card) => {
        const cardRect = card.getBoundingClientRect();
        const cardCenter = cardRect.left + cardRect.width / 2;
        const distance = cardCenter - centerX;
        const absDistance = Math.abs(distance);

        let transform = "";
        let brightness = theme === "dark" ? 0.3 : 0.6;

        if (absDistance < 100) {
          transform = "perspective(1000px) rotateY(0deg) translateZ(150px)";
          brightness = 1;
        } else if (distance < 0 && absDistance < 400) {
          transform = "perspective(1000px) rotateY(-30deg) translateZ(50px)";
          brightness = theme === "dark" ? 0.4 : 0.8;
        } else if (distance > 0 && absDistance < 400) {
          transform = "perspective(1000px) rotateY(30deg) translateZ(50px)";
          brightness = theme === "dark" ? 0.4 : 0.8;
        } else {
          transform = "perspective(1000px) rotateY(0deg) translateZ(-50px)";
          brightness = theme === "dark" ? 0.2 : 0.7;
        }

        card.style.transform = transform;
        card.style.filter = `brightness(${brightness})`;
        card.style.zIndex = absDistance < 100 ? "10" : "1";
      });
    };

    container.addEventListener("scroll", updateEffects);
    updateEffects();

    return () => container.removeEventListener("scroll", updateEffects);
  }, [posts, scrollRef, theme]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !posts.length) return;

    const cardWidth = 330;
    const gap = 24;
    const fullCardWidth = cardWidth + gap;

    let currentIndex = 0;

    const updateIndexFromScroll = () => {
      const scrollLeft = container.scrollLeft;
      currentIndex = Math.round(scrollLeft / fullCardWidth);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const tagName = target.tagName.toLowerCase();
      const isEditable =
        tagName === "input" ||
        tagName === "textarea" ||
        target.isContentEditable;

      if (isEditable) return;

      const direction =
        e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (direction === 0) return;

      e.preventDefault();
      updateIndexFromScroll();

      currentIndex = Math.max(
        0,
        Math.min(posts.length - 1, currentIndex + direction)
      );

      container.scrollTo({
        left: currentIndex * fullCardWidth,
        behavior: "smooth",
      });
    };

    container.setAttribute("tabindex", "0");
    container.style.outline = "none";
    container.focus();

    container.addEventListener("keydown", handleKeyDown);
    container.addEventListener("scroll", updateIndexFromScroll);

    return () => {
      container.removeEventListener("keydown", handleKeyDown);
      container.removeEventListener("scroll", updateIndexFromScroll);
    };
  }, [posts, scrollRef]);

  useEffect(() => {
    scrollRef.current?.focus();
  }, [scrollRef]);
};

export default usePostEffects;

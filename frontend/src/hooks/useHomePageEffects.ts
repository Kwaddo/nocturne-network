import { useEffect } from "react";
import { Post } from "@/types/entities/posts.entity";

interface UseHomePageEffectsProps {
    scrollRef: React.RefObject<HTMLDivElement | null>;
    sliderRef: React.RefObject<HTMLDivElement | null>;
    profileBtnRef: React.RefObject<HTMLButtonElement | null>;
    chatBtnRef: React.RefObject<HTMLButtonElement | null>;
    isProfileOpen: boolean;
    isChatOpen: boolean;
    hasNextPage: boolean;
    isLoadingMore: boolean;
    fetchNextPage: () => void;
    posts: Post[];
}

export const useHomePageEffects = ({
    scrollRef,
    sliderRef,
    profileBtnRef,
    isProfileOpen,
    isChatOpen,
    hasNextPage,
    isLoadingMore,
    fetchNextPage,
    posts,
}: UseHomePageEffectsProps) => {
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node;
            if (
                sliderRef.current &&
                !sliderRef.current.contains(target) &&
                profileBtnRef.current &&
                !profileBtnRef.current.contains(target)
            ) {
                const closeEvent = new CustomEvent("closeProfileSlider");
                window.dispatchEvent(closeEvent);
            }
        };

        if (isProfileOpen || isChatOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isProfileOpen, isChatOpen, profileBtnRef, sliderRef]);

    // Infinite scroll
    useEffect(() => {
        const container = scrollRef.current;
        if (!container) return;

        const handleScroll = () => {
            const { scrollLeft, scrollWidth, clientWidth } = container;
            if (
                scrollLeft + clientWidth >= scrollWidth - 200 &&
                hasNextPage &&
                !isLoadingMore
            ) {
                fetchNextPage();
            }
        };

        container.addEventListener("scroll", handleScroll);
        return () => container.removeEventListener("scroll", handleScroll);
    }, [hasNextPage, isLoadingMore, fetchNextPage, scrollRef]);

    // Card 3D effect
    useEffect(() => {
        const container = scrollRef.current;
        if (!container) return;

        const updateEffects = () => {
            const cards = Array.from(container.querySelectorAll(".skew-card")) as HTMLElement[];
            const containerRect = container.getBoundingClientRect();
            const centerX = containerRect.left + containerRect.width / 2;

            cards.forEach((card) => {
                const cardRect = card.getBoundingClientRect();
                const cardCenter = cardRect.left + cardRect.width / 2;
                const distance = cardCenter - centerX;
                const absDistance = Math.abs(distance);

                let transform = "";
                let brightness = 0.3;

                if (absDistance < 100) {
                    transform = "perspective(1000px) rotateY(0deg) translateZ(150px)";
                    brightness = 1;
                } else if (distance < 0 && absDistance < 400) {
                    transform = "perspective(1000px) rotateY(-30deg) translateZ(50px)";
                    brightness = 0.4;
                } else if (distance > 0 && absDistance < 400) {
                    transform = "perspective(1000px) rotateY(30deg) translateZ(50px)";
                    brightness = 0.4;
                } else {
                    transform = "perspective(1000px) rotateY(0deg) translateZ(-50px)";
                    brightness = 0.1;
                }

                card.style.transform = transform;
                card.style.filter = `brightness(${brightness})`;
                card.style.zIndex = absDistance < 100 ? "10" : "1";
            });
        };

        container.addEventListener("scroll", updateEffects);
        updateEffects();

        return () => container.removeEventListener("scroll", updateEffects);
    }, [posts, scrollRef]);

    useEffect(() => {
        const container = scrollRef.current;
        if (!container || !posts.length) return;

        const cardWidth = 330;
        const gap = 24;
        const fullCardWidth = cardWidth + gap;
        const index = { current: 0 };

        const handleKeyDown = (e: KeyboardEvent) => {
            const direction = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (direction === 0) return;

            e.preventDefault();

            index.current = Math.max(0, Math.min(posts.length - 1, index.current + direction));
            const scrollX = index.current * fullCardWidth;

            container.scrollTo({
                left: scrollX,
                behavior: "smooth",
            });
        };

        container.focus();
        container.setAttribute("tabindex", "0");
        container.style.outline = "none";

        container.addEventListener("keydown", handleKeyDown);
        return () => container.removeEventListener("keydown", handleKeyDown);
    }, [posts, scrollRef]);
    useEffect(() => {
        scrollRef.current?.focus();
    }, [scrollRef]);
};

export default useHomePageEffects;
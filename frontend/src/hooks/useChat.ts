import { useCallback, type Dispatch, type SetStateAction, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type {
  WSMessage,
  UserChatHistory,
} from "@/types/entities/websocket.entity";
import { chatClient } from "@/lib/api/clients";
import type { GetMessagesRequest } from "@/types/dto/chat.dto";
import { isDuplicateMessage } from "@/lib/utils";

export const useChat = (
  userChatHistories: Map<number, UserChatHistory>,
  setUserChatHistories: Dispatch<SetStateAction<Map<number, UserChatHistory>>>
) => {
  const { user } = useAuth();
  const loadingUsers = useRef<Set<number>>(new Set());

  const isUserTyping = useCallback(
    (userId: number, typingUsers: Set<number>): boolean => {
      return typingUsers.has(userId);
    },
    []
  );

  const getUserChatHistory = useCallback(
    (userId: number): UserChatHistory => {
      return (
        userChatHistories.get(userId) || {
          messages: [],
          currentPage: 0,
          totalPages: 0,
          hasMore: false,
          isLoading: false,
          hasInitialLoad: false,
        }
      );
    },
    [userChatHistories]
  );

  const loadMessagesForUser = useCallback(
    async (userId: number, page = 1, loadMore = false) => {
      if (!user || !userId) return;

      if (loadingUsers.current.has(userId)) {
        console.log(`Already loading messages for user ${userId}`);
        return;
      }

      const currentHistory = getUserChatHistory(userId);
      const now = Date.now();

      if (
        currentHistory.lastLoadAttempt &&
        now - currentHistory.lastLoadAttempt < 1000
      ) {
        console.log(`Debouncing load request for user ${userId}`);
        return;
      }

      if (
        currentHistory.hasInitialLoad &&
        currentHistory.messages.length === 0 &&
        !currentHistory.hasMore &&
        page === 1 &&
        !loadMore
      ) {
        console.log(`No messages available for user ${userId}, skipping load`);
        return;
      }

      loadingUsers.current.add(userId);

      setUserChatHistories((prev) => {
        const newHistories = new Map(prev);
        const history = newHistories.get(userId) || {
          messages: [],
          currentPage: 0,
          totalPages: 0,
          hasMore: false,
          isLoading: false,
          hasInitialLoad: false,
        };

        newHistories.set(userId, {
          ...history,
          isLoading: true,
          lastLoadAttempt: now,
        });
        return newHistories;
      });

      try {
        const response = (await chatClient.getAllMessages.query({
          query: {
            user_id: userId.toString(),
            page: page.toString(),
          },
        })) as { body: GetMessagesRequest; status: number };

        if (response.status === 200) {
          const apiMessages = (response.body?.messages || [])
            .filter((msg: WSMessage) => msg.type === "chat")
            .map((msg: WSMessage) => ({
              type: "chat" as const,
              from: msg.from,
              to: msg.to,
              text: msg.text,
              timestamp: new Date(msg.timestamp),
            }));

          setUserChatHistories((prev) => {
            const newHistories = new Map(prev);
            const currentHistory = newHistories.get(userId) || {
              messages: [],
              currentPage: 0,
              totalPages: 0,
              hasMore: false,
              isLoading: false,
              hasInitialLoad: false,
            };

            let updatedMessages: WSMessage[];
            if (loadMore) {
              const existingMessages = currentHistory.messages;
              const newMessages = apiMessages.filter(
                (apiMsg) =>
                  !existingMessages.some((existing) =>
                    isDuplicateMessage(existing, apiMsg)
                  )
              );
              updatedMessages = [...newMessages, ...existingMessages];
            } else {
              updatedMessages = apiMessages;
            }

            updatedMessages.sort(
              (a, b) =>
                new Date(a.timestamp).getTime() -
                new Date(b.timestamp).getTime()
            );

            const updatedHistory: UserChatHistory = {
              messages: updatedMessages,
              currentPage: response.body?.pagination?.current_page || page,
              totalPages: response.body?.pagination?.total_pages || 1,
              hasMore: response.body?.pagination?.has_next || false,
              isLoading: false,
              hasInitialLoad: true,
            };

            newHistories.set(userId, updatedHistory);
            return newHistories;
          });
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);
        setUserChatHistories((prev) => {
          const newHistories = new Map(prev);
          const currentHistory = newHistories.get(userId);
          if (currentHistory) {
            newHistories.set(userId, {
              ...currentHistory,
              isLoading: false,
              hasInitialLoad: true,
            });
          }
          return newHistories;
        });
      } finally {
        loadingUsers.current.delete(userId);
      }
    },
    [user, setUserChatHistories, getUserChatHistory]
  );

  const loadMoreMessages = useCallback(
    async (userId: number) => {
      const history = getUserChatHistory(userId);
      if (history.hasMore && !history.isLoading) {
        await loadMessagesForUser(userId, history.currentPage + 1, true);
      }
    },
    [getUserChatHistory, loadMessagesForUser]
  );

  const getMessagesForUser = useCallback(
    async (
      userId: number
    ): Promise<{
      messages: WSMessage[];
      pagination: {
        current_page: number;
        total_pages: number;
        total_messages: number;
        has_next: boolean;
      };
    }> => {
      const history = getUserChatHistory(userId);

      return {
        messages: history.messages,
        pagination: {
          current_page: history.currentPage,
          total_pages: history.totalPages,
          total_messages: history.messages.length,
          has_next: history.hasMore,
        },
      };
    },
    [getUserChatHistory]
  );

  const loadInitialMessages = useCallback(
    async (userId: number) => {
      const history = getUserChatHistory(userId);
      if (!history.hasInitialLoad && !history.isLoading) {
        await loadMessagesForUser(userId, 1, false);
      }
    },
    [getUserChatHistory, loadMessagesForUser]
  );

  return {
    isUserTyping,
    getMessagesForUser,
    getUserChatHistory,
    loadMessagesForUser,
    loadMoreMessages,
    loadInitialMessages,
  };
};

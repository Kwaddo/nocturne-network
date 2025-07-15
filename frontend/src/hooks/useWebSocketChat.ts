import { useCallback, Dispatch, SetStateAction } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { WSMessage, UserChatHistory } from "@/types/entities/websocket.entity";
import { chatClient } from "@/lib/api/clients";
import { GetMessagesRequest } from "@/types/dto/chat.dto";
import { isDuplicateMessage } from "@/lib/utils";

export const useWebSocketChat = (
  userChatHistories: Map<number, UserChatHistory>,
  setUserChatHistories: Dispatch<SetStateAction<Map<number, UserChatHistory>>>
) => {
  const { user } = useAuth();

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
        }
      );
    },
    [userChatHistories]
  );

  const loadMessagesForUser = useCallback(
    async (userId: number, page: number = 1, loadMore: boolean = false) => {
      if (!user || !userId) return;

      setUserChatHistories((prev) => {
        const newHistories = new Map(prev);
        const currentHistory = newHistories.get(userId) || {
          messages: [],
          currentPage: 0,
          totalPages: 0,
          hasMore: false,
          isLoading: false,
        };

        newHistories.set(userId, {
          ...currentHistory,
          isLoading: true,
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
            });
          }
          return newHistories;
        });
      }
    },
    [user, setUserChatHistories]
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
      userId: number,
      page: number = 1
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

      if (page === 1 && history.messages.length === 0) {
        await loadMessagesForUser(userId, 1, false);
        const updatedHistory = getUserChatHistory(userId);
        return {
          messages: updatedHistory.messages,
          pagination: {
            current_page: updatedHistory.currentPage,
            total_pages: updatedHistory.totalPages,
            total_messages: updatedHistory.messages.length,
            has_next: updatedHistory.hasMore,
          },
        };
      }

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
    [getUserChatHistory, loadMessagesForUser]
  );

  return {
    isUserTyping,
    getMessagesForUser,
    getUserChatHistory,
    loadMessagesForUser,
    loadMoreMessages,
  };
};

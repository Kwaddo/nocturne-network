import { useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { WSMessage } from "@/types/websocket";
import { chatClient } from "@/lib/api/clients";
import { GetMessagesRequest } from "@/types/dto/chat.dto";

const MESSAGE_DEDUPLICATION_THRESHOLD = 2000;

export const useWebSocketChat = (messages: WSMessage[]) => {
  const { user } = useAuth();

  const isUserTyping = useCallback(
    (userId: number, typingUsers: Set<number>): boolean => {
      return typingUsers.has(userId);
    },
    []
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
      if (!user || !userId) {
        return {
          messages: [],
          pagination: {
            current_page: 1,
            total_pages: 0,
            total_messages: 0,
            has_next: false,
          },
        };
      }

      const realtimeMessages =
        page === 1
          ? messages.filter(
              (msg) =>
                (msg.from === user.id && msg.to === userId) ||
                (msg.from === userId && msg.to === user.id)
            )
          : [];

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

          let allMessages = apiMessages;
          if (page === 1) {
            const uniqueRealtimeMessages = realtimeMessages
              .filter((msg) => msg.type === "chat")
              .filter(
                (realtimeMsg) =>
                  !apiMessages.some(
                    (apiMsg) =>
                      apiMsg.from === realtimeMsg.from &&
                      apiMsg.to === realtimeMsg.to &&
                      apiMsg.text === realtimeMsg.text &&
                      Math.abs(
                        new Date(apiMsg.timestamp).getTime() -
                          new Date(realtimeMsg.timestamp).getTime()
                      ) < MESSAGE_DEDUPLICATION_THRESHOLD
                  )
              )
              .map((msg) => ({
                type: "chat" as const,
                from: msg.from,
                to: msg.to,
                text: msg.text,
                timestamp: msg.timestamp,
              }));

            allMessages = [...apiMessages, ...uniqueRealtimeMessages].sort(
              (a, b) =>
                new Date(a.timestamp).getTime() -
                new Date(b.timestamp).getTime()
            );
          }

          return {
            messages: allMessages,
            pagination: response.body?.pagination || {
              current_page: page,
              total_pages: 1,
              total_messages: allMessages.length,
              has_next: false,
            },
          };
        } else {
          throw new Error(`Failed to fetch messages: ${response.status}`);
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);

        return {
          messages: realtimeMessages.sort(
            (a, b) =>
              new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          ),
          pagination: {
            current_page: 1,
            total_pages: 1,
            total_messages: realtimeMessages.length,
            has_next: false,
          },
        };
      }
    },
    [user, messages]
  );

  return {
    isUserTyping,
    getMessagesForUser,
  };
};

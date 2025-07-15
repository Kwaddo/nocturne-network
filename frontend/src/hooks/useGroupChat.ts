import { useCallback, Dispatch, SetStateAction } from "react";
import { UserChatHistory, WSMessage } from "@/types/entities/websocket.entity";
import { chatClient } from "@/lib/api/clients";
import { isDuplicateMessage } from "@/lib/utils";

export const useGroupChat = (
  groupChatHistories: Map<number, UserChatHistory>,
  setGroupChatHistories: Dispatch<SetStateAction<Map<number, UserChatHistory>>>
) => {
  const getGroupChatHistory = useCallback(
    (groupId: number): UserChatHistory => {
      return (
        groupChatHistories.get(groupId) || {
          messages: [],
          currentPage: 0,
          totalPages: 0,
          hasMore: false,
          isLoading: false,
          hasInitialLoad: false,
        }
      );
    },
    [groupChatHistories]
  );

  const loadGroupMessagesForChat = useCallback(
    async (groupId: number, page: number = 1, loadMore: boolean = false) => {
      setGroupChatHistories((prev) => {
        const newHistories = new Map(prev);
        const currentHistory = newHistories.get(groupId) || {
          messages: [],
          currentPage: 0,
          totalPages: 0,
          hasMore: false,
          isLoading: false,
          hasInitialLoad: false,
        };

        newHistories.set(groupId, {
          ...currentHistory,
          isLoading: true,
          hasInitialLoad: true,
        });

        return newHistories;
      });

      try {
        const response = await chatClient.getGroupChatMessages.query({
          query: {
            group_id: groupId.toString(),
            page: page.toString(),
          },
        });

        if (response.status === 200) {
          const apiMessages = (response.body?.messages || []).map(
            (msg: WSMessage) => ({
              type: "group_chat" as const,
              from: msg.from,
              to: groupId,
              text: msg.text,
              timestamp: new Date(msg.timestamp),
              username: msg.username,
              avatar: msg.avatar,
            })
          );

          setGroupChatHistories((prev) => {
            const newHistories = new Map(prev);
            const currentHistory = newHistories.get(groupId) || {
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
              hasInitialLoad: true,
            };

            newHistories.set(groupId, updatedHistory);
            return newHistories;
          });
        }
      } catch (error) {
        console.error("Failed to fetch group messages:", error);

        setGroupChatHistories((prev) => {
          const newHistories = new Map(prev);
          const currentHistory = newHistories.get(groupId);
          if (currentHistory) {
            newHistories.set(groupId, {
              ...currentHistory,
              isLoading: false,
            });
          }
          return newHistories;
        });
      }
    },
    [setGroupChatHistories]
  );

  const loadMoreGroupMessages = useCallback(
    async (groupId: number) => {
      const history = getGroupChatHistory(groupId);
      if (history.hasMore && !history.isLoading) {
        await loadGroupMessagesForChat(groupId, history.currentPage + 1, true);
      }
    },
    [getGroupChatHistory, loadGroupMessagesForChat]
  );

  return {
    getGroupChatHistory,
    loadGroupMessagesForChat,
    loadMoreGroupMessages,
  };
};

import { groupsClient } from "@/lib/api/clients";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { GroupEvent } from "@/types/entities/group.entity";
import { CreateGroupEventRequest } from "@/types/dto/group.dto";
import { getErrorMessage } from "@/lib/utils";
import { useWebSocket } from "@/contexts/WebSocketContext";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";

interface UseGroupEventsReturn {
  groupEvents: GroupEvent[];
  isLoading: boolean;
  error: string | null;
  refreshEvents: () => void;
  createGroupEvent: (data: CreateGroupEventRequest) => Promise<void>;
  deleteGroupEvent: (eventId: number) => Promise<void>;
  reactToEvent: (
    eventId: number,
    reaction: "YES" | "NO" | "IDK"
  ) => Promise<void>;
}

export const useGroupEvents = (groupId?: number): UseGroupEventsReturn => {
  const queryClient = useQueryClient();
  const { sendNotification } = useWebSocket();
  const { handleApiError, toApiError } = useApiErrorHandler();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["groupEvents", groupId],
    queryFn: async () => {
      if (!groupId) return [];
      const response = await groupsClient.getEvents.query({
        query: { group_id: groupId.toString() },
      });
      if (response.status !== 200) {
        throw new Error(
          getErrorMessage(response.body) || "Failed to fetch events"
        );
      }
      return response.body.events || [];
    },
    enabled: !!groupId,
  });

  const createEventMutation = groupsClient.createEvent.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupEvents", groupId] });
      sendNotification(
        "GROUP_EVENT",
        undefined,
        undefined,
        undefined,
        undefined,
        groupId
      );
      toast.success("Event created successfully!");
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to create event");
    },
  });

  const deleteEventMutation = groupsClient.deleteEvent.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupEvents", groupId] });
      toast.success("Event deleted successfully!");
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to delete event");
    },
  });

  const eventReactionMutation = groupsClient.reactToEvent.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupEvents", groupId] });
    },
    onError: (error) => {
      handleApiError(toApiError(error));
      toast.error(getErrorMessage(error.body) || "Failed to send reaction");
    },
  });

  return {
    groupEvents: data || [],
    isLoading,
    error: isError ? error?.message || "Failed to fetch events" : null,
    refreshEvents: refetch,
    createGroupEvent: async (data) => {
      await createEventMutation.mutateAsync({
        body: {
          group_id: data.group_id,
          title: data.title,
          description: data.description,
          time: data.time,
        },
      });
    },
    deleteGroupEvent: async (eventId) => {
      await deleteEventMutation.mutateAsync({
        query: { event_id: eventId.toString() },
        body: undefined,
      });
    },
    reactToEvent: async (eventId, reaction) => {
      await eventReactionMutation.mutateAsync({
        body: {
          group_id: groupId || 0,
          event_id: eventId,
          reaction,
        },
      });
    },
  };
};

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateEventInput, type AddAvailabilityInput } from "@shared/routes";

// ============================================
// Events Hooks
// ============================================

export function useEvent(id: string) {
  return useQuery({
    queryKey: [api.events.get.path, id],
    queryFn: async () => {
      if (!id) throw new Error("Event ID is required");
      const url = buildUrl(api.events.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) throw new Error("Event not found");
      if (!res.ok) throw new Error("Failed to fetch event");
      return api.events.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useUpdateEvent(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const url = buildUrl(api.events.update.path, { id });
      const res = await fetch(url, {
        method: api.events.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update event");
      return api.events.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.events.get.path, id] });
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const url = buildUrl(api.events.deleteEvent.path, { id });
      const res = await fetch(url, {
        method: api.events.deleteEvent.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete event");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.events.list.path] });
    },
  });
}

export function useCreateEvent() {
  return useMutation({
    mutationFn: async (data: CreateEventInput) => {
      const res = await fetch(api.events.create.path, {
        method: api.events.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.events.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create event");
      }
      return api.events.create.responses[201].parse(await res.json());
    },
  });
}

// ============================================
// Availability Hooks
// ============================================

export function useEventAvailabilities(eventId: string) {
  return useQuery({
    queryKey: [api.events.listAvailabilities.path, eventId],
    queryFn: async () => {
      if (!eventId) throw new Error("Event ID is required");
      const url = buildUrl(api.events.listAvailabilities.path, { id: eventId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch availabilities");
      return api.events.listAvailabilities.responses[200].parse(await res.json());
    },
    enabled: !!eventId,
  });
}

export function useAddAvailability(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: AddAvailabilityInput) => {
      const url = buildUrl(api.events.addAvailability.path, { id: eventId });
      const res = await fetch(url, {
        method: api.events.addAvailability.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.events.addAvailability.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to submit availability");
      }
      return api.events.addAvailability.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: [api.events.listAvailabilities.path, eventId] 
      });
    },
  });
}

export function useRemoveAvailability(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (availabilityId: number) => {
      const url = buildUrl(api.events.removeAvailability.path, { id: eventId, availabilityId });
      const res = await fetch(url, {
        method: api.events.removeAvailability.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to remove availability");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: [api.events.listAvailabilities.path, eventId] 
      });
    },
  });
}

import {
  createRoadmapSchema,
  roadmapSchema,
  roadmapTemplateSchema,
  type CreateRoadmapInput,
  type Roadmap,
} from '@skilltree/domain';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { request } from '../../shared/api/request';

const roadmapsQuery = queryOptions({
  queryKey: ['roadmaps'],
  queryFn: () => request('/roadmaps', { schema: z.array(roadmapSchema) }),
});

const templatesQuery = queryOptions({
  queryKey: ['templates'],
  queryFn: () => request('/templates', { schema: z.array(roadmapTemplateSchema) }),
  // Templates change only when a new version is released.
  staleTime: Infinity,
});

export function useRoadmaps() {
  return useQuery(roadmapsQuery);
}

export function useTemplates() {
  return useQuery(templatesQuery);
}

/** Shows a change in the library at once, then checks it against the server. */
function useChangeLibrary() {
  const queryClient = useQueryClient();
  return (change: (roadmaps: Roadmap[]) => Roadmap[]) => {
    queryClient.setQueryData(roadmapsQuery.queryKey, (roadmaps) => roadmaps && change(roadmaps));
    void queryClient.invalidateQueries(roadmapsQuery);
  };
}

export function useCreateRoadmap() {
  const changeLibrary = useChangeLibrary();
  return useMutation({
    mutationFn: (input: CreateRoadmapInput) =>
      request('/roadmaps', {
        method: 'POST',
        body: createRoadmapSchema.parse(input),
        schema: roadmapSchema,
      }),
    onSuccess: (created) => {
      changeLibrary((roadmaps) => [created, ...roadmaps]);
    },
  });
}

export function useCreateFromTemplate() {
  const changeLibrary = useChangeLibrary();
  return useMutation({
    mutationFn: (templateKey: string) =>
      request('/roadmaps/from-template', {
        method: 'POST',
        body: { templateKey },
        schema: roadmapSchema,
      }),
    onSuccess: (created) => {
      changeLibrary((roadmaps) => [created, ...roadmaps]);
    },
  });
}

export function useUpdateRoadmap(id: string) {
  const changeLibrary = useChangeLibrary();
  return useMutation({
    mutationFn: (input: CreateRoadmapInput) =>
      request(`/roadmaps/${id}`, {
        method: 'PATCH',
        body: createRoadmapSchema.parse(input),
        schema: roadmapSchema,
      }),
    onSuccess: (updated) => {
      changeLibrary((roadmaps) =>
        roadmaps.map((roadmap) => (roadmap.id === id ? updated : roadmap)),
      );
    },
  });
}

export function useDeleteRoadmap(id: string) {
  const changeLibrary = useChangeLibrary();
  return useMutation({
    mutationFn: () => request(`/roadmaps/${id}`, { method: 'DELETE', schema: z.undefined() }),
    onSuccess: () => {
      changeLibrary((roadmaps) => roadmaps.filter((roadmap) => roadmap.id !== id));
    },
  });
}

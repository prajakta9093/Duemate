/**
 * useTasks.js – TanStack Query hooks for Tasks with cross-feature cache invalidation.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { taskService } from '../services/taskService';
import { getApiError } from '../services/api';
import { invalidateTaskRelatedQueries, queryKeys } from '../utils/queryKeys';

export function useTasksList(filters = {}) {
  return useQuery({
    queryKey: queryKeys.tasks.list(filters),
    queryFn: () => taskService.listTasks(filters),
  });
}

export function useTaskDetail(taskId) {
  return useQuery({
    queryKey: queryKeys.tasks.detail(taskId),
    queryFn: () => taskService.getTask(taskId),
    enabled: !!taskId,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => taskService.createTask(payload),
    onSuccess: async (createdTask) => {
      await invalidateTaskRelatedQueries(queryClient, createdTask._id);
      toast.success('Task created');
    },
    onError: (err) => {
      const { message } = getApiError(err, 'Failed to create task');
      toast.error(message);
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => taskService.updateTask(id, data),
    onSuccess: async (updatedTask) => {
      queryClient.setQueryData(queryKeys.tasks.detail(updatedTask._id), updatedTask);
      await invalidateTaskRelatedQueries(queryClient, updatedTask._id);
    },
    onError: (err) => {
      const { message } = getApiError(err, 'Failed to update task');
      toast.error(message);
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId) => taskService.deleteTask(taskId),
    onSuccess: async (_res, taskId) => {
      queryClient.removeQueries({ queryKey: queryKeys.tasks.detail(taskId) });
      await invalidateTaskRelatedQueries(queryClient, taskId);
      toast.success('Task deleted');
    },
    onError: (err) => {
      const { message } = getApiError(err, 'Failed to delete task');
      toast.error(message);
    },
  });
}

export function useUploadTaskAttachment(taskId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file) => taskService.uploadAttachment(taskId, file),
    onSuccess: async (updatedTask) => {
      queryClient.setQueryData(queryKeys.tasks.detail(taskId), updatedTask);
      await invalidateTaskRelatedQueries(queryClient, taskId);
      toast.success('Attachment uploaded');
    },
    onError: (err) => {
      const { message } = getApiError(err, 'Failed to upload attachment');
      toast.error(message);
    },
  });
}

export function useDeleteTaskAttachment(taskId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (attachmentId) => taskService.deleteAttachment(taskId, attachmentId),
    onSuccess: async (updatedTask) => {
      queryClient.setQueryData(queryKeys.tasks.detail(taskId), updatedTask);
      await invalidateTaskRelatedQueries(queryClient, taskId);
      toast.success('Attachment removed');
    },
    onError: (err) => {
      const { message } = getApiError(err, 'Failed to remove attachment');
      toast.error(message);
    },
  });
}

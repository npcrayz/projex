'use client';
import { toast } from 'sonner';
import { useProjectQueries } from '@/hooks/useProjectQueries';
import { useParams } from 'next/navigation';
import { TaskDetailsProvider } from '../Board/TaskDetailsContext';
import { SingleTaskDetails } from './TaskDetails';

export const TaskDetailsWrapper = ({ task }: { task: ITaskWithOptions }) => {
  const { projectId } = useParams();
  const { reloadProjectTasks } = useProjectQueries(projectId as string);

  const handleTaskUpdate = async (
    _taskId: string,
    updates: Partial<ITaskWithOptions>
  ) => {
    try {
      if ('labels' in updates || 'size' in updates || 'priority' in updates) {
        await reloadProjectTasks();
      }
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error("Failed to update task")
    }
  };

  return (
    <TaskDetailsProvider onTaskUpdate={handleTaskUpdate}>
      <SingleTaskDetails task={task} />
    </TaskDetailsProvider>
  );
};
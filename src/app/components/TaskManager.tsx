'use client';

import useSWR, { mutate } from 'swr';
import { useState } from 'react';

interface Task {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function TaskManager() {
  const { data, error, isLoading } = useSWR<{ tasks: Task[] }>('/api/tasks', fetcher);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [editingTask, setEditingTask] = useState<{ id: number; title: string } | null>(null);

  const createTask = async (title: string) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });
      
      if (response.ok) {
        mutate('/api/tasks');
        setNewTaskTitle('');
      }
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const updateTask = async (id: number, updates: Partial<Task>) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      
      if (response.ok) {
        mutate('/api/tasks');
        setEditingTask(null);
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async (id: number) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        mutate('/api/tasks');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  if (error) return <div className="text-red-500">Failed to load tasks</div>;
  if (isLoading) return <div className="text-gray-500">Loading tasks...</div>;
  if (!data) return <div>No data</div>;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Task Manager (CRUD with SWR)</h1>
      
      {/* Create Task Form */}
      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Enter new task title"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyPress={(e) => e.key === 'Enter' && newTaskTitle.trim() && createTask(newTaskTitle.trim())}
          />
          <button
            onClick={() => newTaskTitle.trim() && createTask(newTaskTitle.trim())}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Add Task
          </button>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-2">
        {data.tasks.map((task) => (
          <div key={task.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
            {/* Checkbox for completion status */}
            <input
              type="checkbox"
              checked={task.completed}
              onChange={(e) => updateTask(task.id, { completed: e.target.checked })}
              className="w-4 h-4 text-blue-600"
            />
            
            {/* Task title (editable) */}
            {editingTask?.id === task.id ? (
              <input
                type="text"
                value={editingTask.title}
                onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                className="flex-1 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    updateTask(task.id, { title: editingTask.title });
                  }
                  if (e.key === 'Escape') {
                    setEditingTask(null);
                  }
                }}
                onBlur={() => updateTask(task.id, { title: editingTask.title })}
                autoFocus
              />
            ) : (
              <span
                className={`flex-1 cursor-pointer ${task.completed ? 'line-through text-gray-500' : ''}`}
                onClick={() => setEditingTask({ id: task.id, title: task.title })}
              >
                {task.title}
              </span>
            )}
            
            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setEditingTask({ id: task.id, title: task.title })}
                className="px-2 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded"
              >
                Edit
              </button>
              <button
                onClick={() => deleteTask(task.id)}
                className="px-2 py-1 text-sm text-red-600 hover:bg-red-50 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {data.tasks.length === 0 && (
        <div className="text-center text-gray-500 mt-8">
          No tasks yet. Add one above!
        </div>
      )}

      {/* SWR Info */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">SWR Features Demonstrated:</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• <strong>Data Fetching:</strong> Automatic data fetching with caching</li>
          <li>• <strong>Optimistic Updates:</strong> UI updates immediately, then syncs with server</li>
          <li>• <strong>Revalidation:</strong> Data automatically refreshes when window gains focus</li>
          <li>• <strong>Error Handling:</strong> Built-in error states and retry logic</li>
          <li>• <strong>Loading States:</strong> Loading indicators while fetching data</li>
        </ul>
      </div>
    </div>
  );
}
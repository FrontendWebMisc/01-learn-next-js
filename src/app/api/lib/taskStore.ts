export interface Task {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

let tasks: Task[] = [
  {
    id: 1,
    title: 'Learn Next.js',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: 'Build CRUD app',
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

let nextId = 3;

export const taskStore = {
  getAllTasks: () => tasks,
  
  getTask: (id: number) => tasks.find(t => t.id === id),
  
  createTask: (title: string) => {
    const newTask: Task = {
      id: nextId++,
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    tasks.push(newTask);
    return newTask;
  },
  
  updateTask: (id: number, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return null;
    
    tasks[taskIndex] = { ...tasks[taskIndex], ...updates };
    return tasks[taskIndex];
  },
  
  deleteTask: (id: number) => {
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return null;
    
    return tasks.splice(taskIndex, 1)[0];
  }
};
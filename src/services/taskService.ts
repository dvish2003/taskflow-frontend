import { API_BASE } from "./userService";

export interface Task {
  id?: string;
  title: string;
  description: string;
  status: string;
  priority?: string;
  userId?: string;
}

export const fetchTasksForUser = async (userId: string): Promise<Task[]> => {
  const res = await fetch(`${API_BASE}/tasks/user/${userId}`);
  if (!res.ok) {
    throw new Error("Failed to fetch Tasks: " + await res.text());
  }
  return res.json();
};

export const createTask = async (task: Task) => {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });
  if (!res.ok) {
    throw new Error("Create Task Failed: " + await res.text());
  }
  return res.json();
};

export const updateTask = async (id: string, task: Task) => {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });
  if (!res.ok) {
    throw new Error("Update Task Failed: " + await res.text());
  }
  return res.json();
};

export const deleteTask = async (id: string) => {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error("Delete Task Failed: " + await res.text());
  }
};

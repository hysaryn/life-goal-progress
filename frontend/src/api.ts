import { Goal, SubGoal } from './types';

const API_BASE = '/api';

export const api = {
  // Goals
  getGoals: async (): Promise<Goal[]> => {
    const response = await fetch(`${API_BASE}/goals`);
    if (!response.ok) throw new Error('Failed to fetch goals');
    return response.json();
  },

  createGoal: async (title: string, description?: string): Promise<Goal> => {
    const response = await fetch(`${API_BASE}/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description }),
    });
    if (!response.ok) throw new Error('Failed to create goal');
    return response.json();
  },

  updateGoal: async (id: string, title: string, description?: string): Promise<Goal> => {
    const response = await fetch(`${API_BASE}/goals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description }),
    });
    if (!response.ok) throw new Error('Failed to update goal');
    return response.json();
  },

  deleteGoal: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE}/goals/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete goal');
  },

  // Sub-Goals
  createSubGoal: async (goalId: string, title: string, description?: string, progress: number = 0): Promise<SubGoal> => {
    const response = await fetch(`${API_BASE}/goals/${goalId}/subgoals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, progress }),
    });
    if (!response.ok) throw new Error('Failed to create sub-goal');
    return response.json();
  },

  updateSubGoal: async (id: string, updates: Partial<SubGoal>): Promise<SubGoal> => {
    const response = await fetch(`${API_BASE}/subgoals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!response.ok) throw new Error('Failed to update sub-goal');
    return response.json();
  },

  deleteSubGoal: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE}/subgoals/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete sub-goal');
  },

  // Reorder goals
  reorderGoals: async (goalIds: string[]): Promise<void> => {
    const response = await fetch(`${API_BASE}/goals/reorder`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goalIds }),
    });
    if (!response.ok) throw new Error('Failed to reorder goals');
  },
};


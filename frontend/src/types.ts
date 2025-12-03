export interface SubGoal {
  id: string;
  title: string;
  description?: string;
  progress: number;
  goalId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  position: number;
  createdAt: string;
  updatedAt: string;
  subGoals: SubGoal[];
}


import { useState, useEffect } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Goal, SubGoal } from './types';
import { api } from './api';
import GoalCard from './components/GoalCard';
import AddGoalModal from './components/AddGoalModal';
import { Plus } from 'lucide-react';

function App() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      setLoading(true);
      const data = await api.getGoals();
      setGoals(data);
    } catch (error) {
      console.error('Failed to load goals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGoal = async (title: string, description?: string) => {
    try {
      const newGoal = await api.createGoal(title, description);
      // Optimistically add the new goal to the state instead of refetching
      setGoals((prevGoals) => [...prevGoals, newGoal]);
      setShowAddModal(false);
    } catch (error) {
      console.error('Failed to add goal:', error);
      // On error, reload to ensure consistency
      await loadGoals();
    }
  };

  const handleDeleteGoal = async (id: string) => {
    try {
      await api.deleteGoal(id);
      setGoals((prevGoals) => prevGoals.filter((g) => g.id !== id));
    } catch (error) {
      console.error('Failed to delete goal:', error);
      await loadGoals(); // Reload on error
    }
  };

  const handleUpdateGoal = async (goalId: string, updatedGoal: Goal) => {
    setGoals((prevGoals) =>
      prevGoals.map((g) => (g.id === goalId ? updatedGoal : g))
    );
  };

  const handleAddSubGoal = async (goalId: string, newSubGoal: SubGoal) => {
    setGoals((prevGoals) =>
      prevGoals.map((g) =>
        g.id === goalId
          ? { ...g, subGoals: [...g.subGoals, newSubGoal] }
          : g
      )
    );
  };

  const handleUpdateSubGoal = async (goalId: string, updatedSubGoal: SubGoal) => {
    setGoals((prevGoals) =>
      prevGoals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              subGoals: g.subGoals.map((sg) =>
                sg.id === updatedSubGoal.id ? updatedSubGoal : sg
              ),
            }
          : g
      )
    );
  };

  const handleDeleteSubGoal = async (goalId: string, subGoalId: string) => {
    setGoals((prevGoals) =>
      prevGoals.map((g) =>
        g.id === goalId
          ? { ...g, subGoals: g.subGoals.filter((sg) => sg.id !== subGoalId) }
          : g
      )
    );
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = goals.findIndex((goal) => goal.id === active.id);
      const newIndex = goals.findIndex((goal) => goal.id === over.id);

      const newGoals = [...goals];
      const [movedGoal] = newGoals.splice(oldIndex, 1);
      newGoals.splice(newIndex, 0, movedGoal);

      // Optimistically update UI
      setGoals(newGoals);

      // Update backend
      try {
        const goalIds = newGoals.map((goal) => goal.id);
        await api.reorderGoals(goalIds);
      } catch (error) {
        console.error('Failed to reorder goals:', error);
        // Revert on error
        await loadGoals();
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            人生不过三万天
          </h1>
          <p className="text-gray-600">祝你得偿所愿</p>
        </div>
        <div className="mb-8 flex justify-center">
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add Goal
          </button>
        </div>

        {goals.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-500 text-lg mb-4">No goals yet. Start by adding your first goal!</p>
            <button onClick={() => setShowAddModal(true)} className="btn-primary">
              Create Your First Goal
            </button>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={goals.map((g) => g.id)} strategy={verticalListSortingStrategy}>
              <div className="grid gap-6">
                {goals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onDelete={handleDeleteGoal}
                    onUpdateGoal={handleUpdateGoal}
                    onAddSubGoal={handleAddSubGoal}
                    onUpdateSubGoal={handleUpdateSubGoal}
                    onDeleteSubGoal={handleDeleteSubGoal}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        {showAddModal && (
          <AddGoalModal
            onClose={() => setShowAddModal(false)}
            onSave={handleAddGoal}
          />
        )}
      </div>
    </div>
  );
}

export default App;


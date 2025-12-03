import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Goal, SubGoal } from '../types';
import { api } from '../api';
import SubGoalItem from './SubGoalItem';
import AddSubGoalModal from './AddSubGoalModal';
import { Plus, Trash2, Edit2, X, Check, GripVertical } from 'lucide-react';

interface GoalCardProps {
  goal: Goal;
  onDelete: (id: string) => void;
  onUpdateGoal: (goalId: string, updatedGoal: Goal) => void;
  onAddSubGoal: (goalId: string, newSubGoal: SubGoal) => void;
  onUpdateSubGoal: (goalId: string, updatedSubGoal: SubGoal) => void;
  onDeleteSubGoal: (goalId: string, subGoalId: string) => void;
}

export default function GoalCard({ 
  goal, 
  onDelete, 
  onUpdateGoal,
  onAddSubGoal,
  onUpdateSubGoal,
  onDeleteSubGoal,
}: GoalCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(goal.title);
  const [description, setDescription] = useState(goal.description || '');
  const [showAddSubGoal, setShowAddSubGoal] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: goal.id,
    disabled: isEditing,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleUpdate = async () => {
    try {
      const updatedGoal = await api.updateGoal(goal.id, title, description);
      setIsEditing(false);
      onUpdateGoal(goal.id, updatedGoal);
    } catch (error) {
      console.error('Failed to update goal:', error);
    }
  };

  const overallProgress = goal.subGoals.length > 0
    ? Math.round(goal.subGoals.reduce((sum, sg) => sum + sg.progress, 0) / goal.subGoals.length)
    : 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="card animate-fade-in"
    >
      <div className="flex items-start gap-3 mb-4">
        {!isEditing && (
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1.5 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0 mt-1"
            title="Drag to reorder"
          >
            <GripVertical size={18} />
          </div>
        )}
        {isEditing ? (
          <div className="flex-1 mr-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field mb-2 text-xl font-bold"
              placeholder="Goal title"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field text-sm"
              placeholder="Description (optional)"
              rows={2}
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={handleUpdate}
                className="btn-primary flex items-center gap-1 text-sm px-3 py-1"
              >
                <Check size={16} />
                Save
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setTitle(goal.title);
                  setDescription(goal.description || '');
                }}
                className="btn-secondary flex items-center gap-1 text-sm px-3 py-1"
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800 mb-1">{goal.title}</h2>
            {goal.description && (
              <p className="text-gray-600 text-sm mb-3">{goal.description}</p>
            )}
            {goal.subGoals.length > 0 && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-600">Overall Progress</span>
                  <span className="text-xs font-bold text-blue-600">{overallProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
        {!isEditing && (
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit goal"
            >
              <Edit2 size={18} />
            </button>
            <button
              onClick={() => onDelete(goal.id)}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete goal"
            >
              <Trash2 size={18} />
            </button>
          </div>
        )}
      </div>

      <div className="border-t pt-4 mt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-700">Sub-Goals</h3>
          <button
            onClick={() => setShowAddSubGoal(true)}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            <Plus size={16} />
            Add Sub-Goal
          </button>
        </div>

        {goal.subGoals.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No sub-goals yet. Add one to get started!</p>
        ) : (
          <div className="space-y-3">
            {goal.subGoals.map((subGoal) => (
              <SubGoalItem
                key={subGoal.id}
                subGoal={subGoal}
                goalId={goal.id}
                onDelete={(id) => onDeleteSubGoal(goal.id, id)}
                onUpdate={(updatedSubGoal) => onUpdateSubGoal(goal.id, updatedSubGoal)}
              />
            ))}
          </div>
        )}
      </div>

      {showAddSubGoal && (
        <AddSubGoalModal
          goalId={goal.id}
          onClose={() => setShowAddSubGoal(false)}
          onSave={(newSubGoal) => {
            onAddSubGoal(goal.id, newSubGoal);
          }}
        />
      )}
    </div>
  );
}


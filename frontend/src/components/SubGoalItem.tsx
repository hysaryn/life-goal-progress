import { useState, useEffect, useRef } from 'react';
import { SubGoal } from '../types';
import { api } from '../api';
import { Trash2, Edit2, X, Check } from 'lucide-react';

interface SubGoalItemProps {
  subGoal: SubGoal;
  goalId: string;
  onDelete: (id: string) => void;
  onUpdate: (updatedSubGoal: SubGoal) => void;
}

export default function SubGoalItem({ subGoal, goalId, onDelete, onUpdate }: SubGoalItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(subGoal.title);
  const [description, setDescription] = useState(subGoal.description || '');
  const [progress, setProgress] = useState(subGoal.progress);
  const progressTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update local state when subGoal prop changes
  useEffect(() => {
    setTitle(subGoal.title);
    setDescription(subGoal.description || '');
    setProgress(subGoal.progress);
  }, [subGoal]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (progressTimeoutRef.current) {
        clearTimeout(progressTimeoutRef.current);
      }
    };
  }, []);

  const handleUpdate = async () => {
    try {
      const updatedSubGoal = await api.updateSubGoal(subGoal.id, { title, description, progress });
      setIsEditing(false);
      onUpdate(updatedSubGoal);
    } catch (error) {
      console.error('Failed to update sub-goal:', error);
    }
  };

  // Debounce progress updates to avoid too many API calls
  const handleProgressChange = (newProgress: number) => {
    setProgress(newProgress);
    
    // Clear existing timeout
    if (progressTimeoutRef.current) {
      clearTimeout(progressTimeoutRef.current);
    }
    
    // Set new timeout to update after user stops dragging (300ms delay)
    progressTimeoutRef.current = setTimeout(async () => {
      try {
        const updatedSubGoal = await api.updateSubGoal(subGoal.id, { progress: newProgress });
        onUpdate(updatedSubGoal);
      } catch (error) {
        console.error('Failed to update progress:', error);
        setProgress(subGoal.progress); // Revert on error
      }
    }, 300);
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-blue-300 transition-all duration-200 animate-slide-up">
      {isEditing ? (
        <div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-field mb-2 text-sm font-semibold"
            placeholder="Sub-goal title"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-field mb-2 text-xs"
            placeholder="Description (optional)"
            rows={2}
          />
          <div className="mb-2">
            <label className="text-xs text-gray-600 mb-1 block">Progress: {progress}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleUpdate}
              className="btn-primary flex items-center gap-1 text-xs px-3 py-1"
            >
              <Check size={14} />
              Save
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setTitle(subGoal.title);
                setDescription(subGoal.description || '');
                setProgress(subGoal.progress);
              }}
              className="btn-secondary flex items-center gap-1 text-xs px-3 py-1"
            >
              <X size={14} />
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h4 className="font-semibold text-gray-800 text-sm mb-1">{subGoal.title}</h4>
              {subGoal.description && (
                <p className="text-xs text-gray-600 mb-2">{subGoal.description}</p>
              )}
            </div>
            <div className="flex gap-1 ml-2">
              <button
                onClick={() => setIsEditing(true)}
                className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                title="Edit sub-goal"
              >
                <Edit2 size={14} />
              </button>
              <button
                onClick={() => onDelete(subGoal.id)}
                className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Delete sub-goal"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-600">Progress</span>
              <span className="text-xs font-bold text-blue-600">{progress}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => handleProgressChange(Number(e.target.value))}
              className="progress-slider"
              style={{
                background: `linear-gradient(to right, rgb(96 165 250) 0%, rgb(59 130 246) ${progress}%, rgb(229 231 235) ${progress}%, rgb(229 231 235) 100%)`
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}


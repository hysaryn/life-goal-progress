import { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';

import { SubGoal } from '../types';

interface AddSubGoalModalProps {
  goalId: string;
  onClose: () => void;
  onSave: (newSubGoal: SubGoal) => void;
}

export default function AddSubGoalModal({ goalId, onClose, onSave }: AddSubGoalModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [progress, setProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isClosedRef = useRef(false);

  // Reset closed flag when modal opens
  useEffect(() => {
    isClosedRef.current = false;
    setIsSubmitting(false);
    setTitle('');
    setDescription('');
    setProgress(0);
    console.log('AddSubGoalModal: Modal opened/reset', { goalId });
  }, [goalId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Strict validation - don't submit if title is empty or already submitting
    const trimmedTitle = title.trim();
    
    // Log for debugging
    console.log('AddSubGoalModal handleSubmit called', {
      title: trimmedTitle,
      isSubmitting,
      isClosed: isClosedRef.current,
      goalId
    });
    
    // Block empty titles, "test" titles (likely accidental), or if already submitting
    if (!trimmedTitle || trimmedTitle.toLowerCase() === 'test' || isSubmitting || isClosedRef.current) {
      console.log('AddSubGoalModal: Submission blocked', {
        hasTitle: !!trimmedTitle,
        isTest: trimmedTitle.toLowerCase() === 'test',
        isSubmitting,
        isClosed: isClosedRef.current
      });
      if (trimmedTitle.toLowerCase() === 'test') {
        alert('Please enter a meaningful sub-goal title, not "test"');
      }
      return;
    }
    
    setIsSubmitting(true);
    isClosedRef.current = false; // Reset for this submission
    
    // Close modal immediately for better UX
    const titleValue = trimmedTitle;
    const descValue = description.trim() || undefined;
    const progressValue = progress;
    
    console.log('AddSubGoalModal: Creating sub-goal', { titleValue, goalId });
    
    // Reset form and close modal immediately
    setTitle('');
    setDescription('');
    setProgress(0);
    onClose();
    
    // Create sub-goal in background
    try {
      const { api } = await import('../api');
      const newSubGoal = await api.createSubGoal(goalId, titleValue, descValue, progressValue);
      console.log('AddSubGoalModal: Sub-goal created', newSubGoal);
      // Only call onSave if modal wasn't closed/cancelled before API call completes
      if (!isClosedRef.current) {
        onSave(newSubGoal);
      } else {
        console.log('AddSubGoalModal: Modal was closed, not calling onSave');
      }
    } catch (error) {
      console.error('Failed to create sub-goal:', error);
      // Could show an error toast here if needed
      // For now, we'll just log it since the modal is already closed
    } finally {
      setIsSubmitting(false);
    }
  };

  // Prevent Enter key from submitting if form is not valid
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (!title.trim() || isSubmitting)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4 animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Add New Sub-Goal</h2>
          <button
            onClick={() => {
              isClosedRef.current = true;
              onClose();
            }}
            disabled={isSubmitting}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X size={20} />
          </button>
        </div>

        <form 
          onSubmit={handleSubmit} 
          onKeyDown={(e) => {
            // Prevent any form submission via keyboard except explicit button click
            if (e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          autoComplete="off"
          noValidate
        >
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sub-Goal Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                // Completely prevent Enter key from doing anything
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                  return false;
                }
              }}
              className="input-field"
              placeholder="e.g., Complete beginner course"
              required
              autoFocus={false}
              autoComplete="off"
              data-lpignore="true"
              data-form-type="other"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field"
              placeholder="Add a description..."
              rows={2}
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Initial Progress: {progress}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => {
                isClosedRef.current = true;
                onClose();
              }}
              disabled={isSubmitting}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                // Only submit if title is not empty, not "test", and not already submitting
                const trimmedTitle = title.trim();
                if (trimmedTitle && 
                    trimmedTitle.toLowerCase() !== 'test' && 
                    !isSubmitting && 
                    !isClosedRef.current) {
                  // Manually trigger form submission
                  handleSubmit(new Event('submit') as any);
                } else if (trimmedTitle.toLowerCase() === 'test') {
                  alert('Please enter a meaningful sub-goal title, not "test"');
                }
              }}
              className="btn-primary"
              disabled={isSubmitting || !title.trim() || title.trim().toLowerCase() === 'test'}
            >
              {isSubmitting ? 'Creating...' : 'Create Sub-Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


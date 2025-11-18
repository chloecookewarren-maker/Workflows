import React, { useState, useRef, useEffect } from 'react';
import { EllipsisVertical, Trash2 } from 'lucide-react';

interface WorkflowRowMenuProps {
  workflowId: string;
  workflowName: string;
  onDelete: (workflowId: string) => void;
}

export function WorkflowRowMenu({ workflowId, workflowName, onDelete }: WorkflowRowMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<'bottom' | 'top'>('bottom');
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Calculate dropdown position based on viewport
  const calculateDropdownPosition = () => {
    if (!buttonRef.current) return;
    
    const buttonRect = buttonRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - buttonRect.bottom;
    const spaceAbove = buttonRect.top;
    
    // If there's less than 120px below, position above
    if (spaceBelow < 120 && spaceAbove > 120) {
      setDropdownPosition('top');
    } else {
      setDropdownPosition('bottom');
    }
  };

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      calculateDropdownPosition();
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleDeleteClick = () => {
    setIsOpen(false);
    setShowConfirmDialog(true);
  };

  const handleConfirmDelete = () => {
    onDelete(workflowId);
    setShowConfirmDialog(false);
  };

  const handleCancelDelete = () => {
    setShowConfirmDialog(false);
  };

  return (
    <>
      <div 
        className="relative" 
        ref={menuRef}
        onClick={(e) => {
          // Prevent any click propagation from this container
          e.stopPropagation();
          e.preventDefault();
        }}
        onMouseDown={(e) => {
          // Also prevent mousedown propagation
          e.stopPropagation();
        }}
      >
        <button
          ref={buttonRef}
          className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            setIsOpen(!isOpen);
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
        >
          <EllipsisVertical className="w-4 h-4 text-cognite-text-medium" />
        </button>

        {isOpen && (
          <div 
            className={`absolute right-0 z-[100] bg-white border border-gray-200 rounded-md shadow-lg min-w-[120px] ${
              dropdownPosition === 'top' ? 'bottom-8' : 'top-8'
            }`}
            style={{
              // Ensure the dropdown is always visible
              position: 'fixed',
              zIndex: 9999,
            }}
            ref={(el) => {
              if (el && buttonRef.current) {
                const buttonRect = buttonRef.current.getBoundingClientRect();
                el.style.left = `${buttonRect.right - 120}px`;
                if (dropdownPosition === 'top') {
                  el.style.top = `${buttonRect.top - el.offsetHeight - 4}px`;
                } else {
                  el.style.top = `${buttonRect.bottom + 4}px`;
                }
              }
            }}
          >
            <div className="py-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  handleDeleteClick();
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Delete Workflow
            </h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete "{workflowName}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

import React, { useRef, useEffect } from 'react';
import { X } from 'lucide-react';

interface TaskMenuPopupProps {
  onClose: () => void;
  onSelect: (taskType: string) => void;
  position: { x: number; y: number };
}

const taskMenuItems = [
  {
    id: 'trigger',
    name: 'Trigger',
    description: 'Set up workflow triggers',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" clipRule="evenodd" d="M9.39174 1.99995C9.39174 1.68593 9.18957 1.4076 8.89094 1.31049C8.5923 1.21338 8.2651 1.31956 8.0804 1.57353L2.74707 8.90686C2.58668 9.1274 2.5636 9.41928 2.68734 9.66227C2.81108 9.90527 3.06071 10.0583 3.3334 10.0583H6.6084V14C6.6084 14.314 6.81057 14.5923 7.1092 14.6894C7.40783 14.7865 7.73503 14.6803 7.91974 14.4264L13.2531 7.09304C13.4135 6.87251 13.4365 6.58063 13.3128 6.33763C13.1891 6.09463 12.9394 5.94162 12.6667 5.94162H9.39174V1.99995Z" fill="#FBBF24"/>
      </svg>
    )
  },
  {
    id: 'data-input-output',
    name: 'Data input/output',
    description: 'Configure data connections',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="7.66683" cy="5.00033" rx="4.33333" ry="4.33333" fill="#6AD7D6"/>
        <ellipse opacity="0.8" cx="10.9998" cy="8.33333" rx="4.33333" ry="4.33333" fill="#6AD7D6"/>
        <ellipse cx="7.66683" cy="11.0003" rx="4.33333" ry="4.33333" fill="#6AD7D6"/>
        <ellipse opacity="0.8" cx="4.99984" cy="8.33333" rx="4.33333" ry="4.33333" fill="#6AD7D6"/>
      </svg>
    )
  },
  {
    id: 'review-card',
    name: 'Review card',
    description: 'Add review and approval steps',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M13.0213 12.283C12.6721 12.9298 11.9963 13.333 11.2613 13.333L6.34499 13.333C4.75955 13.333 3.80444 11.5764 4.66636 10.2457L5.41691 9.08697C5.84541 8.42543 5.84541 7.57392 5.41691 6.91238L4.66636 5.75364C3.80445 4.42296 4.75955 2.66634 6.34499 2.66634L11.2613 2.66634C11.9963 2.66634 12.6721 3.06953 13.0213 3.71636L14.8205 7.04969C15.1406 7.64258 15.1406 8.35677 14.8205 8.94966L13.0213 12.283Z" fill="#A78BFA"/>
        <path opacity="0.8" d="M9.16306 12.2436C8.82112 12.9123 8.1334 13.333 7.38237 13.333L2.90704 13.333C1.34354 13.333 0.384656 11.6196 1.20239 10.287L1.96408 9.04571C2.35789 8.40395 2.35789 7.5954 1.96408 6.95364L1.2024 5.71238C0.384658 4.37977 1.34354 2.66634 2.90704 2.66634L7.38237 2.66634C8.1334 2.66634 8.82112 3.08709 9.16306 3.75576L10.8676 7.0891C11.16 7.66093 11.16 8.33842 10.8676 8.91025L9.16306 12.2436Z" fill="#D4BBFF"/>
      </svg>
    )
  }
];

const DragHandle = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5.5 11.5C6.32843 11.5 7 12.1716 7 13C7 13.8284 6.32843 14.5 5.5 14.5C4.67157 14.5 4 13.8284 4 13C4 12.1716 4.67157 11.5 5.5 11.5Z" fill="white" fillOpacity="0.7"/>
    <path d="M5.5 6.5C6.32843 6.5 7 7.17157 7 8C7 8.82843 6.32843 9.5 5.5 9.5C4.67157 9.5 4 8.82843 4 8C4 7.17157 4.67157 6.5 5.5 6.5Z" fill="white" fillOpacity="0.7"/>
    <path d="M5.5 1.5C6.32843 1.5 7 2.17157 7 3C7 3.82843 6.32843 4.5 5.5 4.5C4.67157 4.5 4 3.82843 4 3C4 2.17157 4.67157 1.5 5.5 1.5Z" fill="white" fillOpacity="0.7"/>
    <path d="M10.5 11.5C11.3284 11.5 12 12.1716 12 13C12 13.8284 11.3284 14.5 10.5 14.5C9.67157 14.5 9 13.8284 9 13C9 12.1716 9.67157 11.5 10.5 11.5Z" fill="white" fillOpacity="0.7"/>
    <path d="M10.5 6.5C11.3284 6.5 12 7.17157 12 8C12 8.82843 11.3284 9.5 10.5 9.5C9.67157 9.5 9 8.82843 9 8C9 7.17157 9.67157 6.5 10.5 6.5Z" fill="white" fillOpacity="0.7"/>
    <path d="M10.5 1.5C11.3284 1.5 12 2.17157 12 3C12 3.82843 11.3284 4.5 10.5 4.5C9.67157 4.5 9 3.82843 9 3C9 2.17157 9.67157 1.5 10.5 1.5Z" fill="white" fillOpacity="0.7"/>
  </svg>
);

export default function TaskMenuPopup({ onClose, onSelect, position }: TaskMenuPopupProps) {
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const handleCardClick = (taskType: string) => {
    onSelect(taskType);
    onClose();
  };

  return (
    <div
      ref={popupRef}
      className="fixed z-50 w-[349px] bg-[#18191F] rounded-md border-2 border-[#535F7F]/16 shadow-lg max-h-[390px] flex flex-col"
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -100%)',
        marginTop: '-16px'
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-3">
        <div className="w-6 h-6 bg-[#2A2B32] rounded-md flex items-center justify-center">
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M9.39174 1.99995C9.39174 1.68593 9.18957 1.4076 8.89094 1.31049C8.5923 1.21338 8.2651 1.31956 8.0804 1.57353L2.74707 8.90686C2.58668 9.1274 2.5636 9.41928 2.68734 9.66227C2.81108 9.90527 3.06071 10.0583 3.3334 10.0583H6.6084V14C6.6084 14.314 6.81057 14.5923 7.1092 14.6894C7.40783 14.7865 7.73503 14.6803 7.91974 14.4264L13.2531 7.09304C13.4135 6.87251 13.4365 6.58063 13.3128 6.33763C13.1891 6.09463 12.9394 5.94162 12.6667 5.94162H9.39174V1.99995Z" fill="#3C5FFB"/>
          </svg>
        </div>
        <span className="text-xs font-bold text-white/90 uppercase tracking-wide flex-1">
          Quick actions
        </span>
        <button
          onClick={onClose}
          className="w-4 h-4 flex items-center justify-center hover:bg-white/10 rounded transition-colors"
        >
          <X className="w-4 h-4 text-white/90" />
        </button>
      </div>

      {/* Task Cards */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-3 min-h-0">
        {taskMenuItems.map((task) => (
          <div
            key={task.id}
            className="flex items-center gap-[18px] p-2 bg-[#2A2B32] rounded-lg cursor-pointer hover:bg-[#323340] hover:shadow-sm transition-all border border-[#3A3B47]"
            onClick={() => handleCardClick(task.id)}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/reactflow', `quick-action-${task.id}`);
              e.dataTransfer.effectAllowed = 'move';
            }}
          >
            <div className="w-[38px] h-[38px] rounded-md flex items-center justify-center flex-shrink-0 bg-[#3A3B47] border border-[#4A4B57]">
              {task.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-medium text-white/90 truncate leading-[18px] -tracking-[0.039px]">
                {task.name}
              </div>
              <div className="text-[13px] text-white/55 truncate leading-[18px] -tracking-[0.039px]">
                {task.description}
              </div>
            </div>
            <DragHandle />
          </div>
        ))}
      </div>
    </div>
  );
}

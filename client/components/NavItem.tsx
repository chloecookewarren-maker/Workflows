import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface NavItemProps {
  to?: string;
  icon: React.ReactNode;
  label: string;
  isCollapsed: boolean;
  accentColor: string;
  isSelected?: boolean;
  onClick?: () => void;
}

export const NavItem: React.FC<NavItemProps> = ({
  to,
  icon,
  label,
  isCollapsed,
  accentColor,
  isSelected = false,
  onClick
}) => {
  const location = useLocation();
  const isActive = isSelected || (to && location.pathname.startsWith(to));

  const content = (
    <>
      {/* Selection indicator bar */}
      {!isCollapsed && isActive && (
        <div 
          className="w-1 h-full rounded-r absolute left-0" 
          style={{ backgroundColor: accentColor }}
        />
      )}
      
      {/* Icon and text container */}
      <div className={`flex items-center ${isCollapsed ? '' : 'gap-3'} w-full`}>
        {/* Icon */}
        <div className="flex-shrink-0">
          {React.cloneElement(icon as React.ReactElement, {
            className: `w-4 h-4 ${isActive ? '' : 'opacity-70'}`,
            style: isActive ? { color: accentColor } : undefined
          })}
        </div>
        
        {/* Label */}
        {!isCollapsed && (
          <span 
            className="text-sm truncate"
            style={{ 
              color: isActive ? accentColor : undefined 
            }}
          >
            {label}
          </span>
        )}
      </div>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick}
        className={`relative flex items-center h-9 ${
          isCollapsed ? 'px-4 justify-center' : 'pr-5'
        } hover:bg-white/6 rounded transition-colors ${
          isActive ? 'bg-white/10' : ''
        }`}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`relative flex items-center w-full h-9 ${
        isCollapsed ? 'px-4 justify-center' : 'px-5'
      } hover:bg-white/6 rounded transition-colors ${
        isActive ? 'bg-white/10' : ''
      }`}
    >
      {content}
    </button>
  );
};
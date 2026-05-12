import React from 'react';

export const MessageSkeleton: React.FC = () => {
  return (
    <div className="space-y-4 p-4">
      {[1, 2, 3, 4, 5].map((index) => (
        <div
          key={index}
          className={`flex ${index % 2 === 0 ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-xs ${
              index % 2 === 0 ? 'bg-primary-100' : 'bg-slate-200'
            } rounded-lg p-3 animate-pulse`}
          >
            <div className="h-3 bg-slate-300 rounded w-32 mb-2"></div>
            <div className="h-3 bg-slate-300 rounded w-24"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

import React from 'react';
import { Package } from 'lucide-react';

const Loading = ({ message = 'Loading...', size = 'default' }) => {
  const sizeClasses = {
    small: 'h-4 w-4',
    default: 'h-8 w-8',
    large: 'h-12 w-12'
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="relative">
        <Package className={`${sizeClasses[size]} text-blue-500 animate-bounce`} />
        <div className="absolute inset-0 animate-ping">
          <Package className={`${sizeClasses[size]} text-blue-300 opacity-75`} />
        </div>
      </div>
      <p className="mt-4 text-gray-600 text-sm font-medium">{message}</p>
    </div>
  );
};

export default Loading;
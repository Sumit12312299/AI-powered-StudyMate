import React from 'react';

const Loader = ({ fullPage = false, message = 'Loading StudyMate...' }) => {
  const loaderContent = (
    <div className="flex flex-col items-center justify-center p-6 text-center">
      {/* Premium glowing spinning animation */}
      <div className="relative w-16 h-16">
        <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-blue-500/20"></div>
        <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-t-blue-500 border-r-blue-500 animate-spin"></div>
        <div className="absolute top-2 left-2 w-12 h-12 rounded-full border-4 border-t-purple-500 border-l-purple-500 animate-spin duration-75"></div>
      </div>
      <p className="mt-4 text-sm font-medium text-slate-400 animate-pulse">{message}</p>
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-[#0B0F19] flex items-center justify-center z-50">
        {loaderContent}
      </div>
    );
  }

  return loaderContent;
};

export default Loader;

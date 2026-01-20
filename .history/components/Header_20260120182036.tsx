
import React from 'react';
import { BookOpen, GraduationCap } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg">
            <GraduationCap className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 leading-none">تساؤل</h1>
            <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider">Smart Quiz AI</p>
          </div>
        </div>
        
        {/* <nav className="hidden md:flex items-center gap-6">
          <a href="#" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">عن التطبيق</a>
          <a href="#" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">كيف يعمل؟</a>
          <button className="bg-gray-900 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-800 transition-all">
            ابدأ الآن
          </button>
        </nav> */}
      </div>
    </header>
  );
};

export default Header;

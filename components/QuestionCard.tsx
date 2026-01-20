
import React, { useState } from 'react';
import { Question } from '../types';
import { Copy, CheckCircle2, Circle, AlertCircle } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  index: number;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, index }) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    const optionsText = question.options.map((opt, i) => `${String.fromCharCode(65 + i)}) ${opt}`).join('\n');
    const text = `السؤال ${index + 1}: ${question.question}\n${optionsText}\nالإجابة الصحيحة: ${question.options[question.correctAnswer]}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOptionClick = (idx: number) => {
    if (showResult) return;
    setSelectedOption(idx);
    setShowResult(true);
  };

  const optionLabels = ['أ', 'ب', 'ج', 'د'];

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm transition-all hover:border-blue-200 print:shadow-none print:border-gray-300">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-900 text-white font-bold text-sm">
            {index + 1}
          </span>
          <div className="flex gap-2 no-print">
            {question.pageNumber && (
              <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-1 rounded font-bold">
                ص {question.pageNumber}
              </span>
            )}
            <button 
              onClick={copyToClipboard}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <h3 className="text-lg font-bold text-gray-900 leading-relaxed mb-6">
          {question.question}
        </h3>

        <div className="space-y-3">
          {question.options.map((option, idx) => {
            let stateStyle = "border-gray-100 bg-gray-50/50 text-gray-700 hover:bg-gray-100 hover:border-gray-200";
            
            if (showResult) {
              if (idx === question.correctAnswer) {
                stateStyle = "border-emerald-500 bg-emerald-50 text-emerald-700 font-bold ring-2 ring-emerald-100";
              } else if (idx === selectedOption) {
                stateStyle = "border-red-400 bg-red-50 text-red-700 font-bold";
              } else {
                stateStyle = "border-gray-100 bg-white text-gray-400 opacity-60";
              }
            }

            return (
              <button
                key={idx}
                disabled={showResult}
                onClick={() => handleOptionClick(idx)}
                className={`w-full text-right p-4 rounded-xl border-2 flex items-center gap-4 transition-all duration-200 ${stateStyle}`}
              >
                <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                    showResult && idx === question.correctAnswer 
                    ? 'bg-emerald-500 border-emerald-500 text-white' 
                    : showResult && idx === selectedOption 
                    ? 'bg-red-500 border-red-500 text-white'
                    : 'bg-white border-current'
                }`}>
                  {optionLabels[idx]}
                </span>
                <span className="flex-grow">{option}</span>
                {showResult && idx === question.correctAnswer && <CheckCircle2 className="w-5 h-5 text-emerald-600 ml-2" />}
                {showResult && idx === selectedOption && idx !== question.correctAnswer && <AlertCircle className="w-5 h-5 text-red-500 ml-2" />}
              </button>
            );
          })}
        </div>

        {showResult && (
          <div className="mt-6 p-4 bg-blue-50 border-r-4 border-blue-500 rounded-lg animate-in fade-in slide-in-from-top-2 duration-300">
            <h4 className="text-sm font-black text-blue-900 mb-1">شرح الإجابة:</h4>
            <p className="text-sm text-blue-800 leading-relaxed">
              {question.explanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionCard;

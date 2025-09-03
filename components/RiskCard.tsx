
import React, { useState } from 'react';
import { Risk, RiskType, PriorityLevel } from '../types';

interface RiskCardProps {
  risk: Risk;
}

const CopyIcon: React.FC<{className: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const CheckIcon: React.FC<{className: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);


const getPriorityClasses = (level: PriorityLevel) => {
  switch (level) {
    case PriorityLevel.HIGH:
      return 'bg-red-100 text-red-800 border-red-200';
    case PriorityLevel.MEDIUM:
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case PriorityLevel.LOW:
      return 'bg-green-100 text-green-800 border-green-200';
  }
};

const getRiskTypeClasses = (type: RiskType) => {
  switch (type) {
    case RiskType.LEGAL:
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case RiskType.COMMERCIAL:
      return 'bg-purple-100 text-purple-800 border-purple-200';
  }
};

const RiskCard: React.FC<RiskCardProps> = ({ risk }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(risk.suggestion);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getRiskTypeClasses(risk.riskType)}`}>
          {risk.riskType}
        </span>
        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getPriorityClasses(risk.priority)}`}>
          ƯU TIÊN: {risk.priority}
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="font-semibold text-slate-600 text-sm mb-1">Điều khoản Gốc</h4>
          <blockquote className="border-l-4 border-slate-300 pl-4 py-2 bg-slate-100 text-slate-700 text-sm italic">
            "{risk.originalClause}"
          </blockquote>
        </div>

        <div>
          <h4 className="font-semibold text-slate-600 text-sm mb-1">Giải thích Vấn đề</h4>
          <p className="text-slate-800 text-sm">{risk.explanation}</p>
        </div>

        {risk.referenceLink && (
            <div>
                <h4 className="font-semibold text-slate-600 text-sm mb-1">Dẫn chứng</h4>
                <a
                href={risk.referenceLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-800 hover:underline transition-colors group"
                >
                <span>Xem điều khoản pháp lý liên quan</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 transform transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                </a>
            </div>
        )}

        <div>
          <h4 className="font-semibold text-slate-600 text-sm mb-1">Gợi ý Sửa đổi</h4>
          <div className="relative">
            <pre className="text-sm bg-indigo-50 text-indigo-900 p-4 rounded-md whitespace-pre-wrap font-mono">{risk.suggestion}</pre>
            <button
              onClick={handleCopy}
              className={`absolute top-2 right-2 p-2 rounded-md transition-colors duration-200 ${
                  copied ? 'bg-green-600 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              }`}
              title={copied ? "Đã sao chép!" : "Sao chép"}
            >
              {copied ? <CheckIcon className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskCard;
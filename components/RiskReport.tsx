import React, { useRef } from 'react';
// FIX: Import html2canvas and jspdf to resolve 'Cannot find name 'html2canvas'' error and to use modern module imports instead of relying on global window objects.
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { RiskReportData, PriorityLevel, RiskType } from '../types';
import RiskCard from './RiskCard';

interface RiskReportProps {
  data: RiskReportData;
  onReset: () => void;
}

const getRiskColorClasses = (color: 'Green' | 'Yellow' | 'Red') => {
  switch (color) {
    case 'Green':
      return 'bg-green-100 text-green-800';
    case 'Yellow':
      return 'bg-yellow-100 text-yellow-800';
    case 'Red':
      return 'bg-red-100 text-red-800';
  }
};

const RiskReport: React.FC<RiskReportProps> = ({ data, onReset }) => {
  const reportRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    const reportElement = reportRef.current;
    if (reportElement) {
      const canvas = await html2canvas(reportElement, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save("BaoCaoRuiRoHopDong.pdf");
    }
  };

  return (
    <div className="w-full">
        <div ref={reportRef} className="bg-white rounded-xl shadow-md p-6 sm:p-8">
            {/* Summary Section */}
            <div className="border-b border-slate-200 pb-6 mb-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Báo cáo Tóm tắt</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col items-center justify-center p-6 rounded-lg bg-slate-100">
                    <p className="text-sm font-medium text-slate-600 mb-2">Điểm Rủi ro Tổng quan</p>
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl font-bold ${getRiskColorClasses(data.riskColor)}`}>
                    {data.overallRiskScore}
                    </div>
                </div>
                <div className="md:col-span-2 bg-slate-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-slate-800 mb-3">Các vấn đề nghiêm trọng nhất</h3>
                    <ul className="space-y-2 list-disc list-inside text-slate-700">
                    {data.summary.map((item, index) => (
                        <li key={index}>{item}</li>
                    ))}
                    </ul>
                </div>
                </div>
            </div>

            {/* Detailed Analysis Section */}
            <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Phân tích Chi tiết</h2>
                <div className="space-y-6">
                {data.risks.map((risk, index) => (
                    <RiskCard key={index} risk={risk} />
                ))}
                </div>
            </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
            onClick={handleDownload}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Tải về Báo cáo (.PDF)
            </button>
            <button
            onClick={onReset}
            className="w-full sm:w-auto px-6 py-3 bg-white text-slate-700 font-semibold rounded-lg border border-slate-300 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400"
            >
            Phân tích hợp đồng khác
            </button>
        </div>
    </div>
  );
};

export default RiskReport;

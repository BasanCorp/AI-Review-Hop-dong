import React, { useState, useEffect } from 'react';

interface AnalysisProgressProps {
  fileName: string;
}

const statuses = [
    { percent: 10, message: 'Đang khởi tạo phiên phân tích...' },
    { percent: 25, message: 'Đang đọc và trích xuất nội dung file...' },
    { percent: 50, message: 'AI đang rà soát các điều khoản...' },
    { percent: 75, message: 'Xác định và phân loại các rủi ro tiềm ẩn...' },
    { percent: 90, message: 'Đang tổng hợp và tạo báo cáo cuối cùng...' },
    { percent: 99, message: 'Sắp xong rồi...' },
];

const ProgressCircle: React.FC<{ progress: number; size?: number; strokeWidth?: number }> = ({ progress, size = 80, strokeWidth = 8 }) => {
    const center = size / 2;
    const radius = center - strokeWidth / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    return (
        <svg width={size} height={size} className="-rotate-90">
            <circle
                className="text-slate-200"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                fill="transparent"
                r={radius}
                cx={center}
                cy={center}
            />
            <circle
                className="text-indigo-600 transition-all duration-500 ease-in-out"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                fill="transparent"
                r={radius}
                cx={center}
                cy={center}
            />
        </svg>
    );
};


const AnalysisProgress: React.FC<AnalysisProgressProps> = ({ fileName }) => {
    const [currentStatusIndex, setCurrentStatusIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentStatusIndex(prevIndex => {
                if (prevIndex < statuses.length - 1) {
                    return prevIndex + 1;
                }
                clearInterval(interval);
                return prevIndex;
            });
        }, 2500); // Change status every 2.5 seconds

        return () => clearInterval(interval);
    }, []);

    const { percent, message } = statuses[currentStatusIndex];

    return (
        <div className="bg-white rounded-xl shadow-md p-6 sm:p-10 text-center">
            <div className="flex flex-col items-center justify-center">
                <div className="relative w-20 h-20">
                    <ProgressCircle progress={percent} size={80} strokeWidth={8} />
                    <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-indigo-600">
                        {percent}%
                    </span>
                </div>
                <h2 className="mt-6 text-xl font-semibold text-slate-800">{message}</h2>
                <p className="mt-2 text-slate-500 h-5">Quá trình này có thể mất vài phút. Vui lòng không đóng cửa sổ này.</p>
                <div className="mt-6 w-full bg-slate-100 rounded-full p-2 max-w-sm">
                    <p className="text-sm text-slate-600 truncate">
                        <span className="font-medium">Tên file:</span> {fileName}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AnalysisProgress;
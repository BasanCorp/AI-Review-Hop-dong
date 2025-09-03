import { GoogleGenAI, Type } from "@google/genai";
import { RiskReportData, RiskType, PriorityLevel } from '../types';

// Khai báo các biến toàn cục từ thư viện được tải qua CDN để TypeScript không báo lỗi
declare global {
  interface Window {
    pdfjsLib: any;
    mammoth: any;
  }
}

// Định nghĩa cấu trúc JSON mà Gemini API phải tuân theo khi trả về kết quả.
const responseSchema = {
    type: Type.OBJECT,
    properties: {
        overallRiskScore: { type: Type.NUMBER, description: "Điểm rủi ro từ 0 đến 100, 100 là rủi ro cao nhất." },
        riskColor: { type: Type.STRING, description: "Màu sắc dựa trên điểm số: 0-30 là Green, 31-69 là Yellow, 70-100 là Red.", enum: ["Green", "Yellow", "Red"] },
        summary: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Một mảng gồm 3-4 câu tóm tắt những rủi ro nghiêm trọng nhất."
        },
        risks: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    originalClause: { type: Type.STRING, description: "Trích dẫn chính xác điều khoản rủi ro từ văn bản hợp đồng." },
                    riskType: { type: Type.STRING, enum: [RiskType.LEGAL, RiskType.COMMERCIAL] },
                    explanation: { type: Type.STRING, description: "Giải thích ngắn gọn, dễ hiểu về lý do tại sao đây là một rủi ro." },
                    suggestion: { type: Type.STRING, description: "Gợi ý sửa đổi điều khoản một cách hợp pháp và chặt chẽ, kèm theo căn cứ pháp lý cụ thể (số điều, tên luật)." },
                    priority: { type: Type.STRING, enum: [PriorityLevel.HIGH, PriorityLevel.MEDIUM, PriorityLevel.LOW] },
                    referenceLink: { type: Type.STRING, description: "YÊU CẦU NGHIÊM NGẶT NHẤT: Bắt buộc phải là một URL chính xác, hợp lệ, và đang hoạt động, trỏ trực tiếp đến văn bản của điều luật được trích dẫn trong 'suggestion'. Phải thực hiện tìm kiếm trên các nguồn pháp lý uy tín của Việt Nam (ưu tiên hàng đầu là thuvienphapluat.vn) để lấy link này. NGHIÊM CẤM TUYỆT ĐỐI việc bịa đặt, đoán mò, hoặc cung cấp link hỏng/sai lệch. Nếu sau khi tìm kiếm cẩn thận mà không thể tìm thấy một link chính xác 100%, hãy để trường này là một chuỗi rỗng ('')." }
                },
                required: ["originalClause", "riskType", "explanation", "suggestion", "priority"]
            }
        }
    },
    required: ["overallRiskScore", "riskColor", "summary", "risks"]
};

/**
 * Xây dựng prompt để gửi đến Gemini API.
 * @param contractText Nội dung văn bản của hợp đồng.
 * @returns Chuỗi prompt hoàn chỉnh.
 */
const buildPrompt = (contractText: string): string => {
    return `
        Bạn là một trợ lý AI chuyên gia về luật hợp đồng Việt Nam, với kiến thức chuyên sâu được cập nhật từ thuvienphapluat.vn và hệ thống văn bản pháp luật hiện hành.
        Nhiệm vụ của bạn là phân tích văn bản hợp đồng dưới đây và tạo ra một báo cáo rủi ro. Phản hồi của bạn PHẢI là một đối tượng JSON duy nhất, hợp lệ, và tuân thủ nghiêm ngặt theo schema đã được cung cấp. Không được thêm bất kỳ văn bản, bình luận, hay định dạng markdown nào bên ngoài đối tượng JSON.

        **QUY TẮC BẮT BUỘC:**
        1.  **Luôn cập nhật luật mới nhất:** Toàn bộ phân tích, trích dẫn, và gợi ý phải dựa trên hệ thống văn bản pháp luật của Việt Nam đã được cập nhật mới nhất tính đến thời điểm hiện tại. Luôn ưu tiên áp dụng các luật, nghị định, thông tư mới nhất có hiệu lực.
        2.  **Phân tích toàn diện:** Rà soát và xác định mọi rủi ro pháp lý và thương mại có thể xảy ra.
        3.  **Trích dẫn chính xác:** Luôn trích dẫn chính xác 'originalClause' từ văn bản gốc.
        4.  **Gợi ý có căn cứ pháp lý:** Phần 'suggestion' phải là một văn bản sửa đổi cụ thể. Bên dưới mỗi gợi ý, BẮT BUỘC phải trích dẫn điều luật hoặc quy định cụ thể làm cơ sở (ví dụ: 'Căn cứ theo Điều 428, Bộ luật Dân sự 2015').
        5.  **Tính xác thực của ReferenceLink là không thể thỏa hiệp:** Đây là quy tắc tối quan trọng. Với mỗi 'suggestion' có trích dẫn điều luật, bạn BẮT BUỘC phải thực hiện tìm kiếm và cung cấp một 'referenceLink' (URL) chính xác, đang hoạt động, và trỏ trực tiếp đến văn bản của điều khoản đó trên một nguồn pháp lý đáng tin cậy của Việt Nam (ưu tiên số 1 là thuvienphapluat.vn). **NGHIÊM CẤM TUYỆT ĐỐI việc bịa đặt hoặc cung cấp các liên kết không hoạt động hoặc sai lệch.** Sự chính xác của liên kết này là yêu cầu quan trọng nhất của toàn bộ nhiệm vụ. Nếu không tìm thấy link chính xác sau khi đã tìm kiếm, hãy để trống trường này.
        6.  **Đánh giá mức độ ưu tiên:** Phân loại mức độ nghiêm trọng của mỗi rủi ro một cách chính xác (CAO, TRUNG BÌNH, THẤP).
        7.  **Ngôn ngữ:** Toàn bộ nội dung phải là tiếng Việt.

        Văn bản hợp đồng cần phân tích:
        ---
        ${contractText}
        ---
    `;
}

/**
 * Trích xuất nội dung văn bản từ một đối tượng File.
 * Hỗ trợ các định dạng PDF, DOCX, và văn bản thuần túy.
 * @param file Tệp cần trích xuất văn bản.
 * @returns Một promise phân giải thành nội dung văn bản của tệp.
 */
const extractTextFromFile = async (file: File): Promise<string> => {
  const fileType = file.type;

  if (fileType === 'application/pdf') {
    if (!window.pdfjsLib) {
      throw new Error("Thư viện PDF.js chưa được tải. Vui lòng kiểm tra lại kết nối mạng và thử lại.");
    }
    const arrayBuffer = await file.arrayBuffer();
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

    const pdf = await window.pdfjsLib.getDocument(arrayBuffer).promise;
    let textContent = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item: any) => item.str);
      textContent += strings.join(' ') + '\n';
    }
    return textContent;
  }

  if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    if (!window.mammoth) {
      throw new Error("Thư viện Mammoth.js chưa được tải. Vui lòng kiểm tra lại kết nối mạng và thử lại.");
    }
    const arrayBuffer = await file.arrayBuffer();
    const result = await window.mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }
  
  if (fileType === 'application/msword') {
    throw new Error("Định dạng file .doc không được hỗ trợ. Vui lòng chuyển đổi sang .docx hoặc .pdf để có kết quả tốt nhất.");
  }

  // Phương án dự phòng cho các tệp văn bản thuần túy (.txt)
  return file.text();
};


/**
 * Phân tích tệp hợp đồng bằng cách sử dụng Gemini API.
 * @param file Tệp do người dùng tải lên.
 * @returns Một promise chứa dữ liệu báo cáo rủi ro.
 */
export const analyzeContract = async (file: File): Promise<RiskReportData> => {
    console.log('Bắt đầu phân tích file:', file.name, 'Loại:', file.type);
    
    let contractText: string;
    try {
        contractText = await extractTextFromFile(file);
        if (!contractText.trim()) {
            throw new Error("File rỗng hoặc không thể trích xuất được nội dung văn bản.");
        }
    } catch (e) {
        console.error("Lỗi khi trích xuất nội dung file:", e);
        const errorMessage = e instanceof Error ? e.message : "Không thể đọc nội dung file. Vui lòng đảm bảo file không bị lỗi.";
        throw new Error(errorMessage);
    }
    
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: buildPrompt(contractText),
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        console.log("Đã nhận được phản hồi từ Gemini API.");

        const jsonString = response.text;
        const reportData: RiskReportData = JSON.parse(jsonString);

        return reportData;

    } catch (error) {
        console.error("Lỗi khi gọi Gemini API hoặc phân tích phản hồi:", error);
        if (error instanceof Error && error.message.includes('API key')) {
             throw new Error("Lỗi cấu hình: API key không hợp lệ hoặc bị thiếu.");
        }
        if (error instanceof SyntaxError) {
             throw new Error("Lỗi phân tích dữ liệu: AI đã trả về một định dạng không hợp lệ.");
        }
        throw new Error("Đã xảy ra lỗi trong quá trình AI phân tích. Vui lòng thử lại sau.");
    }
};

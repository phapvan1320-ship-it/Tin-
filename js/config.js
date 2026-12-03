// ===== CẤU HÌNH TRỢ LÝ AI =====
// API key KHÔNG ghi ở đây. Mỗi người dùng tự nhập key của mình trong khung chat (nút 🔑),
// key chỉ lưu trong trình duyệt của họ (localStorage), không nằm trong mã nguồn hay trên GitHub.
// Lấy key miễn phí tại https://aistudio.google.com/apikey
window.BOT_CONFIG = {
    // Để trống. (Nếu thật sự cần, có thể điền key dự phòng ở đây, nhưng KHÔNG đưa lên GitHub vì Google sẽ tự khóa key.)
    GEMINI_API_KEYS: [],

    // Danh sách model gợi ý cho Chat tự do, xếp từ MẠNH/ƯU TIÊN nhất đến nhẹ hơn (người dùng cũng có thể chọn model riêng trong nút 🔑).
    // Ưu tiên các bản Pro mạnh nhất trước; model nào lỗi (hết hạn mức, quá tải, không tồn tại) tự chuyển sang model kế tiếp.
    MODELS: [
        "gemini-3.7-pro",
        "gemini-3.6-pro",
        "gemini-3.5-pro",
        "gemini-3.1-pro",
        "gemini-pro-latest",
        "gemini-2.5-pro",
        "gemini-3.7-flash",
        "gemini-3.6-flash",
        "gemini-3.5-flash",
        "gemini-flash-latest",
        "gemini-2.5-flash",
        "gemini-3.5-flash-lite",
        "gemini-3.1-flash-lite",
        "gemini-2.5-flash-lite"
    ],

    // Khi cả danh sách trên đều hỏng: hỏi Google xem key này đang dùng được model nào và thử tiếp
    AUTO_DISCOVER_MODELS: true,

    REQUEST_TIMEOUT_MS: 30000,   // chờ chữ ĐẦU TIÊN tối đa 30 giây (đủ cho model Pro suy nghĩ)
    MAX_OUTPUT_TOKENS: 4096,     // đủ chỗ cho phần suy nghĩ ngầm và câu trả lời đầy đủ
    HISTORY_TURNS: 6             // nhớ 6 lượt hỏi đáp gần nhất để hiểu câu hỏi nối tiếp
};

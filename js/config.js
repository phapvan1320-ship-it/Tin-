// ===== CẤU HÌNH TRỢ LÝ AI =====
// API key KHÔNG ghi ở đây. Mỗi người dùng tự nhập key của mình trong khung chat (nút 🔑),
// key chỉ lưu trong trình duyệt của họ (localStorage), không nằm trong mã nguồn hay trên GitHub.
// Lấy key miễn phí tại https://aistudio.google.com/apikey
window.BOT_CONFIG = {
    // Để trống. (Nếu thật sự cần, có thể điền key dự phòng ở đây, nhưng KHÔNG đưa lên GitHub vì Google sẽ tự khóa key.)
    GEMINI_API_KEYS: [],

    // Danh sách model gợi ý, xếp từ MẠNH/ƯU TIÊN nhất đến yếu nhất (người dùng cũng có thể chọn model riêng trong nút 🔑).
    // Model nào lỗi (hết hạn mức, quá tải, đã ngừng) thì tự chuyển sang model kế tiếp.
    // Tên không tồn tại cũng không sao: trợ lý tự bỏ qua và nhớ để lần sau khỏi thử lại.
    MODELS: [
        "gemini-3.7-flash",
        "gemini-3.6-flash",
        "gemini-3.5-flash",
        "gemini-3.5-flash-lite",
        "gemini-3.1-flash-lite",
        "gemini-flash-latest",
        "gemini-2.5-flash",
        "gemini-2.5-flash-lite"
    ],

    // Khi cả danh sách trên đều hỏng: hỏi Google xem key này đang dùng được model nào và thử tiếp
    AUTO_DISCOVER_MODELS: true,

    REQUEST_TIMEOUT_MS: 8000,    // chờ chữ ĐẦU TIÊN của câu trả lời tối đa chừng này; quá thì coi như model đơ và đổi model
    MAX_OUTPUT_TOKENS: 1024,     // độ dài tối đa của câu trả lời; AI chỉ cần trả lời ngắn nên để thấp cho nhanh
    HISTORY_TURNS: 4             // nhớ bao nhiêu lượt hỏi đáp gần nhất (gồm cả bản giải thích tự động) để hiểu câu hỏi nối tiếp
};

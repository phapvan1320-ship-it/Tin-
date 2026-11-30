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
    HISTORY_TURNS: 4,            // nhớ bao nhiêu lượt hỏi đáp gần nhất (gồm cả bản giải thích tự động) để hiểu câu hỏi nối tiếp

    // ----- Chế độ "🧠 Giải thích sâu" (người dùng bật bằng nút trong khung chat; mặc định TẮT) -----
    // Chế độ này gửi mã nguồn thật cho AI, cho AI "suy nghĩ" lâu hơn và được viết dài hơn, nên chậm hơn và tốn hạn mức hơn.
    // Model dùng cho chế độ sâu, xếp từ mạnh nhất (bản Pro hiểu mã tốt nhất). Model nào không có hoặc hết hạn mức thì tự
    // chuyển sang model kế tiếp, cuối cùng rơi xuống danh sách MODELS ở trên. Chỉ hỏi vài câu nên hạn mức miễn phí vẫn đủ.
    DEEP_MODELS: [
        "gemini-3.7-pro",
        "gemini-3.6-pro",
        "gemini-3.5-pro",
        "gemini-3.1-pro",
        "gemini-pro-latest",
        "gemini-2.5-pro"
    ],
    DEEP_TIMEOUT_MS: 90000,      // chờ chữ đầu tiên tối đa chừng này (model Pro suy nghĩ lâu hơn bình thường)
    DEEP_MAX_OUTPUT_TOKENS: 8192, // độ dài tối đa (đã tính cả phần suy nghĩ ngầm)
    DEEP_THINKING_BUDGET: 2048,  // Gemini 2.5: số token được dùng để suy nghĩ (Gemini 3 dùng mức "medium")
    DEEP_CODE_CHARS: 16000,      // tối đa bao nhiêu ký tự mã nguồn gửi kèm mỗi câu hỏi
    DEEP_HISTORY_TURNS: 6        // ở chế độ sâu nhớ nhiều lượt hơn để học nối tiếp
};

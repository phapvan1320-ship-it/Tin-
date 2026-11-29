// ===== CẤU HÌNH TRỢ LÝ AI =====
// Điền API key lấy từ https://aistudio.google.com/apikey
// LƯU Ý: file này nằm trên trình duyệt nên ai mở "Xem mã nguồn" cũng thấy key.
// Hãy giới hạn key theo địa chỉ web (HTTP referrer) trong Google Cloud, và KHÔNG đưa lên GitHub công khai.
window.BOT_CONFIG = {
    // Có thể điền 1 hoặc nhiều key. Mỗi key thuộc một dự án Google riêng có hạn mức riêng,
    // nên khi key đầu hết lượt, trợ lý tự dùng key tiếp theo.
    GEMINI_API_KEYS: [
        "AQ.Ab8RN6LoiVYYXiOuU1KNErYa7LqLa0HIUmo0cXHPL2MEdr1DMw"
    ],

    // Danh sách model, xếp từ MẠNH/ƯU TIÊN nhất đến yếu nhất.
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

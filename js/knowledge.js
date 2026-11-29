// Lời giải thích viết sẵn.
// tags: theo tên thẻ. attrs: theo tên thuộc tính. sections: theo vùng của dự án (selector CSS).
window.BOT_KNOWLEDGE = {
    tags: {
        nav: "Khối bọc thanh menu điều hướng giữa các trang.",
        a: "Liên kết, bấm vào để chuyển trang hoặc nhảy tới một vị trí trong trang.",
        b: "In đậm chữ.",
        h1: "Tiêu đề lớn nhất của trang.",
        h2: "Tiêu đề cấp hai, dùng cho tên mục hoặc tên thành viên.",
        p: "Một đoạn văn.",
        hr: "Đường kẻ ngang phân cách nội dung.",
        table: "Bảng, chia nội dung thành các hàng (tr) và ô (td).",
        tr: "Một hàng trong bảng.",
        td: "Một ô trong hàng của bảng.",
        img: "Chèn ảnh. Cần thuộc tính src để chỉ đường dẫn tới file ảnh.",
        iframe: "Khung nhúng một trang khác vào trang này (ở đây là video YouTube).",
        video: "Phát video từ file. controls hiện nút phát và dừng.",
        audio: "Phát âm thanh từ file. controls hiện nút phát và dừng.",
        details: "Khối đóng/mở được. Bấm vào dòng đầu để xem phần bên dưới.",
        summary: "Dòng luôn hiện trong details, là nút để bấm mở hoặc đóng.",
        ul: "Danh sách không đánh số, có dấu chấm đầu dòng.",
        li: "Một mục trong danh sách ul.",
        small: "Chữ nhỏ hơn bình thường.",
        footer: "Phần chân trang của trang.",
        span: "Khối chữ nằm trong dòng, thường dùng để gắn class cho một đoạn chữ.",
        div: "Khối chung, dùng để nhóm các phần tử lại với nhau.",
        br: "Xuống dòng."
    },
    attrs: {
        href: "Đường dẫn đích khi bấm vào link. #ten là nhảy tới điểm neo trong trang.",
        src: "Đường dẫn tới file (ảnh, video, âm thanh hoặc trang nhúng).",
        alt: "Chữ thay thế khi ảnh không hiện được, cũng dùng cho người đọc màn hình.",
        class: "Tên nhóm để CSS định dạng. Ví dụ class=\"media\" được định dạng bởi .media trong CSS.",
        id: "Tên duy nhất trong trang, dùng làm điểm neo hoặc để CSS, JS tìm đúng phần tử.",
        title: "Chữ gợi ý hiện khi rê chuột vào.",
        style: "Định dạng CSS viết trực tiếp trong thẻ.",
        colspan: "Gộp nhiều cột thành một ô.",
        controls: "Hiện thanh điều khiển của video hoặc audio.",
        allowfullscreen: "Cho phép xem video toàn màn hình.",
        width: "Chiều rộng (thuộc tính cũ, nên chuyển sang CSS).",
        height: "Chiều cao (thuộc tính cũ, nên chuyển sang CSS).",
        border: "Viền (thuộc tính cũ, nên chuyển sang CSS).",
        align: "Căn chỉnh (thuộc tính cũ, nên chuyển sang CSS text-align hoặc margin).",
        valign: "Căn dọc trong ô (thuộc tính cũ, nên chuyển sang CSS vertical-align).",
        bgcolor: "Màu nền (thuộc tính cũ, nên chuyển sang CSS background).",
        color: "Màu (thuộc tính cũ, nên chuyển sang CSS color).",
        size: "Độ dày của hr (thuộc tính cũ, nên chuyển sang CSS height).",
        cellpadding: "Khoảng đệm trong ô bảng (thuộc tính cũ, nên dùng CSS padding).",
        cellspacing: "Khoảng hở giữa các ô (thuộc tính cũ, nên dùng CSS border-spacing)."
    },
    sections: [
        { selector: ".size-switch", text: "Chọn cỡ hiển thị (Nhỏ, Vừa, Lớn, Rất lớn) và nút toàn màn hình. Mỗi cỡ đổi font-size của thẻ html, các kích thước dùng rem nên cả trang co giãn theo." },
        { selector: ".post-actions", text: "Hàng nút Thích, Bình luận, Chia sẻ của bài đăng. Xử lý trong js/feed.js, dữ liệu lưu bằng localStorage trên máy người dùng." },
        { selector: ".comment-section", text: "Khung bình luận của bài đăng: danh sách bình luận và form viết bình luận mới (js/feed.js)." },
        { selector: ".reel-feed", text: "Danh sách reel kiểu TikTok: scroll-snap-type: y mandatory để mỗi lần cuộn dừng đúng một video (css/style.css, js/reels.js)." },
        { selector: ".reel-frame", text: "Khung video tỉ lệ 9:16. Chỉ reel đang hiện trên màn hình mới có iframe YouTube đang chạy, các reel khác chỉ hiện ảnh bìa để nhẹ trang." },
        { selector: ".site-header", text: "Thanh đầu trang được ghim, gồm menu chọn theme (góc trái trên) và menu tab bên dưới." },
        { selector: "nav", text: "Thanh menu các tab, nằm trong .site-header và được ghim (position: sticky) nên không trôi khi cuộn. Định dạng ở css/style.css, mục .site-nav." },
        { selector: "#top", text: "Điểm neo đầu trang. Nút ▲ Lên đầu trang bấm vào sẽ quay về đây." },
        { selector: ".page-home table", text: "Khung của một bài đăng trên Bảng tin. Định dạng ở css/style.css, mục .page-home table." },
        { selector: ".page-reels .reel-card", text: "Khung chứa một video reel. Định dạng ở css/style.css, mục .page-reels .reel-card." },
        { selector: ".page-reels iframe", text: "Video YouTube dạng reel. Tỉ lệ 9:16, tự co theo chiều rộng và chiều cao còn lại dưới menu ghim." },
        { selector: "details", text: "Phần tương tác (Thích, Bình luận, Chia sẻ). Bấm để mở hoặc đóng danh sách bình luận." },
        { selector: "audio", text: "Thanh phát giọng nói của thành viên. File nằm trong thư mục sound/." },
        { selector: ".page-profile .member-card", text: "Khung hồ sơ của một thành viên: gồm hàng trên (ảnh và thông tin cơ bản) và hàng dưới (sở thích, bạn bè). Định dạng ở css/style.css, mục .page-profile." },
        { selector: ".avatar-cell", text: "Ô chứa ảnh đại diện, rộng 150px và căn giữa (class avatar-cell, định dạng trong CSS)." },
        { selector: ".profile-avatar", text: "Ảnh đại diện tròn, rộng 8rem cao 8rem, có viền (class profile-avatar)." },
        { selector: ".info-table", text: "Bảng chia 2 cột của trang Thông tin web: thông tin nhóm bên trái, danh sách thành viên bên phải." },
        { selector: ".image-row", text: "Khung chứa hai ảnh nằm cạnh nhau. Dùng display: flex để xếp ngang, gap để cách nhau 0.75rem." },
        { selector: ".read-more", text: "Chữ 'Xem thêm' dùng màu link của theme. Chỉ là chữ, không bấm để mở thêm bình luận." },
        { selector: ".text-large", text: "Đoạn chữ cỡ lớn (thay cho thẻ font size cũ), định dạng bằng font-size trong CSS." },
        { selector: "hr.divider-soft", text: "Đường kẻ mỏng màu bạc, phân cách các phần nhỏ." },
        { selector: ".text-center", text: "Phần tử được căn giữa theo chiều ngang nhờ text-align: center trong CSS." },
        { selector: ".text-right", text: "Phần tử được căn sang phải nhờ text-align: right trong CSS." },
        { selector: "#bot-root", text: "Chính là trợ lý AI này. Kéo nút tròn để di chuyển, bấm để mở hộp hội thoại." },
        { selector: ".theme-switch", text: "Thanh chọn giao diện: Sáng, Dịu, Tối vừa, Tối. Mỗi theme đổi các biến màu --bg, --text, --link... trong css/theme.css." },
    ],

    // ===== BẢN ĐỒ DỰ ÁN: AI luôn được đọc phần này trước khi trả lời =====
    // Nếu sửa dự án (thêm file, đổi cách làm) hãy cập nhật ở đây để AI không nói sai.
    project: {
        summary: "Website mô phỏng mạng xã hội của Nhóm 5, lớp 12A2 trường THPT Lê Thành Phương, môn Tin học (thiết kế web tĩnh). " +
            "Viết hoàn toàn bằng HTML, CSS và JavaScript thuần, KHÔNG dùng framework, KHÔNG có máy chủ hay cơ sở dữ liệu. " +
            "Mọi thứ người dùng thao tác (thích, bình luận, chia sẻ, giao diện, cỡ chữ, vị trí trợ lý) được lưu bằng localStorage ngay trong trình duyệt, nên chỉ hiện trên máy của người đó.",
        pages: {
            "index.html": "Trang chủ - BẢNG TIN: nhiều bài đăng, mỗi bài là một thẻ <table id=\"post-N\"> gồm 3 hàng (người đăng; ảnh/video/chữ; hàng nút Thích-Bình luận-Chia sẻ và khung bình luận).",
            "reels.html": "Reels: 18 video YouTube nhúng bằng iframe, cuộn từng video một kiểu TikTok.",
            "profile.html": "Trang cá nhân: 6 thẻ hồ sơ thành viên (table.member-card), mỗi người có ảnh đại diện, giới thiệu, sở thích và file âm thanh voice.",
            "about.html": "Thông tin web: giới thiệu chủ đề, tóm tắt các mục, bảng thông tin nhóm và danh sách thành viên."
        },
        files: {
            "css/style.css": "CSS chính: bố cục, thanh menu ghim, bảng bài đăng, reels, hồ sơ, nút Thích/Bình luận, bình luận trả lời. Mọi kích thước dùng đơn vị rem nên đổi cỡ chữ thì cả trang co giãn theo.",
            "css/theme.css": "Khai báo BIẾN MÀU (--bg, --text, --link, --accent...) cho 4 giao diện: light, soft, dim, dark. Đổi giao diện = đổi thuộc tính data-theme trên thẻ <html>.",
            "css/bot.css": "Giao diện của trợ lý AI (nút tròn, khung chat, viền khi chọn vùng).",
            "js/theme.js": "Tạo thanh công cụ ở đầu trang (chọn giao diện, chọn cỡ chữ, toàn màn hình), lưu lựa chọn vào localStorage, cập nhật biến --header-height.",
            "js/utils.js": "Hàm dùng chung: load/save localStorage an toàn, rút gọn số (12K, 1.5M), thông báo toast, sao chép/chia sẻ liên kết, 'x phút trước'.",
            "js/feed.js": "Trang chủ: xử lý nút Thích (bật/tắt), Bình luận (mở khung, thêm, trả lời, xóa), Chia sẻ; lưu vào localStorage.",
            "js/reels.js": "Trang Reels: IntersectionObserver phát hiện reel đang hiện để chỉ nạp iframe YouTube cho reel đó (nhẹ trang), nút tiếng/thích/chia sẻ/trước/sau, phím mũi tên.",
            "js/knowledge.js": "Kho kiến thức viết sẵn cho trợ lý (giải thích thẻ, thuộc tính, vùng) và mô tả dự án này.",
            "js/source-reader.js": "Giúp trợ lý ĐỌC MÃ NGUỒN: tải các file, tìm phần tử đang chọn nằm ở dòng nào, CSS nào áp dụng, JS nào nhắc tới, và chọn đoạn mã liên quan để gửi cho AI.",
            "js/ai-client.js": "Gọi Gemini; tự đổi model/key khi hết hạn mức hoặc lỗi.",
            "js/bot.js": "Giao diện trợ lý: nút kéo thả, chế độ chọn 1 thẻ (lớp phủ khung màu), các nút câu hỏi trả lời ngay, khung chat, hỏi tự do gửi cho AI.",
            "js/config.js": "Cấu hình trợ lý: API key do người dùng tự nhập (lưu trong trình duyệt của họ, không có trong mã nguồn) và danh sách model."
        },
        flows: [
            "GIAO DIỆN: thẻ <script> nhỏ trong <head> đọc localStorage và đặt data-theme/data-size cho <html> ngay từ đầu (tránh nháy màu). theme.css có khối [data-theme=\"dark\"] {...} định nghĩa biến màu; style.css dùng var(--tên-biến) nên đổi data-theme là đổi toàn bộ màu.",
            "THÍCH/BÌNH LUẬN/CHIA SẺ: feed.js duyệt mọi .post-footer, gắn sự kiện click cho .action-like/.action-comment/.action-share. Dữ liệu lưu localStorage theo khóa post-likes, post-comments, post-shares.",
            "REELS: .reel-feed dùng scroll-snap-type: y mandatory để mỗi lần cuộn dừng đúng một video. reels.js dùng IntersectionObserver để biết reel nào đang hiện, chỉ reel đó có iframe đang chạy, các reel khác chỉ hiện ảnh bìa (.reel-poster). Lớp .reel-shield phủ trên video để bắt cú chạm phát/dừng.",
            "TRỢ LÝ AI: bot.js dựng nút tròn + khung chat vào cuối trang. Ở chế độ chọn, bấm vào vùng nào thì vùng đó được lưu; source-reader.js tìm mã nguồn gốc của vùng; ai-client.js gửi cho Gemini và tự đổi model khi lỗi."
        ]
    },

    // ===== TỪ ĐIỂN: từ người hỏi hay dùng -> từ khóa trong mã nguồn (giúp AI tìm đúng chỗ) =====
    glossary: [
        { say: ["thich", "like", "tha tim", "nut thich"], code: ["action-like", "aria-pressed", "likes", "is-liked", "post-likes"] },
        { say: ["binh luan", "comment", "viet binh luan", "khung binh luan"], code: ["comment-section", "comment-form", "comment-list", "comment-input", "post-comments"] },
        { say: ["tra loi", "reply"], code: ["comment-reply", "reply-list", "reply-banner", "setReplyTarget"] },
        { say: ["chia se", "share"], code: ["action-share", "shareLink", "navigator.share", "post-shares"] },
        { say: ["xoa", "delete"], code: ["comment-delete"] },
        { say: ["giao dien", "theme", "mau", "sang toi", "che do toi", "dark mode", "mau nen"], code: ["data-theme", "theme-switch", "applyTheme", "--bg", "theme.css", "var(--"] },
        { say: ["co chu", "co hien thi", "phong to", "thu nho", "size"], code: ["data-size", "size-switch", "applySize", "font-size", "rem"] },
        { say: ["toan man hinh", "fullscreen"], code: ["fullscreen-toggle", "requestFullscreen"] },
        { say: ["menu", "thanh dieu huong", "tab", "navigation", "thanh menu"], code: ["nav", "site-nav", "site-header", "sticky", "aria-current"] },
        { say: ["bang tin", "bai dang", "bai viet", "post", "trang chu"], code: ["post-1", "post-footer", "table", "page-home", "index.html"] },
        { say: ["reel", "reels", "video ngan", "tiktok", "youtube"], code: ["reel-feed", "reel-slide", "reel-frame", "iframe", "youtube", "scroll-snap", "IntersectionObserver"] },
        { say: ["video", "phat video", "chay video", "dang xem", "phat", "dung video"], code: ["iframe", "reel-video", "loadVideo", "unloadVideo", "activate", "IntersectionObserver", "autoplay", "playVideo", "pauseVideo"] },
        { say: ["cuon", "scroll", "vuot"], code: ["scroll-snap-type", "scroll-snap-align", "scrollIntoView", "overflow"] },
        { say: ["am thanh", "tieng", "mute", "voice", "loa"], code: ["audio", "reel-sound", "mute", "unMute", "voice"] },
        { say: ["ho so", "ca nhan", "thanh vien", "profile", "avatar", "anh dai dien"], code: ["member-card", "profile-avatar", "avatar-cell", "profile.html"] },
        { say: ["gioi thieu", "thong tin web", "thong tin nhom", "about"], code: ["info-table", "about.html"] },
        { say: ["luu", "nho", "localstorage", "bo nho trinh duyet", "khong mat"], code: ["localStorage", "SiteUtils", "load", "save"] },
        { say: ["bang", "hang", "o", "cot", "table"], code: ["table", "tr", "td", "colspan"] },
        { say: ["anh", "hinh", "image"], code: ["img", "avatar", "media", "alt", "src"] },
        { say: ["bo cuc", "can giua", "xep ngang", "flex", "grid"], code: ["display", "flex", "grid", "justify-content", "align-items", "text-center"] },
        { say: ["bo goc", "tron", "bo tron"], code: ["border-radius"] },
        { say: ["do bong", "bong"], code: ["box-shadow", "--shadow"] },
        { say: ["do rong", "chieu rong", "chieu cao", "kich thuoc"], code: ["width", "height", "max-width", "aspect-ratio"] },
        { say: ["dien thoai", "man hinh nho", "responsive", "co gian"], code: ["@media", "viewport", "clamp", "max-width"] },
        { say: ["tro ly", "bot", "chatbot", "ai", "gemini", "mini ai"], code: ["bot-root", "bot-panel", "askGemini", "AIClient", "SourceReader"] },
        { say: ["chon the", "chon vung", "che do chon", "khung mau"], code: ["selecting", "bot-overlay", "setSelected", "questionsFor", "bot-q"] },
        { say: ["thong bao", "toast"], code: ["toast", "is-visible"] },
        { say: ["su kien", "bam", "click", "nhap chuot"], code: ["addEventListener", "click", "onclick"] },
        { say: ["bien", "variable", "custom property"], code: ["--bg", "--text", "--accent", "var(--", ":root"] }
    ],

    // ===== CÂU HỎI GỢI Ý hiện trong khung chat (theo từng trang) =====
    suggestions: {
        "*": ["Giải thích 4 theme", "Giải thích 4 cỡ chữ", "Giải thích tại sao ghim được menu", "Giải thích AI mini được tạo như thế nào", "Giải thích video reels được nhúng như thế nào"]
    }
};

// ===== BỔ SUNG CHO PHẦN "GIẢI THÍCH" (trả lời tức thì, không gọi AI) =====
Object.assign(window.BOT_KNOWLEDGE.tags, {
    html: "Thẻ gốc, bọc toàn bộ trang web.",
    head: "Phần khai báo của trang (tiêu đề, file CSS, ...), không hiện ra màn hình.",
    body: "Phần thân, mọi thứ hiện ra màn hình nằm trong đây.",
    header: "Phần đầu trang hoặc đầu một khối.",
    main: "Nội dung chính của trang.",
    section: "Một khối nội dung có chủ đề riêng.",
    h3: "Tiêu đề cấp ba.",
    button: "Nút bấm. Việc xảy ra khi bấm do JavaScript xử lý.",
    input: "Ô để người dùng nhập chữ.",
    form: "Biểu mẫu, gom các ô nhập và nút gửi lại với nhau.",
    i: "Chữ in nghiêng.",
    link: "Khai báo file bên ngoài cho trang, ở đây là file CSS.",
    meta: "Thông tin phụ của trang (bảng mã, cách co giãn trên điện thoại).",
    title: "Tiêu đề trang, hiện trên tab trình duyệt.",
    script: "Nhúng hoặc chạy mã JavaScript."
});
Object.assign(window.BOT_KNOWLEDGE.attrs, {
    type: "Loại của phần tử. Với button, type=\"button\" nghĩa là bấm không tự gửi biểu mẫu.",
    "aria-label": "Tên đọc cho người dùng trình đọc màn hình, dùng khi nút chỉ có biểu tượng.",
    "aria-pressed": "Báo trạng thái nút đang bật hay tắt (true/false). Nút Thích dùng để biết đã thích chưa.",
    "aria-expanded": "Báo khung liên quan đang mở hay đóng (true/false).",
    "aria-hidden": "Ẩn phần tử khỏi trình đọc màn hình (thường dùng cho biểu tượng trang trí).",
    "aria-current": "Đánh dấu mục đang xem, ví dụ tab của trang hiện tại.",
    placeholder: "Chữ gợi ý mờ trong ô nhập, mất đi khi bắt đầu gõ.",
    maxlength: "Số ký tự tối đa được gõ vào ô.",
    loading: "loading=\"lazy\" nghĩa là chỉ tải ảnh khi cuộn gần tới, giúp trang nhẹ hơn.",
    rel: "Mối quan hệ của liên kết với trang đích (ví dụ noopener để bảo mật).",
    name: "Tên của ô nhập hoặc tên thông tin của thẻ meta.",
    lang: "Ngôn ngữ của trang (vi = tiếng Việt).",
    content: "Giá trị của thẻ meta.",
    charset: "Bảng mã ký tự (UTF-8 để hiện được tiếng Việt).",
    hidden: "Ẩn phần tử cho tới khi JavaScript hiện lại.",
    "data-*": "Thuộc tính dữ liệu do nhóm tự đặt tên, JavaScript đọc bằng dataset.",
    "data-post-id": "Mã của bài đăng, JavaScript dùng để lưu Thích và Bình luận đúng bài.",
    "data-likes": "Số lượt thích ban đầu của bài.",
    "data-shares": "Số lượt chia sẻ ban đầu của bài.",
    "data-video-id": "Mã video YouTube, JavaScript dùng để ghép thành đường dẫn nhúng."
});

// Giải thích từng thuộc tính CSS: [tác dụng]
window.BOT_KNOWLEDGE.cssProps = {
    display: "Kiểu hiển thị của phần tử (xếp theo khối, theo dòng, flex, grid hoặc ẩn).",
    position: "Cách định vị: static (mặc định), relative, absolute (so với cha), fixed (so với màn hình), sticky (dính khi cuộn).",
    top: "Khoảng cách tới cạnh trên.", bottom: "Khoảng cách tới cạnh dưới.", left: "Khoảng cách tới cạnh trái.", right: "Khoảng cách tới cạnh phải.",
    inset: "Viết gọn của top, right, bottom, left cùng lúc.",
    "z-index": "Thứ tự chồng lớp, số lớn nằm trên số nhỏ.",
    width: "Chiều rộng.", height: "Chiều cao.", "min-width": "Chiều rộng tối thiểu.", "min-height": "Chiều cao tối thiểu.",
    "max-width": "Chiều rộng tối đa, vượt quá thì không nở thêm.",
    "aspect-ratio": "Tỉ lệ rộng/cao của khung (9 / 16 là khung dọc).",
    margin: "Khoảng cách BÊN NGOÀI phần tử.", "margin-top": "Khoảng cách ngoài phía trên.", "margin-left": "Khoảng cách ngoài bên trái.",
    "margin-right": "Khoảng cách ngoài bên phải.", "margin-inline": "Khoảng cách ngoài hai bên trái và phải.",
    padding: "Khoảng đệm BÊN TRONG phần tử, giữa viền và nội dung.", "padding-inline": "Khoảng đệm trong hai bên trái và phải.",
    border: "Viền: độ dày, kiểu nét, màu.", "border-top": "Viền cạnh trên.", "border-left": "Viền cạnh trái.", "border-bottom": "Viền cạnh dưới.",
    "border-color": "Màu viền.", "border-radius": "Bo tròn góc (50% hoặc số đủ lớn sẽ thành hình tròn).",
    "border-spacing": "Khoảng hở giữa các ô của bảng.",
    "box-sizing": "border-box: width/height đã tính luôn padding và viền, dễ tính kích thước.",
    "box-shadow": "Đổ bóng quanh phần tử (lệch ngang, lệch dọc, độ nhòe, màu).",
    color: "Màu chữ.", background: "Nền (màu hoặc ảnh).", "background-color": "Màu nền.",
    font: "Viết gọn của kiểu chữ: đậm/nghiêng, cỡ chữ, họ chữ.", "font-size": "Cỡ chữ.", "font-weight": "Độ đậm chữ (400 thường, 700 đậm).",
    "font-family": "Họ phông chữ, thử lần lượt từ trái sang phải.", "line-height": "Chiều cao mỗi dòng chữ.",
    "text-align": "Căn chữ theo chiều ngang (left, center, right).", "vertical-align": "Căn theo chiều dọc so với dòng chữ hoặc ô bảng.",
    "white-space": "Cách xử lý khoảng trắng và xuống dòng (nowrap là không xuống dòng).", "overflow-wrap": "Cho phép bẻ từ dài để không tràn khung.",
    "list-style": "Kiểu dấu đầu dòng của danh sách (none là bỏ dấu).",
    "flex-direction": "Hướng xếp của các phần tử con trong flex (row ngang, column dọc).",
    "flex-wrap": "Cho các phần tử con xuống hàng khi hết chỗ.", flex: "Tỉ lệ co giãn của phần tử trong flex (1 là chiếm hết chỗ còn trống).",
    "justify-content": "Căn các phần tử con theo CHIỀU CHÍNH (thường là ngang): giữa, sát hai đầu, ...",
    "align-items": "Căn các phần tử con theo chiều còn lại (thường là dọc).", gap: "Khoảng cách giữa các phần tử con.",
    "place-items": "Căn giữa theo cả hai chiều trong grid (viết gọn của align-items và justify-items).",
    overflow: "Phần nội dung tràn khung: hidden (cắt), auto (hiện thanh cuộn khi cần), ...", "overflow-y": "Xử lý phần tràn theo chiều dọc.",
    "object-fit": "Cách ảnh/video lấp đầy khung (cover là phủ kín và cắt phần thừa).",
    cursor: "Hình con trỏ chuột khi rê vào (pointer là bàn tay).", "pointer-events": "none: phần tử không nhận chuột, click xuyên qua nó.",
    opacity: "Độ trong suốt (0 là trong suốt hẳn, 1 là rõ).", transition: "Hiệu ứng chuyển mượt khi một giá trị thay đổi (ví dụ lúc rê chuột).",
    transform: "Biến đổi hình học: dịch chuyển, xoay, phóng to.", "backdrop-filter": "Làm mờ hoặc đổi màu phần nằm phía sau phần tử.",
    "-webkit-backdrop-filter": "Bản backdrop-filter dành cho Safari.", clip: "Cắt phần hiển thị (cách cũ, hay dùng để ẩn chữ nhưng vẫn cho trình đọc màn hình).",
    "scroll-snap-type": "Khi cuộn, tự dừng khớp từng mục (y mandatory: bắt buộc khớp theo chiều dọc).",
    "scroll-snap-align": "Mỗi mục khớp vào vị trí nào (start là sát đầu).", "scroll-snap-stop": "always: không cho cuộn lướt qua mục này.",
    "scroll-padding-top": "Chừa khoảng trên khi cuộn tới (để không bị thanh menu ghim che).", "scroll-behavior": "smooth: cuộn mượt.",
    "overscroll-behavior": "Không cho cuộn lan sang trang bên dưới khi chạm cuối.", "scrollbar-width": "Độ dày thanh cuộn (none là ẩn).",
    "--bg": "Biến màu nền trang.", "--text": "Biến màu chữ.", "--link": "Biến màu liên kết.", "--accent": "Biến màu nhấn (nút, điểm nổi bật).",
    "--surface": "Biến màu nền của khung/thẻ.", "--border": "Biến màu viền.", "--shadow": "Biến màu bóng đổ.", "--header-height": "Biến chiều cao thanh đầu trang."
};

// Giải thích giá trị CSS thường gặp: [thuộc tính][giá trị] -> ý nghĩa
window.BOT_KNOWLEDGE.cssValues = {
    display: { flex: "xếp các phần tử con thành hàng ngang linh hoạt", grid: "chia thành lưới hàng và cột", block: "chiếm trọn một dòng", "inline-block": "nằm trên dòng chữ nhưng đặt được kích thước", inline: "nằm trên dòng chữ", none: "ẩn hoàn toàn", "inline-flex": "flex nhưng nằm trên dòng chữ" },
    position: { sticky: "cuộn tới thì dính lại, không trôi đi", fixed: "cố định trên màn hình", relative: "làm mốc để phần tử con absolute bám theo", absolute: "đặt theo phần tử cha gần nhất có position" },
    "justify-content": { center: "căn giữa", "space-between": "dạt hai đầu, chia đều khoảng giữa", "space-around": "chia đều khoảng trống", "flex-end": "dồn về cuối", "flex-start": "dồn về đầu" },
    "align-items": { center: "căn giữa theo chiều dọc", stretch: "kéo giãn bằng nhau", "flex-start": "dồn lên đầu", "flex-end": "dồn xuống cuối" },
    "text-align": { center: "căn giữa", right: "căn phải", left: "căn trái", justify: "căn đều hai bên" },
    "object-fit": { cover: "phủ kín khung, cắt phần thừa", contain: "hiện trọn, có thể chừa khoảng trống" },
    cursor: { pointer: "hiện bàn tay, báo hiệu bấm được" },
    overflow: { hidden: "cắt bỏ phần tràn", auto: "hiện thanh cuộn khi cần", scroll: "luôn có thanh cuộn" },
    "flex-direction": { column: "xếp dọc từ trên xuống", row: "xếp ngang" },
    "white-space": { nowrap: "không xuống dòng" },
    "pointer-events": { none: "bỏ qua chuột" }
};

// ===== TÓM TẮT NGẮN CHO AI: AI chỉ cần hiểu sơ về dự án, không đọc mã nguồn =====
window.BOT_KNOWLEDGE.project.brief =
    "Dự án: website mô phỏng mạng xã hội của Nhóm 5 (lớp 12A2, THPT Lê Thành Phương), môn Tin học. Chỉ dùng HTML, CSS, JavaScript thuần, không framework, không máy chủ hay cơ sở dữ liệu. " +
    "Dữ liệu người dùng (thích, bình luận, chia sẻ, giao diện, cỡ chữ) lưu bằng localStorage nên chỉ nằm trên máy người xem.\n" +
    "Các trang: index.html (Bảng tin: 20 bài ảnh/video, mỗi bài là một thẻ table), reels.html (18 video YouTube nhúng bằng iframe, cuộn kiểu TikTok), profile.html (hồ sơ 6 thành viên, có thẻ audio giọng nói), about.html (giới thiệu dự án, bảng thông tin nhóm).\n" +
    "Các file: css/style.css (bố cục, thẻ bài đăng, reels, hồ sơ), css/theme.css (biến màu cho 4 giao diện sáng, dịu, tối vừa, tối), js/theme.js (thanh đổi giao diện, cỡ chữ, toàn màn hình), js/feed.js (Thích, Bình luận, Trả lời, Chia sẻ), " +
    "js/reels.js (chỉ video đang xem mới nạp iframe, dùng IntersectionObserver), js/utils.js (hàm dùng chung), và bot.js, ai-client.js, source-reader.js, knowledge.js là của trợ lý AI này.\n" +
    "Cách hoạt động chính: đổi giao diện = đổi thuộc tính data-theme trên thẻ html, CSS dùng var(--biến màu). Reels dùng scroll-snap-type: y mandatory để mỗi lần cuộn dừng đúng một video. " +
    "Nút Thích/Bình luận/Chia sẻ do feed.js gắn sự kiện click rồi ghi vào localStorage. Trợ lý AI: bật chế độ chọn, bấm một thẻ rồi bấm nút câu hỏi thì trả lời ngay từ kho có sẵn, câu hỏi tự do thì hỏi Gemini.";

// ===== TÊN GỌI CỦA THẺ (dùng cho nhãn khi rê chuột, dòng "Đang chọn", và câu trả lời "Đây là gì") =====
// names: tên tiếng Việt thường gọi, theo đúng cách nhóm muốn gọi. Thẻ li, input được chỉnh thêm trong nameOf() bên dưới.
window.BOT_KNOWLEDGE.names = {
    // tiêu đề và chữ
    h1: "tiêu đề chính", h2: "tiêu đề con", h3: "tiêu đề nhỏ", h4: "tiêu đề nhỏ hơn", h5: "tiêu đề rất nhỏ", h6: "tiêu đề nhỏ nhất",
    p: "đoạn văn", span: "đoạn chữ nhỏ", b: "chữ đậm", strong: "chữ nhấn mạnh (đậm)", i: "chữ nghiêng", em: "chữ nhấn mạnh (nghiêng)",
    u: "chữ gạch chân", s: "chữ gạch ngang", small: "chữ nhỏ", mark: "chữ tô sáng", sup: "chữ nhỏ nâng lên (số mũ)", sub: "chữ nhỏ hạ xuống",
    code: "đoạn mã", pre: "khối chữ giữ nguyên định dạng", blockquote: "đoạn trích dẫn", abbr: "chữ viết tắt", time: "ngày giờ", label: "nhãn của ô nhập",
    br: "chỗ xuống dòng", hr: "đường kẻ ngang",
    // danh sách
    ul: "danh sách không xếp thứ tự", ol: "danh sách có xếp thứ tự", li: "một mục trong danh sách", menu: "danh sách lệnh",
    dl: "danh sách mô tả", dt: "tên của một mục mô tả", dd: "phần mô tả của một mục",
    // liên kết, nút, ảnh, media
    a: "liên kết", button: "nút bấm", img: "ảnh", picture: "khung chứa ảnh", figure: "khung ảnh kèm chú thích", figcaption: "chú thích của ảnh",
    video: "video", audio: "âm thanh", iframe: "khung nhúng trang khác", canvas: "khung vẽ", svg: "hình vẽ vector", source: "nguồn của video/âm thanh/ảnh",
    // bảng
    table: "bảng", caption: "tiêu đề của bảng", thead: "phần đầu của bảng", tbody: "phần thân của bảng", tfoot: "phần cuối của bảng",
    tr: "một hàng của bảng", td: "một ô của bảng", th: "một ô tiêu đề của bảng", colgroup: "nhóm cột của bảng", col: "một cột của bảng",
    // khung chứa và bố cục
    div: "khung chứa", section: "khối nội dung", article: "bài viết", aside: "khung phụ bên lề", header: "phần đầu trang (hoặc đầu một khối)",
    footer: "phần chân trang (hoặc cuối một khối)", main: "nội dung chính", nav: "thanh menu điều hướng", body: "phần thân trang", html: "thẻ gốc của trang",
    // tương tác
    details: "khối đóng/mở", summary: "dòng bấm để đóng/mở", form: "biểu mẫu", input: "ô nhập",
    textarea: "ô nhập nhiều dòng", select: "ô chọn từ danh sách", option: "một lựa chọn trong danh sách", fieldset: "nhóm ô nhập", legend: "tên của nhóm ô nhập",
    progress: "thanh tiến độ", meter: "thanh đo mức",
    // phần khai báo (không hiện ra màn hình)
    head: "phần khai báo của trang", title: "tiêu đề trang (hiện trên tab trình duyệt)", meta: "thông tin phụ của trang", link: "khai báo file ngoài (thường là file CSS)",
    script: "đoạn mã JavaScript", style: "đoạn CSS viết thẳng trong trang", noscript: "nội dung dự phòng khi tắt JavaScript", template: "mẫu HTML để JavaScript dùng lại"
};

// Thẻ đơn: không có thẻ đóng (viết <img ...> chứ không có </img>). Mọi thẻ còn lại là thẻ đôi: <tên>…</tên>.
window.BOT_KNOWLEDGE.singleTags = ["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"];

// Thẻ input gọi theo thuộc tính type
window.BOT_KNOWLEDGE.inputNames = {
    text: "ô nhập chữ", search: "ô tìm kiếm", email: "ô nhập email", password: "ô nhập mật khẩu", number: "ô nhập số", tel: "ô nhập số điện thoại", url: "ô nhập địa chỉ web",
    checkbox: "ô tick chọn", radio: "ô chọn một trong nhiều", range: "thanh kéo chọn giá trị", color: "ô chọn màu", date: "ô chọn ngày", time: "ô chọn giờ",
    "datetime-local": "ô chọn ngày và giờ", month: "ô chọn tháng", week: "ô chọn tuần", file: "ô chọn tệp từ máy", hidden: "ô ẩn (không hiện ra)",
    submit: "nút gửi biểu mẫu", reset: "nút xóa trắng biểu mẫu", button: "nút bấm", image: "nút bấm hình ảnh"
};

// Trả về { tag, name, single, type } cho một phần tử thật trên trang.
// name: tên tiếng Việt; single: true nếu là thẻ đơn; type: giá trị type của input (nếu là input).
window.BOT_KNOWLEDGE.nameOf = function (el) {
    const k = window.BOT_KNOWLEDGE;
    const tag = el.localName;
    const out = { tag, name: (k.names && k.names[tag]) || "thẻ " + tag, single: (k.singleTags || []).includes(tag), type: "" };
    if (tag === "li") {
        const parent = el.parentElement ? el.parentElement.localName : "";
        if (parent === "ol") out.name = "một mục trong danh sách có xếp thứ tự";
        else if (parent === "ul" || parent === "menu") out.name = "một mục trong danh sách không xếp thứ tự";
    } else if (tag === "input") {
        out.type = (el.getAttribute("type") || "text").toLowerCase();
        out.name = (k.inputNames && k.inputNames[out.type]) || "ô nhập";
    }
    return out;
};

// ===== CÂU TRẢ LỜI VIẾT SẴN CHO CÁC CÂU GỢI Ý =====
// Bấm câu gợi ý là hiện ngay câu trả lời này, KHÔNG gọi AI (không cần API key). Khóa phải GIỐNG HỆT câu gợi ý ở mục suggestions.
// Mỗi câu trả lời đi theo thứ tự: ý chính, thẻ HTML, CSS, JavaScript (logic).
window.BOT_KNOWLEDGE.answers = {
    "Giải thích 4 theme": [
        '**Ý chính:** 4 giao diện (Sáng, Dịu, Tối vừa, Tối) là 4 bộ biến màu. Đổi giao diện = đổi một thuộc tính `data-theme` trên thẻ `<html>`, cả trang đổi màu theo.',
        '',
        '**1. HTML** — 4 nút tròn trong `.theme-switch` (thanh công cụ ở đầu trang). Các nút này do JavaScript tạo ra (`js/theme.js`), mỗi nút mang `data-theme-id="light"`, `"soft"`, `"dim"`, `"dark"`.',
        '',
        '**2. CSS** — `css/theme.css` có 4 khối, mỗi khối khai báo CÙNG một bộ tên biến nhưng giá trị khác nhau:',
        '• `:root, [data-theme="light"]` (dòng 6-7, mặc định): nền kem, hồng phấn, xanh trời, bạc hà; chữ xanh đen `#26324a`.',
        '• `[data-theme="soft"]` (dòng 28): nền tím oải hương, hồng, xanh ngọc, xanh xô thơm.',
        '• `[data-theme="dim"]` (dòng 49): nền xanh navy, tím mận, đỏ tía, xanh lam đậm; chữ sáng `#eef1fb`.',
        '• `[data-theme="dark"]` (dòng 70): nền gần đen pha navy, tím, xanh lá đậm; chữ `#e6e9f5`.',
        'Các biến chính: `--bg` (nền), `--text` (chữ), `--heading` (tiêu đề), `--link`, `--surface` (nền khung), `--border`, `--accent`, `--shadow`. `css/style.css` chỉ viết màu bằng `var(--tên-biến)`, nên không phải viết lại CSS cho từng giao diện.',
        '',
        '**3. JavaScript** — bấm nút thì hàm `applyTheme(id)` (`js/theme.js`, dòng 30) làm 3 việc:',
        '• `document.documentElement.setAttribute("data-theme", id)` — đổi thuộc tính trên `<html>`, trình duyệt tự áp bộ biến màu tương ứng.',
        '• Lưu `id` vào `localStorage` với khóa `site-theme` để lần sau còn nhớ.',
        '• Đánh dấu nút đang chọn (`is-selected`, `aria-pressed`).',
        '',
        '**4. Nhớ lựa chọn mà không nháy màu** — thẻ `<script>` nhỏ trong `<head>` của mỗi trang đọc `site-theme` rồi đặt `data-theme` ngay khi trang vừa tải (chưa có giá trị thì dùng `light`), nên mở trang là đúng màu ngay.'
    ].join("\n"),

    "Giải thích 4 cỡ chữ": [
        '**Ý chính:** 4 nút "A" (Nhỏ, Vừa, Lớn, Rất lớn) đổi cỡ chữ GỐC của thẻ `<html>`. Mọi kích thước khác trong CSS đều viết bằng đơn vị `rem` (1rem = cỡ chữ gốc), nên chữ, nút, khoảng cách, khung đều phóng to hoặc thu nhỏ theo.',
        '',
        '**1. HTML** — 4 nút trong `.size-switch`, do JavaScript tạo ra (`js/theme.js`), mỗi nút mang `data-size-id="sm"`, `"md"`, `"lg"`, `"xl"`.',
        '',
        '**2. CSS** — `css/style.css`, dòng 8-11:',
        '• `html[data-size="sm"] { font-size: 14px; }` — Nhỏ',
        '• `html[data-size="md"] { font-size: 16px; }` — Vừa (mặc định)',
        '• `html[data-size="lg"] { font-size: 18px; }` — Lớn',
        '• `html[data-size="xl"] { font-size: 20px; }` — Rất lớn',
        'Trên điện thoại (`@media (max-width: 40rem)`, dòng 533-536) mỗi mức giảm 1px: 13, 15, 17, 19px. Chữ "A" trên 4 nút to dần nhờ `.size-switch button[data-size-id="sm"] { font-size: 0.6875rem }`... (dòng 108-111).',
        '',
        '**3. JavaScript** — bấm nút thì `applySize(id)` (`js/theme.js`, dòng 36): đặt `data-size` trên `<html>` bằng `setAttribute`, lưu vào `localStorage` khóa `site-size`. Script nhỏ trong `<head>` đọc lại khi tải trang (mặc định `md`), giống cách nhớ giao diện.',
        '',
        '**4. Hệ quả** — đổi cỡ chữ thì chiều cao thanh menu ghim cũng đổi; `ResizeObserver` trong `js/theme.js` đo lại và cập nhật biến `--header-height` để phần còn lại của trang (ví dụ Reels) vẫn vừa khít.'
    ].join("\n"),

    "Giải thích tại sao ghim được menu": [
        '**Ý chính:** thanh đầu trang (thanh công cụ + menu các tab) dùng `position: sticky`: cuộn tới khi chạm mép trên màn hình thì dính lại, không trôi đi nữa.',
        '',
        '**1. HTML** — `<header class="site-header">` nằm ngay trong `<body>`, bên trong có thanh công cụ (do JavaScript chèn vào) và `<nav class="site-nav">` chứa 4 liên kết. Tab của trang đang xem có `aria-current="page"`.',
        '',
        '**2. CSS** — `.site-header` ở `css/style.css`, dòng 61-72:',
        '• `position: sticky` — thẻ nằm đúng chỗ khi chưa cuộn, cuộn tới đâu mà chạm mép thì dính lại ở mép đó.',
        '• `top: 0` — mép để dính là mép trên của màn hình.',
        '• `z-index: 900` — nằm đè lên nội dung khác khi nội dung chạy ngang qua.',
        '• `background: var(--header-bg)` — nền hơi trong suốt; `backdrop-filter: blur(10px)` làm mờ phần phía sau, trông như kính mờ.',
        '• `border-bottom` và `box-shadow` — viền và bóng để tách thanh khỏi nội dung.',
        '',
        '**3. JavaScript** — hàm `syncHeaderHeight` (`js/theme.js`, dòng 43) đo chiều cao thật của thanh bằng `offsetHeight`, ghi vào biến CSS `--header-height`, và dùng `ResizeObserver` để cập nhật lại mỗi khi chiều cao đổi (đổi cỡ chữ, màn hình hẹp làm menu xuống dòng). Biến này được dùng ở:',
        '• `scroll-padding-top: calc(var(--header-height) + 1rem)` (`style.css`, dòng 15) — bấm liên kết nhảy trong trang thì phần đích không bị thanh ghim che.',
        '• Trang Reels: `--feed-height: calc(100dvh - var(--header-height))` — video có chiều cao đúng phần màn hình còn lại dưới thanh ghim.'
    ].join("\n"),

    "Giải thích AI mini được tạo như thế nào": [
        '**Ý chính:** AI mini không có thẻ nào viết sẵn trong HTML. Mỗi trang chỉ nạp vài file `.js` và một file `.css`, rồi JavaScript tự dựng cả khung chat lên trang.',
        '',
        '**1. Nạp vào trang** — cuối mỗi trang HTML có các thẻ `<script>`: `config.js`, `knowledge.js`, `source-reader.js`, `ai-client.js`, `bot.js`, cùng `<link href="css/bot.css">` ở `<head>`.',
        '',
        '**2. Dựng giao diện (`js/bot.js`)** — tạo `<div id="bot-root">` bằng `document.createElement`, đổ HTML vào bằng `innerHTML` và gắn vào cuối `<body>`: nút tròn (ảnh `img/bot.png`), khung chat (đầu khung, nút chế độ chọn, các nút câu hỏi, danh sách tin nhắn, ô nhập). Nút tròn kéo thả được bằng các sự kiện `pointerdown/pointermove`, vị trí lưu trong `localStorage`.',
        '',
        '**3. CSS (`css/bot.css`)** — `#bot-root` dùng `position: fixed` (dính góc màn hình, không trôi khi cuộn) và `z-index: 1000` (nằm trên trang). Nút tròn dùng `border-radius: 50%`, khung chat là khối `display: flex` xếp dọc.',
        '',
        '**4. Chế độ chọn thẻ** — khi bật, `bot.js` duyệt các thẻ trên trang, vẽ khung viền màu lên một lớp phủ `#bot-overlay` (`position: fixed`, `pointer-events: none` nên không cản chuột). Bấm vào đâu thì chọn thẻ nhỏ nhất có khung chứa điểm bấm.',
        '',
        '**5. Các nút câu hỏi** — `js/source-reader.js` đọc mã nguồn dự án (tải các file, hoặc dùng `js/source-bundle.js` khi mở bằng `file://`), tìm thẻ đang chọn nằm ở dòng nào, CSS nào áp dụng, JavaScript nào nhắc tới, rồi soạn câu trả lời ngay trong trình duyệt, không cần AI. `js/knowledge.js` là kho kiến thức viết sẵn (tên thẻ, giải thích thuộc tính, bản đồ dự án).',
        '',
        '**6. Câu hỏi tự do** — `js/ai-client.js` gọi Gemini bằng `fetch` (nhận chữ dần dần kiểu streaming). Model lỗi hoặc hết lượt thì tự đổi model khác. API key do người dùng tự nhập, chỉ lưu trong `localStorage` của trình duyệt họ.',
        '',
        '**7. Nhớ cuộc trò chuyện** — mỗi trang là một file HTML riêng, sang trang khác thì cả trang tải lại và biến JavaScript mất hết, nên `bot.js` ghi tin nhắn vào `localStorage` (khóa `bot-chat-v1`) rồi dựng lại ở trang mới.'
    ].join("\n"),

    "Giải thích video reels được nhúng như thế nào": [
        '**Ý chính:** video là video YouTube nhúng bằng thẻ `<iframe>`. Nhưng trong `reels.html` KHÔNG có sẵn iframe nào: có 18 video mà nạp cùng lúc thì rất nặng, nên JavaScript chỉ tạo iframe cho video đang xem.',
        '',
        '**1. HTML (`reels.html`)** — `<main class="reel-feed">` chứa 18 thẻ `<section class="reel-slide" data-video-id="...">`. `data-video-id` là mã video YouTube. Mỗi khung `.reel-frame` chỉ có:',
        '• `<img class="reel-poster" src="https://i.ytimg.com/vi/<mã>/hqdefault.jpg" loading="lazy">` — ảnh bìa lấy từ YouTube.',
        '• `<button class="reel-shield">` — lớp trong suốt phủ lên video để bắt cú bấm phát/dừng.',
        '• Hàng nút `.reel-actions`: Thích, Chia sẻ, Bật tiếng, Reel trước, Reel sau.',
        '',
        '**2. JavaScript (`js/reels.js`) — luồng chạy**',
        '• `IntersectionObserver` (dòng 58, `threshold: 0.6`) theo dõi reel nào đang hiện từ 60% trở lên. Chờ 150ms (`ACTIVATE_DELAY`) để cuộn nhanh không nạp nhầm các video lướt qua.',
        '• `activate(slide)` gỡ iframe của reel trước (`unloadVideo`, hiện lại ảnh bìa) rồi gọi `loadVideo(slide)`.',
        '• `loadVideo` tạo `iframe` bằng `document.createElement("iframe")` và đặt `src` = `https://www.youtube.com/embed/<mã>?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=<mã>&enablejsapi=1`: `autoplay` tự phát, `mute=1` tắt tiếng (trình duyệt chỉ cho tự phát khi tắt tiếng), `controls=0` ẩn thanh điều khiển của YouTube, `loop` + `playlist` để lặp lại, `enablejsapi` cho phép điều khiển từ bên ngoài.',
        '• Khi iframe tải xong (`load`), ảnh bìa được ẩn đi.',
        '',
        '**3. Điều khiển video** — dùng `postMessage` gửi lệnh `playVideo`, `pauseVideo`, `mute`, `unMute` vào iframe (`sendCommand`, dòng 19), và lắng nghe sự kiện `message` từ `youtube.com` để biết đang phát hay tạm dừng, từ đó đổi class `is-paused`.',
        '',
        '**4. CSS (`css/style.css`)**',
        '• `.reel-feed { overflow-y: auto; scroll-snap-type: y mandatory }` — cuộn dừng khớp đúng từng video.',
        '• `.reel-slide { scroll-snap-align: start; scroll-snap-stop: always }` — mỗi video cao bằng phần màn hình còn lại dưới menu ghim.',
        '• `.reel-frame { aspect-ratio: 9 / 16 }` — khung dọc kiểu TikTok.',
        '• `.reel-video { position: absolute; inset: 0; width: 100%; height: 100% }` — iframe phủ kín khung.'
    ].join("\n")
};


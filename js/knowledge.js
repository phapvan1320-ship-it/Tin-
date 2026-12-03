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
        { selector: ".page-reels .reel-slide", text: "Khung chứa một video reel chiếm trọn chiều cao còn lại dưới thanh ghim. Định dạng ở css/style.css, mục .reel-slide." },
        { selector: ".page-reels iframe", text: "Video YouTube dạng reel. Tỉ lệ 9:16, tự co theo chiều rộng và chiều cao còn lại dưới menu ghim." },
        { selector: ".post-footer", text: "Phần chân bài đăng gồm hàng nút Thích, Bình luận, Chia sẻ và khung bình luận (js/feed.js)." },
        { selector: "audio", text: "Thanh phát giọng nói của thành viên. File nằm trong thư mục sound/." },
        { selector: ".page-profile .member-card", text: "Khung hồ sơ của một thành viên: gồm hàng trên (ảnh và thông tin cơ bản) và hàng dưới (sở thích, bạn bè). Định dạng ở css/style.css, mục .page-profile." },
        { selector: ".avatar-cell", text: "Ô chứa ảnh đại diện, rộng 150px và căn giữa (class avatar-cell, định dạng trong CSS)." },
        { selector: ".profile-avatar", text: "Ảnh đại diện tròn, rộng 8rem cao 8rem, có viền (class profile-avatar)." },
        { selector: ".info-table", text: "Bảng chia 2 cột của trang Thông tin web: thông tin nhóm bên trái, danh sách thành viên bên phải." },
        { selector: ".image-row", text: "Khung chứa nhiều ảnh nằm cạnh nhau. Dùng display: flex để xếp ngang, gap để cách nhau 0.75rem." },
        { selector: ".read-more", text: "Nút 'Xem thêm bình luận' dùng màu link của theme, bấm để mở toàn bộ bình luận đang thu gọn (js/feed.js)." },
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
        brief: "Website tĩnh mô phỏng mạng xã hội của Nhóm 5 (HTML, CSS, JavaScript thuần, không có máy chủ, lưu tương tác bằng localStorage), gồm 4 trang: Trang chủ/Bảng tin (index.html), Reels (reels.html), Trang cá nhân (profile.html) và Thông tin web (about.html), kèm Trợ lý AI mini.",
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
    "Các trang: index.html (Bảng tin: 22 bài ảnh/video, mỗi bài là một thẻ table), reels.html (18 video YouTube nhúng bằng iframe, cuộn kiểu TikTok), profile.html (hồ sơ 6 thành viên, có thẻ audio giọng nói), about.html (giới thiệu dự án, bảng thông tin nhóm).\n" +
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
        "**Luồng hoạt động của 4 theme:**",
        "",
        "1. **Người dùng bấm nút màu:** `js/theme.js` tạo sẵn 4 nút tròn (Sáng, Dịu, Tối vừa, Tối). Khi bấm một nút, hàm `applyTheme()` gắn thuộc tính `data-theme` tương ứng lên thẻ gốc `<html>` và lưu lựa chọn vào `localStorage`.",
        "2. **CSS tự đổi màu toàn trang:** Khi `<html>` đổi `data-theme` (ví dụ `data-theme=\"dark\"`), trình duyệt tự kích hoạt bộ biến màu `[data-theme=\"dark\"]` trong `css/theme.css`. Vì toàn bộ `css/style.css` viết màu qua `var(--bg)`, `var(--text)`, `var(--accent)`... nên cả trang đổi màu ngay lập tức.",
        "3. **Chuyển trang hoặc tải lại vẫn nhớ:** Ngay trong `<head>` của mỗi trang có một đoạn `<script>` chạy trước khi vẽ giao diện để đọc `localStorage` và đặt lại `data-theme` cho `<html>`, giúp trang mới không bị nháy màu.",
        "",
        "**JavaScript (bắt thao tác bấm & đổi thuộc tính):**",
        "```javascript",
        "function applyTheme(id) {",
        "    document.documentElement.setAttribute(\"data-theme\", id);",
        "    localStorage.setItem(\"site-theme\", id);",
        "}",
        "```",
        "",
        "**CSS (bộ biến màu kích hoạt theo `data-theme`):**",
        "```css",
        "[data-theme=\"dark\"] {",
        "    --bg: linear-gradient(...);",
        "    --text: #e6e9f5;",
        "    --accent: #c4b5fd;",
        "}",
        "```",
        "",
        "**HTML `<head>` (khôi phục ngay khi mở trang):**",
        "```html",
        "<script>",
        "document.documentElement.setAttribute(\"data-theme\", localStorage.getItem(\"site-theme\") || \"light\");",
        "</script>",
        "```",
        "",
        "- `data-theme`: Công tắc trên `<html>` quyết định bộ biến màu nào được dùng.",
        "- `var(--...)`: Giúp CSS dùng chung một tên biến cho cả 4 giao diện.",
        "- `localStorage`: Lưu theme đã chọn để không mất khi chuyển tab hoặc F5."
    ].join("\n"),

    "Giải thích 4 cỡ chữ": [
        "**Luồng hoạt động của 4 cỡ chữ:**",
        "",
        "1. **Người dùng bấm nút chữ `A` (Nhỏ, Vừa, Lớn, Rất lớn):** Hàm `applySize()` trong `js/theme.js` ghi nhớ phần tử đang nằm ở giữa màn hình (`findCenterAnchor`), gắn `data-size` lên thẻ `<html>` và lưu vào `localStorage`.",
        "2. **Toàn trang co giãn theo `rem`:** CSS trong `css/style.css` đổi `font-size` gốc của `<html>` (`14px`, `16px`, `18px`, `20px`). Vì chữ và khung bài viết dùng đơn vị `rem` (1rem = cỡ chữ gốc của `<html>`), cả trang tự phóng to hoặc thu nhỏ đồng bộ (riêng thanh header và khung bot khóa `15px` để không bị vỡ).",
        "3. **Giữ đúng nội dung đang xem & nhớ khi chuyển trang:** Sau khi co giãn, `applySize()` cuộn bù lại đúng vị trí phần tử ở giữa màn hình để không bị nhảy sang bài khác, đồng thời `<script>` trong `<head>` khôi phục `data-size` mỗi khi mở trang mới.",
        "",
        "**JavaScript (đổi cỡ & giữ nguyên phần giữa màn hình):**",
        "```javascript",
        "function applySize(id, preserveScroll) {",
        "    document.documentElement.setAttribute(\"data-size\", id);",
        "    localStorage.setItem(\"site-size\", id);",
        "    // Tính độ lệch của phần tử neo ở giữa và cuộn bù lại",
        "}",
        "```",
        "",
        "**CSS (đổi `1rem` gốc theo `data-size`):**",
        "```css",
        "html[data-size=\"sm\"] { font-size: 14px; }",
        "html[data-size=\"md\"] { font-size: 16px; }",
        "html[data-size=\"lg\"] { font-size: 18px; }",
        "html[data-size=\"xl\"] { font-size: 20px; }",
        "```",
        "",
        "- `rem`: Đơn vị tính theo `font-size` của `<html>`, giúp đổi 1 chỗ mà cả trang co giãn theo.",
        "- `findCenterAnchor`: Neo vào nội dung đang đọc ở giữa màn hình để tăng cỡ không bị trôi chỗ khác.",
        "- `localStorage`: Giữ nguyên cỡ chữ đã chọn qua các trang."
    ].join("\n"),

    "Giải thích tại sao ghim được menu": [
        "**Luồng hoạt động của thanh menu ghim:**",
        "",
        "1. **Đặt thanh menu ở đầu trang:** Thanh menu nằm trong thẻ `<header class=\"site-header\">` ngay trên cùng trang web.",
        "2. **Bật chế độ dính (sticky):** CSS gắn cho `.site-header` hai thuộc tính cốt lõi là **`position: sticky`** và **`top: 0`**.",
        "3. **Ghim lại khi người dùng cuộn:** Lúc mới mở trang, thanh menu nằm bình thường ở đầu trang; khi bạn cuộn xuống khiến mép trên của nó chạm đúng đỉnh màn hình (`top: 0`), trình duyệt lập tức giữ chặt nó đứng yên ở đó suốt lúc cuộn.",
        "",
        "**CSS:**",
        "```css",
        ".site-header {",
        "    position: sticky;",
        "    top: 0;",
        "}",
        "```",
        "",
        "- `position: sticky`: Cho phép thanh chạy theo trang lúc đầu rồi tự \"dính\" lại khi chạm ngưỡng.",
        "- `top: 0`: Mốc kích hoạt dính — chạm đúng mép trên màn hình (cách đỉnh `0px`) là ghim cứng."
    ].join("\n"),

    "Giải thích AI mini được tạo như thế nào": [
        "**Luồng hoạt động của Trợ lý AI mini:**",
        "",
        "1. **Tự dựng giao diện khi mở trang:** Trong HTML không viết sẵn khung chat. Khi tải trang, `js/bot.js` tạo `<div id=\"bot-root\">` (nút tròn, khung chat, cửa sổ chức năng), gắn lên góc màn hình (`position: fixed`) và khôi phục lịch sử chat từ `localStorage` để chuyển tab không bị mất cuộc trò chuyện.",
        "2. **Khi dùng chế độ Giải thích (chọn thẻ):** `bot.js` vẽ khung màu lên lớp phủ `#bot-overlay`, xác định thẻ người dùng bấm chọn rồi nhờ `js/source-reader.js` (đọc file qua `fetch` hoặc `js/source-bundle.js` khi mở `file://`) trích đúng phần trọng tâm HTML/CSS/JS của thẻ đó.",
        "3. **Khi hỏi gợi ý hoặc chat tự do:** Bấm câu gợi ý thì lấy đáp án sẵn trong `js/knowledge.js`; còn khi gõ câu hỏi mới hoặc hỏi lại cho dễ hiểu, `js/ai-client.js` gửi yêu cầu streaming tới Gemini bằng API key lưu trên máy người dùng và tự đổi model dự phòng nếu model trước bị lỗi.",
        "",
        "**JavaScript (tạo widget & nổi cố định góc màn hình):**",
        "```javascript",
        "const root = document.createElement(\"div\");",
        "root.id = \"bot-root\";",
        "document.body.appendChild(root);",
        "```",
        "",
        "**CSS (nổi trên mọi nội dung):**",
        "```css",
        "#bot-root {",
        "    position: fixed;",
        "    right: 16px;",
        "    bottom: 16px;",
        "    z-index: 1000;",
        "}",
        "```",
        "",
        "- `js/source-reader.js` + `source-bundle.js`: Giúp trợ lý đọc được mã nguồn thật kể cả khi mở trực tiếp bằng `file://`.",
        "- `localStorage`: Lưu cuộc trò chuyện, vị trí nút bot và API key riêng của người dùng.",
        "- `js/ai-client.js`: Gọi Gemini dạng streaming và tự chuyển model khi hết lượt."
    ].join("\n"),

    "Giải thích video reels được nhúng như thế nào": [
        "**Luồng hoạt động của trang Reels:**",
        "",
        "1. **Mở trang chỉ nạp ảnh bìa cho nhẹ:** Trong `reels.html` có 18 `<section class=\"reel-slide\" data-video-id=\"...\">`, lúc đầu mỗi khung chỉ hiển thị ảnh bìa từ YouTube (`.reel-poster`) chứ không tạo sẵn 18 `<iframe>` cùng lúc để tránh đơ máy.",
        "2. **Cuộn từng video & nhận diện video đang xem:** CSS `scroll-snap-type: y mandatory` trên `.reel-feed` ép mỗi lần cuộn dừng đúng một video. `IntersectionObserver` trong `js/reels.js` theo dõi slide nào đang hiện từ 60% trở lên để gọi `activate(slide)`.",
        "3. **Nạp `<iframe>` duy nhất cho video đang xem & điều khiển:** `activate()` gỡ `<iframe>` của video cũ và tạo `<iframe>` YouTube mới cho slide hiện tại (`autoplay=1&mute=1&enablejsapi=1`). Khi bấm `.reel-shield` hoặc nút loa `.reel-sound`, JavaScript gửi lệnh `playVideo`/`pauseVideo`/`mute`/`unMute` vào `<iframe>` qua `postMessage`.",
        "",
        "**HTML (`reels.html` lưu mã video thay vì tạo sẵn `<iframe>`):**",
        "```html",
        "<section class=\"reel-slide\" data-video-id=\"JeGZAnu1MFU\">",
        "    <img class=\"reel-poster\" src=\"https://i.ytimg.com/vi/JeGZAnu1MFU/hqdefault.jpg\" loading=\"lazy\">",
        "</section>",
        "```",
        "",
        "**CSS (cuộn khớp từng video dọc 9:16):**",
        "```css",
        ".reel-feed { overflow-y: auto; scroll-snap-type: y mandatory; }",
        ".reel-frame { aspect-ratio: 9 / 16; }",
        "```",
        "",
        "**JavaScript (chỉ nạp iframe khi video xuất hiện trên màn hình):**",
        "```javascript",
        "const observer = new IntersectionObserver((entries) => {",
        "    if (entry.isIntersecting) activate(entry.target);",
        "}, { root: feed, threshold: 0.6 });",
        "```",
        "",
        "- `scroll-snap-type: y mandatory`: Giúp cuộn dừng dứt khoát từng video như TikTok.",
        "- `IntersectionObserver`: Chỉ nạp `<iframe>` cho đúng video đang xem để web nhẹ.",
        "- `postMessage`: Gửi lệnh phát, dừng, bật/tắt tiếng vào trình phát YouTube."
    ].join("\n")
};

// ===== KHO CÂU HỎI & ĐÁP ÁN NGỮ NGHĨA (qaBank) =====
// Hỗ trợ khớp các câu hỏi diễn đạt khác nhau cùng một ý, phân loại theo 5 kiểu câu hỏi,
// và gắn vị trí mã nguồn thật để AI ưu tiên trích đúng code dự án.
window.BOT_KNOWLEDGE.synonyms = [
    ["thanh menu", "thanh dieu huong", "menu", "nav", "header", "thanh dau trang"],
    ["ghim", "khong bi cuon mat", "luon o tren", "dung yen", "dinh lai", "sticky"],
    ["bo goc", "bo tron", "tron goc", "border-radius"],
    ["phong to", "re chuot", "di chuot", "hover", "zoom"],
    ["nut thich", "bam thich", "luot thich", "like", "tha tim", "bam tim"],
    ["binh luan", "comment", "tra loi", "reply"],
    ["chia se", "share", "sao chep lien ket"],
    ["am thanh", "nhac", "voice", "giong noi", "nghe duoc", "audio"],
    ["video", "reel", "reels", "youtube", "iframe", "tiktok"],
    ["giao dien", "theme", "mau nen", "sang toi", "dark mode"],
    ["co chu", "phong chu", "size", "co hien thi", "to nho"],
    ["luu", "localstorage", "bo nho", "tai lai trang", "co so du lieu", "database", "backend"],
    ["cai thien", "nang cap", "han che", "nhuoc diem", "phat trien", "thieu sot"]
];

window.BOT_KNOWLEDGE.qaBank = [
    {
        id: "sticky-header",
        type: "ui",
        selectors: [".site-header", ".site-nav", "nav"],
        patterns: [
            "Tại sao thanh menu lại bị ghim trên màn hình khi lướt web?",
            "Tại sao menu không bị cuộn mất?",
            "Làm sao để menu luôn ở trên màn hình?",
            "Thanh điều hướng được ghim bằng cách nào?",
            "Tại sao cuộn trang xuống mà thanh đầu trang vẫn đứng yên?"
        ],
        answer: "Vì thanh đầu trang chứa menu sử dụng thuộc tính CSS `position: sticky` kết hợp với `top: 0`, giúp giữ thanh này dính ở mép trên màn hình khi người dùng cuộn trang.",
        combinable: ["what", "look", "code", "do"],
        codeRefs: [{ file: "css/style.css", pattern: ".site-header {" }, { file: "js/theme.js", pattern: "function syncHeaderHeight" }]
    },
    {
        id: "card-border-radius",
        type: "ui",
        selectors: [".page-home table", ".member-card", ".info-table", ".media", ".action-button", ".site-nav a"],
        patterns: [
            "Tại sao các thẻ lại bo góc?",
            "Làm sao để khung bài viết và ảnh được bo tròn góc?",
            "Nút bấm và ảnh đại diện tròn nhờ thuộc tính gì?"
        ],
        answer: "Vì các khung bài đăng, ảnh và nút bấm sử dụng thuộc tính CSS `border-radius` (ví dụ `1rem` cho khung thẻ, `0.75rem` cho ảnh, `50%` cho ảnh đại diện tròn hoặc `999px` cho nút dạng viên thuốc), giúp bo tròn các góc thay vì vuông sắc.",
        combinable: ["what", "look", "code"],
        codeRefs: [{ file: "css/style.css", pattern: "border-radius" }]
    },
    {
        id: "hover-and-zoom",
        type: "ui",
        selectors: [".theme-switch button", ".reel-action", ".action-button", ".site-nav a", ".page-home img.media"],
        patterns: [
            "Tại sao khi rê chuột vào nút thì nó phóng to hoặc đổi màu?",
            "Hiệu ứng khi di chuột vào nút hoạt động thế nào?",
            "Làm sao để xem phóng to ảnh trên bảng tin?"
        ],
        answer: "Các nút như chọn theme và nút Reels dùng pseudo-class CSS `:hover` kết hợp `transform: scale(...)` và `transition` để phóng nhẹ mượt mà khi rê chuột; riêng ảnh bài đăng trên Trang chủ phóng to khi **nhấn giữ chuột phải** nhờ `js/zoom-preview.js` hiện lớp phủ `#zp-overlay` (không phóng to khi chỉ rê chuột).",
        combinable: ["what", "look", "code", "do"],
        codeRefs: [{ file: "css/style.css", pattern: ":hover { transform: scale" }, { file: "js/zoom-preview.js", pattern: "function show(" }]
    },
    {
        id: "theme-switch",
        type: "logic",
        selectors: [".theme-switch", ".theme-switch button"],
        patterns: [
            "Chức năng đổi 4 giao diện hoạt động như thế nào?",
            "Làm sao trang web đổi màu nền sáng tối mà vẫn nhớ khi chuyển trang?",
            "Cơ chế đổi theme của website là gì?"
        ],
        answer: "Website dùng 4 bộ biến màu trong `css/theme.css` theo thuộc tính `html[data-theme]`. Khi bấm nút tròn, hàm `applyTheme()` trong `js/theme.js` đổi `data-theme` trên thẻ `<html>` và lưu vào `localStorage` (`site-theme`), còn đoạn `<script>` nhỏ trong `<head>` đọc lại ngay lúc tải trang để không bị nháy màu.",
        combinable: ["what", "look", "code", "do"],
        codeRefs: [{ file: "css/theme.css", pattern: "[data-theme=\"dark\"]" }, { file: "js/theme.js", pattern: "function applyTheme" }]
    },
    {
        id: "size-switch",
        type: "logic",
        selectors: [".size-switch", ".size-switch button"],
        patterns: [
            "Chức năng đổi cỡ chữ hoạt động như thế nào?",
            "Tại sao bấm nút A thì cả chữ và khung trên trang to nhỏ theo?",
            "Làm sao khi đổi cỡ chữ trang không bị nhảy sang chỗ khác?"
        ],
        answer: "4 nút cỡ chữ đổi `font-size` gốc của thẻ `<html>` qua `data-size` (`14px`, `16px`, `18px`, `20px`). Vì kích thước nội dung dùng đơn vị `rem`, toàn trang co giãn đồng bộ; hàm `applySize()` trong `js/theme.js` còn neo phần tử ở giữa màn hình để nội dung đang xem không bị trôi mất.",
        combinable: ["what", "look", "code", "do"],
        codeRefs: [{ file: "css/style.css", pattern: "html[data-size=" }, { file: "js/theme.js", pattern: "function applySize" }]
    },
    {
        id: "like-button",
        type: "logic",
        selectors: [".action-like", ".reel-like"],
        patterns: [
            "Nút Thích hoạt động như thế nào?",
            "Tại sao bấm Thích thì số tăng lên và nút đổi màu?",
            "Bấm tim trên bài viết hoặc Reels xử lý bằng cách nào?"
        ],
        answer: "JavaScript gắn sự kiện `click` cho nút `.action-like` (`js/feed.js`) hoặc `.reel-like` (`js/reels.js`). Khi bấm, hàm đảo trạng thái thích trong biến `likes`, lưu vào `localStorage` (`post-likes` hoặc `reel-likes`), đổi thuộc tính `aria-pressed` cùng class `is-liked` để CSS đổi màu nút và cập nhật lại số lượt thích.",
        combinable: ["what", "look", "code", "do"],
        codeRefs: [{ file: "js/feed.js", pattern: "likeButton.addEventListener" }, { file: "css/style.css", pattern: ".action-like.is-liked" }]
    },
    {
        id: "comment-reply",
        type: "logic",
        selectors: [".action-comment", ".comment-section", ".comment-form", ".comment-list"],
        patterns: [
            "Chức năng bình luận và trả lời hoạt động ra sao?",
            "Gửi bình luận mới hiển thị lên web như thế nào?",
            "Tại sao chỉ hiện 3 bình luận rồi có nút Xem thêm?"
        ],
        answer: "Khi gửi form `.comment-form`, `js/feed.js` chặn tải lại trang bằng `e.preventDefault()`, tạo thẻ `<li>` mới qua `buildComment()`, gắn vào danh sách (hoặc vào `.reply-list` nếu đang trả lời) và lưu vào `localStorage` (`post-comments`). Danh sách có hơn 3 bình luận được gắn class `.is-collapsed` để CSS ẩn bớt và hiện nút Xem thêm.",
        combinable: ["what", "look", "code", "do"],
        codeRefs: [{ file: "js/feed.js", pattern: "form.addEventListener(\"submit\"" }, { file: "css/style.css", pattern: ".comment-list.is-collapsed" }]
    },
    {
        id: "share-button",
        type: "logic",
        selectors: [".action-share", ".reel-share"],
        patterns: [
            "Nút Chia sẻ hoạt động thế nào?",
            "Bấm Chia sẻ thì làm sao sao chép được liên kết?"
        ],
        answer: "Khi bấm `.action-share`, `js/feed.js` gọi `SiteUtils.shareLink()` (`js/utils.js`): ưu tiên mở hộp chia sẻ gốc của trình duyệt (`navigator.share`), nếu không hỗ trợ thì sao chép link kèm `#post-N` vào clipboard, hiện thông báo `.toast` và tăng số chia sẻ trong `localStorage`.",
        combinable: ["what", "look", "code", "do"],
        codeRefs: [{ file: "js/utils.js", pattern: "async function shareLink" }, { file: "js/feed.js", pattern: "shareButton.addEventListener" }]
    },
    {
        id: "profile-audio",
        type: "data",
        selectors: ["audio", ".member-card"],
        patterns: [
            "Làm thế nào để nghe được âm thanh hoặc giọng nói ngay trên web?",
            "Thẻ audio trong trang cá nhân hoạt động ra sao?"
        ],
        answer: "Trang cá nhân dùng thẻ HTML `<audio>` có thuộc tính `controls` và `src` trỏ tới file âm thanh trong thư mục `sound/` để người dùng phát trực tiếp trên trình duyệt. Điều kiện để nghe được là file âm thanh ở đúng đường dẫn trong `src` phải tồn tại (hiện `song_gio.m4a` đã có, còn `voice1.mp3` đang chờ bổ sung).",
        combinable: ["what", "look", "code", "do"],
        codeRefs: [{ file: "profile.html", pattern: "<audio src=" }]
    },
    {
        id: "reels-embed",
        type: "data",
        selectors: [".reel-feed", ".reel-slide", ".reel-frame", ".reel-video", ".reel-shield"],
        patterns: [
            "Video Reels lấy từ đâu và nhúng vào web như thế nào?",
            "Làm sao trang Reels cuộn từng video như TikTok mà không bị lag?",
            "Tại sao trong HTML của Reels không có sẵn thẻ iframe?"
        ],
        answer: "Dữ liệu video là các mã video YouTube lưu ở thuộc tính `data-video-id` trên từng `<section class=\"reel-slide\">`. `js/reels.js` dùng `IntersectionObserver` để chỉ tạo `<iframe>` nhúng YouTube cho video đang hiện trên màn hình (các video khác chỉ hiện ảnh bìa `.reel-poster`), kết hợp CSS `scroll-snap-type: y mandatory` để cuộn dừng khớp từng video.",
        combinable: ["what", "look", "code", "do"],
        codeRefs: [{ file: "js/reels.js", pattern: "function loadVideo" }, { file: "css/style.css", pattern: ".reel-feed {" }]
    },
    {
        id: "data-storage",
        type: "data",
        selectors: [],
        patterns: [
            "Dữ liệu thích và bình luận được lưu ở đâu?",
            "Website có cơ sở dữ liệu hay server không?",
            "Tại sao đổi máy hoặc xóa dữ liệu trình duyệt thì mất bình luận?"
        ],
        answer: "Đây là website tĩnh chỉ gồm HTML, CSS và JavaScript thuần, không có máy chủ hay cơ sở dữ liệu. Toàn bộ tương tác (lượt thích, bình luận, chia sẻ, theme, cỡ chữ, lịch sử chat) được lưu cục bộ trên trình duyệt của người xem bằng `localStorage` thông qua `SiteUtils.load/save` (`js/utils.js`).",
        combinable: ["what", "code", "do"],
        codeRefs: [{ file: "js/utils.js", pattern: "function load(" }, { file: "js/feed.js", pattern: "const KEYS =" }]
    },
    {
        id: "project-improvements",
        type: "review",
        selectors: [],
        patterns: [
            "Website còn điểm nào có thể cải thiện?",
            "Hạn chế và hướng phát triển của dự án này là gì?",
            "Nhược điểm của trang web hiện tại là gì?"
        ],
        answer: "Hiện tại web vẫn là web tĩnh nên lượt thích và bình luận chỉ lưu riêng trên từng máy bằng `localStorage`, các bài đăng đang viết tĩnh trong `index.html`, và phần voice trong `profile.html` còn thiếu file `sound/voice1.mp3`. Hướng cải thiện cụ thể là bổ sung đầy đủ file âm thanh, kết nối một backend/CSDL nhẹ (như Firebase) để đồng bộ bài đăng và bình luận giữa mọi người dùng, và nén nhẹ kích thước ảnh/video.",
        combinable: ["what", "do"],
        codeRefs: []
    }
];

// ===== TRỌNG TÂM THEO TỪNG THÀNH PHẦN CHÍNH CỦA WEBSITE =====
// Chỉ giữ phần làm nên điểm đặc biệt (cốt lõi HTML / CSS / JS) thay vì liệt kê toàn bộ code.
window.BOT_KNOWLEDGE.elementProfiles = [
    {
        selector: ".site-nav a[aria-current=\"page\"]",
        what: "`<a>` là thẻ HTML tạo liên kết chuyển trang. Đây là mục menu của trang bạn đang xem.",
        look: "Thuộc tính `aria-current=\"page\"` giúp CSS tô màu nền nổi bật (`background: var(--accent)`) để người xem biết mình đang ở trang nào.",
        do: "Khi bấm vào sẽ mở trang tương ứng qua thuộc tính `href`.",
        html: "<a href=\"...\" aria-current=\"page\">Trang hiện tại</a>",
        css: ".site-nav a[aria-current=\"page\"] {\n    background: var(--accent);\n    color: var(--accent-text);\n}",
        js: null,
        notes: [
            "`aria-current=\"page\"`: Đánh dấu đây là trang đang mở.",
            "`var(--accent)`: Lấy màu nhấn từ giao diện hiện tại."
        ]
    },
    {
        selector: ".site-nav a",
        what: "`<a>` là thẻ HTML tạo liên kết điều hướng giữa các trang trên thanh menu.",
        look: "CSS `.site-nav a` dùng `border-radius: 999px` để bo tròn dạng viên thuốc và đổi nền nhẹ khi rê chuột (`:hover`).",
        do: "Khi bấm, trình duyệt chuyển sang trang ghi trong thuộc tính `href`.",
        html: "<a href=\"reels.html\">Reels</a>",
        css: ".site-nav a {\n    border-radius: 999px;\n    transition: background 0.2s;\n}",
        js: null,
        notes: [
            "`href`: Đường dẫn trang đích khi bấm.",
            "`border-radius: 999px`: Bo tròn hai đầu nút menu."
        ]
    },
    {
        selector: ".site-header",
        what: "`<header>` là phần đầu trang chứa thanh công cụ (giao diện, cỡ chữ) và menu điều hướng.",
        look: "CSS `.site-header` dùng `position: sticky` kết hợp `top: 0` để ghim thanh menu ở mép trên khi cuộn, cùng `backdrop-filter: blur(10px)` tạo hiệu ứng kính mờ.",
        do: "Khi trang đổi kích thước hoặc cỡ chữ, `ResizeObserver` trong `js/theme.js` tự đo lại chiều cao để cập nhật biến `--header-height`.",
        html: "<header class=\"site-header\">\n    <nav class=\"site-nav\">...</nav>\n</header>",
        css: ".site-header {\n    position: sticky;\n    top: 0;\n    backdrop-filter: blur(10px);\n}",
        js: "new ResizeObserver(update).observe(header);",
        notes: [
            "`position: sticky; top: 0`: Ghim thanh đầu trang sát mép trên khi cuộn.",
            "`backdrop-filter: blur(10px)`: Làm mờ nội dung trôi bên dưới.",
            "`ResizeObserver`: Tự cập nhật chiều cao header cho trang."
        ]
    },
    {
        selector: ".site-nav",
        what: "`<nav>` là thẻ bọc danh sách các liên kết menu chính của website.",
        look: "CSS `.site-nav` dùng `display: flex` và `justify-content: center` để xếp các nút menu thành hàng ngang căn giữa, tự xuống dòng trên màn hình nhỏ (`flex-wrap: wrap`).",
        do: null,
        html: "<nav class=\"site-nav\">\n    <a href=\"index.html\">Trang chủ</a>\n    ...\n</nav>",
        css: ".site-nav {\n    display: flex;\n    justify-content: center;\n    flex-wrap: wrap;\n}",
        js: null,
        notes: [
            "`display: flex`: Xếp các liên kết nằm ngang.",
            "`flex-wrap: wrap`: Tự xuống dòng khi màn hình hẹp."
        ]
    },
    {
        selector: ".theme-switch button",
        what: "`<button>` là nút chọn giao diện (Sáng, Dịu, Tối vừa, Tối) do `js/theme.js` tạo ra.",
        look: "CSS dùng `border-radius: 50%` để tạo nút tròn màu sắc (`--swatch-bg`) và phóng nhẹ `scale(1.12)` khi rê chuột (`:hover`).",
        do: "Khi bấm, hàm `applyTheme()` đổi thuộc tính `data-theme` trên thẻ `<html>` để áp bộ biến màu mới và lưu vào `localStorage`.",
        html: "<button type=\"button\" data-theme-id=\"dark\" title=\"Tối\"></button>",
        css: ".theme-switch button {\n    border-radius: 50%;\n    background: var(--swatch-bg);\n}",
        js: "function applyTheme(id) {\n    document.documentElement.setAttribute(\"data-theme\", id);\n    localStorage.setItem(\"site-theme\", id);\n}",
        notes: [
            "`data-theme`: Thuộc tính kích hoạt bảng màu tương ứng trong `css/theme.css`.",
            "`localStorage`: Ghi nhớ giao diện đã chọn khi tải lại hoặc chuyển trang."
        ]
    },
    {
        selector: ".fullscreen-toggle",
        what: "`<button>` là nút bật/tắt chế độ xem toàn màn hình.",
        look: "Hiển thị biểu tượng `⛶`, tự ẩn trên trình duyệt không hỗ trợ (`hidden`).",
        do: "Khi bấm, JavaScript gọi `requestFullscreen()` để mở toàn màn hình hoặc `exitFullscreen()` để thoát.",
        html: "<button type=\"button\" class=\"fullscreen-toggle\">⛶</button>",
        css: null,
        js: "if (document.fullscreenElement) document.exitFullscreen();\nelse root.requestFullscreen();",
        notes: [
            "`requestFullscreen()`: Yêu cầu trình duyệt mở toàn màn hình.",
            "`exitFullscreen()`: Thoát chế độ toàn màn hình."
        ]
    },
    {
        selector: ".size-switch button",
        what: "`<button>` là nút đổi cỡ hiển thị (Nhỏ, Vừa, Lớn, Rất lớn).",
        look: "Mỗi nút đặt `font-size` tăng dần từ `11px` đến `17px`; khi chọn, thẻ `<html>` đổi `font-size` gốc nên mọi thành phần dùng đơn vị `rem` đều co giãn theo.",
        do: "Khi bấm, hàm `applySize()` đổi `data-size` trên `<html>`, lưu vào `localStorage` và neo lại phần tử ở giữa màn hình để nội dung đang xem không bị trôi mất.",
        html: "<button type=\"button\" data-size-id=\"lg\">A</button>",
        css: "html[data-size=\"lg\"] { font-size: 18px; }",
        js: "function applySize(id) {\n    document.documentElement.setAttribute(\"data-size\", id);\n    localStorage.setItem(\"site-size\", id);\n}",
        notes: [
            "`html[data-size]`: Đổi cỡ chữ gốc (`1rem`), kéo theo toàn trang co giãn.",
            "`localStorage`: Lưu lại cỡ hiển thị cho các lần mở sau."
        ]
    },
    {
        selector: ".action-like",
        what: "`<button>` là nút **Thích** nằm ở chân mỗi bài đăng trên Bảng tin.",
        look: "CSS `.action-button` dùng `border-radius: 999px` để bo tròn nút, và `.action-like.is-liked` đổi sang màu nhấn (`--accent`) khi đã thích.",
        do: "Khi bấm, JavaScript bắt sự kiện `click`, đảo trạng thái thích trong `likes`, lưu vào `localStorage` (`post-likes`) rồi cập nhật lại số lượt thích và màu nút.",
        html: "<button type=\"button\" class=\"action-button action-like\">👍 Thích <b class=\"action-count\">...</b></button>",
        css: ".action-like.is-liked {\n    background: var(--accent);\n    color: var(--accent-text);\n}",
        js: "likeButton.addEventListener(\"click\", () => {\n    if (likes[postId]) delete likes[postId]; else likes[postId] = true;\n    U.save(KEYS.likes, likes);\n    refresh();\n});",
        notes: [
            "`click`: Bắt thao tác bấm nút Thích.",
            "`U.save()`: Lưu danh sách bài đã thích vào `localStorage`.",
            "`is-liked`: Class giúp CSS tô màu nút khi đang thích."
        ]
    },
    {
        selector: ".action-comment",
        what: "`<button>` là nút **Bình luận** nằm ở chân mỗi bài đăng.",
        look: "CSS `.action-button` dùng `border-radius: 999px` để bo tròn nút.",
        do: "Khi bấm, JavaScript đảo thuộc tính `hidden` của khung `.comment-section` để đóng/mở danh sách bình luận và đặt con trỏ vào ô nhập.",
        html: "<button type=\"button\" class=\"action-button action-comment\" aria-expanded=\"false\">💬 Bình luận</button>",
        css: ".action-button {\n    border-radius: 999px;\n}",
        js: "commentButton.addEventListener(\"click\", () => {\n    const open = section.hidden;\n    section.hidden = !open;\n    if (open) textInput.focus();\n});",
        notes: [
            "`section.hidden`: Ẩn hoặc hiện khung bình luận.",
            "`textInput.focus()`: Tự đưa con trỏ vào ô gõ bình luận."
        ]
    },
    {
        selector: ".action-share",
        what: "`<button>` là thẻ HTML tạo nút bấm. Nút Chia sẻ nằm trong phần bài đăng.",
        look: "CSS `.action-button` sử dụng `border-radius: 999px` để bo tròn nút.",
        do: "Khi bấm, JavaScript bắt sự kiện `click`, tạo liên kết chia sẻ, cập nhật lượt chia sẻ và lưu vào `localStorage`.",
        html: "<button class=\"action-button action-share\">Chia sẻ</button>",
        css: ".action-button {\n    border-radius: 999px;\n}",
        js: "shareButton.addEventListener(\"click\", async () => {\n    const result = await U.shareLink(document.title, url);\n    if (result === \"cancelled\") return;\n    shares[postId] = (shares[postId] || 0) + 1;\n    U.save(KEYS.shares, shares);\n});",
        notes: [
            "`click`: Phát hiện thao tác bấm.",
            "`shareLink()`: Thực hiện chia sẻ (hoặc sao chép link).",
            "`U.save()`: Lưu lượt chia sẻ vào `localStorage`."
        ]
    },
    {
        selector: ".comment-form",
        what: "`<form>` là biểu mẫu nhập tên và nội dung để gửi bình luận mới cho bài đăng.",
        look: "CSS `.comment-form` dùng `display: flex; flex-wrap: wrap` để xếp ô tên, ô nội dung và nút Gửi trên cùng hàng.",
        do: "Khi bấm Gửi, JavaScript bắt sự kiện `submit`, chặn tải lại trang bằng `preventDefault()`, lưu bình luận vào `localStorage` và tạo thẻ `<li>` mới gắn ngay vào danh sách.",
        html: "<form class=\"comment-form\">\n    <input class=\"comment-name\" placeholder=\"Tên của bạn\">\n    <input class=\"comment-input\" placeholder=\"Viết bình luận...\" required>\n    <button type=\"submit\">Gửi</button>\n</form>",
        css: ".comment-form {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0.375rem;\n}",
        js: "form.addEventListener(\"submit\", (e) => {\n    e.preventDefault();\n    comments[postId].push(comment);\n    U.save(KEYS.comments, comments);\n    list.appendChild(buildComment(comment));\n});",
        notes: [
            "`submit`: Bắt sự kiện khi gửi biểu mẫu.",
            "`e.preventDefault()`: Ngăn trình duyệt tải lại trang.",
            "`buildComment()`: Tạo thẻ bình luận mới gắn vào trang."
        ]
    },
    {
        selector: ".comment-list",
        what: "`<ul>` là danh sách hiển thị các bình luận của bài đăng.",
        look: "Khi có hơn 3 bình luận, class `.is-collapsed` ẩn bớt từ bình luận thứ 4 trở đi bằng `:nth-child(n + 4) { display: none }` để bài viết gọn gàng.",
        do: "JavaScript dùng event delegation trên `<ul>` để bắt nút **Trả lời** và **Xóa** cho mọi bình luận bên trong.",
        html: "<ul class=\"comment-list\">...</ul>",
        css: ".comment-list.is-collapsed .comment-item:nth-child(n + 4) {\n    display: none;\n}",
        js: "if (list.children.length > 3) list.classList.add(\"is-collapsed\");",
        notes: [
            "`:nth-child(n + 4)`: Chọn từ phần tử thứ 4 trở đi để ẩn bớt.",
            "`.is-collapsed`: Class bật/tắt chế độ thu gọn bình luận."
        ]
    },
    {
        selector: ".comment-more",
        what: "`<button>` là nút **Xem thêm bình luận** hiện ra khi bài viết có nhiều hơn 3 bình luận.",
        look: "Dùng màu chữ liên kết (`var(--link)`), bỏ viền và nền mặc định để trông như đường dẫn chữ.",
        do: "Khi bấm, JavaScript xóa class `.is-collapsed` khỏi `.comment-list` để bung toàn bộ bình luận.",
        html: "<button type=\"button\" class=\"comment-more read-more\">Xem thêm...</button>",
        css: ".comment-more {\n    border: 0;\n    background: none;\n}",
        js: "moreButton.addEventListener(\"click\", () => {\n    list.classList.remove(\"is-collapsed\");\n    refresh();\n});",
        notes: [
            "`classList.remove(\"is-collapsed\")`: Hiện hết các bình luận đang ẩn."
        ]
    },
    {
        selector: ".image-row",
        what: "`<div>` là khung gom nhiều ảnh của cùng một bài đăng.",
        look: "CSS `.image-row` dùng `display: flex; justify-content: center; flex-wrap: wrap` để các ảnh xếp cạnh nhau gọn gàng và tự xuống dòng khi hẹp.",
        do: null,
        html: "<div class=\"image-row\">\n    <img class=\"media\" src=\"...\">\n</div>",
        css: ".image-row {\n    display: flex;\n    justify-content: center;\n    flex-wrap: wrap;\n    gap: 0.75rem;\n}",
        js: null,
        notes: [
            "`display: flex`: Đặt các ảnh nằm ngang cạnh nhau.",
            "`flex-wrap: wrap`: Tự xuống hàng khi không đủ chỗ."
        ]
    },
    {
        selector: ".page-home img.media",
        what: "`<img>` là ảnh nội dung chính của bài đăng trên Bảng tin.",
        look: "CSS giới hạn `max-height: 28rem` và `object-fit: contain` để ảnh dọc không quá dài, kết hợp `border-radius: 0.75rem` để bo góc.",
        do: "Khi nhấn chuột phải vào ảnh, `js/zoom-preview.js` mở lớp phủ `#zp-overlay` phóng to ảnh; thả chuột hoặc bấm Esc để đóng.",
        html: "<img class=\"media\" src=\"img/1.jpg\" alt=\"Ảnh bài đăng\">",
        css: ".page-home img.media {\n    max-height: 28rem;\n    object-fit: contain;\n    border-radius: 0.75rem;\n}",
        js: "document.addEventListener(\"mousedown\", (e) => {\n    if (e.button === 2 && el.src) show(el.src);\n});",
        notes: [
            "`max-height: 28rem`: Giữ ảnh cao vừa khung nhìn.",
            "`e.button === 2`: Bắt thao tác nhấn chuột phải để phóng to ảnh."
        ]
    },
    {
        selector: ".page-home .avatar",
        what: "`<img>` là ảnh đại diện nhỏ của người đăng bài.",
        look: "CSS dùng `width: 2.5rem; height: 2.5rem; border-radius: 50%; object-fit: cover` để cắt ảnh thành hình tròn đều không bị méo.",
        do: null,
        html: "<img class=\"avatar\" src=\"img/avt3.jpg\" alt=\"Avatar\">",
        css: ".page-home .avatar {\n    border-radius: 50%;\n    object-fit: cover;\n}",
        js: null,
        notes: [
            "`border-radius: 50%`: Bo khung vuông thành hình tròn.",
            "`object-fit: cover`: Phủ kín hình tròn mà không méo tỉ lệ ảnh."
        ]
    },
    {
        selector: ".page-home table",
        what: "`<table>` là khung chứa trọn một bài đăng trên Bảng tin (gồm người đăng, nội dung/ảnh và nút tương tác).",
        look: "CSS dùng `width: min(92%, 52rem, 860px)` để cân đối trên cả điện thoại lẫn máy tính, cùng `border-radius: 1rem` và `box-shadow` tạo dạng thẻ nổi bo góc.",
        do: null,
        html: "<table id=\"post-1\">\n    <tr><td>...</td></tr>\n</table>",
        css: ".page-home table {\n    width: min(92%, 52rem, 860px);\n    border-radius: 1rem;\n    box-shadow: var(--shadow);\n}",
        js: null,
        notes: [
            "`border-radius: 1rem`: Bo tròn 4 góc khung bài viết.",
            "`min(92%, 52rem, 860px)`: Tự co trên màn hình nhỏ và giới hạn độ rộng trên màn lớn."
        ]
    },
    {
        selector: ".reel-feed",
        what: "`<main>` là khung cuộn dọc chứa toàn bộ 18 video Reels kiểu TikTok.",
        look: "CSS dùng `scroll-snap-type: y mandatory` để mỗi lần cuộn tự hít và dừng đúng một video, không bị dừng lửng ở giữa.",
        do: "`js/reels.js` gắn `IntersectionObserver` (`threshold: 0.6`) để phát hiện video đang chiếm màn hình và chỉ nạp `<iframe>` YouTube cho video đó.",
        html: "<main class=\"reel-feed\" id=\"reel-feed\">...</main>",
        css: ".reel-feed {\n    overflow-y: auto;\n    scroll-snap-type: y mandatory;\n}",
        js: "const observer = new IntersectionObserver((entries) => {\n    if (entry.isIntersecting) activate(entry.target);\n}, { root: feed, threshold: 0.6 });",
        notes: [
            "`scroll-snap-type: y mandatory`: Bắt buộc dừng khớp đúng từng video khi cuộn.",
            "`IntersectionObserver`: Theo dõi video nào đang hiện >= 60% để nạp phát."
        ]
    },
    {
        selector: ".reel-frame",
        what: "`<div>` là khung hiển thị video dọc của một Reel.",
        look: "CSS dùng `aspect-ratio: 9 / 16` để giữ đúng tỉ lệ khung dọc kiểu TikTok và `border-radius: 1.25rem` để bo góc khung video.",
        do: "Ban đầu chỉ chứa ảnh bìa `.reel-poster` cho nhẹ trang; khi cuộn tới, `js/reels.js` mới chèn `<iframe>` YouTube vào bên trong và gỡ ra khi cuộn đi.",
        html: "<div class=\"reel-frame is-paused\">\n    <img class=\"reel-poster\" src=\"...\">\n</div>",
        css: ".reel-frame {\n    aspect-ratio: 9 / 16;\n    border-radius: 1.25rem;\n}",
        js: "function activate(slide) {\n    if (active) unloadVideo(active);\n    loadVideo(slide);\n}",
        notes: [
            "`aspect-ratio: 9 / 16`: Giữ khung video tỉ lệ dọc 9:16.",
            "`loadVideo()` / `unloadVideo()`: Chỉ giữ 1 iframe chạy tại một thời điểm."
        ]
    },
    {
        selector: ".reel-shield",
        what: "`<button>` là lớp phủ trong suốt nằm đè lên toàn bộ khung video Reel.",
        look: "Dùng `position: absolute; inset: 0; background: transparent` để phủ kín video mà không che hình ảnh, chỉ hiện icon `▶` khi video tạm dừng.",
        do: "Khi chạm/bấm, `js/reels.js` gửi lệnh `playVideo` hoặc `pauseVideo` vào iframe YouTube qua `postMessage` (và vẫn cho phép cuộn trang mượt qua nút này).",
        html: "<button type=\"button\" class=\"reel-shield\">▶</button>",
        css: ".reel-shield {\n    position: absolute;\n    inset: 0;\n    background: transparent;\n}",
        js: "sendCommand(iframe, paused ? \"pauseVideo\" : \"playVideo\");",
        notes: [
            "`inset: 0`: Phủ kín cả 4 cạnh của khung video.",
            "`postMessage`: Gửi lệnh phát/tạm dừng vào iframe YouTube."
        ]
    },
    {
        selector: ".reel-like",
        what: "`<button>` là nút **Thích** của mỗi video Reel.",
        look: "Bo tròn dạng viên nang (`border-radius: 1.5rem`) và đổi sang màu đỏ `#e11d48` (`.is-liked`) khi đã thích.",
        do: "Khi bấm, `js/reels.js` bật/tắt trạng thái thích theo mã video `data-video-id` và lưu vào `localStorage` (`reel-likes`).",
        html: "<button type=\"button\" class=\"reel-action reel-like\">❤</button>",
        css: ".reel-like.is-liked {\n    background: #e11d48;\n    color: #fff;\n}",
        js: "if (likes[id]) delete likes[id]; else likes[id] = true;\nU.save(LIKES_KEY, likes);",
        notes: [
            "`data-video-id`: Mã video YouTube dùng làm khóa lưu trạng thái thích.",
            "`U.save()`: Lưu lượt thích vào `localStorage`."
        ]
    },
    {
        selector: ".reel-sound",
        what: "`<button>` là nút bật/tắt tiếng cho video Reels.",
        look: "Đổi biểu tượng `🔇` / `🔊` và tô màu nhấn (`var(--accent)`) khi đang bật tiếng (`aria-pressed=\"true\"`).",
        do: "Khi bấm, `js/reels.js` đảo biến `muted` và gửi lệnh `mute` hoặc `unMute` vào iframe YouTube đang phát.",
        html: "<button type=\"button\" class=\"reel-action reel-sound\">🔇</button>",
        css: ".reel-sound[aria-pressed=\"true\"] {\n    background: var(--accent);\n}",
        js: "muted = !muted;\nsendCommand(activeIframe, muted ? \"mute\" : \"unMute\");",
        notes: [
            "`muted`: Trình duyệt chỉ cho tự phát video khi tắt tiếng lúc mới mở.",
            "`sendCommand()`: Gửi lệnh bật/tắt tiếng sang YouTube."
        ]
    },
    {
        selector: ".reel-share",
        what: "`<button>` là nút **Chia sẻ** đường dẫn video YouTube của Reel hiện tại.",
        look: "Bo tròn dạng viên nang (`.reel-action`) nằm ở cột nút bên cạnh video.",
        do: "Khi bấm, `js/reels.js` gọi `SiteUtils.shareLink()` để chia sẻ hoặc sao chép link `https://youtu.be/<id>` và lưu số lượt chia sẻ vào `localStorage`.",
        html: "<button type=\"button\" class=\"reel-action reel-share\">➦</button>",
        css: null,
        js: "const result = await U.shareLink(\"Reel \" + (i + 1), \"https://youtu.be/\" + id);\nU.save(SHARES_KEY, shares);",
        notes: [
            "`U.shareLink()`: Mở bảng chia sẻ hoặc sao chép link video.",
            "`U.save()`: Lưu số lượt chia sẻ."
        ]
    },
    {
        selector: ".reel-prev, .reel-next",
        what: "`<button>` là nút chuyển nhanh lên Reel trước hoặc xuống Reel sau.",
        look: "Nằm ở cuối cột nút thao tác bên cạnh video (`.reel-actions`).",
        do: "Khi bấm (hoặc nhấn phím mũi tên / `J` / `K`), `js/reels.js` gọi `scrollIntoView({ behavior: \"smooth\" })` để cuộn mượt tới video kế tiếp.",
        html: "<button type=\"button\" class=\"reel-action reel-next\">▼</button>",
        css: null,
        js: "target.scrollIntoView({ behavior: \"smooth\", block: \"start\" });",
        notes: [
            "`scrollIntoView({ behavior: \"smooth\" })`: Cuộn mượt đúng tới slide tiếp theo."
        ]
    },
    {
        selector: ".profile-avatar",
        what: "`<img>` là ảnh đại diện lớn trên thẻ hồ sơ thành viên.",
        look: "CSS dùng `width: 8rem; height: 8rem; border-radius: 50%; object-fit: cover` để tạo khung tròn cân đối có viền.",
        do: null,
        html: "<img class=\"profile-avatar\" src=\"img/avt1.jpg\" alt=\"Ảnh đại diện\">",
        css: ".page-profile .profile-avatar {\n    border-radius: 50%;\n    object-fit: cover;\n}",
        js: null,
        notes: [
            "`border-radius: 50%`: Tạo khung ảnh hình tròn.",
            "`object-fit: cover`: Giữ ảnh lấp đầy khung mà không méo hình."
        ]
    },
    {
        selector: ".member-card",
        what: "`<table>` là thẻ hồ sơ của một thành viên Nhóm 5 (gồm ảnh đại diện, giọng nói, sở thích và đóng góp).",
        look: "CSS dùng `border-radius: 1rem` và `box-shadow` tạo khung thẻ bo góc đồng bộ với Bảng tin.",
        do: null,
        html: "<table class=\"member-card\">...</table>",
        css: ".page-profile .member-card {\n    border-radius: 1rem;\n    box-shadow: var(--shadow);\n}",
        js: null,
        notes: [
            "`colspan=\"2\"`: Gộp 2 cột ở hàng dưới để liệt kê sở thích rộng hơn."
        ]
    },
    {
        selector: ".info-table",
        what: "`<table>` là bảng thông tin nhóm và danh sách thành viên trên trang Thông tin web.",
        look: "CSS chia 2 cột đều nhau (`td { width: 50% }`) trên máy tính và tự xếp dọc (`display: block`) trên điện thoại.",
        do: null,
        html: "<table class=\"info-table\">...</table>",
        css: ".page-about .info-table td { width: 50%; }",
        js: null,
        notes: [
            "`display: block` (trên màn hình nhỏ): Giúp 2 cột tự xếp chồng lên nhau cho dễ đọc."
        ]
    },
    {
        selector: "audio",
        what: "`<audio>` là thẻ HTML dùng để nhúng trình phát âm thanh trực tiếp trên trang web.",
        look: "Thuộc tính `controls` giúp trình duyệt tự hiển thị sẵn thanh phát, tạm dừng và chỉnh âm lượng.",
        do: "Phát file âm thanh từ đường dẫn ghi trong thuộc tính `src` (file phải tồn tại trong thư mục `sound/`).",
        html: "<audio src=\"sound/song_gio.m4a\" controls></audio>",
        css: null,
        js: null,
        notes: [
            "`<audio>`: Tạo trình phát âm thanh.",
            "`controls`: Hiển thị thanh nút phát/dừng cho người dùng.",
            "`src`: Đường dẫn tới file âm thanh."
        ]
    },
    {
        selector: ".back-to-top a",
        what: "`<a>` là liên kết giúp nhảy nhanh từ cuối trang về đầu trang.",
        look: "Nằm trong khối `.back-to-top` được căn giữa (`text-align: center`).",
        do: "Khi bấm, `href=\"#top\"` cuộn mượt lên điểm neo `<a id=\"top\">` ở đầu trang nhờ CSS `scroll-behavior: smooth`.",
        html: "<a href=\"#top\">▲ Lên đầu trang</a>",
        css: "html {\n    scroll-behavior: smooth;\n}",
        js: null,
        notes: [
            "`href=\"#top\"`: Nhảy tới thẻ có `id=\"top\"` ở đầu trang.",
            "`scroll-behavior: smooth`: Tạo hiệu ứng cuộn mượt."
        ]
    }
];




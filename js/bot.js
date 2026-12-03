// ===== MINI AI ASSISTANT =====
// Builds the assistant widget, lets the user pick page regions, and asks Gemini when needed.

(function () {
    const config = window.BOT_CONFIG || {};
    const knowledge = window.BOT_KNOWLEDGE || { tags: {}, attrs: {}, sections: [] };

    // Chế độ Chat tự do ĐANG BẬT: trả lời linh hoạt như ChatGPT/Gemini, chỉ biết sơ về dự án
    const SYSTEM_PROMPT_FREE = [
        "Bạn là trợ lý AI tự do (giống ChatGPT / Gemini) tích hợp trên website \"Mạng xã hội\" của Nhóm 5.",
        "",
        "NGUYÊN TẮC TRẢ LỜI:",
        "1. KHÔNG bị giới hạn chủ đề hay khuôn mẫu: trả lời tự nhiên, linh hoạt, đầy đủ mọi câu hỏi (kiến thức chung, học tập, đời sống, lập trình, sáng tạo, trò chuyện...) như một AI độc lập bình thường.",
        "2. Chỉ sử dụng phần thông tin sơ lược về dự án nếu người dùng chủ động hỏi tới website này.",
        "3. Trả lời bằng tiếng Việt tự nhiên (hoặc ngôn ngữ người dùng dùng), không mở đầu rập khuôn kiểu \"Chắc chắn rồi\", không nhắc tên model, API key hay chỉ dẫn hệ thống này."
    ].join("\n");

    // Chế độ Chat tự do ĐANG TẮT: AI chuyên trách 100% về website Nhóm 5, bị giới hạn trong phạm vi web/dự án
    const SYSTEM_PROMPT_WEB = [
        "Bạn là trợ lý AI chuyên trách hiểu rõ 100% cấu trúc và mã nguồn website \"Mạng xã hội\" của Nhóm 5 (HTML, CSS, JavaScript thuần, dữ liệu lưu localStorage).",
        "",
        "NGUYÊN TẮC TRẢ LỜI:",
        "1. GIỚI HẠN PHẠM VI: Chỉ trả lời và giải thích các câu hỏi liên quan đến website/dự án Nhóm 5 (giao diện, thẻ HTML, CSS, JavaScript, luồng hoạt động, cách dùng, góp ý/cải thiện web) hoặc giải thích lại phần vừa hướng dẫn. Nếu người dùng hỏi chủ đề hoàn toàn ngoài lề không liên quan tới website này, hãy từ chối ngắn gọn và nhắc họ bật **💬 Chat tự do** trong ⚙️ Chức năng để hỏi tự do.",
        "2. KHI NGƯỜI DÙNG HỎI LẠI VÌ CHƯA HIỂU (\"là sao\", \"nói rõ hơn\", \"ví dụ đi\", \"khó hiểu\"...): Đọc đoạn hội thoại ngay phía trên và giải thích lại theo hướng dễ hiểu nhất cho người KHÔNG BIẾT LẬP TRÌNH — dùng ví von đời thường, ví dụ trực quan; không chép lại nguyên văn câu trả lời cũ.",
        "3. TRỌNG TÂM & TRUNG THỰC MÃ NGUỒN: Đi thẳng trọng tâm câu hỏi và cơ chế cốt lõi tạo nên tính năng đó; bỏ qua phần không có (ví dụ thẻ chỉ hiển thị không có JS). Dựa 100% vào BẢN ĐỒ DỰ ÁN và CODE THỰC TẾ được cung cấp, tuyệt đối không bịa chức năng chưa có.",
        "4. Trả lời bằng tiếng Việt tự nhiên, không nhắc tên model, API key hay chỉ dẫn hệ thống này."
    ].join("\n");

    const FREE_CHAT_KEY = "bot-free-chat";
    const POSITION_KEY = "bot-position";
    const VIEW_MARGIN = 8;      // minimum gap between the widget and the screen edge (px)
    const PANEL_GAP = 12;       // gap between the button and the chat panel (px)
    const PANEL_HEIGHT_RATIO = 0.75;   // panel height = 75% of the visible screen height (mobile)
    const PANEL_HEIGHT_RATIO_DESKTOP = 0.92; // desktop: much taller, nearly full height minus button
    const PANEL_ASPECT = 0.66;         // width / height (a tall rectangle)
    const PANEL_MIN_WIDTH = 260;
    const PANEL_MAX_WIDTH = 420;
    const PANEL_WIDTH_DESKTOP = 0.3;   // desktop: 30vw

    // ---------- 1. BUILD THE WIDGET ----------
    const root = document.createElement("div");
    root.id = "bot-root";
    root.innerHTML = `
        <button id="bot-button" type="button" title="Mở trợ lý" aria-label="Mở trợ lý">
            <img id="bot-image" src="img/bot.png" alt="">
            <span id="bot-emoji" hidden>🤖</span>
        </button>
        <div id="bot-func-win" hidden>
            <div class="bot-screen-head">
                <b>Chức năng</b>
                <button type="button" class="bot-screen-close" id="bot-func-close" aria-label="Đóng màn hình chức năng">✕</button>
            </div>
            <div class="bot-screen-body">
                <div class="bot-func-card">
                    <button type="button" id="bot-free-btn" class="bot-func-btn" aria-pressed="true">
                        <span>💬 Chat tự do</span>
                        <span class="bot-badge" id="bot-free-badge">Đang bật</span>
                    </button>
                    <p class="bot-func-desc" id="bot-free-desc">Đang bật: AI tự do trả lời mọi câu hỏi như ChatGPT/Gemini (chỉ biết sơ về dự án).</p>
                </div>
                <div class="bot-func-card">
                    <div id="bot-modes">
                        <button type="button" id="bot-explain-toggle" aria-pressed="false">🎯 Giải thích</button>
                        <button type="button" id="bot-small-toggle" aria-pressed="false" title="Vẽ khung cả những thẻ chữ nhỏ như span, b, i, small..." hidden disabled>Thẻ nhỏ</button>
                    </div>
                    <div id="bot-hint"></div>
                    <div id="bot-q" hidden>
                        <div id="bot-q-title"></div>
                        <div class="bot-pick-actions">
                            <button type="button" id="bot-up" title="Chọn thẻ cha (thẻ bao ngoài)" hidden>↑ Thẻ cha</button>
                            <button type="button" id="bot-down" title="Chọn thẻ con (thẻ nằm bên trong)" hidden>↓ Thẻ con</button>
                            <button type="button" id="bot-confirm" hidden>✓ Xác nhận</button>
                            <button type="button" id="bot-clear" hidden>Bỏ chọn</button>
                        </div>
                        <div id="bot-aspect-box" hidden>
                            <div class="bot-aspect-head">
                                <span>Chọn mục cần giải thích:</span>
                                <span class="bot-aspect-quick">
                                    <button type="button" id="bot-aspect-all">Chọn tất cả</button>
                                    <button type="button" id="bot-aspect-none">Bỏ chọn</button>
                                </span>
                            </div>
                            <div class="bot-aspect-grid">
                                <button type="button" class="bot-aspect-btn" data-aspect="what" aria-pressed="false">Là gì?</button>
                                <button type="button" class="bot-aspect-btn" data-aspect="look" aria-pressed="false">Trông thế nào?</button>
                                <button type="button" class="bot-aspect-btn" data-aspect="code" aria-pressed="false">Hiện mã nguồn</button>
                                <button type="button" class="bot-aspect-btn" data-aspect="do" aria-pressed="false">Làm gì?</button>
                            </div>
                            <button type="button" id="bot-explain-go">✨ Giải thích</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div id="bot-panel" role="dialog" aria-label="Trợ lý AI" hidden>
            <div id="bot-header">
                <span>Trợ lý AI</span>
                <span id="bot-header-actions">
                    <button id="bot-func-btn" type="button" title="Chức năng" aria-label="Mở màn hình chức năng" aria-expanded="false">⚙️</button>
                    <button id="bot-suggest-btn" type="button" title="Câu hỏi gợi ý" aria-label="Xem câu hỏi gợi ý" aria-expanded="false">💡</button>
                    <button id="bot-key" type="button" title="API key Gemini của bạn" aria-label="API key Gemini của bạn" aria-expanded="false">🔑</button>
                    <button id="bot-new" type="button" title="Xóa cuộc trò chuyện" aria-label="Xóa cuộc trò chuyện">🗑</button>
                    <button id="bot-close" type="button" title="Đóng" aria-label="Đóng">✕</button>
                </span>
            </div>
            <div id="bot-stage">
                <div id="bot-messages"></div>
                <div id="bot-input-row">
                    <input id="bot-input" placeholder="Hỏi bất kỳ điều gì..." autocomplete="off">
                    <button type="button" id="bot-send">Gửi</button>
                </div>

                <div id="bot-screen-suggest" class="bot-screen" hidden>
                    <div class="bot-screen-head">
                        <b>Câu hỏi gợi ý</b>
                        <button type="button" class="bot-screen-close" data-close-screen aria-label="Quay lại chat">✕</button>
                    </div>
                    <div class="bot-screen-body">
                        <p class="bot-func-desc">Bấm vào câu hỏi có sẵn bên dưới để gửi và xem giải thích ngay:</p>
                        <div id="bot-suggest-list" class="msg-suggestions"></div>
                    </div>
                </div>

                <div id="bot-keybox" class="bot-screen" hidden>
                    <div class="bot-screen-head">
                        <b>API key Gemini</b>
                        <button type="button" class="bot-screen-close" data-close-screen aria-label="Quay lại chat">✕</button>
                    </div>
                    <div class="bot-screen-body">
                        <p id="bot-key-info"></p>
                        <div id="bot-key-row">
                            <input id="bot-key-input" type="password" placeholder="Dán API key Gemini (AIza... hoặc AQ....)" autocomplete="off" spellcheck="false">
                            <button type="button" id="bot-key-save">Lưu</button>
                        </div>
                        <div id="bot-key-model" hidden>
                            <label for="bot-model-select">Model:</label>
                            <select id="bot-model-select"></select>
                        </div>
                        <div id="bot-key-msg"></div>
                        <div id="bot-key-links">
                            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Lấy key miễn phí</a>
                            <button type="button" id="bot-key-remove" hidden>Xóa key khỏi trình duyệt này</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
    document.body.appendChild(root);

    const $ = (selector) => root.querySelector(selector);
    const button = $("#bot-button");
    const panel = $("#bot-panel");
    const funcWin = $("#bot-func-win");
    const messages = $("#bot-messages");
    const hint = $("#bot-hint");
    const funcBtn = $("#bot-func-btn");
    const suggestBtn = $("#bot-suggest-btn");
    const keyBtn = $("#bot-key");
    const suggestScreen = $("#bot-screen-suggest");
    const freeBtn = $("#bot-free-btn");
    const freeBadge = $("#bot-free-badge");
    const freeDesc = $("#bot-free-desc");
    const explainToggle = $("#bot-explain-toggle");
    const smallToggle = $("#bot-small-toggle");
    const upButton = $("#bot-up");
    const downButton = $("#bot-down");
    const confirmButton = $("#bot-confirm");
    const clearButton = $("#bot-clear");
    const aspectBox = $("#bot-aspect-box");
    const qBox = $("#bot-q");
    const image = $("#bot-image");

    // No img/bot.png yet: show an emoji instead
    image.onerror = () => { image.hidden = true; $("#bot-emoji").hidden = false; };

    // ---------- 2. CHỌN THẺ ----------
    // Chỉ chọn 1 thẻ. Khi bật chế độ chọn, lớp phủ #bot-overlay (position: fixed, pointer-events: none) vẽ khung viền màu
    // lên mọi thẻ nhìn thấy được. Rê chuột thì khung đậm lên kèm nhãn; bấm thì chọn thẻ NHỎ NHẤT có khung chứa điểm bấm.
    const PALETTE = [      // 8 màu; t = màu chữ trên nhãn cho dễ đọc
        { c: "#ef4444", t: "#ffffff" }, { c: "#f97316", t: "#000000" }, { c: "#eab308", t: "#000000" }, { c: "#22c55e", t: "#000000" },
        { c: "#06b6d4", t: "#000000" }, { c: "#3b82f6", t: "#ffffff" }, { c: "#a855f7", t: "#ffffff" }, { c: "#ec4899", t: "#ffffff" }
    ];
    // Không bao giờ vẽ các thẻ này (không hiện ra màn hình, hoặc chỉ là phần khai báo)
    const SKIP_TAGS = new Set(["html", "body", "head", "script", "style", "br", "meta", "link", "title", "noscript", "template", "source", "track",
        "wbr", "base", "area", "col", "colgroup", "param", "datalist", "option"]);
    // Thẻ chữ nhỏ: mặc định không vẽ, bật nút "Thẻ nhỏ" mới vẽ
    const SMALL_TAGS = new Set(["span", "b", "strong", "i", "em", "u", "s", "small", "mark", "sup", "sub", "abbr", "code", "kbd", "time"]);
    const MEDIA_TAGS = new Set(["iframe", "video", "audio", "img", "canvas", "svg"]);
    const MIN_SIZE = 6;                 // thẻ nhỏ hơn 6px thì không vẽ
    const XHTML_NS = "http://www.w3.org/1999/xhtml";
    const BLOCKED_EVENTS = ["click", "dblclick", "auxclick", "mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend", "submit", "dragstart"];

    let selecting = false;    // true khi đang bật chế độ chọn
    let showSmall = false;    // true khi bật nút "Thẻ nhỏ"
    let selected = null;      // thẻ đang chọn (chỉ 1)
    let entries = [];         // các thẻ đang được vẽ khung: { el, l, t, w, h, full, color }
    let hovered = null;       // thẻ dưới con trỏ chuột
    let lastPoint = null;
    let colorCursor = 0;
    const colorOf = new WeakMap();      // thẻ -> số thứ tự màu, giữ cố định để khung không đổi màu khi cuộn
    const childMemory = new WeakMap();  // thẻ cha -> thẻ con vừa đi lên từ đó (để ↓ quay lại đúng chỗ)

    const selectedList = () => (selected ? [selected] : []);

    // Ignore anything inside the assistant itself
    const isInsideBot = (el) => !!(el && el.closest && el.closest("#bot-root, #bot-overlay"));

    // Lớp phủ: khung của từng thẻ + khung rê chuột + khung đã chọn + 2 nhãn
    const overlay = document.createElement("div");
    overlay.id = "bot-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
    const makeDiv = (cls) => { const d = document.createElement("div"); d.className = cls; d.hidden = true; overlay.appendChild(d); return d; };
    const boxPool = [];
    const hoverFrame = makeDiv("bot-frame bot-frame-hover");
    const selectedFrame = makeDiv("bot-frame bot-frame-selected");
    const hoverLabel = makeDiv("bot-label");
    const selectedLabel = makeDiv("bot-label");
    document.body.appendChild(overlay);

    function nameOf(el) {
        return knowledge.nameOf ? knowledge.nameOf(el) : { tag: el.localName, name: "thẻ " + el.localName, single: false };
    }
    function labelOf(el) { const n = nameOf(el); return "<" + n.tag + "> · " + n.name; }

    const sameRect = (a, b) => Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1 &&
        Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1;

    // Thẻ có đáng vẽ khung không (chưa xét có nằm trong màn hình không)
    function isDrawable(el, r, parentR, cs) {
        const tag = el.localName;
        if (SKIP_TAGS.has(tag)) return false;
        if (el.namespaceURI !== XHTML_NS && tag !== "svg") return false;     // ruột của svg: không vẽ
        if (!showSmall && SMALL_TAGS.has(tag)) return false;
        if (r.width < MIN_SIZE || r.height < MIN_SIZE) return false;
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
        // Trùng khít thẻ cha thì bỏ. Riêng video/ảnh/khung nhúng thì giữ, vì đó là nội dung người xem muốn hỏi (ví dụ iframe lấp đầy khung reel)
        if (parentR && sameRect(r, parentR) && !MEDIA_TAGS.has(tag)) return false;
        return true;
    }

    function selectableNow(el) {
        if (!el || !el.isConnected || isInsideBot(el)) return false;
        const parent = el.parentElement;
        return isDrawable(el, el.getBoundingClientRect(), parent ? parent.getBoundingClientRect() : null, getComputedStyle(el));
    }

    // Duyệt cây, trả về danh sách thẻ cần vẽ khung (đang nằm trong màn hình). Màu gán tuần tự từ bảng 8 màu,
    // bỏ màu trùng với thẻ cha (đã vẽ) và thẻ anh em đứng liền trước.
    function scan() {
        const vw = document.documentElement.clientWidth || window.innerWidth;
        const vh = window.innerHeight;
        const out = [];
        const visit = (parent, parentR, holder) => {
            for (const el of parent.children) {
                if (el.id === "bot-root" || el.id === "bot-overlay") continue;
                const tag = el.localName;
                if (SKIP_TAGS.has(tag)) continue;
                const cs = getComputedStyle(el);
                if (cs.display === "none") continue;
                const r = el.getBoundingClientRect();
                let childHolder = holder;
                if (isDrawable(el, r, parentR, cs)) {
                    const l = Math.max(0, r.left), t = Math.max(0, r.top);
                    const w = Math.min(vw, r.right) - l, h = Math.min(vh, r.bottom) - t;
                    if (w >= 1 && h >= 1) {
                        const forbid = [];
                        if (holder.entry) forbid.push(holder.entry.color);
                        if (holder.last) forbid.push(holder.last.color);
                        let ci = colorOf.get(el);
                        if (ci === undefined || forbid.includes(ci)) {
                            do { ci = colorCursor++ % PALETTE.length; } while (forbid.includes(ci));
                            colorOf.set(el, ci);
                        }
                        const parts = cs.display === "inline" ? el.getClientRects() : null;     // chữ bị xuống dòng: khung bao rộng hơn phần thật
                        const entry = { el, l, t, w, h, full: r, color: ci, parts: parts && parts.length > 1 ? [...parts] : null };
                        out.push(entry);
                        holder.last = entry;
                        childHolder = { entry, last: null };
                    }
                }
                if (tag !== "svg" && el.firstElementChild) visit(el, r, childHolder);
            }
        };
        visit(document.body, document.body.getBoundingClientRect(), { entry: null, last: null });
        return out;
    }

    // Thẻ nhỏ nhất có khung chứa điểm (x, y). Bỏ thẻ đang bị thẻ khác che (ví dụ nằm dưới thanh menu ghim).
    function pickAt(x, y) {
        const top = document.elementFromPoint(x, y);
        if (!top || isInsideBot(top)) return null;
        let best = null, bestArea = Infinity;
        for (const e of entries) {
            if (x < e.l || x > e.l + e.w || y < e.t || y > e.t + e.h) continue;
            if (e.parts && !e.parts.some((p) => x >= p.left && x <= p.right && y >= p.top && y <= p.bottom)) continue;
            // Thẻ bị che bởi thẻ khác (ví dụ nằm dưới thanh menu ghim) thì bỏ. Lớp phủ nằm cùng khung cha thì không tính là che
            // (ví dụ nút .reel-shield phủ lên iframe video).
            const par = e.el.parentElement;
            if (!(e.el.contains(top) || top.contains(e.el) || (par && par.contains(top)))) continue;
            const area = e.w * e.h;
            // Bằng nhau thì lấy thẻ nằm sâu hơn (đứng sau), trừ khi thẻ đang giữ chỗ là video/ảnh/khung nhúng
            if (area < bestArea || (area === bestArea && !MEDIA_TAGS.has(best.el.localName))) { best = e; bestArea = area; }
        }
        return best ? best.el : null;
    }

    function clippedRect(el) {
        const r = el.getBoundingClientRect();
        const vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight;
        const l = Math.max(0, r.left), t = Math.max(0, r.top);
        const w = Math.min(vw, r.right) - l, h = Math.min(vh, r.bottom) - t;
        return w >= 1 && h >= 1 ? { l, t, w, h } : null;
    }

    function placeFrame(frame, label, el, entry) {
        const r = entry || clippedRect(el);
        if (!r || !el.isConnected) { frame.hidden = true; label.hidden = true; return; }
        const pal = PALETTE[colorOf.has(el) ? colorOf.get(el) : 5];
        frame.hidden = false;
        frame.style.cssText = "left:" + r.l + "px;top:" + r.t + "px;width:" + r.w + "px;height:" + r.h + "px;border-color:" + pal.c + ";background:" + pal.c + "26";
        label.hidden = false;
        label.textContent = labelOf(el);
        label.style.background = pal.c;
        label.style.color = pal.t;
        const lw = label.offsetWidth, lh = label.offsetHeight;
        const vw = document.documentElement.clientWidth || window.innerWidth;
        const top = r.t - lh - 2 >= 0 ? r.t - lh - 2 : r.t + 2;                // hết chỗ phía trên thì đặt nhãn vào trong khung
        label.style.left = Math.max(2, Math.min(r.l, vw - lw - 2)) + "px";
        label.style.top = top + "px";
    }

    function drawFrames() {
        const hot = selecting && hovered && hovered !== selected ? hovered : null;
        if (hot) placeFrame(hoverFrame, hoverLabel, hot, entries.find((e) => e.el === hot));
        else { hoverFrame.hidden = true; hoverLabel.hidden = true; }
        if (selected) placeFrame(selectedFrame, selectedLabel, selected, null);
        else { selectedFrame.hidden = true; selectedLabel.hidden = true; }
    }

    function drawBoxes() {
        entries.forEach((e, i) => {
            let box = boxPool[i];
            if (!box) { box = document.createElement("div"); box.className = "bot-box"; overlay.insertBefore(box, hoverFrame); boxPool[i] = box; }
            const css = "left:" + e.l + "px;top:" + e.t + "px;width:" + e.w + "px;height:" + e.h + "px;border-color:" + PALETTE[e.color].c;
            if (box._css !== css) { box.style.cssText = css; box._css = css; }
            if (box.hidden) box.hidden = false;
        });
        for (let i = entries.length; i < boxPool.length; i++) if (!boxPool[i].hidden) boxPool[i].hidden = true;
    }

    function updateHover() {
        hovered = selecting && lastPoint ? pickAt(lastPoint.x, lastPoint.y) : null;
        drawFrames();
    }

    // Vẽ lại tất cả: gọi khi cuộn, đổi cỡ màn hình, DOM thay đổi và định kỳ 500ms
    function refresh() {
        if (!selecting && !selected) { overlay.hidden = true; return; }
        if (selected && !selected.isConnected) { clearSelection(); return; }    // thẻ đã bị xóa khỏi trang
        overlay.hidden = false;
        entries = selecting ? scan() : [];
        drawBoxes();
        updateHover();
    }

    let rafRefresh = 0, rafHover = 0, tick = 0, observer = null, observerTimer = 0;
    function scheduleRefresh() {
        if (rafRefresh || (!selecting && !selected)) return;
        rafRefresh = requestAnimationFrame(() => { rafRefresh = 0; refresh(); });
    }

    function startWatching() {
        if (tick) return;
        tick = setInterval(refresh, 500);
        observer = new MutationObserver((records) => {
            if (records.every((r) => isInsideBot(r.target.nodeType === 1 ? r.target : r.target.parentElement))) return;
            clearTimeout(observerTimer);
            observerTimer = setTimeout(refresh, 250);
        });
        observer.observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true });
    }

    function stopWatching() {
        clearInterval(tick); tick = 0;
        clearTimeout(observerTimer);
        if (observer) observer.disconnect();
        observer = null;
    }

    function syncActive() {
        if (selecting || selected) startWatching(); else stopWatching();
        refresh();
        syncUi();
    }

    window.addEventListener("scroll", (e) => { if (!(e.target && e.target.nodeType === 1 && isInsideBot(e.target))) scheduleRefresh(); }, { capture: true, passive: true });
    window.addEventListener("resize", scheduleRefresh);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", scheduleRefresh);

    // Rê chuột: khung đậm lên kèm nhãn
    window.addEventListener("pointermove", (e) => {
        if (!selecting || e.pointerType === "touch") return;
        lastPoint = { x: e.clientX, y: e.clientY };
        if (!rafHover) rafHover = requestAnimationFrame(() => { rafHover = 0; updateHover(); });
    }, { capture: true, passive: true });

    // Đang chọn thì chặn mọi hành vi bấm vào trang (mở link, bấm nút, gửi form, phát video...). Bắt ở giai đoạn capture.
    // Chỉ "click" mới dùng để chọn thẻ. Sự kiện cảm ứng chỉ chặn lan truyền (nếu chặn hẳn thì trình duyệt không sinh ra click).
    BLOCKED_EVENTS.forEach((type) => {
        window.addEventListener(type, (e) => {
            if (!selecting) return;
            const target = e.target && e.target.nodeType === 1 ? e.target : null;
            if (!target || isInsideBot(target)) return;
            if (!type.startsWith("touch")) e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            if (type !== "click") return;
            refresh();                                                        // đo lại cho chính xác rồi mới chọn
            let el = e.detail === 0 ? null : pickAt(e.clientX, e.clientY);    // detail = 0: bấm bằng bàn phím, không có tọa độ thật
            if (!el && e.detail === 0) for (let n = target; n && !el; n = n.parentElement) if (selectableNow(n)) el = n;
            if (el) setSelected(el);
        }, true);
    });

    // Esc: tắt chế độ Giải thích khi đang chọn thẻ để hiện lại khung chat
    window.addEventListener("keydown", (e) => { if (e.key === "Escape" && explainMode && !confirmed) setExplainMode(false); });

    // ---------- 3. CHẾ ĐỘ GIẢI THÍCH (CHỌN THẺ, XÁC NHẬN, CHỌN NHIỀU MỤC) ----------
    let explainMode = false;
    let confirmed = false;
    const selectedAspects = new Set();
    const ASPECT_NAMES = { what: "Là gì?", look: "Trông thế nào?", code: "Hiện mã nguồn", do: "Làm gì?" };

    function paintAspects() {
        root.querySelectorAll(".bot-aspect-btn").forEach((btn) => {
            btn.setAttribute("aria-pressed", String(selectedAspects.has(btn.dataset.aspect)));
        });
    }

    function updatePickingVisibility() {
        const picking = explainMode && !confirmed;
        panel.classList.toggle("is-picking", picking);
        if (picking) setFuncOpen(true);
        placePanel();
    }

    function setSelected(el, opts) {
        selected = el;
        if (opts && opts.scroll) {
            const r = el.getBoundingClientRect();
            if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) el.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
        paintSelectedTitle();
        syncActive();
    }

    function clearSelection() {
        selected = null;
        confirmed = false;
        const title = $("#bot-q-title");
        if (title) title.textContent = "";
        if (explainMode) {
            setSelecting(true);
            updatePickingVisibility();
        } else {
            syncActive();
        }
    }

    function setSelecting(on) {
        selecting = on;
        document.body.classList.toggle("bot-selecting", on);
        if (!on) {
            hovered = null; lastPoint = null;
            showSmall = false;
            smallToggle.classList.remove("is-active");
            smallToggle.setAttribute("aria-pressed", "false");
        }
        smallToggle.hidden = !(explainMode && on);
        smallToggle.disabled = !(explainMode && on);
        syncActive();
    }

    function setExplainMode(on) {
        explainMode = on;
        explainToggle.setAttribute("aria-pressed", String(on));
        explainToggle.classList.toggle("is-active", on);
        explainToggle.textContent = on ? "🎯 Tắt giải thích" : "🎯 Giải thích";
        if (on) {
            confirmed = false;
            selected = null;
            setSelecting(true);
        } else {
            confirmed = false;
            selected = null;
            setSelecting(false);
        }
        updatePickingVisibility();
        syncUi();
    }

    function confirmSelection() {
        if (!selected) return;
        confirmed = true;
        setSelecting(false);
        updatePickingVisibility();
        syncUi();
    }

    function parentOf(el) {
        for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) if (selectableNow(p)) return p;
        return null;
    }

    // Thẻ con gần nhất có vẽ khung (đi xuyên qua các thẻ trung gian không vẽ). Có nhớ thẻ con vừa đi lên từ đó.
    function childOf(el) {
        const memory = childMemory.get(el);
        let first = null, remembered = null;
        const walk = (node, depth) => {
            for (const c of node.children) {
                if (remembered || isInsideBot(c) || SKIP_TAGS.has(c.localName)) continue;
                if (selectableNow(c)) { if (!first) first = c; if (c === memory) remembered = c; }
                else if (depth < 6 && c.localName !== "svg") walk(c, depth + 1);
            }
        };
        walk(el, 0);
        return remembered || first;
    }

    function goUp() {
        const p = selected && parentOf(selected);
        if (p) { childMemory.set(p, selected); setSelected(p, { scroll: true }); }
    }
    function goDown() {
        const c = selected && childOf(selected);
        if (c) setSelected(c, { scroll: true });
    }

    function paintSelectedTitle() {
        const title = $("#bot-q-title");
        title.textContent = "";
        if (!selected) return;
        const code = document.createElement("code");
        code.textContent = "<" + selected.localName + ">";
        title.append(confirmed ? "Đã chọn: " : "Đang chọn: ", code, " · " + nameOf(selected).name);
    }

    function syncUi() {
        const on = explainMode;
        const has = on && !!selected;
        smallToggle.hidden = !(on && !confirmed);
        smallToggle.disabled = !(on && !confirmed);
        qBox.hidden = !has;
        upButton.hidden = !has;
        downButton.hidden = !has;
        clearButton.hidden = !has;
        confirmButton.hidden = !(has && !confirmed);
        aspectBox.hidden = !(has && confirmed);
        if (has) {
            paintSelectedTitle();
            paintAspects();
            upButton.disabled = !parentOf(selected);
            downButton.disabled = !childOf(selected);
        }
        if (on && !confirmed) {
            hint.textContent = has
                ? "Có thể chỉnh bằng ↑ Thẻ cha / ↓ Thẻ con, bấm thẻ khác để đổi, hoặc bấm ✓ Xác nhận."
                : "Rê chuột trên web để xem tên thẻ, bấm vào 1 phần tử để chọn (Esc để tắt).";
        } else {
            hint.textContent = "";
        }
    }

    // ---------- 4. POSITION, DRAG AND PANEL PLACEMENT ----------
    // The chat panel opens ABOVE-LEFT (or BELOW-LEFT) of the button; #bot-func-win attaches next to it inside #bot-root.

    function viewSize() {
        const vv = window.visualViewport;
        return { w: vv ? vv.width : window.innerWidth, h: vv ? vv.height : window.innerHeight };
    }

    function clamp(value, min, max) { return Math.min(Math.max(value, min), Math.max(min, max)); }

    // Move the widget (x, y = top-left corner of the button) and keep it fully on screen
    function setPosition(x, y) {
        const view = viewSize();
        const w = root.offsetWidth, h = root.offsetHeight;
        x = clamp(x, VIEW_MARGIN, view.w - w - VIEW_MARGIN);
        y = clamp(y, VIEW_MARGIN, view.h - h - VIEW_MARGIN);
        root.style.left = x + "px";
        root.style.top = y + "px";
        root.style.right = "auto";
        root.style.bottom = "auto";
        return { x, y };
    }

    // Save the position as a ratio of the free space, so it scales with the screen size
    function savePosition(x, y) {
        const view = viewSize();
        const freeW = view.w - root.offsetWidth - 2 * VIEW_MARGIN;
        const freeH = view.h - root.offsetHeight - 2 * VIEW_MARGIN;
        const ratio = {
            x: freeW > 0 ? (x - VIEW_MARGIN) / freeW : 1,
            y: freeH > 0 ? (y - VIEW_MARGIN) / freeH : 1,
        };
        try { localStorage.setItem(POSITION_KEY, JSON.stringify(ratio)); } catch (e) {}
    }

    function restorePosition() {
        let ratio = null;
        try { ratio = JSON.parse(localStorage.getItem(POSITION_KEY)); } catch (e) {}
        if (!ratio || typeof ratio.x !== "number" || typeof ratio.y !== "number") return;
        const view = viewSize();
        const freeW = view.w - root.offsetWidth - 2 * VIEW_MARGIN;
        const freeH = view.h - root.offsetHeight - 2 * VIEW_MARGIN;
        setPosition(VIEW_MARGIN + ratio.x * freeW, VIEW_MARGIN + ratio.y * freeH);
    }

    function placePanel() {
        const pickingSolo = explainMode && !confirmed && !funcWin.hidden;
        if (panel.hidden && funcWin.hidden) return;
        const view = viewSize();
        const rect = root.getBoundingClientRect();
        const isDesktop = window.innerWidth > 640;
        const heightRatio = isDesktop ? PANEL_HEIGHT_RATIO_DESKTOP : PANEL_HEIGHT_RATIO;
        const maxHeight = view.h - rect.height - PANEL_GAP - 2 * VIEW_MARGIN;
        const desiredHeight = Math.round(view.h * heightRatio);
        const spaceAbove = rect.top - PANEL_GAP - VIEW_MARGIN;
        const spaceBelow = view.h - rect.bottom - PANEL_GAP - VIEW_MARGIN;
        const openBelow = spaceBelow > spaceAbove && spaceAbove < (pickingSolo ? 320 : desiredHeight);
        const panelHeight = Math.max(200, Math.min(desiredHeight, maxHeight));
        const funcWidth = Math.min(300, isDesktop ? Math.max(250, Math.round(view.w * 0.24)) : view.w - 2 * VIEW_MARGIN);
        let panelWidth;
        if (isDesktop) {
            panelWidth = Math.round(view.w * PANEL_WIDTH_DESKTOP);
        } else {
            panelWidth = Math.min(view.w - 2 * VIEW_MARGIN,
                Math.max(PANEL_MIN_WIDTH, Math.min(PANEL_MAX_WIDTH, Math.round(panelHeight * PANEL_ASPECT))));
        }

        let x = rect.left;
        let y = rect.top;
        const neededW = pickingSolo ? funcWidth : panelWidth;
        if (rect.right < neededW + VIEW_MARGIN) x = neededW + VIEW_MARGIN - rect.width;

        const neededH = pickingSolo ? Math.min(340, maxHeight) : panelHeight;
        if (openBelow) {
            const maxTop = view.h - rect.height - PANEL_GAP - neededH - VIEW_MARGIN;
            if (y > maxTop) y = Math.max(VIEW_MARGIN, maxTop);
        } else {
            const neededTop = neededH + PANEL_GAP + VIEW_MARGIN;
            if (y < neededTop) y = neededTop;
        }

        panel.classList.toggle("is-below", openBelow);
        funcWin.classList.toggle("is-below", openBelow);
        funcWin.classList.toggle("is-solo", pickingSolo);

        if (!pickingSolo && !funcWin.hidden) {
            const canSideBySide = isDesktop && view.w >= panelWidth + funcWidth + 3 * VIEW_MARGIN + PANEL_GAP;
            funcWin.classList.toggle("is-docked", !canSideBySide);
            if (canSideBySide) {
                const fitsLeft = (x + rect.width) - panelWidth - PANEL_GAP - funcWidth >= VIEW_MARGIN;
                const fitsRight = (x + rect.width) + PANEL_GAP + funcWidth <= view.w - VIEW_MARGIN;
                funcWin.classList.toggle("is-right", !fitsLeft && fitsRight);
                if (!fitsLeft && !fitsRight) x = panelWidth + PANEL_GAP + funcWidth + VIEW_MARGIN - rect.width;
            } else {
                funcWin.classList.remove("is-right");
            }
        } else {
            funcWin.classList.remove("is-docked", "is-right");
        }

        if (x !== rect.left || y !== rect.top) {
            const placed = setPosition(x, y);
            if (placed.x !== rect.left || placed.y !== rect.top) savePosition(placed.x, placed.y);
        }
        root.style.setProperty("--panel-width", panelWidth + "px");
        root.style.setProperty("--panel-height", panelHeight + "px");
        root.style.setProperty("--func-width", funcWidth + "px");
        root.style.setProperty("--func-height", Math.min(panelHeight, Math.max(260, view.h - 2 * VIEW_MARGIN)) + "px");
    }

    function togglePanel(open) {
        panel.hidden = open === undefined ? !panel.hidden : !open;
        if (panel.hidden) {
            if (typeof activeScreen !== "undefined" && activeScreen) openScreen(null);
            if (typeof funcOpen !== "undefined" && funcOpen) setFuncOpen(false);
            if (typeof explainMode !== "undefined" && explainMode) setExplainMode(false);
        }
        placePanel();
        chat.open = !panel.hidden;
        chatSave();
        if (!panel.hidden) messages.scrollTop = messages.scrollHeight;   // lúc ẩn scrollHeight = 0 nên cuộn lại khi mở
    }

    restorePosition();

    // Re-fit when the window is resized, rotated, or the mobile keyboard changes the visible area
    function refit() {
        if (root.style.left) {
            const rect = root.getBoundingClientRect();
            const placed = setPosition(rect.left, rect.top);
            savePosition(placed.x, placed.y);
        }
        placePanel();
    }
    window.addEventListener("resize", refit);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", refit);

    // Dragging: a press without movement opens/closes the panel; a drag moves the widget
    let wasDragged = false;
    let dragStart = null;

    function onPointerMove(e) {
        if (!dragStart) return;
        const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
        if (!wasDragged && Math.hypot(dx, dy) < 5) return;   // under 5px counts as a click
        wasDragged = true;
        const placed = setPosition(dragStart.left + dx, dragStart.top + dy);
        savePosition(placed.x, placed.y);
        placePanel();
    }

    function onPointerUp() {
        dragStart = null;
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("pointercancel", onPointerUp);
    }

    // Stop the browser's native image drag, which would cancel the pointer events
    button.addEventListener("dragstart", (e) => e.preventDefault());

    button.addEventListener("pointerdown", (e) => {
        wasDragged = false;
        const rect = root.getBoundingClientRect();
        dragStart = { x: e.clientX, y: e.clientY, left: rect.left, top: rect.top };
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);
        window.addEventListener("pointercancel", onPointerUp);
    });

    button.addEventListener("click", () => {
        if (wasDragged) { wasDragged = false; return; }   // just finished dragging: do not toggle
        togglePanel();
    });

    // ---------- 5. BUTTONS & SCREENS ----------
    let activeScreen = null;   // null (khung chat chính) | "suggest" | "key"
    let funcOpen = false;      // màn hình chức năng ảo riêng (#bot-func-win)
    let freeChat = true;
    try { freeChat = localStorage.getItem(FREE_CHAT_KEY) !== "0"; } catch (e) {}

    const keyBox = $("#bot-keybox"), keyInput = $("#bot-key-input"), keyMsg = $("#bot-key-msg");
    const modelRow = $("#bot-key-model"), modelSelect = $("#bot-model-select"), keyRemove = $("#bot-key-remove");

    function paintFreeChat() {
        freeBtn.setAttribute("aria-pressed", String(freeChat));
        freeBtn.classList.toggle("is-active", freeChat);
        freeBadge.textContent = freeChat ? "Đang bật" : "Đang tắt";
        freeDesc.textContent = freeChat
            ? "Đang bật: AI tự do trả lời mọi câu hỏi như ChatGPT/Gemini (chỉ biết sơ về dự án)."
            : "Đang tắt: AI chuyên trách chỉ giải thích về website này (hiểu 100% mã nguồn dự án).";
        $("#bot-input").placeholder = freeChat
            ? "Hỏi bất kỳ điều gì (AI tự do)..."
            : "Hỏi về website & mã nguồn dự án (hoặc hỏi lại phần vừa giải thích)...";
    }
    paintFreeChat();

    function renderSuggestions() {
        const list = $("#bot-suggest-list");
        list.textContent = "";
        const page = (location.pathname.split("/").pop() || "index.html");
        const sug = knowledge.suggestions || {};
        const ans = knowledge.answers || {};
        const ideas = [...new Set([].concat(sug[page] || [], sug["*"] || [], Object.keys(ans)))];
        ideas.forEach((text) => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.textContent = text;
            chip.addEventListener("click", () => { openScreen(null); ask(text); });
            list.appendChild(chip);
        });
    }

    function setFuncOpen(on) {
        funcOpen = !!on;
        funcWin.hidden = !funcOpen;
        funcBtn.classList.toggle("is-active", funcOpen || explainMode);
        funcBtn.setAttribute("aria-expanded", String(funcOpen));
        if (funcOpen) placePanel();
    }

    function openScreen(name) {
        activeScreen = name || null;
        suggestScreen.hidden = activeScreen !== "suggest";
        keyBox.hidden = activeScreen !== "key";

        suggestBtn.classList.toggle("is-active", activeScreen === "suggest");
        suggestBtn.setAttribute("aria-expanded", String(activeScreen === "suggest"));
        keyBtn.classList.toggle("is-active", activeScreen === "key");
        keyBtn.setAttribute("aria-expanded", String(activeScreen === "key"));

        if (activeScreen === "suggest") renderSuggestions();
        if (activeScreen === "key") { setKeyMsg(""); refreshKeyBox(); keyInput.focus(); }
    }

    $("#bot-close").addEventListener("click", () => { togglePanel(false); });
    funcBtn.addEventListener("click", () => setFuncOpen(!funcOpen));
    $("#bot-func-close").addEventListener("click", () => {
        if (explainMode && !confirmed) setExplainMode(false);
        else setFuncOpen(false);
    });
    suggestBtn.addEventListener("click", () => openScreen(activeScreen === "suggest" ? null : "suggest"));
    root.querySelectorAll("[data-close-screen]").forEach((b) => b.addEventListener("click", () => openScreen(null)));

    freeBtn.addEventListener("click", () => {
        freeChat = !freeChat;
        try { localStorage.setItem(FREE_CHAT_KEY, freeChat ? "1" : "0"); } catch (e) {}
        paintFreeChat();
    });

    explainToggle.addEventListener("click", () => setExplainMode(!explainMode));
    smallToggle.addEventListener("click", () => {
        if (!explainMode || !selecting) return;
        showSmall = !showSmall;
        smallToggle.setAttribute("aria-pressed", String(showSmall));
        smallToggle.classList.toggle("is-active", showSmall);
        refresh(); syncUi();
    });
    upButton.addEventListener("click", goUp);
    downButton.addEventListener("click", goDown);
    confirmButton.addEventListener("click", confirmSelection);
    clearButton.addEventListener("click", clearSelection);

    root.querySelectorAll(".bot-aspect-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const a = btn.dataset.aspect;
            if (selectedAspects.has(a)) selectedAspects.delete(a); else selectedAspects.add(a);
            paintAspects();
        });
    });
    $("#bot-aspect-all").addEventListener("click", () => {
        ["what", "look", "code", "do"].forEach((a) => selectedAspects.add(a));
        paintAspects();
    });
    $("#bot-aspect-none").addEventListener("click", () => {
        selectedAspects.clear();
        paintAspects();
    });
    $("#bot-explain-go").addEventListener("click", () => {
        if (!selected) return;
        const aspects = [...selectedAspects];
        const tagText = "<" + selected.localName + ">";
        const label = aspects.length
            ? `Giải thích ${tagText} (${aspects.map((a) => ASPECT_NAMES[a]).join(", ")})`
            : `Giải thích ${tagText}`;
        if (funcWin.classList.contains("is-docked")) setFuncOpen(false);
        runExplain(label, label, aspects);
    });

    $("#bot-new").addEventListener("click", () => { openScreen(null); clearChat(); });
    $("#bot-send").addEventListener("click", askFreely);
    $("#bot-input").addEventListener("keydown", (e) => { if (e.key === "Enter") askFreely(); });

    // ---------- 5b. LƯU CUỘC TRÒ CHUYỆN QUA CÁC TRANG ----------
    // Site gồm nhiều file HTML riêng: bấm sang tab khác (Reels, Trang cá nhân...) là trình duyệt TẢI LẠI CẢ TRANG,
    // mọi biến JavaScript và khung chat bị xóa sạch. Vì vậy mỗi tin nhắn được ghi vào localStorage,
    // và trang mới dựng lại khung chat từ đó (cả việc khung chat đang mở hay đóng).
    const CHAT_KEY = "bot-chat-v1";
    const CHAT_TTL = 12 * 60 * 60 * 1000;     // quá 12 giờ thì coi như cuộc trò chuyện mới
    const CHAT_MAX_MESSAGES = 60;
    const history = [];                       // các lượt hỏi đáp gần nhất, gửi kèm cho AI để hiểu câu hỏi nối tiếp
    const chat = { log: [], open: false, pending: null };   // log: [{ a: "user"|"bot", t: nội dung, m: ghi chú nhỏ }]

    function chatLoad() {
        try {
            const saved = JSON.parse(localStorage.getItem(CHAT_KEY));
            if (saved && Array.isArray(saved.log) && Date.now() - (saved.at || 0) < CHAT_TTL) {
                chat.log = saved.log.filter((e) => e && typeof e.t === "string");
                chat.open = !!saved.open;
                chat.pending = typeof saved.pending === "string" ? saved.pending : null;
                (saved.history || []).forEach((h) => { if (h && (h.role === "user" || h.role === "model") && typeof h.text === "string") history.push(h); });
                return true;
            }
        } catch (e) {}
        return false;
    }

    function chatSave() {
        const log = chat.log.slice(-CHAT_MAX_MESSAGES).map((e) => ({ a: e.a, t: e.t.slice(0, 8000), m: e.m || "" }));
        try { localStorage.setItem(CHAT_KEY, JSON.stringify({ at: Date.now(), open: chat.open, pending: chat.pending, log, history })); } catch (e) {}
    }

    // ---------- 6. HIỂN THỊ TIN NHẮN ----------
    function escapeHtml(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

    // Chữ trong `...` thành mã, **...** thành đậm (escape trước nên không chèn được HTML lạ)
    function inlineFormat(s) {
        return escapeHtml(s)
            .replace(/`([^`\n]+)`/g, "<code>$1</code>")
            .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    }

    // Hiển thị câu trả lời: đoạn văn, gạch đầu dòng, khối mã ```...```
    function renderRich(el, text) {
        el.textContent = "";
        text.split(/```(?:[\w-]+[ \t]*\n|[ \t]*\n?)/).forEach((part, i) => {
            if (i % 2 === 1) {
                const pre = document.createElement("pre");
                const code = document.createElement("code");
                code.textContent = part.replace(/\n+$/, "");
                pre.appendChild(code);
                el.appendChild(pre);
                return;
            }
            part.split(/\n{2,}/).forEach((para) => {
                if (!para.trim()) return;
                const p = document.createElement("p");
                p.innerHTML = para.trim().split("\n").map((line) =>
                    inlineFormat(line.replace(/^\s*#{1,4}\s*(.+)$/, "**$1**").replace(/^\s*[-*•]\s+/, "• "))).join("<br>");
                el.appendChild(p);
            });
        });
    }

    function appendMeta(el, meta) {
        if (!meta) return;
        const small = document.createElement("div");
        small.className = "msg-meta";
        small.textContent = meta;
        el.appendChild(small);
    }

    // Chỉ vẽ tin nhắn lên khung chat (không lưu): dùng cho lời chào, dòng "đang hỏi AI...", và khi dựng lại chat đã lưu
    function render(author, text, meta) {
        const el = document.createElement("div");
        el.className = author === "user" ? "msg-user" : "msg-bot";
        if (author === "user") el.textContent = text; else renderRich(el, text);
        appendMeta(el, meta);
        messages.appendChild(el);
        messages.scrollTop = messages.scrollHeight;
        return el;
    }

    // Vẽ và LƯU tin nhắn để còn giữ được khi sang trang khác
    function addMessage(author, text, meta) {
        const el = render(author, text, meta);
        chat.log.push({ a: author, t: text, m: meta || "" });
        chatSave();
        return el;
    }

    // Biến dòng "đang trả lời..." thành câu trả lời hoàn chỉnh ngay tại chỗ (không nhấp nháy) và lưu lại
    function finishMessage(el, text, meta) {
        renderRich(el, text);
        appendMeta(el, meta);
        chat.log.push({ a: "bot", t: text, m: meta || "" });
        chatSave();
        messages.scrollTop = messages.scrollHeight;
    }

    function clearChat() {
        messages.textContent = "";
        chat.log = [];
        chat.pending = null;
        history.length = 0;
        chatSave();
        showWelcome();
    }

    // Lời chào mở đầu khi chưa có tin nhắn
    function showWelcome() {
        render("bot", "Tôi là trợ lí AI của nhóm 5, tôi có thể hỗ trợ giải thích về dự án này, hãy đặt câu hỏi cho tôi");
    }

    // ---------- 7. TRÍ NHỚ HỘI THOẠI + BỘ NHỚ ĐỆM ----------
    const KEEP_ANSWER = 800;       // câu trả lời của AI: giữ chừng này ký tự trong lịch sử
    const KEEP_EXPLAIN = 3000;     // bản giải thích tự động (có đoạn HTML/CSS): giữ nhiều hơn để AI giải thích lại được khi bị hỏi tiếp
    function remember(question, answer, limit) {
        history.push({ role: "user", text: question }, { role: "model", text: answer.slice(0, limit || KEEP_ANSWER) });
        const max = (config.HISTORY_TURNS || 6) * 2;
        while (history.length > max) history.shift();
        chatSave();
    }

    // Cùng câu hỏi + cùng mã nguồn thì dùng lại câu trả lời cũ: nhanh và không tốn lượt gọi AI khi thuyết trình
    const CACHE_KEY = "bot-answer-cache";
    const CACHE_MAX = 30;
    function hash(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return String(h); }
    function cacheLoad() { try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || []; } catch (e) { return []; } }
    function cacheGet(key) { const hit = cacheLoad().find((x) => x.key === key); return hit || null; }
    function cacheSet(key, value) {
        const list = cacheLoad().filter((x) => x.key !== key);
        list.push(Object.assign({ key }, value));
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(list.slice(-CACHE_MAX))); } catch (e) {}
    }

    // ---------- 8. TRẠNG THÁI MODEL ----------
    // Tên model không hiện ra giao diện (khán giả không cần biết); chỉ nhóm dùng lệnh /model để xem.
    function updateModelLabel() {}

    function showModelStatus() {
        if (!window.AIClient) return;
        const lines = AIClient.status().map((s) => {
            if (s.ok) return (s.last ? "✅ " : "⚪ ") + s.model + (s.last ? " (lần trả lời gần nhất)" : " (sẵn sàng)");
            if (s.kind === "dead") return "⛔ " + s.model + ": " + s.reason;
            return "⏳ " + s.model + ": " + s.reason + ", thử lại sau " + s.seconds + " giây";
        });
        addMessage("bot", "**Trạng thái các model** (xếp theo thứ tự ưu tiên)\n\n" + lines.join("\n") +
            "\n\nGõ `/reset` để xóa trạng thái model và thử lại từ đầu, `/clear` để xóa cuộc trò chuyện.");
    }

    // Lệnh /speed (dành cho nhóm): lần hỏi AI gần nhất tốn thời gian ở đâu
    function showSpeed() {
        const run = window.AIClient && AIClient.lastRun();
        if (!run) { addMessage("bot", "Chưa có lần hỏi AI nào để đo. Hãy hỏi một câu rồi gõ lại `/speed`."); return; }
        const sec = (ms) => (ms / 1000).toFixed(1) + " giây";
        const lines = ["**Lần hỏi AI gần nhất**" + (lastWasCached ? " (câu trả lời lấy từ bộ nhớ, không gọi AI)" : "")];
        if (lastPrepMs !== null) lines.push("• Chuẩn bị thông tin gửi đi: " + lastPrepMs + " ms");
        run.attempts.forEach((a) => {
            if (a.skipped) lines.push("• `" + a.model + "`: bỏ qua, " + a.skipped);
            else if (a.ok) lines.push("• `" + a.model + "`: **thành công**, chữ đầu tiên sau " + (a.firstMs === null ? "?" : sec(a.firstMs)) + ", viết xong sau " + sec(a.ms) + " (thinking: " + a.thinking + ")");
            else lines.push("• `" + a.model + "`: lỗi \"" + a.reason + "\" sau " + sec(a.ms) + (a.detail ? " — " + a.detail : ""));
        });
        lines.push("Tổng thời gian chờ AI: " + (run.total ? sec(run.total) : "đang chạy"));
        addMessage("bot", lines.join("\n"));
    }

    // ---------- 8b. API KEY CỦA NGƯỜI DÙNG ----------
    // Key do người dùng tự nhập, chỉ lưu trong localStorage của trình duyệt họ; không có key nào trong mã nguồn.
    function setKeyMsg(text, bad) { keyMsg.textContent = text || ""; keyMsg.classList.toggle("is-bad", !!bad); }

    function fillModels(models) {
        const current = AIClient.getPreferredModel();
        modelSelect.innerHTML = "";
        const auto = document.createElement("option");
        auto.value = ""; auto.textContent = "Tự động (mạnh nhất có thể)";
        modelSelect.appendChild(auto);
        (models || []).forEach((m) => {
            const o = document.createElement("option");
            o.value = m; o.textContent = m;
            modelSelect.appendChild(o);
        });
        modelSelect.value = current && (models || []).includes(current) ? current : "";
        modelRow.hidden = !(models && models.length);
    }

    function refreshKeyBox() {
        const has = AIClient.hasUserKey();
        $("#bot-key-info").textContent = has
            ? "Đang dùng key của bạn (" + AIClient.maskedKey() + "). Key chỉ lưu trong trình duyệt này, không gửi đi đâu ngoài Google."
            : "Để hỏi AI, hãy nhập API key Gemini của bạn. Key chỉ lưu trong trình duyệt này, không gửi đi đâu ngoài Google.";
        keyRemove.hidden = !has;
        keyInput.value = "";
        keyInput.placeholder = has ? "Dán key mới để thay" : "Dán API key Gemini (AIza... hoặc AQ....)";
        if (has) AIClient.listModels().then(fillModels); else fillModels([]);
    }

    function toggleKeyBox(open) {
        if (open === undefined) openScreen(activeScreen === "key" ? null : "key");
        else openScreen(open ? "key" : null);
    }

    async function saveKey() {
        const btn = $("#bot-key-save");
        btn.disabled = true;
        setKeyMsg("Đang kiểm tra key...");
        const r = await AIClient.setKey(keyInput.value);
        btn.disabled = false;
        if (!r.ok) { setKeyMsg(r.error, true); return; }
        refreshKeyBox();
        setKeyMsg("✅ Key hợp lệ, đã lưu. Bạn có thể hỏi AI ngay.");
        setTimeout(() => {
            if (activeScreen === "key" && AIClient.hasKey()) {
                openScreen(null);
                setKeyMsg("");
                if ($("#bot-input").value.trim()) $("#bot-input").focus();
            }
        }, 1200);
    }

    keyBtn.addEventListener("click", () => toggleKeyBox());
    $("#bot-key-save").addEventListener("click", saveKey);
    keyInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); saveKey(); } });
    modelSelect.addEventListener("change", () => AIClient.setPreferredModel(modelSelect.value));
    keyRemove.addEventListener("click", () => {
        AIClient.clearKey();
        refreshKeyBox();
        setKeyMsg("Đã xóa key khỏi trình duyệt này.");
    });

    // ---------- 9. HỎI AI & TỔNG HỢP CÂU TRẢ LỜI ----------
    let busy = false;
    let lastPrepMs = null;      // thời gian chuẩn bị thông tin gửi AI, để lệnh /speed báo cáo
    let lastWasCached = false;

    async function answer(question, elements, opts) {
        opts = opts || {};
        const isFree = opts.freeChat !== undefined ? !!opts.freeChat : freeChat;
        const aspects = Array.isArray(opts.aspects) && opts.aspects.length ? opts.aspects : [];
        const qaHit = opts.qaHit !== undefined ? opts.qaHit : (isFree ? null : SourceReader.matchKnowledge(question, elements && elements[0]));
        const qType = opts.qType || SourceReader.classifyQuestion(question);

        const live = render("bot", "Đang trả lời...");
        live.dataset.status = "Đang trả lời...";
        let reply, streamed = false, latest = "", timer = 0;

        const nearBottom = () => messages.scrollHeight - messages.scrollTop - messages.clientHeight < 80;
        const paint = () => {
            timer = 0;
            const stick = nearBottom();
            renderRich(live, latest);
            if (stick) messages.scrollTop = messages.scrollHeight;
        };

        try {
            const prepStart = Date.now();
            const context = await SourceReader.buildContext(question, elements, { aspects, qaHit, qType, freeChat: isFree });
            lastPrepMs = Date.now() - prepStart;
            const selSig = elements && elements[0] ? elements[0].localName + "#" + elements[0].id + "." + [...elements[0].classList].join(".") : "";
            const key = hash("smart\u0001" + (isFree ? "free" : "web") + "\u0001" + aspects.join(",") + "\u0001" + selSig + "\u0001" + (history.length >= 2 ? history[history.length - 2].text : "") + "\u0001" + question + "\u0001" + context);
            const cached = cacheGet(key);
            if (cached) {
                reply = { ok: true, text: cached.text, model: cached.model, cached: true };
                lastWasCached = true;
            } else {
                lastWasCached = false;
                reply = await AIClient.generate({
                    system: isFree ? SYSTEM_PROMPT_FREE : SYSTEM_PROMPT_WEB,
                    history: history.slice(),
                    prompt: context + "\n\n## CÂU HỎI / YÊU CẦU CỦA NGƯỜI DÙNG\n" + question,
                    onStatus: (statusText) => {
                        if (streamed) return;
                        // Không bao giờ hiện tên model ra giao diện chat
                        const msg = /tìm model|chuyển|quá tải|hết hạn mức|thử lại/i.test(statusText || "")
                            ? "Đang tìm kết nối AI khác..."
                            : "Đang trả lời...";
                        if (live.dataset.status !== msg) {
                            live.dataset.status = msg;
                            renderRich(live, msg);
                        }
                    },
                    onText: (text) => { streamed = true; latest = text; if (!timer) timer = setTimeout(paint, 80); }
                });
                if (reply.ok) cacheSet(key, { text: reply.text, model: reply.model });
            }
        } catch (error) {
            reply = { ok: false, error: "Có lỗi khi chuẩn bị câu hỏi (" + error.message + ")." };
        }
        clearTimeout(timer);

        if (reply.ok) {
            finishMessage(live, reply.text, "");
            remember(opts.displayQuestion || question, reply.text, KEEP_ANSWER);
            updateModelLabel();
            return;
        }
        live.remove();
        if (reply.needKey) toggleKeyBox(true);
        // Fallback cục bộ liền mạch nếu AI lỗi / hết lượt
        let local = "";
        if (!isFree || (elements && elements.length) || qaHit) {
            try { local = await SourceReader.composeAspectsOffline(elements && elements[0], aspects, question, qaHit); } catch (e) {}
        }
        addMessage("bot", local
            ? "⚠️ AI tạm chưa kết nối được (" + reply.error + "). Dựa trên mã nguồn hiện tại:\n\n" + local
            : "⚠️ AI chưa trả lời được: " + reply.error);
    }

    async function run(task) {
        if (busy) return;
        busy = true;
        $("#bot-send").disabled = true;
        try { await task(); } finally {
            busy = false; $("#bot-send").disabled = false;
            if (chat.pending) { chat.pending = null; chatSave(); }
        }
    }

    // ---------- 10. CÁCH 1: GIẢI THÍCH VÙNG ĐÃ CHỌN TỪ DỮ LIỆU THẬT ----------
    async function runExplain(displayLabel, promptText, aspects) {
        const el = selected;
        if (!el) return;
        addMessage("user", displayLabel);
        const text = await SourceReader.composeAspectsOffline(el, aspects, "", null);
        addMessage("bot", text, "Chưa rõ chỗ nào? Cứ gõ hỏi lại ngay, AI sẽ giải thích dễ hiểu hơn.");
        remember(displayLabel, text, KEEP_EXPLAIN);
    }

    function normalizeMatchText(s) {
        return String(s || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[đĐ]/g, "d")
            .toLowerCase()
            .replace(/\s+/g, " ")
            .trim()
            .replace(/[?!.,;:\s]+$/g, "");
    }

    function findFixedAnswer(question) {
        const ans = knowledge.answers || {};
        if (Object.prototype.hasOwnProperty.call(ans, question)) return ans[question];
        const normQ = normalizeMatchText(question);
        if (!normQ) return null;
        for (const key of Object.keys(ans)) {
            if (normalizeMatchText(key) === normQ) return ans[key];
        }
        return null;
    }

    function isFollowUpQuestion(question) {
        if (!history.length) return false;
        const norm = normalizeMatchText(question);
        return /(chua hieu|khong hieu|kho hieu|la sao|giai thich (lai|them|ro|ky|de hieu)|noi ro|ro hon|de hieu|vi du|cu the|tai sao (vay|the|lai vay|nhu vay)|cai do|no la|y nghia|phan tren|doan tren|doan ma|chi tiet hon)/.test(norm);
    }

    // ---------- 11. CÁCH 2 & 3: HỎI LẠI RÕ HƠN HOẶC CHAT TỰ DO ----------
    async function ask(question) {
        question = question.trim();
        if (!question) return;
        if (question === "/model") { addMessage("user", question); showModelStatus(); return; }
        if (question === "/reset") {
            addMessage("user", question);
            AIClient.reset();
            addMessage("bot", "Đã xóa trạng thái model. Lần hỏi sau sẽ thử lại từ model ưu tiên nhất.");
            return;
        }
        if (question === "/clear") { clearChat(); return; }
        if (question === "/speed") { addMessage("user", question); showSpeed(); return; }

        // Cách 1: khớp câu gợi ý có sẵn — luôn trả lời ngay lập tức, không gọi AI dù đang có lịch sử chat hay đang chọn thẻ
        const fixed = findFixedAnswer(question);
        if (fixed) {
            addMessage("user", question);
            addMessage("bot", fixed);
            remember(question, fixed, KEEP_EXPLAIN);
            return;
        }

        const aspects = (explainMode && confirmed && selected) ? [...selectedAspects] : [];
        const sel = (explainMode && confirmed && selected) ? [selected] : [];
        const followUp = isFollowUpQuestion(question);

        const qaHit = (freeChat || followUp) ? null : SourceReader.matchKnowledge(question, sel[0] || null);
        const qType = SourceReader.classifyQuestion(question);

        // Chưa có API key: nếu đang tắt Chat tự do và có đáp án sẵn trong kho/phần tử thì trả lời cục bộ; còn lại mở màn hình nhập key
        if (!AIClient.hasKey()) {
            if (!freeChat && !followUp && (qaHit || sel.length)) {
                addMessage("user", question);
                const text = await SourceReader.composeAspectsOffline(sel[0] || null, aspects, question, qaHit);
                addMessage("bot", text);
                remember(question, text, KEEP_EXPLAIN);
                return;
            }
            toggleKeyBox(true);
            addMessage("bot", "Bạn cần nhập API key Gemini (nút 🔑) để dùng AI trả lời. Key miễn phí, lấy ở aistudio.google.com/apikey.");
            $("#bot-input").value = question;
            return;
        }

        if (busy) return;
        const userLabel = aspects.length && sel.length
            ? `${question} [${sel[0].localName}: ${aspects.map((a) => ASPECT_NAMES[a]).join(", ")}]`
            : question;
        addMessage("user", userLabel);
        chat.pending = question;
        chatSave();
        run(() => answer(question, sel, { aspects, qaHit, qType, freeChat, displayQuestion: userLabel }));
    }

    function askFreely() {
        const input = $("#bot-input");
        const question = input.value;
        const trimmed = question.trim();
        if (!trimmed) return;
        if (busy && !findFixedAnswer(trimmed) && !/^\/(model|reset|clear|speed)$/.test(trimmed)) return;
        input.value = "";
        ask(trimmed);
    }

    // Trang vừa tải: dựng lại cuộc trò chuyện của trang trước (nếu có)
    if (chatLoad()) chat.log.forEach((e) => render(e.a, e.t, e.m));
    if (!chat.log.length) showWelcome();
    if (chat.pending) {
        const lost = chat.pending;
        chat.pending = null;
        chatSave();
        const note = render("bot", "Câu hỏi vừa rồi chưa kịp có câu trả lời vì trang đã được chuyển đi.");
        const row = document.createElement("div");
        row.className = "msg-suggestions";
        const chip = document.createElement("button");
        chip.type = "button";
        chip.textContent = "Hỏi lại: " + (lost.length > 40 ? lost.slice(0, 40) + "…" : lost);
        chip.addEventListener("click", () => { row.remove(); run(() => answer(lost, [])); });
        row.appendChild(chip);
        note.appendChild(row);
    }
    if (chat.open) togglePanel(true);
    updateModelLabel();
    SourceReader.ready();      // đọc sẵn mã nguồn nền, để lần hỏi đầu tiên không phải chờ
})();

// ===== SOURCE READER: cho AI "đọc" toàn bộ mã nguồn của dự án =====
// Việc của file này (AI không tự làm được, nên mình chuẩn bị sẵn cho nó):
//   1. Nạp mã nguồn gốc của mọi file (HTML, CSS, JS): ưu tiên tải trực tiếp, không được thì dùng js/source-bundle.js.
//   2. Với một phần tử đang chọn: tìm nó nằm ở DÒNG nào của file nào, CSS nào áp dụng, JS nào nhắc tới.
//   3. Với một câu hỏi tự do: hiểu từ khóa (kể cả tiếng Việt không dấu), chọn các đoạn mã liên quan nhất.
//   4. Đóng gói thành một "bối cảnh" có đánh số dòng để AI trích dẫn chính xác.
window.SourceReader = (function () {
    const knowledge = window.BOT_KNOWLEDGE || {};
    const cfg = window.BOT_CONFIG || {};

    // File của chính trợ lý: không đưa vào phần "JS nào nhắc tới" của trang web
    const BOT_FILE = /^(js\/(bot|ai-client|source-reader|knowledge|config|source-bundle)\.js|css\/bot\.css)$/;
    const SECRET = /(AIza[0-9A-Za-z_\-]{20,}|AQ\.[0-9A-Za-z_\-]{20,})/g;   // không bao giờ gửi key cho AI

    const files = {};            // { "index.html": { name, text, lines, starts } }
    const cache = { html: {}, css: null, chunks: null };
    let loadPromise = null;
    let sourceMode = "none";     // "live" (tải trực tiếp) | "bundle" (file đóng gói) | "dom" (chỉ có trang hiện tại)

    // ---------- Hàm nhỏ dùng chung ----------
    const baseName = (path) => path.split("?")[0].split("#")[0].replace(/^\.?\//, "");

    function currentPage() {
        const last = location.pathname.split("/").pop();
        return last && /\.html?$/i.test(last) ? last : "index.html";
    }

    // Bỏ dấu tiếng Việt, về chữ thường: "Bình luận" -> "binh luan"
    function normalize(text) {
        return String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
    }

    function makeFile(name, text) {
        if (name === "js/config.js") {
            text = text.replace(/(KEYS?\s*:\s*)(\[[\s\S]*?\]|"[^"]*")/g, '$1"(đã ẩn)"');
        }
        text = text.replace(SECRET, "(đã ẩn)");
        const lines = text.split(/\r?\n/);
        const starts = [0];                                   // vị trí ký tự bắt đầu của từng dòng
        const re = /\n/g;
        let m;
        while ((m = re.exec(text))) starts.push(m.index + 1);
        return { name, text, lines, starts };
    }

    // Vị trí ký tự -> số dòng (bắt đầu từ 1), tìm nhị phân
    function lineAt(file, offset) {
        let lo = 0, hi = file.starts.length - 1;
        while (lo < hi) {
            const mid = (lo + hi + 1) >> 1;
            if (file.starts[mid] <= offset) lo = mid; else hi = mid - 1;
        }
        return lo + 1;
    }

    // ---------- 1. NẠP MÃ NGUỒN ----------
    async function discoverFileList(bundleNames) {
        const names = new Set(bundleNames);
        const pages = new Set([currentPage()]);
        document.querySelectorAll(".site-nav a[href]").forEach((a) => {
            const href = baseName(a.getAttribute("href"));
            if (/\.html?$/i.test(href)) pages.add(href);
        });
        await Promise.all([...pages].map(async (page) => {
            names.add(page);
            try {
                const res = await fetch(page, { cache: "no-cache" });
                if (!res.ok) return;
                const html = await res.text();
                const re = /<(?:link[^>]+href|script[^>]+src)\s*=\s*["']([^"']+)["']/gi;
                let m;
                while ((m = re.exec(html))) {
                    const ref = baseName(m[1]);
                    if (!/^(https?:)?\/\//.test(m[1]) && /\.(css|js)$/i.test(ref) && !/source-bundle/.test(ref)) names.add(ref);
                }
            } catch (e) {}
        }));
        return [...names];
    }

    // js/source-bundle.js chỉ được nạp khi thật sự cần (mở trang bằng file:// hoặc không tải trực tiếp được)
    let bundlePromise = null;
    function getBundle() {
        if (window.BOT_SOURCE) return Promise.resolve(window.BOT_SOURCE.files || {});
        if (!bundlePromise) {
            bundlePromise = new Promise((resolve) => {
                const tag = document.createElement("script");
                tag.src = "js/source-bundle.js";
                tag.onload = () => resolve((window.BOT_SOURCE && window.BOT_SOURCE.files) || {});
                tag.onerror = () => resolve({});
                document.head.appendChild(tag);
            });
        }
        return bundlePromise;
    }

    async function load() {
        const canFetch = /^https?:$/.test(location.protocol);
        let names = canFetch ? await discoverFileList([]) : Object.keys(await getBundle());

        let live = 0, packed = 0;
        await Promise.all(names.map(async (name) => {
            let text = null;
            if (canFetch) {
                try {
                    const res = await fetch(name, { cache: "no-cache" });
                    if (res.ok) { text = await res.text(); live++; }
                } catch (e) {}
            }
            if (text === null) {
                const bundle = await getBundle();
                if (bundle[name] !== undefined) { text = bundle[name]; packed++; }
            }
            if (text !== null) files[name] = makeFile(name, text);
        }));

        // Không có gì: dùng chính DOM hiện tại làm nguồn tạm (mất chú thích, nhưng vẫn có cấu trúc)
        if (!Object.keys(files).length) {
            const page = currentPage();
            files[page] = makeFile(page, "<!DOCTYPE html>\n" + document.documentElement.outerHTML);
            sourceMode = "dom";
        } else {
            sourceMode = live >= packed ? "live" : "bundle";
        }
        return sourceMode;
    }

    function ready() {
        if (!loadPromise) loadPromise = load().catch(() => { sourceMode = "none"; });
        return loadPromise;
    }

    // ---------- 2. HTML: phần tử -> dòng nguồn ----------
    // Đọc file HTML gốc, ghi lại vị trí mọi thẻ mở (bỏ qua chú thích và nội dung script/style)
    function tokenizeStartTags(file) {
        const html = file.text, lower = html.toLowerCase(), n = html.length;
        const tokens = [];
        let i = 0;
        while (i < n) {
            const lt = html.indexOf("<", i);
            if (lt < 0) break;
            if (html.startsWith("<!--", lt)) { const e = html.indexOf("-->", lt + 4); i = e < 0 ? n : e + 3; continue; }
            const next = html[lt + 1];
            if (next === "!" || next === "?" || next === "/") { const e = html.indexOf(">", lt); i = e < 0 ? n : e + 1; continue; }
            const m = /^<([a-zA-Z][a-zA-Z0-9-]*)/.exec(html.slice(lt, lt + 40));
            if (!m) { i = lt + 1; continue; }
            let j = lt + m[0].length, quote = null;           // tìm dấu > kết thúc thẻ, bỏ qua > nằm trong dấu nháy
            while (j < n) {
                const c = html[j];
                if (quote) { if (c === quote) quote = null; }
                else if (c === '"' || c === "'") quote = c;
                else if (c === ">") break;
                j++;
            }
            const tag = m[1].toLowerCase();
            tokens.push({ tag, start: lt, end: j + 1, line: lineAt(file, lt) });
            i = j + 1;
            if (tag === "script" || tag === "style") {
                const close = lower.indexOf("</" + tag, i);
                i = close < 0 ? n : close;
            }
        }
        return tokens;
    }

    // Phân tích file HTML gốc bằng chính trình duyệt rồi gắn từng phần tử với thẻ mở của nó trong file
    function getHtmlIndex(name) {
        if (cache.html[name]) return cache.html[name];
        const file = files[name];
        if (!file) return null;
        const tokens = tokenizeStartTags(file);
        const doc = new DOMParser().parseFromString(file.text, "text/html");
        const all = [...doc.querySelectorAll("*")];
        const info = new Map(), pos = new Map();
        let p = 0;
        all.forEach((el, index) => {
            pos.set(el, index);
            for (let k = 0; k < 4 && p + k < tokens.length; k++) {     // nhìn trước vài thẻ (thẻ bị trình duyệt tự bỏ/tự thêm)
                if (tokens[p + k].tag === el.localName) { info.set(el, tokens[p + k]); p = p + k + 1; break; }
            }
        });
        return (cache.html[name] = { file, doc, all, info, pos });
    }

    // Hai phần tử (một ở trang đang chạy, một ở file gốc) có phải là một không?
    function sameNode(live, src) {
        if (live.localName !== src.localName) return false;
        if (src.id && live.id !== src.id) return false;
        for (const c of src.classList) if (!live.classList.contains(c)) return false;   // JS chỉ THÊM class, không bớt
        return true;
    }

    // Tìm phần tử gốc ứng với phần tử đang chạy, đi từ <html> xuống theo từng cấp
    // (bỏ qua các phần tử do JS tạo ra như thanh công cụ, nút Trả lời...)
    function findSourceElement(el, idx) {
        const path = [];
        for (let n = el; n && n !== document.documentElement; n = n.parentElement) path.unshift(n);
        let src = idx.doc.documentElement;
        for (const node of path) {
            const srcKids = [...src.children];
            let j = 0, found = null;
            for (const c of node.parentElement.children) {
                let k = j;
                while (k < srcKids.length && !sameNode(c, srcKids[k])) k++;
                if (k < srcKids.length) { if (c === node) { found = srcKids[k]; break; } j = k + 1; }
                else if (c === node) return null;               // phần tử này do JS tạo ra
            }
            if (!found) return null;
            src = found;
        }
        return src;
    }

    const VOID = new Set(["br", "img", "hr", "input", "meta", "link", "source", "area", "base", "col", "embed", "track", "wbr"]);

    // Tìm vị trí kết thúc của phần tử (thẻ đóng tương ứng)
    function elementEnd(idx, srcEl, token) {
        const file = idx.file, tag = srcEl.localName;
        if (VOID.has(tag)) return token.end;
        const re = new RegExp("<!--[\\s\\S]*?-->|<(\\/?)" + tag + "(?=[\\s>/])[^>]*>", "gi");
        re.lastIndex = token.end;
        let depth = 1, m;
        while ((m = re.exec(file.text))) {
            if (m[0].startsWith("<!--")) continue;
            if (m[1]) { depth--; if (depth === 0) return m.index + m[0].length; }
            else if (!/\/>$/.test(m[0])) depth++;
        }
        // Thẻ không đóng (như <li>, <p> viết tắt): lấy đến thẻ kế tiếp không thuộc nó
        for (let i = idx.pos.get(srcEl) + 1; i < idx.all.length; i++) {
            if (srcEl.contains(idx.all[i])) continue;
            const t = idx.info.get(idx.all[i]);
            if (t) return t.start;
        }
        return file.text.length;
    }

    // Trả về { file, line, endLine, openTag, snippet(lines) } hoặc null nếu phần tử do JS tạo ra
    function locate(el) {
        const name = currentPage();
        const idx = getHtmlIndex(name);
        if (!idx) return null;
        const src = findSourceElement(el, idx);
        if (!src) return null;
        const token = idx.info.get(src);
        if (!token) return null;                                // thẻ do trình duyệt tự thêm (như <tbody>)
        const end = elementEnd(idx, src, token);
        const file = idx.file;
        const line = token.line;
        const endLine = Math.max(line, lineAt(file, Math.max(token.start, end - 1)));
        return { file: name, line, endLine, start: token.start, end: Math.max(end, token.end), openTag: file.text.slice(token.start, token.end), tag: src.localName };
    }

    // ---------- 3. CSS: quy tắc nào áp dụng cho phần tử ----------
    function parseCss(file) {
        const text = file.text, out = [], n = text.length;
        const clean = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));   // bỏ chú thích, giữ nguyên số dòng
        let i = 0;
        function walk(end, media) {
            while (i < end) {
                while (i < n && /\s/.test(clean[i])) i++;
                if (i >= end || clean[i] === "}") return;
                const start = i;
                let j = i;
                while (j < n && clean[j] !== "{" && clean[j] !== ";") j++;
                if (j >= n) { i = n; return; }
                const prelude = clean.slice(start, j).trim();
                if (clean[j] === ";") { i = j + 1; continue; }
                let depth = 1, k = j + 1;
                while (k < n && depth > 0) { if (clean[k] === "{") depth++; else if (clean[k] === "}") depth--; k++; }
                if (/^@(media|supports|layer|container)/i.test(prelude)) {
                    i = j + 1;
                    walk(k - 1, (media ? media + " " : "") + prelude.replace(/\s+/g, " "));
                } else if (!/^@/.test(prelude)) {
                    out.push({
                        file: file.name, selector: prelude.replace(/\s+/g, " "), media,
                        line: lineAt(file, start), endLine: lineAt(file, k - 1), text: text.slice(start, k)
                    });
                }
                i = k;
            }
        }
        walk(n, "");
        return out;
    }

    function getCssRules() {
        if (!cache.css) {
            cache.css = {};
            Object.keys(files).filter((f) => /\.css$/.test(f)).forEach((f) => { cache.css[f] = parseCss(files[f]); });
        }
        return cache.css;
    }

    function splitSelectors(sel) {                              // tách "a, b:not(.x, .y)" ở dấu phẩy ngoài ngoặc
        const parts = [];
        let depth = 0, cur = "";
        for (const c of sel) {
            if (c === "(" || c === "[") depth++;
            if (c === ")" || c === "]") depth--;
            if (c === "," && depth === 0) { parts.push(cur); cur = ""; } else cur += c;
        }
        if (cur.trim()) parts.push(cur);
        return parts.map((s) => s.trim());
    }

    // Quy tắc CSS khớp với phần tử, theo đúng thứ tự file CSS mà trang nạp (thứ tự này quyết định ai thắng)
    function cssFor(el, limit) {
        const rules = getCssRules();
        const idx = getHtmlIndex(currentPage());
        let order = idx ? [...idx.doc.querySelectorAll('link[rel~="stylesheet"]')].map((l) => baseName(l.getAttribute("href") || "")) : [];
        order = order.filter((f) => rules[f] && !BOT_FILE.test(f));
        if (!order.length) order = Object.keys(rules).filter((f) => !BOT_FILE.test(f));

        const result = [];
        order.forEach((f) => rules[f].forEach((rule) => {
            let hit = null;
            for (const part of splitSelectors(rule.selector)) {
                let sel = part, note = "";
                if (/::[\w-]+/.test(sel)) { sel = sel.replace(/::[\w-]+(\([^)]*\))?/g, ""); note = "áp cho phần ảo (::before/::after/thanh cuộn) của phần tử"; }
                if (/:(hover|focus|focus-visible|focus-within|active|visited)\b/.test(sel)) {
                    sel = sel.replace(/:(hover|focus-visible|focus-within|focus|active|visited)\b/g, ""); note = "chỉ áp khi rê chuột/bấm/focus";
                }
                sel = sel.trim();
                if (!sel || sel === "*") continue;                  // quy tắc áp cho mọi thứ (như "*" hay ":focus-visible"): bỏ cho đỡ rối
                if (/[>+~]$/.test(sel)) sel += "*";
                try { if (el.matches(sel)) { hit = { note }; break; } } catch (e) {}
            }
            if (hit) result.push(Object.assign({ note: hit.note }, rule));
        }));
        return limit ? result.slice(0, limit) : result;
    }

    // ---------- 4. JS: dòng nào của JS nhắc tới phần tử ----------
    function userClasses(el) { return [...el.classList].filter((c) => !/^(bot-|is-)/.test(c)); }

    function jsRefs(el, limit) {
        const tokens = [...el.classList].filter((c) => !/^bot-/.test(c));   // gồm cả is-liked...: JS thường bật/tắt chúng
        if (el.id) tokens.push(el.id);
        [...el.attributes].forEach((a) => { if (/^data-/.test(a.name)) tokens.push(a.name); });
        const refs = [];
        const jsFiles = Object.keys(files).filter((f) => /\.js$/.test(f) && !BOT_FILE.test(f));
        tokens.forEach((tok) => {
            const re = new RegExp("(^|[^\\w-])" + tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^\\w-])");
            jsFiles.forEach((f) => files[f].lines.forEach((text, i) => {
                if (re.test(text) && !refs.some((r) => r.file === f && r.line === i + 1)) refs.push({ file: f, line: i + 1, text: text.trim(), token: tok });
            }));
        });
        return limit ? refs.slice(0, limit) : refs;
    }

    // ---------- 5. GHI CHÚ VIẾT SẴN CỦA NHÓM ----------
    function cleanClass(el) { return userClasses(el).join(" "); }

    function knowledgeFacts(el) {
        const facts = [];
        const tag = el.localName;
        if (knowledge.tags && knowledge.tags[tag]) facts.push(`Thẻ <${tag}>: ${knowledge.tags[tag]}`);
        [...el.attributes].forEach((a) => {
            if (!knowledge.attrs || !knowledge.attrs[a.name]) return;
            const value = a.name === "class" ? cleanClass(el) : a.value;
            if (a.name === "class" && !value) return;
            facts.push(`Thuộc tính ${a.name}="${value}": ${knowledge.attrs[a.name]}`);
        });
        (knowledge.sections || []).forEach((s) => {
            try { if (el.closest(s.selector)) facts.push(`Vùng ${s.selector}: ${s.text}`); } catch (e) {}
        });
        return facts;
    }

    // ---------- 6. GÓI THÔNG TIN MỘT PHẦN TỬ ----------
    function breadcrumb(el) {
        const parts = [];
        for (let n = el; n && n.localName !== "html"; n = n.parentElement) {
            let s = n.localName;
            if (n.id) s += "#" + n.id;
            const cls = userClasses(n).slice(0, 2).join(".");
            if (cls) s += "." + cls;
            parts.unshift(s);
        }
        return parts.join(" > ");
    }

    function numbered(file, from, to, maxLines) {
        const lines = [];
        const last = Math.min(to, from + (maxLines || 40) - 1);
        for (let i = from; i <= last; i++) lines.push(String(i).padStart(4) + "| " + (file.lines[i - 1] || ""));
        if (last < to) lines.push("      ... (còn " + (to - last) + " dòng nữa)");
        return lines.join("\n");
    }

    // Kết quả có cấu trúc (dùng cho cả AI lẫn câu trả lời dự phòng khi AI hỏng)
    function describe(el) {
        const info = {
            tag: el.localName, path: breadcrumb(el), page: currentPage(),
            attrs: [...el.attributes].map((a) => ({ name: a.name, value: a.name === "class" ? cleanClass(el) : a.value })).filter((a) => !(a.name === "class" && a.value === "")),
            source: null, css: [], js: [], facts: knowledgeFacts(el), createdByJs: false, snippet: ""
        };
        try { info.source = locate(el); } catch (e) {}
        info.createdByJs = !info.source;
        if (info.source) info.snippet = numbered(files[info.source.file], info.source.line, info.source.endLine, 30);
        try { info.css = cssFor(el, 14); } catch (e) {}
        try { info.js = jsRefs(el, 8); } catch (e) {}
        const cs = getComputedStyle(el);
        info.computed = ["display", "position", "color", "background-color", "font-size", "width", "height", "margin", "padding", "border-radius"]
            .map((p) => p + ": " + cs.getPropertyValue(p)).join("; ");
        return info;
    }

    function describeForAI(info, label) {
        const out = [`### ${label}`];
        out.push(`Phần tử: <${info.tag}> trên trang ${info.page}`);
        out.push(`Vị trí trong cây HTML: ${info.path}`);
        if (info.source) {
            const s = info.source;
            out.push(`Mã HTML gốc (${s.file}, dòng ${s.line}${s.endLine > s.line ? "-" + s.endLine : ""}):\n${info.snippet}`);
        } else {
            out.push("Phần tử này KHÔNG có sẵn trong file HTML: nó do JavaScript tạo ra lúc trang chạy (xem mục JS bên dưới).");
        }
        if (info.css.length) {
            out.push("CSS đang áp dụng (theo thứ tự nạp file, cái sau ghi đè cái trước):\n" + info.css.map((r) =>
                `- ${r.file} dòng ${r.line}-${r.endLine}${r.media ? " (trong " + r.media + ")" : ""}${r.note ? " [" + r.note + "]" : ""}:\n${r.text.split("\n").slice(0, 14).join("\n")}`).join("\n"));
        } else out.push("CSS áp dụng trực tiếp: không có quy tắc riêng (kế thừa từ phần tử cha).");
        if (info.js.length) out.push("JavaScript nhắc tới phần tử này:\n" + info.js.map((r) => `- ${r.file}:${r.line}  ${r.text}`).join("\n"));
        out.push("Giá trị hiển thị thực tế: " + info.computed);
        if (info.facts.length) out.push("Ghi chú đã kiểm chứng của nhóm:\n" + info.facts.map((f) => "- " + f).join("\n"));
        return out.join("\n");
    }

    // ---------- 7. TRUY XUẤT ĐOẠN MÃ THEO CÂU HỎI ----------
    const STOP = new Set(("la gi cua the nao nay kia cho khong va o trong co duoc nhu bang de lam sao hay thi ma voi cac nhung mot nhu " +
        "khi da dang se ra vao len xuong cung nua roi a ah oi vay nhe nha minh ban em anh chi cho biet noi giai thich giup toi tui " +
        "tai vi sao dau cho phan doan nhin thay muon can hoi cau the nao nhu the").split(" "));

    function tokensOf(text) {
        // "querySelector" -> query selector; "action-like" -> action-like + action + like
        const spaced = String(text).replace(/([a-z0-9])([A-Z])/g, "$1 $2");
        const words = normalize(spaced).match(/[a-z0-9_-]+/g) || [];
        const out = [];
        words.forEach((w) => {
            out.push(w);
            if (/[-_]/.test(w)) w.split(/[-_]+/).forEach((p) => { if (p.length > 1) out.push(p); });
        });
        return out;
    }

    function chunkFile(file) {
        const chunks = [];
        const isHtml = /\.html?$/.test(file.name);
        const maxLines = isHtml ? 60 : 45;
        let start = 0;
        const flush = (end) => {
            const text = file.lines.slice(start, end).join("\n");
            if (text.trim()) {
                const terms = new Map();
                tokensOf(text).forEach((t) => terms.set(t, (terms.get(t) || 0) + 1));
                chunks.push({ file: file.name, start: start + 1, end, text, terms });
            }
            start = end;
        };
        for (let i = 0; i < file.lines.length; i++) {
            const size = i + 1 - start, line = file.lines[i];
            const blank = !line.trim();
            const boundary = isHtml && /^\s*<(table|section|header|footer|main|article)\b/.test(line);
            if ((size >= 15 && blank) || size >= maxLines || (boundary && size >= 10)) flush(boundary && !blank && size < maxLines ? i : i + 1);
        }
        flush(file.lines.length);
        return chunks;
    }

    function getChunks() {
        if (cache.chunks) return cache.chunks;
        const all = [];
        Object.keys(files).forEach((f) => chunkFile(files[f]).forEach((c) => all.push(c)));
        const df = new Map();
        all.forEach((c) => c.terms.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
        cache.chunks = { all, df };
        return cache.chunks;
    }

    // Hiểu câu hỏi: tách từ khóa, nhận diện tên file/class/id/thẻ, mở rộng bằng từ điển tiếng Việt
    function understand(question, extra) {
        const q = normalize(question);
        const terms = new Map();
        const add = (t, w) => { if (t && t.length > 1) terms.set(t, Math.max(terms.get(t) || 0, w)); };

        tokensOf(question).forEach((t) => { if (!STOP.has(t)) add(t, 1); });

        const explicit = [];
        (question.match(/`([^`]+)`/g) || []).forEach((m) => explicit.push(m.slice(1, -1)));
        (question.match(/<\s*([a-zA-Z][\w-]*)/g) || []).forEach((m) => explicit.push(m.replace(/[<\s]/g, "")));
        (question.match(/[.#][A-Za-z_][\w-]*/g) || []).forEach((m) => explicit.push(m.slice(1)));
        (question.match(/[\w-]+\.(?:html|css|js)\b/gi) || []).forEach((m) => explicit.push(m));
        (question.match(/\b[a-z]+[A-Z]\w*\b/g) || []).forEach((m) => explicit.push(m));
        const mentionedFiles = [];
        explicit.forEach((e) => {
            tokensOf(e).forEach((t) => add(t, 3));
            const hit = Object.keys(files).find((f) => f.toLowerCase().endsWith(e.toLowerCase()) && /\.(html|css|js)$/i.test(e));
            if (hit) mentionedFiles.push(hit);
        });

        (knowledge.glossary || []).forEach((g) => {
            if (g.say.some((phrase) => (" " + q.replace(/[^a-z0-9]+/g, " ") + " ").includes(" " + normalize(phrase) + " "))) {
                g.code.forEach((c) => tokensOf(c).forEach((t) => add(t, 2)));
            }
        });
        (extra || []).forEach((t) => add(t, 2));

        const overview = /(toan bo|tong quan|cau truc|du an (gom|co|lam|nay)|gioi thieu (du an|web)|cac file|thu muc|hoat dong (the nao )?(chung|toan)|tong the)/.test(q);
        const quoted = (question.match(/["“”'‘’]([^"“”'‘’]{3,60})["“”'‘’]/g) || []).map((s) => normalize(s.slice(1, -1)));
        // Chỉ đưa mã của chính trợ lý vào khi người hỏi thật sự hỏi về trợ lý
        const botIntent = /(tro ly|\bbot\b|chatbot|gemini|\bai\b|\bmodel\b|\bapi\b|knowledge|source reader|chon vung|doi model)/.test(q) ||
            mentionedFiles.some((f) => BOT_FILE.test(f));
        return { terms, mentionedFiles: [...new Set(mentionedFiles)], overview, quoted, botIntent, explicit };
    }

    function search(question, opts) {
        opts = opts || {};
        const { terms, mentionedFiles, quoted, botIntent } = understand(question, opts.extraTerms);
        const { all, df } = getChunks();
        const N = all.length || 1;
        const page = currentPage();
        const scored = [];
        all.forEach((c) => {
            if (BOT_FILE.test(c.file) && !botIntent && !opts.includeBot) return;      // không lẫn mã trợ lý vào câu hỏi về trang web
            let score = 0;
            terms.forEach((w, t) => {
                const tf = c.terms.get(t);
                if (tf) score += w * Math.log(1 + N / (df.get(t) || 1)) * (1 + Math.log(tf));
            });
            if (!score) return;
            if (mentionedFiles.includes(c.file)) score *= 2.5;
            if (c.file === page) score *= 1.15;
            if (quoted.length) { const nt = normalize(c.text); if (quoted.some((s) => nt.includes(s))) score *= 2; }
            scored.push({ chunk: c, score });
        });
        scored.sort((a, b) => b.score - a.score);
        return scored;
    }

    function jaccard(a, b) {
        let inter = 0;
        a.forEach((_, t) => { if (b.has(t)) inter++; });
        return inter / (a.size + b.size - inter || 1);
    }

    // Chọn các đoạn tốt nhất trong giới hạn ký tự, bỏ đoạn lặp cấu trúc (20 bài đăng giống nhau chỉ lấy 1)
    function pickChunks(scored, budget) {
        const picked = [];
        let used = 0;
        for (const s of scored) {
            const c = s.chunk, size = c.text.length + 120;
            if (used + size > budget) continue;
            const dup = picked.find((p) => jaccard(p.chunk.terms, c.terms) >= 0.8);
            if (dup) { dup.similar.push(c.file + ":" + c.start); continue; }
            picked.push({ chunk: c, score: s.score, similar: [] });
            used += size;
            if (picked.length >= 14) break;
        }
        picked.sort((a, b) => a.chunk.file === b.chunk.file ? a.chunk.start - b.chunk.start : a.chunk.file.localeCompare(b.chunk.file));
        return picked;
    }

    function formatChunk(p) {
        const c = p.chunk, f = files[c.file];
        let head = `=== ${c.file} (dòng ${c.start}-${c.end}) ===`;
        if (p.similar.length) head += `\n(Cấu trúc này lặp lại giống hệt ở: ${p.similar.slice(0, 6).join(", ")})`;
        return head + "\n" + numbered(f, c.start, c.end, 80);
    }

    // Dàn ý của từng file (tiêu đề mục, hàm) để AI nắm toàn cảnh khi được hỏi tổng quan
    function outline() {
        const out = [];
        Object.keys(files).forEach((name) => {
            if (name === "js/config.js") return;
            const f = files[name], heads = [];
            f.lines.forEach((line, i) => {
                if (/\.css$/.test(name) && /^\/\* ={3,}/.test(line)) heads.push(`${i + 1}: ${line.replace(/[/*=]/g, "").trim()}`);
                else if (/\.js$/.test(name) && (/^\s*\/\/ -{3,}/.test(line) || /^\s*(async )?function \w+/.test(line))) heads.push(`${i + 1}: ${line.trim().replace(/^\/\/ -+\s*/, "").slice(0, 70)}`);
                else if (/\.html?$/.test(name) && /^\s*<h[12]\b/.test(line)) heads.push(`${i + 1}: ${line.trim().replace(/<[^>]+>/g, "").slice(0, 60)}`);
            });
            out.push(`- ${name} (${f.lines.length} dòng)` + (heads.length ? ":\n    " + heads.slice(0, 16).join("\n    ") : ""));
        });
        return out.join("\n");
    }

    // ---------- 8. BẢN ĐỒ DỰ ÁN (luôn gửi kèm) ----------
    function projectMap() {
        const p = knowledge.project || {};
        const out = ["## BẢN ĐỒ DỰ ÁN", p.summary || ""];
        if (p.pages) out.push("Các trang:\n" + Object.keys(p.pages).map((k) => `- ${k}: ${p.pages[k]}`).join("\n"));
        const list = Object.keys(files).filter((f) => f !== "js/source-bundle.js");
        if (list.length) {
            out.push("Các file mã nguồn:\n" + list.map((f) => `- ${f} (${files[f].lines.length} dòng)` + (p.files && p.files[f] ? ": " + p.files[f] : "")).join("\n"));
        }
        if (p.flows) out.push("Cách các phần phối hợp:\n" + p.flows.map((x) => "- " + x).join("\n"));
        return out.join("\n\n");
    }

    // Câu hỏi nhắc tới một thẻ/thuộc tính/vùng đã có ghi chú viết sẵn -> kèm ghi chú đó cho AI
    function factsForQuestion(question, explicit) {
        const facts = [];
        const words = new Set(normalize(question).match(/[a-z0-9-]+/g) || []);
        const tagged = new Set((question.match(/<\s*([a-zA-Z][\w-]*)/g) || []).map((m) => m.replace(/[<\s]/g, "").toLowerCase()));
        Object.keys(knowledge.tags || {}).forEach((t) => {
            if (tagged.has(t) || (t.length > 2 && words.has(t))) facts.push(`Thẻ <${t}>: ${knowledge.tags[t]}`);
        });
        Object.keys(knowledge.attrs || {}).forEach((a) => {
            if (a.length > 3 && words.has(a)) facts.push(`Thuộc tính ${a}: ${knowledge.attrs[a]}`);
        });
        (knowledge.sections || []).forEach((sec) => {
            const names = (sec.selector.match(/[.#][\w-]+/g) || []).map((x) => x.slice(1));
            if (names.some((n) => explicit.includes(n) || words.has(n))) facts.push(`Vùng ${sec.selector}: ${sec.text}`);
        });
        return [...new Set(facts)].slice(0, 10);
    }

    // ---------- 9. TRẢ LỜI NHANH, KHÔNG CẦN AI: vùng đang chọn gồm những thẻ nào + CSS của từng thẻ ----------
    // Khán giả thường hỏi "chỗ này làm bằng thẻ gì, định dạng bằng thuộc tính nào?". Câu trả lời đã nằm sẵn trong trang
    // (thẻ lấy từ DOM, thuộc tính lấy từ các quy tắc CSS đang áp dụng) nên không cần chờ AI, không tốn mạng và không thể bịa.
    const CSS_SHOW = ["display", "position", "flex-direction", "justify-content", "align-items", "gap", "grid-template-columns",
        "width", "max-width", "height", "aspect-ratio", "padding", "margin", "color", "background", "background-color",
        "font-size", "font-weight", "line-height", "border", "border-radius", "box-shadow", "text-align", "overflow",
        "object-fit", "cursor", "scroll-snap-type"];
    const CSS_VI = {
        "display": "kiểu hiển thị", "position": "cách định vị", "flex-direction": "hướng xếp", "justify-content": "căn theo chiều ngang",
        "align-items": "căn theo chiều dọc", "gap": "khoảng cách giữa các phần", "grid-template-columns": "chia cột",
        "width": "chiều rộng", "max-width": "rộng tối đa", "height": "chiều cao", "aspect-ratio": "tỉ lệ khung",
        "padding": "khoảng đệm bên trong", "margin": "khoảng cách bên ngoài", "color": "màu chữ", "background": "nền",
        "background-color": "màu nền", "font-size": "cỡ chữ", "font-weight": "độ đậm chữ", "line-height": "độ cao dòng",
        "border": "viền", "border-radius": "bo tròn góc", "box-shadow": "đổ bóng", "text-align": "căn chữ", "overflow": "xử lý phần tràn",
        "object-fit": "cách ảnh lấp khung", "cursor": "hình con trỏ chuột", "scroll-snap-type": "cuộn dừng đúng từng mục"
    };

    // Tách "a: b; c: d" trong một quy tắc CSS (không tách nhầm dấu ; nằm trong ngoặc như url(...))
    function declsOf(ruleText) {
        const open = ruleText.indexOf("{"), close = ruleText.lastIndexOf("}");
        if (open < 0) return [];
        const body = ruleText.slice(open + 1, close < 0 ? undefined : close).replace(/\/\*[\s\S]*?\*\//g, "");
        const parts = [];
        let depth = 0, cur = "";
        for (const c of body) {
            if (c === "(") depth++;
            if (c === ")") depth--;
            if (c === ";" && depth === 0) { parts.push(cur); cur = ""; } else cur += c;
        }
        if (cur.trim()) parts.push(cur);
        return parts.map((d) => {
            const i = d.indexOf(":");
            return i < 0 ? null : { name: d.slice(0, i).trim().toLowerCase(), value: d.slice(i + 1).trim().replace(/\s*!important$/i, "") };
        }).filter(Boolean);
    }

    // Các thuộc tính CSS đáng nói của một phần tử, ví dụ ["border-radius: 12px (bo tròn góc)", ...]
    function cssLines(el, max) {
        const map = new Map();
        try {
            cssFor(el).forEach((rule) => {
                if (rule.note || rule.media) return;                 // bỏ :hover, ::before và quy tắc riêng cho màn hình nhỏ
                declsOf(rule.text).forEach((d) => { if (CSS_SHOW.includes(d.name)) map.set(d.name, d.value); });   // quy tắc sau ghi đè quy tắc trước
            });
        } catch (e) {}
        let cs = null;
        const lines = [];
        CSS_SHOW.forEach((name) => {
            if (!map.has(name)) return;
            let value = map.get(name);
            if (/var\(/.test(value)) {                               // giá trị dùng biến màu (--bg...): nói giá trị thật đang hiển thị
                try { cs = cs || getComputedStyle(el); const real = cs.getPropertyValue(name).trim(); if (real) value = real; } catch (e) {}
            }
            if (value.length > 42) value = value.slice(0, 40) + "…";
            lines.push(name + ": " + value + " (" + CSS_VI[name] + ")");
        });
        return lines.slice(0, max || 6);
    }

    const SKIP_TAGS = /^(script|style|noscript|br|svg|path)$/i;       // bỏ luôn cả phần bên trong
    const AUTO_TAGS = /^(tbody|thead|tfoot)$/i;                      // trình duyệt tự thêm vào bảng: không kể, nhưng vẫn đi vào trong

    // Vùng chọn = chính nó + các thẻ con bên trong (thẻ giống nhau lặp lại thì gộp lại và ghi "×N")
    function partsOf(root) {
        const items = [], seen = new Map();
        let total = 0;
        (function walk(el, depth) {
            if (SKIP_TAGS.test(el.localName) || total > 400) return;
            if (AUTO_TAGS.test(el.localName)) { [...el.children].forEach((c) => walk(c, depth)); return; }
            total++;
            const sig = el.localName + "." + userClasses(el).join(".");
            if (seen.has(sig)) seen.get(sig).count++;
            else { const item = { el, count: 1 }; seen.set(sig, item); items.push(item); }
            if (depth < 4) [...el.children].forEach((c) => walk(c, depth + 1));
        })(root, 0);
        return items;
    }

    function firstSentence(text) {
        const m = /^(.+?[.!?])(\s|$)/.exec(text || "");
        return (m ? m[1] : text || "").slice(0, 120);
    }

    function openTagText(el) {
        const cls = userClasses(el).join(" ");
        return "<" + el.localName + (el.id ? ' id="' + el.id + '"' : "") + (cls ? ' class="' + cls + '"' : "") + ">";
    }

    // Văn bản gọn cho cả người xem lẫn AI. forAI = true thì thêm chữ trong vùng và vài dòng JavaScript liên quan.
    function brief(elements, forAI) {
        const blocks = [];
        elements.slice(0, 6).forEach((root, i) => {
            const items = partsOf(root), shown = items.slice(0, 10);
            const tagCount = items.reduce((n, it) => n + it.count, 0);
            const lines = [];
            const head = elements.length > 1 ? "Vùng " + (i + 1) + ": " : "";
            if (items.length === 1 && items[0].count === 1) lines.push("**" + head + "một thẻ `" + openTagText(root) + "`**");
            else lines.push("**" + head + "gồm " + tagCount + " thẻ HTML (" + items.length + " loại)**");
            if (root.parentElement && root.parentElement.localName !== "body") lines.push("Nằm trong thẻ `" + openTagText(root.parentElement) + "`");
            shown.forEach((it) => {
                const e = it.el, desc = firstSentence((knowledge.tags || {})[e.localName]);
                lines.push("• `" + openTagText(e) + "`" + (it.count > 1 ? " ×" + it.count : "") + (desc ? " — " + desc : ""));
                const css = cssLines(e, 6);
                if (css.length) lines.push("   CSS: " + css.join("; "));
            });
            if (items.length > shown.length) lines.push("…và " + (items.length - shown.length) + " loại thẻ nhỏ khác bên trong.");
            if (forAI) {
                const txt = (root.innerText || root.textContent || "").replace(/\s+/g, " ").trim().slice(0, 140);
                if (txt) lines.push("Chữ hiển thị trong vùng: \"" + txt + "\"");
                try {
                    const js = jsRefs(root, 4);
                    if (js.length) lines.push("JavaScript có nhắc tới vùng này:\n" + js.map((r) => "- " + r.text.slice(0, 120)).join("\n"));
                } catch (e) {}
            }
            blocks.push(lines.join("\n"));
        });
        return blocks.join("\n\n");
    }

    async function briefAnswer(elements) {
        await ready();
        return brief(elements, false);
    }

    // ---------- 10. BỐI CẢNH GỌN GỬI CHO AI ----------
    // AI KHÔNG đọc mã nguồn: chỉ nhận bản tóm tắt dự án (knowledge.project.brief), vài ghi chú viết sẵn
    // và (nếu có) mô tả ngắn vùng đang chỉ. Gửi ít thì AI trả lời nhanh. Muốn giải thích sâu hơn về một đoạn
    // vừa được giải thích tự động thì AI dựa vào lịch sử hội thoại (bot.js gửi kèm), không đọc lại code.
    function pointedAt(elements) {
        return elements.slice(0, 3).map((el, i) => {
            const txt = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 120);
            const parent = el.parentElement && el.parentElement.localName !== "body" ? ", nằm trong " + openTagText(el.parentElement) : "";
            return "- Vùng " + (i + 1) + ": " + openTagText(el) + parent + (txt ? ', chữ hiển thị: "' + txt + '"' : "");
        }).join("\n");
    }

    async function buildContext(question, elements) {
        const p = knowledge.project || {};
        const pageNote = p.pages && p.pages[currentPage()] ? "\nTrang đang xem (" + currentPage() + "): " + p.pages[currentPage()] : "";
        const parts = ["## DỰ ÁN (chỉ là tóm tắt, bạn không có mã nguồn)\n" + (p.brief || p.summary || "") + pageNote];
        const sel = elements || [];
        if (sel.length) parts.push("## NGƯỜI DÙNG ĐANG CHỈ VÀO (trang " + currentPage() + ")\n" + pointedAt(sel));
        const explicit = [];
        sel.forEach((el) => { userClasses(el).forEach((c) => explicit.push(c)); if (el.id) explicit.push(el.id); });
        const facts = factsForQuestion(question, explicit);
        if (facts.length) parts.push("## GHI CHÚ CỦA NHÓM\n" + facts.map((f) => "- " + f).join("\n"));
        return parts.join("\n\n");
    }

    // ---------- 11. GIẢI THÍCH CÓ SẴN (không gọi AI, trả lời tức thì) ----------
    // Với mỗi vùng được chọn: 1) nguyên đoạn HTML  2) từng thẻ dùng để làm gì  3) từng thuộc tính có tác dụng gì
    // 4) nội dung hiện ra thế nào  5) nguyên đoạn CSS + giải thích từng thuộc tính CSS.
    const MAX_HTML_LINES = 28, MAX_CSS_RULES = 6, MAX_TAGS = 10, MAX_ATTRS = 10, MAX_REGIONS = 4, MAX_DECLS = 10;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    // Bỏ phần thụt đầu dòng chung và dòng trống thừa để đoạn mã gọn, dễ đọc
    function dedent(lines) {
        let min = Infinity;
        lines.forEach((l) => { if (l.trim()) min = Math.min(min, /^[ \t]*/.exec(l)[0].length); });
        if (!isFinite(min)) min = 0;
        const out = [];
        lines.forEach((l) => {
            const t = l.slice(min).replace(/\s+$/, "");
            if (!t && (!out.length || !out[out.length - 1])) return;
            out.push(t);
        });
        while (out.length && !out[out.length - 1]) out.pop();
        return out;
    }

    // Đoạn HTML gốc của phần tử (cắt đúng từ thẻ mở tới thẻ đóng). Không có trong file HTML (do JS tạo) thì lấy từ trang đang chạy.
    function htmlOf(el) {
        let src = null;
        try { src = locate(el); } catch (e) {}
        const file = src && files[src.file];
        if (file && typeof src.start === "number") {
            const ls = file.text.lastIndexOf("\n", src.start - 1) + 1;
            const before = file.text.slice(ls, src.start);
            const raw = (/^\s*$/.test(before) ? before : "") + file.text.slice(src.start, src.end);
            return { lines: dedent(raw.split(/\r?\n/)), where: src.file + ", dòng " + src.line + (src.endLine > src.line ? "-" + src.endLine : ""), fromJs: false };
        }
        const c = el.cloneNode(true);
        [c].concat([...c.querySelectorAll("*")]).forEach((n) => {
            n.classList.remove("bot-hover"); n.classList.remove("bot-selected");
            if (n.getAttribute("class") === "") n.removeAttribute("class");
        });
        const pretty = c.outerHTML.replace(/></g, ">\n<");
        return { lines: dedent(pretty.split("\n")), where: "", fromJs: true };
    }

    // Đọc danh sách thẻ + thuộc tính ngay từ đoạn mã (bỏ chú thích)
    function analyzeMarkup(text) {
        const clean = text.replace(/<!--[\s\S]*?-->/g, "");
        const tags = new Map(), attrs = new Map();
        const tagRe = /<([a-zA-Z][\w-]*)((?:\s+[^<>]*?)?)\s*\/?>/g;
        let m;
        while ((m = tagRe.exec(clean))) {
            const tag = m[1].toLowerCase();
            tags.set(tag, (tags.get(tag) || 0) + 1);
            const attrRe = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
            let a;
            while ((a = attrRe.exec(m[2]))) {
                const name = a[1].toLowerCase();
                const value = a[2] !== undefined ? a[2] : a[3] !== undefined ? a[3] : a[4] !== undefined ? a[4] : "";
                if (!attrs.has(name)) attrs.set(name, { values: [], count: 0 });
                const rec = attrs.get(name);
                rec.count++;
                if (!rec.values.includes(value) && rec.values.length < 3) rec.values.push(value);
            }
        }
        return { tags, attrs };
    }

    function tagLines(tags) {
        const out = [];
        let n = 0;
        tags.forEach((count, tag) => {
            if (n++ >= MAX_TAGS) return;
            const d = (knowledge.tags || {})[tag];
            out.push("• `<" + tag + ">`" + (count > 1 ? " ×" + count : "") + " — " + (d || "chưa có ghi chú cho thẻ này."));
        });
        if (tags.size > MAX_TAGS) out.push("…và " + (tags.size - MAX_TAGS) + " loại thẻ khác bên trong.");
        return out;
    }

    function attrExplain(name, value) {
        const k = knowledge.attrs || {};
        let d = k[name] || (name.indexOf("data-") === 0 ? k["data-*"] : name.indexOf("aria-") === 0 ? "Thuộc tính hỗ trợ người dùng trình đọc màn hình." : "");
        let extra = "";
        if (name === "class") d = "Đặt tên nhóm cho phần tử. CSS dùng `.tên` để định dạng, JavaScript dùng tên này để tìm phần tử (xem phần CSS bên dưới).";
        else if (name === "href" && value) extra = value.charAt(0) === "#" ? " Ở đây: nhảy tới vị trí `" + value + "` trong trang." : (/\.html?(#|$)/.test(value) ? " Ở đây: chuyển sang trang `" + value + "`." : "");
        else if (name === "src" && value) extra = " Ở đây: `" + value + "`.";
        return (d || "chưa có ghi chú cho thuộc tính này.") + extra;
    }

    function attrLines(attrs) {
        const out = [];
        let n = 0;
        attrs.forEach((rec, name) => {
            if (n++ >= MAX_ATTRS) return;
            const shown = rec.values.slice(0, 2).map((v) => (v === "" ? name : name + '="' + v + '"')).join("  |  ") + (rec.values.length > 2 ? " …" : "");
            out.push("• `" + shown + "`" + (rec.count > 1 ? " ×" + rec.count : "") + " — " + attrExplain(name, rec.values[0] || ""));
        });
        if (attrs.size > MAX_ATTRS) out.push("…và " + (attrs.size - MAX_ATTRS) + " thuộc tính khác.");
        return out;
    }

    // Nội dung hiện ra như thế nào (đọc từ trang đang chạy)
    function contentLines(el) {
        const lines = [];
        let cs = null;
        try { cs = getComputedStyle(el); } catch (e) {}
        if (el.hidden || (cs && cs.display === "none")) lines.push("Hiện đang **bị ẩn** (thuộc tính `hidden` hoặc `display: none`), JavaScript sẽ hiện ra khi cần.");
        const text = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
        if (text) lines.push("Chữ hiện ra: “" + (text.length > 160 ? text.slice(0, 157) + "…" : text) + "”");
        const count = (sel) => (el.matches(sel) ? 1 : 0) + el.querySelectorAll(sel).length;
        const found = [];
        [["img", "ảnh"], ["video", "video"], ["iframe", "khung video nhúng"], ["audio", "thanh phát âm thanh"], ["button", "nút bấm"], ["a", "liên kết (bấm để chuyển trang)"], ["input", "ô nhập chữ"]].forEach((pair) => {
            const n = count(pair[0]);
            if (n) found.push(n + " " + pair[1]);
        });
        if (found.length) lines.push("Bên trong có: " + found.join(", ") + ".");
        if (el.localName === "img" && el.getAttribute("src")) lines.push("Hiện ảnh lấy từ `" + el.getAttribute("src") + "`" + (el.getAttribute("alt") ? ", chữ thay thế: “" + el.getAttribute("alt") + "”." : "."));
        if (el.localName === "video") lines.push("Hiện khung video" + (el.hasAttribute("controls") ? ", có thanh nút phát/dừng." : " (không có thanh điều khiển)."));
        if (el.localName === "audio") lines.push("Hiện thanh phát âm thanh" + (el.hasAttribute("controls") ? " với nút phát/dừng." : "."));
        try {
            const r = el.getBoundingClientRect();
            if (r.width && r.height) lines.push("Chiếm khoảng " + Math.round(r.width) + " × " + Math.round(r.height) + " px trên màn hình hiện tại.");
        } catch (e) {}
        return lines.length ? lines : ["Không có chữ hay hình nào hiện ra trực tiếp (phần tử này chỉ làm khung chứa)."];
    }

    // Giải thích một dòng CSS: tác dụng thuộc tính + ý nghĩa giá trị + giá trị thật của biến/rem
    function declExplain(name, value) {
        const base = (knowledge.cssProps || {})[name] || (name.indexOf("--") === 0 ? "Khai báo biến CSS `" + name + "`, nơi khác dùng bằng `var(" + name + ")`." : "Thuộc tính CSS `" + name + "`.");
        const hints = [];
        const v = value.trim();
        const byValue = ((knowledge.cssValues || {})[name] || {})[v];
        if (byValue) hints.push("`" + v + "` = " + byValue + ".");
        const vars = v.match(/var\(\s*(--[\w-]+)/g);
        if (vars) {
            const root = getComputedStyle(document.documentElement);
            const seen = [];
            vars.forEach((x) => {
                const id = x.replace(/var\(\s*/, "");
                const real = root.getPropertyValue(id).trim();
                if (real && seen.indexOf(id) < 0) { seen.push(id); hints.push("`" + id + "` là biến màu/giá trị trong theme.css, hiện đang là `" + real + "`."); }
            });
        }
        if (/rem\b/.test(v)) {
            const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
            hints.push("(1rem = " + rootPx + "px lúc này → " + v.replace(/(-?[\d.]+)rem/g, (m, n) => Math.round(parseFloat(n) * rootPx * 10) / 10 + "px") + ")");
        }
        if ((name === "margin" || name === "padding") && !/var\(|calc\(/.test(v)) {
            const t = v.split(/\s+/);
            if (t.length === 2) hints.push("trên/dưới = `" + t[0] + "`, trái/phải = `" + t[1] + "`.");
            else if (t.length === 3) hints.push("trên = `" + t[0] + "`, trái/phải = `" + t[1] + "`, dưới = `" + t[2] + "`.");
            else if (t.length === 4) hints.push("trên `" + t[0] + "`, phải `" + t[1] + "`, dưới `" + t[2] + "`, trái `" + t[3] + "`.");
            else if (t.length === 1) hints.push("áp cho cả bốn phía.");
        }
        if ((name === "margin" || name === "margin-inline") && /\bauto\b/.test(v)) hints.push("`auto` ở hai bên → khối được căn giữa.");
        if (name === "border-radius" && /50%/.test(v)) hints.push("50% → hình tròn (khi khung vuông).");
        return base + (hints.length ? " " + hints.join(" ") : "");
    }

    // Quy tắc viết gọn trên một dòng ("a { x: 1; y: 2 }") thì tách mỗi thuộc tính một dòng cho dễ đọc
    function prettyRule(text) {
        const code = dedent(text.split(/\r?\n/));
        if (code.length !== 1) return code;
        const open = text.indexOf("{"), close = text.lastIndexOf("}");
        if (open < 0 || close < open) return code;
        const parts = [];
        let depth = 0, cur = "";
        for (const c of text.slice(open + 1, close)) {
            if (c === "(") depth++;
            if (c === ")") depth--;
            if (c === ";" && depth === 0) { parts.push(cur); cur = ""; } else cur += c;
        }
        if (cur.trim()) parts.push(cur);
        const decls = parts.map((d) => d.trim()).filter(Boolean);
        return [text.slice(0, open).trim() + " {"].concat(decls.map((d) => "    " + d + ";"), ["}"]);
    }

    function cssSection(el) {
        if (!Object.keys(files).some((f) => /\.css$/.test(f))) return ["Chưa đọc được file CSS (hãy mở bằng Live Server hoặc chạy `node tools/build-source-bundle.js` rồi tải lại)."];
        let rules = [];
        try { rules = cssFor(el); } catch (e) {}
        if (!rules.length) return ["Phần tử này không có quy tắc CSS riêng, nó thừa hưởng kiểu chữ và màu từ phần tử cha."];

        let shown = rules;
        if (rules.length > MAX_CSS_RULES) {
            // Ưu tiên: quy tắc riêng (có class/id) > quy tắc chung theo tên thẻ > quy tắc chỉ áp khi rê chuột/bấm (:hover...)
            const score = (r) => (r.note ? 0 : 2) + (/[.#\[]/.test(r.selector) ? 1 : 0);
            const pick = new Set(rules.map((r, i) => ({ r, i })).sort((a, b) => score(b.r) - score(a.r) || a.i - b.i).slice(0, MAX_CSS_RULES).map((x) => x.r));
            shown = rules.filter((r) => pick.has(r));
        }

        const out = [];
        shown.forEach((r) => {
            const code = prettyRule(r.text);
            const clipped = code.length > 16 ? code.slice(0, 16).concat(["  …"]) : code;
            out.push("**`" + r.selector + "`** (" + r.file + ", dòng " + r.line + (r.endLine > r.line ? "-" + r.endLine : "") +
                (r.media ? ", trong " + r.media : "") + (r.note ? " — " + r.note : "") + ")\n\n```css\n" + clipped.join("\n") + "\n```");
            const decls = declsOf(r.text);
            if (decls.length) {
                out.push(decls.slice(0, MAX_DECLS).map((d) => "• `" + d.name + ": " + (d.value.length > 60 ? d.value.slice(0, 58) + "…" : d.value) + "` — " + declExplain(d.name, d.value)).join("\n") +
                    (decls.length > MAX_DECLS ? "\n…và " + (decls.length - MAX_DECLS) + " dòng khác." : ""));
            }
        });
        if (rules.length > shown.length) out.push("…còn " + (rules.length - shown.length) + " quy tắc chung khác cũng áp dụng (theo tên thẻ).");

        // Thẻ con có CSS riêng thì chỉ nêu tên, để người xem chọn riêng thẻ con đó
        const mine = new Set(rules.map((r) => r.selector));
        const childSel = new Set();
        partsOf(el).slice(1, 14).forEach((it) => {
            try { cssFor(it.el).forEach((r) => { if (!mine.has(r.selector) && !r.media && !r.note && /[.#]/.test(r.selector)) childSel.add(r.selector); }); } catch (e) {}
        });
        if (childSel.size) out.push("Các thẻ con bên trong còn có CSS riêng: " + [...childSel].slice(0, 6).map((x) => "`" + x + "`").join(", ") + (childSel.size > 6 ? "…" : "") + ". Chọn từng thẻ con rồi bấm Giải thích để xem chi tiết.");
        return out;
    }

    function explainOne(el, index, total) {
        const html = htmlOf(el);
        const info = analyzeMarkup(html.lines.join("\n").slice(0, 20000));
        const out = [];
        out.push("**" + (total > 1 ? "Vùng " + (index + 1) + " — " : "") + "`" + openTagText(el) + "`**" +
            (el.parentElement && el.parentElement.localName !== "body" ? "\nNằm trong: `" + openTagText(el.parentElement) + "`" : ""));

        const shownLines = html.lines.length > MAX_HTML_LINES ? html.lines.slice(0, MAX_HTML_LINES).concat(["…(còn " + (html.lines.length - MAX_HTML_LINES) + " dòng nữa)"]) : html.lines;
        out.push("**1. Đoạn HTML**" + (html.where ? " (" + html.where + ")" : "") + (html.fromJs ? " — không có sẵn trong file HTML, do JavaScript tạo ra khi trang chạy" : "") + "\n\n```html\n" + shownLines.join("\n") + "\n```");
        out.push("**2. Thẻ — dùng để làm gì**\n" + tagLines(info.tags).join("\n"));
        if (info.attrs.size) out.push("**3. Thuộc tính — có tác dụng gì**\n" + attrLines(info.attrs).join("\n"));
        else out.push("**3. Thuộc tính**\nĐoạn này không có thuộc tính nào.");
        out.push("**4. Nội dung — hiện ra như thế nào**\n" + contentLines(el).join("\n"));
        out.push("**5. CSS — định dạng ra sao**\n\n" + cssSection(el).join("\n\n"));
        return out.join("\n\n");
    }

    async function explainRegions(elements) {
        await Promise.race([ready(), wait(2500)]);     // mã nguồn thường đã nạp sẵn từ lúc mở trang; chờ tối đa 2,5 giây
        const out = [];
        elements.slice(0, MAX_REGIONS).forEach((el, i) => {
            try { out.push(explainOne(el, i, elements.length)); } catch (e) { out.push("Vùng " + (i + 1) + ": chưa đọc được (" + e.message + ")."); }
        });
        if (elements.length > MAX_REGIONS) out.push("Còn " + (elements.length - MAX_REGIONS) + " vùng nữa chưa giải thích. Hãy bỏ chọn bớt rồi bấm Giải thích lại.");
        return out.join("\n\n━━━━━━━━━━\n\n");
    }

    // Dùng khi AI không hoạt động: trả lời trực tiếp bằng những gì đã đọc được
    async function offlineAnswer(question, elements) {
        await ready();
        const lines = [];
        if (elements && elements.length) {
            elements.forEach((el, i) => {
                const info = describe(el);
                const head = elements.length > 1 ? `Vùng ${i + 1}: ` : "";
                lines.push(`**${head}thẻ <${info.tag}>** (${info.path})`);
                info.facts.forEach((f) => lines.push("- " + f));
                if (info.source) lines.push(`Mã nguồn: ${info.source.file}, dòng ${info.source.line}${info.source.endLine > info.source.line ? "-" + info.source.endLine : ""}\n\`\`\`\n${info.source.openTag}\n\`\`\``);
                else lines.push("Phần tử này do JavaScript tạo ra khi trang chạy.");
                if (info.css.length) lines.push("CSS: " + info.css.slice(0, 5).map((r) => `\`${r.selector}\` (${r.file}:${r.line})`).join(", "));
                if (info.js.length) lines.push("JS: " + info.js.slice(0, 4).map((r) => `${r.file}:${r.line}`).join(", "));
                lines.push("");
            });
        } else {
            const picked = pickChunks(search(question, {}), 6000).slice(0, 3);
            if (!picked.length) return "";
            lines.push("Đây là các đoạn mã liên quan nhất mình tìm được:");
            picked.forEach((p) => {
                lines.push(`**${p.chunk.file}**, dòng ${p.chunk.start}-${p.chunk.end}:`);
                lines.push("```\n" + p.chunk.text.split("\n").slice(0, 25).join("\n") + "\n```");
            });
        }
        return lines.join("\n").trim();
    }

    // ---------- CÂU HỎI CHO THẺ ĐANG CHỌN (bot.js hiện thành các nút) ----------
    // Trả về [{ tab, id, label, answer }]; tab: "what" | "look" | "do" | "edit". answer là chuỗi hoặc hàm trả chuỗi.
    // Nút nào không có dữ liệu thì KHÔNG đưa vào danh sách. Hiện mới có "Đây là gì"; các nút còn lại làm ở bước sau.
    function questionsFor(el) {
        const list = [];
        const n = knowledge.nameOf ? knowledge.nameOf(el) : { tag: el.localName, name: "thẻ " + el.localName, single: false, type: "" };
        const form = n.single ? "thẻ đơn: không có thẻ đóng" : "thẻ đôi: `<" + n.tag + ">…</" + n.tag + ">`";
        const type = n.type ? " với `type=\"" + n.type + "\"`" : "";
        list.push({ tab: "what", id: "what", label: "Đây là gì", answer: "Đây là **" + n.name + "**, dùng thẻ `" + n.tag + "`" + type + " (" + form + ")." });
        return list;
    }

    return {
        questionsFor, ready, locate, describe, cssFor, jsRefs, search, buildContext, briefAnswer, explainRegions, offlineAnswer, projectMap, outline,
        currentPage, files: () => files, mode: () => sourceMode
    };
})();

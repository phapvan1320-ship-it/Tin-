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
        // Bỏ qua class trạng thái (is-paused, is-liked...) vì JS có thể bật/tắt chúng lúc chạy
        for (const c of src.classList) if (!/^is-/.test(c) && !live.classList.contains(c)) return false;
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

    // ---- Chế độ "giải thích sâu": gửi cả MÃ NGUỒN THẬT để AI đọc rồi giảng ----
    // Khối hàm bao quanh một dòng JS: từ dòng "function ..." / "xxx = () => {" đến dòng "}" cùng mức thụt lề
    function jsBlock(file, idx) {
        const fnRe = /function\s+\w+\s*\(|(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|\w+\s*=>)|addEventListener\(/;
        let start = -1;
        const own = indentOf(file.lines[idx]);
        if (fnRe.test(file.lines[idx])) start = idx;
        else {
            let limit = own;
            for (let i = idx - 1; i >= 0 && start < 0; i--) {
                const t = file.lines[i];
                if (!t.trim()) continue;
                const n = indentOf(t);
                if (n >= limit) continue;
                limit = n;
                if (fnRe.test(t)) start = i;
                if (n === 0) break;
            }
        }
        if (start < 0) return { start: Math.max(1, idx - 5 + 1), end: Math.min(file.lines.length, idx + 15 + 1) };
        const ind = indentOf(file.lines[start]);
        let end = start;
        for (let i = start + 1; i < file.lines.length && i < start + 90; i++) {
            end = i;
            if (file.lines[i].trim() && indentOf(file.lines[i]) <= ind && /^\s*[})\]]/.test(file.lines[i])) break;
        }
        return { start: start + 1, end: end + 1 };
    }

    function deepCode(question, sel, budget) {
        const out = [], blocks = [];
        let used = 0;
        const room = (n) => used + n <= budget;
        const add = (text) => { if (!room(text.length)) return false; out.push(text); used += text.length; return true; };
        const overlaps = (file, a, b) => blocks.some((x) => x.file === file && a <= x.end && b >= x.start);

        sel.slice(0, 2).forEach((el, i) => {
            let info;
            try { info = describe(el); } catch (e) { return; }
            add(describeForAI(info, "Vùng " + (i + 1) + ": <" + el.localName + ">"));
            if (info.source) blocks.push({ file: info.source.file, start: info.source.line, end: info.source.endLine });
            let js = [];
            try { js = jsInfo(el); } catch (e) {}
            js.slice(0, 3).forEach((r) => {
                const f = files[r.file];
                if (!f) return;
                const b = jsBlock(f, r.line - 1);
                if (overlaps(r.file, b.start, b.end)) return;
                if (add("=== " + r.file + " (dòng " + b.start + "-" + b.end + ") — hàm/sự kiện liên quan tới vùng " + (i + 1) + " ===\n" + numbered(f, b.start, b.end, 70))) {
                    blocks.push({ file: r.file, start: b.start, end: b.end });
                }
            });
        });

        // Phần còn lại của ngân sách: các đoạn mã liên quan tới nội dung câu hỏi
        let picked = [];
        try {
            const scored = search(question).filter((s) => !overlaps(s.chunk.file, s.chunk.start, s.chunk.end));
            picked = pickChunks(scored, Math.max(0, budget - used));
        } catch (e) {}
        picked.forEach((p) => add(formatChunk(p)));
        if (!out.length) add("Dàn ý các file:\n" + outline());
        return out.join("\n\n");
    }

    // ---------- 10b. PHÂN LOẠI CÂU HỎI, KHỚP NGỮ NGHĨA QABANK & TỔNG HỢP 4 MỤC ----------
    const ASPECT_LABEL = { what: "Là gì?", look: "Trông thế nào?", code: "Hiện mã nguồn", do: "Làm gì?" };

    function expandWithSynonyms(text) {
        let q = " " + normalize(text).replace(/[^a-z0-9]+/g, " ") + " ";
        (knowledge.synonyms || []).forEach((group) => {
            const normGroup = group.map((g) => normalize(g));
            if (normGroup.some((phrase) => q.includes(" " + phrase + " "))) {
                q += " " + normGroup.join(" ") + " ";
            }
        });
        return q;
    }

    function contentTerms(text) {
        const expanded = expandWithSynonyms(text);
        const raw = expanded.match(/[a-z0-9-]+/g) || [];
        return new Set(raw.filter((w) => w.length > 1 && !STOP.has(w)));
    }

    function classifyQuestion(question) {
        const q = normalize(question || "");
        if (!q) return "ui";
        if (/(cai thien|nang cap|han che|nhuoc diem|con thieu|phat trien them|diem yeu)/.test(q)) return "review";
        const hasWeb = /(web|trang|du an|nhom 5|html|css|js|javascript|the\b|thuoc tinh|class|id|menu|nav|header|button|nut|anh|img|video|reel|audio|theme|giao dien|co chu|bo goc|hover|sticky|localstorage|code|ma nguon|iframe|binh luan|comment|like|share|bai dang|ho so)/.test(q);
        if (!hasWeb && /(co nen|theo ban|quan diem|tai sao nen|y kien|moi truong|du lich|xa hoi|hop ly khong)/.test(q)) return "opinion";
        if (!hasWeb) return "general";
        if (/(nguon|lay tu dau|luu o dau|nhung|tich hop|co so du lieu|database|server|localstorage|nghe duoc|audio|mp3|youtube)/.test(q)) return "data";
        if (/(hoat dong|xu ly|chay nhu the nao|khi bam|khi gui|click|submit|su kien|logic|tai sao .* tang|tai sao .* doi)/.test(q)) return "logic";
        return "ui";
    }

    function matchKnowledge(question, el) {
        const bank = knowledge.qaBank || [];
        if (!bank.length) return null;
        const qNorm = normalize(question || "").trim();
        if (!qNorm) return null;
        const qType = classifyQuestion(question);
        if (qType === "opinion" || qType === "general") return null;

        const qTerms = contentTerms(question);
        if (!qTerms.size) return null;

        let best = null, bestScore = 0;
        bank.forEach((entry) => {
            let score = 0;
            if (el && entry.selectors && entry.selectors.length) {
                const elMatch = entry.selectors.some((sel) => {
                    try { return el.matches(sel) || Boolean(el.closest(sel)); } catch (e) { return false; }
                });
                if (elMatch) score += 1.2;
            }
            let bestPat = 0;
            (entry.patterns || []).forEach((pat) => {
                const pNorm = normalize(pat).trim();
                if (pNorm === qNorm) { bestPat = Math.max(bestPat, 10); return; }
                const pTerms = contentTerms(pat);
                if (!pTerms.size) return;
                let hit = 0;
                pTerms.forEach((t) => { if (qTerms.has(t)) hit++; });
                const ratio = hit / Math.max(2, Math.min(pTerms.size, qTerms.size));
                if (hit >= 2 && ratio >= 0.45) {
                    bestPat = Math.max(bestPat, ratio * 5 + hit * 0.6);
                }
            });
            score += bestPat;
            if (entry.type === qType && bestPat > 0) score += 0.5;
            if (bestPat >= 2.5 && score > bestScore) { bestScore = score; best = entry; }
        });
        return best;
    }

    function codeRefSnippets(refs, budget) {
        if (!refs || !refs.length) return [];
        const out = [];
        let used = 0;
        refs.forEach((ref) => {
            const f = files[ref.file];
            if (!f) return;
            const idx = f.lines.findIndex((l) => l.includes(ref.pattern));
            if (idx < 0) return;
            let start = Math.max(1, idx + 1), end = Math.min(f.lines.length, start + 14);
            if (/\.js$/.test(ref.file)) {
                const b = jsBlock(f, idx);
                start = b.start; end = Math.min(b.end, b.start + 18);
            } else if (/\.css$/.test(ref.file)) {
                while (start > 1 && !/\{/.test(f.lines[start - 1]) && idx + 1 - start < 4) start--;
                end = start;
                while (end < f.lines.length && end < start + 14 && !/\}/.test(f.lines[end - 1])) end++;
            }
            const block = `=== ${ref.file} (dòng ${start}-${end}) ===\n` + numbered(f, start, end, 18);
            if (used + block.length <= budget) { out.push(block); used += block.length; }
        });
        return out;
    }

    function findProfile(el) {
        if (!el || !el.matches) return null;
        const list = knowledge.elementProfiles || [];
        for (const p of list) {
            try { if (el.matches(p.selector)) return p; } catch (e) {}
        }
        return null;
    }

    const BORING_CSS_VAL = new Set(["inherit", "initial", "unset", "none", "transparent", "pointer", "auto"]);
    const KEY_CSS_ORDER = ["position", "display", "flex-direction", "justify-content", "scroll-snap-type",
        "border-radius", "aspect-ratio", "object-fit", "max-height", "max-width", "width", "text-align",
        "backdrop-filter", "box-shadow", "font-size", "background", "background-color", "color"];

    function notableDecls(el) {
        const dm = declaredOf(el);
        const out = [];
        KEY_CSS_ORDER.forEach((name) => {
            const d = dm.get(name);
            if (!d) return;
            const v = d.value.trim();
            if (BORING_CSS_VAL.has(v)) return;
            if (name === "display" && v === "block" && /^(div|p|img|h[1-6]|ul|header|footer|section|main)$/.test(el.localName)) return;
            if (name === "color" && /--surface-text|--text\b/.test(v)) return;
            if (name === "width" && v === "100%") return;
            if (name === "max-width" && v === "100%") return;
            out.push(d);
        });
        return out.slice(0, 3);
    }

    function shortHtml(el) {
        try {
            const h = htmlOf(el);
            if (h.lines.length <= 5) return h.lines.join("\n");
            const first = h.lines[0].trim();
            if (VOID.has(el.localName)) return first;
            return `${first}\n    ...\n</${el.localName}>`;
        } catch (e) {
            return openTagText(el) + (VOID.has(el.localName) ? "" : `...</${el.localName}>`);
        }
    }

    function shortCss(el) {
        const decls = notableDecls(el);
        if (!decls.length) return null;
        const rules = mainRules(el, 1);
        const sel = rules[0] ? rules[0].selector : (userClasses(el)[0] ? "." + userClasses(el)[0] : el.localName);
        return `${sel} {\n${decls.map((d) => `    ${d.name}: ${d.value};`).join("\n")}\n}`;
    }

    function shortJs(el) {
        if (!hasSource()) return null;
        try {
            const info = jsInfo(el);
            const hit = info.find((r) => r.kind === "handler" || r.ev) || info[0];
            if (!hit || !files[hit.file]) return null;
            const f = files[hit.file];
            const lines = dedent(blockAt(f, hit.line - 1, hit.kind === "handler" || !!hit.ev));
            return (lines.length > 7 ? lines.slice(0, 7).concat(["..."]) : lines).join("\n");
        } catch (e) { return null; }
    }

    function autoNotes(el, cssText, jsText) {
        const notes = [];
        if (el.hasAttribute("href")) notes.push("`href`: Đường dẫn đích khi bấm vào liên kết.");
        if (el.hasAttribute("src")) notes.push("`src`: Đường dẫn tới file ảnh hoặc media.");
        if (el.hasAttribute("controls")) notes.push("`controls`: Hiện thanh nút phát/dừng.");
        if (cssText) {
            notableDecls(el).slice(0, 2).forEach((d) => {
                const mean = MEANING(d.name);
                if (mean) notes.push(`\`${d.name}: ${clip(d.value, 28)}\`: ${mean.charAt(0).toUpperCase() + mean.slice(1)}.`);
            });
        }
        if (jsText) {
            if (/addEventListener\(\s*["']click["']/.test(jsText)) notes.push("`click`: Bắt sự kiện khi người dùng bấm.");
            if (/addEventListener\(\s*["']submit["']/.test(jsText)) notes.push("`submit`: Bắt sự kiện khi gửi biểu mẫu.");
            if (/U\.save|localStorage/.test(jsText)) notes.push("`localStorage`: Lưu dữ liệu ngay trên trình duyệt.");
        }
        return notes.slice(0, 3);
    }

    function focusedElementSummary(el) {
        const prof = findProfile(el);
        if (prof) {
            let html = prof.html;
            // Nếu là thẻ thật ngắn gọn (không phải container lớn), ưu tiên lấy đoạn HTML thật trên trang
            if (el.children.length <= 2 && !el.closest(".site-toolbar")) {
                const liveHtml = shortHtml(el);
                if (liveHtml && liveHtml.length <= 160) html = liveHtml;
            }
            return {
                what: prof.what,
                look: prof.look || null,
                do: prof.do || null,
                html,
                css: prof.css || null,
                js: prof.js || null,
                notes: prof.notes || []
            };
        }

        const n = knowledge.nameOf ? knowledge.nameOf(el) : { tag: el.localName, name: "thẻ " + el.localName };
        let place = "";
        if (el.closest(".member-card")) place = " trong thẻ hồ sơ thành viên";
        else if (el.closest(".info-table")) place = " trong bảng thông tin nhóm";
        else if (el.closest(".page-home table")) place = " trong bài đăng";
        else if (el.closest(".reel-feed")) place = " trong trang Reels";
        const what = `\`<${n.tag}>\` là thẻ HTML tạo ${n.name}${place}.`;

        const decls = notableDecls(el);
        let look = null;
        if (decls.length) {
            const desc = decls.slice(0, 2).map((d) => {
                const m = MEANING(d.name);
                return `\`${d.name}: ${clip(d.value, 32)}\`` + (m ? ` (${m})` : "");
            }).join(" và ");
            look = `CSS sử dụng ${desc}.`;
        }

        let doText = null;
        if (el.localName === "a") doText = linkAnswer(el);
        else if (el.localName === "input" || el.localName === "textarea" || el.localName === "select") doText = inputAnswer(el);
        else if (el.localName === "form") doText = formAnswer(el);
        else if (el.localName === "video" || el.localName === "audio") doText = mediaTagAnswer(el);
        else if (el.localName === "iframe") doText = iframeAnswer(el);
        else {
            const js = shortJs(el);
            if (js) {
                const spot = jsInfo(el)[0];
                doText = `JavaScript xử lý tương tác cho phần tử này tại \`${spot.file}\`${spot.ev ? ` qua sự kiện \`${spot.ev}\`` : ""}.`;
            }
        }

        const html = shortHtml(el);
        const css = shortCss(el);
        const js = shortJs(el);
        return { what, look, do: doText, html, css, js, notes: autoNotes(el, css, js) };
    }

    function collectElementAspects(el, aspects) {
        const want = new Set(aspects && aspects.length ? aspects : ["what", "look", "code", "do"]);
        const s = focusedElementSummary(el);
        const out = {};
        if (want.has("what") && s.what) out.what = s.what;
        if (want.has("look") && s.look) out.look = s.look;
        if (want.has("do") && s.do) out.do = s.do;
        if (want.has("code")) {
            const blocks = [];
            if (s.html) blocks.push(`**HTML:**\n\`\`\`html\n${s.html}\n\`\`\``);
            if (s.css) blocks.push(`**CSS:**\n\`\`\`css\n${s.css}\n\`\`\``);
            if (s.js) blocks.push(`**JavaScript:**\n\`\`\`javascript\n${s.js}\n\`\`\``);
            if (s.notes && s.notes.length) blocks.push(s.notes.map((n) => `- ${n}`).join("\n"));
            out.code = blocks.join("\n\n");
        }
        return out;
    }

    // Tổng hợp cục bộ gọn đúng trọng tâm theo các mục người dùng chọn
    async function composeAspectsOffline(el, aspects, question, qaHit) {
        await Promise.race([ready(), wait(2500)]);
        if (!el && qaHit) return qaHit.answer;
        if (!el) return offlineAnswer(question || "", []);

        const want = new Set(aspects && aspects.length ? aspects : ["what", "look", "do"]);
        const s = focusedElementSummary(el);
        const n = knowledge.nameOf ? knowledge.nameOf(el) : { tag: el.localName, name: "thẻ " + el.localName };

        // Nếu chỉ chọn mình "Làm gì?" mà phần tử không có chức năng tương tác nào
        if (want.size === 1 && want.has("do") && !s.do && !(qaHit && qaHit.answer)) {
            return `Thẻ \`<${n.tag}>\` (${n.name}) chỉ dùng để hiển thị nội dung lên trang, hiện chưa có chức năng tương tác nào.`;
        }

        const out = [];
        if (qaHit && qaHit.answer) {
            out.push(qaHit.answer);
        } else if (want.has("what") || (want.has("look") && s.look) || (want.has("do") && s.do)) {
            const top = [];
            if (want.has("what") && s.what) top.push(s.what);
            const bullets = [];
            if (want.has("look") && s.look) bullets.push(`- **Giao diện:** ${s.look}`);
            if (want.has("do") && s.do) bullets.push(`- **Logic:** ${s.do}`);
            if (top.length && bullets.length) out.push(top.join("\n") + "\n\n" + bullets.join("\n"));
            else if (top.length) out.push(top.join("\n"));
            else if (bullets.length) out.push(bullets.join("\n"));
        }

        if (want.has("code")) {
            const data = collectElementAspects(el, ["code"]);
            if (data.code) out.push(data.code);
        }

        return out.filter(Boolean).join("\n\n") || `\`<${n.tag}>\` là thẻ HTML tạo ${n.name}.`;
    }

    async function buildContext(question, elements, opts) {
        opts = opts || {};
        await Promise.race([ready(), wait(2500)]);
        const p = knowledge.project || {};
        const pageNote = p.pages && p.pages[currentPage()] ? "\nTrang đang xem (" + currentPage() + "): " + p.pages[currentPage()] : "";
        const sel = elements || [];
        const aspects = Array.isArray(opts.aspects) && opts.aspects.length ? opts.aspects : null;
        const isFreeChat = opts.freeChat === true;

        // Chế độ Chat tự do: chỉ cần biết sơ về dự án và trả lời tự do như ChatGPT/Gemini (chỉ kèm thông tin thẻ nếu người dùng đang chọn thẻ)
        if (isFreeChat) {
            const parts = [
                "## THÔNG TIN SƠ LƯỢC VỀ DỰ ÁN (chỉ dùng nếu người dùng hỏi tới)\n" + (p.brief || p.summary || "") + pageNote
            ];
            if (sel.length) {
                const el = sel[0];
                parts.push("## PHẦN TỬ ĐANG CHỌN (" + currentPage() + ")\n" + pointedAt(sel));
                const aspectInfo = collectElementAspects(el, aspects || ["what", "look", "code", "do"]);
                const lines = [];
                Object.keys(aspectInfo).forEach((k) => {
                    if (aspectInfo[k]) lines.push(`### ${ASPECT_LABEL[k]}\n${aspectInfo[k]}`);
                });
                if (lines.length) parts.push("## TRỌNG TÂM THỰC TẾ CỦA PHẦN TỬ\n" + lines.join("\n\n"));
            }
            return parts.join("\n\n");
        }

        // Chế độ giải thích web (tắt Chat tự do): cung cấp toàn bộ bản đồ dự án (100% hiểu web) + mã nguồn liên quan để giải thích
        const qType = opts.qType || classifyQuestion(question || "");
        const qaHit = opts.qaHit !== undefined ? opts.qaHit : matchKnowledge(question || "", sel[0] || null);
        const parts = [projectMap() + pageNote];
        parts.push("## LOẠI CÂU HỎI & MỤC ĐÃ CHỌN\nLoại: " + qType +
            "\nMục người dùng chọn: " + (aspects ? aspects.map((a) => ASPECT_LABEL[a] || a).join(", ") : "Tự động theo câu hỏi"));

        if (sel.length) {
            const el = sel[0];
            parts.push("## PHẦN TỬ ĐANG CHỌN (" + currentPage() + ")\n" + pointedAt(sel));
            const targetAspects = aspects || (qType === "ui" ? ["what", "look", "code"] : qType === "logic" ? ["what", "do", "code"] : ["what", "look", "code", "do"]);
            const aspectInfo = collectElementAspects(el, targetAspects);
            const lines = [];
            Object.keys(aspectInfo).forEach((k) => {
                if (aspectInfo[k]) lines.push(`### ${ASPECT_LABEL[k]}\n${aspectInfo[k]}`);
            });
            if (lines.length) parts.push("## TRỌNG TÂM THỰC TẾ CỦA PHẦN TỬ\n" + lines.join("\n\n"));
        }

        if (qaHit) {
            parts.push(`## KIẾN THỨC CÓ SẴN KHỚP CÂU HỎI (loại: ${qaHit.type})\nĐáp án chuẩn ngắn gọn: ${qaHit.answer}`);
        }

        if (qType !== "opinion" && qType !== "general") {
            const codeBlocks = [];
            if (qaHit && qaHit.codeRefs && qaHit.codeRefs.length) {
                codeRefSnippets(qaHit.codeRefs, 3200).forEach((b) => codeBlocks.push(b));
            }
            if (!sel.length && question) {
                try {
                    const scored = search(question);
                    pickChunks(scored, Math.max(1200, 4500 - codeBlocks.join("\n").length)).slice(0, 4).forEach((c) => codeBlocks.push(formatChunk(c)));
                } catch (e) {}
            }
            if (codeBlocks.length) {
                parts.push("## CODE THỰC TẾ TRONG DỰ ÁN (chỉ trích dẫn code có ở đây, ghi rõ file:dòng)\n" + codeBlocks.join("\n\n"));
            }
        }

        const explicit = [];
        sel.forEach((el) => { userClasses(el).forEach((c) => explicit.push(c)); if (el.id) explicit.push(el.id); });
        const facts = factsForQuestion(question || "", explicit);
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
        if (childSel.size) out.push("Các thẻ con bên trong còn có CSS riêng: " + [...childSel].slice(0, 6).map((x) => "`" + x + "`").join(", ") + (childSel.size > 6 ? "…" : "") + ". Chọn riêng từng thẻ con để xem chi tiết.");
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
        if (elements.length > MAX_REGIONS) out.push("Còn " + (elements.length - MAX_REGIONS) + " vùng nữa chưa giải thích. Hãy chọn từng thẻ một.");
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

    // ---------- 12. CÂU HỎI CHO THẺ ĐANG CHỌN (bot.js hiện thành các nút) ----------
    // questionsFor(el) trả về [{ tab, id, label, answer }]; tab: "what" | "look" | "do" | "edit".
    // answer là chuỗi, hoặc hàm trả chuỗi (dùng cho "Xem mã" cho nhẹ). Nút nào KHÔNG có dữ liệu thì không đưa vào danh sách.
    // Mọi câu trả lời: 1-3 câu, tiếng thường, tên thuộc tính để trong dấu `. Không bao giờ viết "không có...".
    const hasSource = () => (sourceMode === "live" || sourceMode === "bundle") && !!files[currentPage()];
    const bt = (s) => "`" + s + "`";
    const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
    const px = (n) => (Math.round(n * 10) / 10) + "px";
    const kv = (name, value) => bt(name + ": " + clip(String(value).replace(/\s+/g, " ").trim(), 46));
    const where = (r) => bt(r.file) + " dòng " + r.line + (r.endLine > r.line ? "-" + r.endLine : "");

    // Thuộc tính CSS do nhóm khai báo cho thẻ này (bỏ :hover, ::before và @media; style="..." thắng file CSS)
    function declaredOf(el) {
        const map = new Map();
        try {
            cssFor(el).forEach((rule) => {
                if (rule.note || rule.media) return;
                declsOf(rule.text).forEach((d) => map.set(d.name, { name: d.name, value: d.value, rule }));
            });
        } catch (e) {}
        const inline = el.getAttribute("style");
        if (inline) declsOf("{" + inline + "}").forEach((d) => map.set(d.name, { name: d.name, value: d.value, rule: null }));
        return map;
    }
    const firstDecl = (map, names) => { for (const n of names) if (map.has(n)) return map.get(n); return null; };
    const anyDecl = (map, re) => [...map.values()].filter((e) => re.test(e.name));

    // ----- màu: rgb -> tên tiếng Việt -----
    function parseRgb(str) {
        const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/.exec(str || "");
        if (!m) return null;
        const a = m[4] === undefined ? 1 : (/%$/.test(m[4]) ? parseFloat(m[4]) / 100 : parseFloat(m[4]));
        return { r: +m[1], g: +m[2], b: +m[3], a };
    }
    const toHex = (c) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    function colorName(c) {
        if (c.a === 0) return "trong suốt";
        const r = c.r / 255, g = c.g / 255, b = c.b / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
        let h = 0, s = 0;
        if (d > 0) {
            s = d / (1 - Math.abs(2 * l - 1));
            if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
            h *= 60; if (h < 0) h += 360;
        }
        let name;
        if (l > 0.94 && d < 0.03) name = "trắng";
        else if (l < 0.1) name = "đen";
        else if (s < 0.12) name = l > 0.72 ? "xám nhạt" : l < 0.3 ? "xám đậm" : "xám";
        else {
            let base;
            if (h < 15 || h >= 345) base = l > 0.75 ? "hồng" : "đỏ";
            else if (h < 45) base = l < 0.42 ? "nâu" : "cam";
            else if (h < 65) base = l < 0.36 ? "nâu" : "vàng";
            else if (h < 165) base = "xanh lá";
            else if (h < 255) base = "xanh dương";
            else if (h < 290) base = "tím";
            else base = "hồng";
            name = base === "nâu" ? base : base + (l > 0.9 ? " rất nhạt" : l > 0.78 ? " nhạt" : l < 0.28 ? " đậm" : "");
        }
        return name + (c.a < 1 ? " (hơi trong suốt)" : "");
    }
    function colorText(css) {
        const c = parseRgb(css);
        return c ? "**" + colorName(c) + "** (" + bt(toHex(c)) + ")" : bt(css);
    }

    // Giá trị có var(--x) thì nêu thêm giá trị thật đang hiển thị
    const usesVar = (v) => /var\(\s*--/.test(v);
    const MEANING = (name) => CSS_VI[name] || firstSentence(((knowledge.cssProps || {})[name]) || "").replace(/\.$/, "");

    // ----- trích mã JavaScript liên quan tới thẻ -----
    const CREATE_RE = /createElement|innerHTML|insertAdjacentHTML|cloneNode|createTextNode|\.append\(|appendChild/;

    function indentOf(s) { return /^[ \t]*/.exec(s)[0].length; }

    // Hàm bao quanh một dòng + sự kiện (nếu dòng nằm trong addEventListener)
    function enclosingOf(file, idx) {
        let fn = "", ev = "";
        const own = /addEventListener\(\s*["'](\w+)["']/.exec(file.lines[idx]);
        if (own) ev = own[1];
        let limit = indentOf(file.lines[idx]) + (own ? 1 : 0);
        for (let i = idx - 1; i >= 0 && !fn; i--) {
            const t = file.lines[i];
            if (!t.trim()) continue;
            const n = indentOf(t);
            if (n >= limit) continue;
            limit = n;
            let m;
            if (!ev && (m = /addEventListener\(\s*["'](\w+)["']/.exec(t))) ev = m[1];
            if ((m = /function\s+(\w+)\s*\(/.exec(t)) || (m = /(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|\w+\s*=>)/.exec(t))) fn = m[1];
        }
        return { fn, ev };
    }

    // Dòng tạo thẻ (createElement("li")...) nằm ngay phía trên một dòng gán class
    function findCreateLine(file, idx, tag) {
        const re = new RegExp("createElement\\(\\s*[\"']" + tag + "[\"']|innerHTML|insertAdjacentHTML");
        for (let i = idx; i >= Math.max(0, idx - 25); i--) if (re.test(file.lines[i])) return i;
        return -1;
    }
    function nearCreate(file, idx) {
        for (let i = Math.max(0, idx - 15); i <= Math.min(file.lines.length - 1, idx + 15); i++) if (CREATE_RE.test(file.lines[i])) return true;
        return false;
    }

    // Các dòng JS nhắc tới thẻ, xếp: bộ xử lý sự kiện > dòng nằm trong sự kiện > dòng tạo thẻ > nhắc tới thông thường
    function jsInfo(el) {
        let refs = [];
        try { refs = jsRefs(el, 60); } catch (e) {}
        const stable = refs.filter((r) => !/^is-/.test(r.token));        // class trạng thái (is-liked, is-selected...) do JS bật/tắt, dễ khớp nhầm chỗ khác
        if (stable.length) refs = stable;
        [...el.attributes].filter((a) => /^data-/.test(a.name)).forEach((a) => {
            const camel = a.name.slice(5).replace(/-(\w)/g, (m, c) => c.toUpperCase());
            Object.keys(files).filter((f) => /\.js$/.test(f) && !BOT_FILE.test(f)).forEach((f) => files[f].lines.forEach((text, i) => {
                if (text.indexOf("dataset." + camel) >= 0 && !refs.some((r) => r.file === f && r.line === i + 1)) refs.push({ file: f, line: i + 1, text: text.trim(), token: a.name });
            }));
        });
        const out = [], seen = new Set();
        const push = (file, line, kind) => {
            const k = file + ":" + line;
            if (seen.has(k)) return;
            seen.add(k);
            const f = files[file], en = enclosingOf(f, line - 1);
            out.push({ file, line, text: f.lines[line - 1].trim(), kind, fn: en.fn, ev: en.ev });
        };
        refs.forEach((r) => {
            const f = files[r.file];
            if (/addEventListener|\.on[a-z]+\s*=/.test(r.text)) { push(r.file, r.line, "handler"); return; }
            const m = /(?:const|let|var)\s+(\w+)\s*=/.exec(r.text);
            if (m) {
                const re = new RegExp("\\b" + m[1] + "\\.(?:addEventListener|on[a-z]+\\s*=)");
                f.lines.forEach((t, i) => { if (re.test(t)) push(r.file, i + 1, "handler"); });
            }
            const makes = CREATE_RE.test(r.text) || (/\.className\s*=|classList\.add\(/.test(r.text) && nearCreate(f, r.line - 1));
            push(r.file, r.line, makes ? "create" : "ref");
        });
        const rank = (x) => x.kind === "handler" ? 0 : (x.kind === "ref" && x.ev) ? 1 : x.kind === "create" ? 2 : 3;
        return out.map((x, i) => ({ x, i })).sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i).map((o) => o.x);
    }

    function codeBlock(lang, lines) { return "```" + lang + "\n" + lines.join("\n") + "\n```"; }
    function jsSpot(r) { return bt(r.file) + " dòng " + r.line + (r.fn ? ", trong hàm " + bt(r.fn) : "") + (r.ev ? ", khi sự kiện " + bt(r.ev) + " xảy ra" : ""); }

    // ----- Tab "Là gì" -----
    function originAnswer(el) {
        if (!hasSource()) return null;
        let loc = null;
        try { loc = locate(el); } catch (e) {}
        if (loc) return "Có sẵn trong file " + bt(loc.file) + " dòng " + loc.line + ", mở trang là thấy.";
        const made = jsInfo(el).filter((r) => r.kind === "create");
        let s = "Thẻ này do JavaScript tạo: trang mở ra chưa có, JavaScript thêm vào sau (ví dụ khi bấm nút hoặc gửi bình luận).";
        if (made.length) {
            const r = made[0], f = files[r.file];
            const ci = findCreateLine(f, r.line - 1, el.localName);
            const line = ci >= 0 ? ci + 1 : r.line;
            const en = enclosingOf(f, line - 1);
            s += " Mã tạo nó nằm ở " + bt(r.file) + " dòng " + line + (en.fn ? ", trong hàm " + bt(en.fn) : "") + ": " + bt(clip(f.lines[line - 1].trim(), 80));
        }
        return s;
    }

    // ----- Tab "Trông thế nào" -----
    function sizeAnswer(el, dm) {
        const r = el.getBoundingClientRect();
        let s = "Rộng " + px(r.width) + ", cao " + px(r.height) + " (đo thật bằng " + bt("getBoundingClientRect") + "). ";
        const w = ["width", "max-width", "min-width"].map((n) => dm.get(n)).filter(Boolean);
        const h = ["height", "min-height", "max-height"].map((n) => dm.get(n)).filter(Boolean);
        const ar = dm.get("aspect-ratio");
        const wa = el.getAttribute("width"), ha = el.getAttribute("height");
        s += w.length ? "Chiều rộng đặt bằng " + w.map((d) => kv(d.name, d.value)).join(", ") + ". "
            : wa ? "Chiều rộng đặt bằng thuộc tính " + bt("width=\"" + wa + "\"") + ". " : "Chiều rộng tự theo khung ngoài. ";
        s += h.length ? "Chiều cao đặt bằng " + h.map((d) => kv(d.name, d.value)).join(", ") + "."
            : ar ? "Chiều cao suy ra từ " + kv(ar.name, ar.value) + "."
            : ha ? "Chiều cao đặt bằng thuộc tính " + bt("height=\"" + ha + "\"") + "." : "Chiều cao tự động theo nội dung.";
        return s;
    }

    const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
    const isTextual = (el) => hasOwnText(el) || /^(input|textarea|select)$/.test(el.localName);

    function fontAnswer(el, dm, cs) {
        const wnum = parseInt(cs.fontWeight, 10) || 400;
        const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
        const s1 = "Cỡ chữ thật **" + cs.fontSize + "**: " + (dm.get("font-size") ? kv("font-size", dm.get("font-size").value) : bt("font-size") + " thừa hưởng từ khung ngoài") +
            "; độ đậm **" + cs.fontWeight + "** (" + (wnum >= 600 ? "đậm" : "thường") + "): " + (dm.get("font-weight") ? kv("font-weight", dm.get("font-weight").value) : bt("font-weight") + (/^(h[1-6]|b|strong|th)$/.test(el.localName) ? " là mặc định của thẻ này" : " thừa hưởng từ khung ngoài")) + ".";
        const s2 = "Kiểu chữ " + (cs.fontStyle === "italic" ? "**nghiêng**" : "**thường**") + ": " + (dm.get("font-style") ? kv("font-style", dm.get("font-style").value) : bt("font-style") + " thừa hưởng từ khung ngoài") +
            "; họ chữ **" + family + "**: " + (dm.get("font-family") ? kv("font-family", dm.get("font-family").value) : bt("font-family") + " thừa hưởng từ khung ngoài") + ".";
        return s1 + " " + s2;
    }

    function textColorAnswer(el, dm, cs) {
        const d = dm.get("color");
        return "Chữ màu " + colorText(cs.color) + (d ? " đặt bằng " + kv("color", d.value) + (usesVar(d.value) ? " (biến màu lấy từ " + bt("css/theme.css") + ")" : "") + "." : ", thừa hưởng từ khung ngoài (" + bt("color") + " của thẻ cha).");
    }

    function bgAnswer(el, dm, cs) {
        const decls = anyDecl(dm, /^background/);
        if (!decls.length) return null;
        const c = parseRgb(cs.backgroundColor), hasColor = c && c.a > 0, img = cs.backgroundImage;
        const hasImg = img && img !== "none";
        if (!hasColor && !hasImg) return null;
        const main = dm.get("background") || dm.get("background-color") || decls[0];
        let what;
        if (hasImg) what = /gradient/.test(img) ? "**dải màu chuyển** (gradient)" : "**hình ảnh**" + (hasColor ? " trên nền " + colorText(cs.backgroundColor) : "");
        else what = colorText(cs.backgroundColor);
        return "Nền là " + what + ", đặt bằng " + kv(main.name, main.value) + (usesVar(main.value) ? " (biến màu lấy từ " + bt("css/theme.css") + ", đổi theo giao diện)." : ".");
    }

    function borderLines(el, dm, cs) {
        const lines = [];
        const bd = anyDecl(dm, /^border(?!-(radius|spacing|collapse|image)|-top-(left|right)|-bottom-(left|right))/);
        if (bd.length) {
            const sides = ["top", "right", "bottom", "left"].filter((s) => parseFloat(cs["border" + s[0].toUpperCase() + s.slice(1) + "Width"]) > 0 && cs["border" + s[0].toUpperCase() + s.slice(1) + "Style"] !== "none");
            if (sides.length) {
                const S = sides[0][0].toUpperCase() + sides[0].slice(1);
                const vi = { top: "trên", right: "phải", bottom: "dưới", left: "trái" };
                const style = { solid: "nét liền", dashed: "nét đứt", dotted: "nét chấm", double: "nét đôi" }[cs["border" + S + "Style"]] || cs["border" + S + "Style"];
                lines.push("Viền dày **" + cs["border" + S + "Width"] + "**, " + style + ", màu " + colorText(cs["border" + S + "Color"]) +
                    (sides.length < 4 ? ", chỉ ở cạnh " + sides.map((x) => vi[x]).join(", ") : "") + " (" + kv(bd[bd.length - 1].name, bd[bd.length - 1].value) + ").");
            }
        }
        const rad = anyDecl(dm, /^border(-\w+)*-radius$/);
        if (rad.length) {
            const real = cs.borderTopLeftRadius;
            const num = parseFloat(real) || 0, r = el.getBoundingClientRect();
            const round = /%/.test(real) ? num >= 50 : num >= Math.min(r.width, r.height) / 2 - 0.5 && num > 0;
            if (num > 0) lines.push("Bo góc **" + real + "**" + (round ? " (bo tròn hẳn)" : "") + " (" + kv(rad[0].name, rad[0].value) + ").");
        }
        const sh = dm.get("box-shadow");
        if (sh && cs.boxShadow && cs.boxShadow !== "none") {
            const col = /rgba?\([^)]*\)/.exec(cs.boxShadow), nums = (cs.boxShadow.replace(/rgba?\([^)]*\)/, "").match(/-?[\d.]+px/g) || []);
            const down = parseFloat(nums[1]) || 0, blur = parseFloat(nums[2]) || 0;
            lines.push("Đổ bóng" + (col ? " màu " + colorText(col[0]) : "") + (nums.length ? ", lệch xuống " + px(down) + ", nhòe " + px(blur) : "") + " (" + kv("box-shadow", sh.value) + ").");
        }
        return lines;
    }

    function marginAuto(dm) {
        const mi = dm.get("margin-inline");
        if (mi && /\bauto\b/.test(mi.value)) return mi;
        const ml = dm.get("margin-left"), mr = dm.get("margin-right");
        if (ml && mr && /auto/.test(ml.value) && /auto/.test(mr.value)) return ml;
        const m = dm.get("margin");
        if (m && !usesVar(m.value)) {
            const t = m.value.trim().split(/\s+/);
            if ((t.length === 1 && t[0] === "auto") || (t.length >= 2 && t[1] === "auto" && (t.length < 4 || t[3] === "auto"))) return m;
        }
        return null;
    }

    function layoutAnswer(el, dm, cs) {
        const disp = dm.get("display"), flexy = disp && /^(inline-)?flex$/.test(disp.value.trim()), grid = disp && /^(inline-)?grid$/.test(disp.value.trim());
        const jc = dm.get("justify-content"), ai = dm.get("align-items"), gap = firstDecl(dm, ["gap", "column-gap", "row-gap"]);
        const ta = dm.get("text-align"), auto = marginAuto(dm);
        if (!flexy && !grid && !jc && !ai && !gap && !ta && !auto) return null;
        const lines = [];
        const col = flexy && /column/.test(cs.flexDirection);
        if (flexy) lines.push("Các phần bên trong xếp thành " + (col ? "**cột dọc**" : "**hàng ngang**") + " (" + kv("display", disp.value) + (dm.get("flex-direction") ? ", " + kv("flex-direction", dm.get("flex-direction").value) : "") + ").");
        else if (grid) {
            const cols = (cs.gridTemplateColumns || "").split(/\s+/).filter((x) => x && x !== "none").length;
            lines.push("Các phần bên trong xếp thành **lưới**" + (cols ? " " + cols + " cột" : "") + " (" + kv("display", disp.value) + (dm.get("grid-template-columns") ? ", " + kv("grid-template-columns", dm.get("grid-template-columns").value) : "") + ").");
        }
        // justify-content và align-items đi cùng nhau: một cái lo chiều ngang, một cái lo chiều dọc (đảo lại khi xếp cột)
        const jAxis = col ? "dọc" : "ngang", aAxis = col ? "ngang" : "dọc";
        const jc0 = jc && jc.value.trim(), ai0 = ai && ai.value.trim();
        if (jc0 === "center" && ai0 === "center") {
            lines.push("Nội dung được **căn giữa cả ngang lẫn dọc** nhờ hai thuộc tính đi cùng: " + kv("justify-content", "center") + " (căn giữa " + jAxis + ") và " + kv("align-items", "center") + " (căn giữa " + aAxis + ").");
        } else {
            const one = (d, axis, other, otherAxis) => {
                const v = d.value.trim(), nice = ((knowledge.cssValues || {})[d.name] || {})[v];
                if (v === "center") return "Căn giữa theo chiều " + axis + " (" + kv(d.name, v) + "); muốn căn giữa cả chiều " + otherAxis + " thì cần thêm " + bt(other + ": center") + ".";
                return "Căn theo chiều " + axis + " (" + kv(d.name, v) + (nice && d.name === "justify-content" ? ": " + nice : "") + ").";
            };
            if (jc) lines.push(one(jc, jAxis, "align-items", aAxis));
            if (ai) lines.push(one(ai, aAxis, "justify-content", jAxis));
        }
        const extra = [];
        if (gap) extra.push("khoảng cách giữa các phần " + kv(gap.name, gap.value));
        if (ta) extra.push("chữ " + (({ center: "căn giữa", right: "căn phải", left: "căn trái", justify: "căn đều hai bên" })[ta.value.trim()] || "căn theo") + " (" + kv("text-align", ta.value) + ")");
        if (auto) extra.push("khối tự căn giữa ngang nhờ " + kv(auto.name, auto.value));
        if (extra.length) lines.push(extra.join("; ").replace(/^./, (c) => c.toUpperCase()) + ".");
        return lines.join(" ");
    }

    function positionAnswer(el, dm, cs) {
        const p = dm.get("position");
        const v = p && p.value.trim();
        if (!/^(fixed|sticky|absolute)$/.test(v || "") || cs.position !== v) return null;
        const mean = { fixed: "đứng yên trên màn hình khi cuộn trang", sticky: "cuộn tới thì dính lại, không trôi đi nữa", absolute: "được đặt đè lên, tính vị trí theo khung cha gần nhất có `position`" }[v];
        const at = ["top", "right", "bottom", "left", "inset"].map((n) => dm.get(n)).filter(Boolean).map((d) => kv(d.name, d.value));
        const z = dm.get("z-index");
        return "Vị trí đặc biệt: **" + mean + "** (" + kv("position", v) + ")." + (at.length ? " Đặt tại " + at.join(", ") + "." : "") + (z ? " Lớp chồng " + kv("z-index", z.value) + " (số lớn nằm trên)." : "");
    }

    function mediaAnswer(el) {
        let rules = [];
        try { rules = cssFor(el).filter((r) => r.media && !r.note); } catch (e) {}
        const out = [];
        rules.slice(0, 3).forEach((r) => {
            const m = /@media\s*([^@]*)/.exec(r.media);
            if (!m) return;
            const cond = m[1].trim();
            let desc = bt("@media " + cond);
            const mm = /^\(\s*(max|min)-(width|height)\s*:\s*([\d.]+)(rem|em|px)\s*\)$/.exec(cond);
            if (mm) {
                const n = parseFloat(mm[3]), pxv = mm[4] === "px" ? n : n * 16;      // @media tính rem theo cỡ chữ gốc của trình duyệt (16px)
                desc = "màn hình " + (mm[2] === "width" ? "rộng" : "cao") + " " + (mm[1] === "max" ? "tối đa " : "tối thiểu ") + mm[3] + mm[4] + (mm[4] === "px" ? "" : " (~" + Math.round(pxv) + "px)");
            }
            let on = false;
            try { on = window.matchMedia(cond).matches; } catch (e) {}
            const ds = declsOf(r.text).slice(0, 4).map((d) => kv(d.name, d.value) + (MEANING(d.name) ? " — " + MEANING(d.name) : ""));
            if (!ds.length) return;
            out.push("Khi " + desc + ": " + ds.join("; ") + ". Hiện " + (on ? "**đang áp dụng**" : "**chưa áp dụng**") + " ở cỡ màn hình này (" + where(r) + ").");
        });
        return out.length ? out.join("\n\n") : null;
    }

    // ----- Tab "Làm gì" -----
    // Đoạn mã của một hàm xử lý: từ dòng mở tới khi ngoặc ( { đóng hết (tối đa 14 dòng). Dòng nhắc thường thì chỉ lấy đúng dòng đó.
    function blockAt(file, idx, whole) {
        if (!whole) return [file.lines[idx]];
        const strip = (s) => s.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, "").replace(/\/\/.*$/, "");
        const out = [];
        let bal = 0;
        for (let i = idx; i < file.lines.length && out.length < 14; i++) {
            out.push(file.lines[i]);
            const s = strip(file.lines[i]);
            bal += (s.match(/[({\[]/g) || []).length - (s.match(/[)}\]]/g) || []).length;
            if (bal <= 0) break;
        }
        return out;
    }

    function jsAnswer(el, buttonLike) {
        const info = jsInfo(el);
        if (!info.length) return null;
        const main = info[0], f = files[main.file];
        const lead = main.kind === "handler" || main.ev
            ? (buttonLike ? "Bấm vào thì chạy mã ở " : "JavaScript xử lý thẻ này ở ")
            : (buttonLike ? "JavaScript nhắc tới nút này ở " : "JavaScript điều khiển thẻ này ở ");
        let s = lead + jsSpot(main) + ".";
        s += "\n\n" + codeBlock("js", dedent(blockAt(f, main.line - 1, main.kind === "handler" || !!main.ev)));
        const more = info.slice(1, 3).map((r) => bt(r.file) + " dòng " + r.line + (r.fn ? " (hàm " + bt(r.fn) + ")" : ""));
        if (more.length) s += "\n\nCòn nhắc tới ở: " + more.join(", ") + (info.length > 3 ? " và " + (info.length - 3) + " chỗ khác." : ".");
        return s;
    }

    function linkAnswer(el) {
        const href = el.getAttribute("href");
        if (href === null) return null;
        let s;
        if (href.charAt(0) === "#") {
            const target = href.length > 1 ? document.getElementById(href.slice(1)) : null;
            s = href === "#" ? "Bấm vào chỉ nhảy lên đầu trang (" + kv("href", href) + ")." : "Bấm vào thì **nhảy trong trang** tới phần tử " + bt(href) + (target ? " (một " + knowledge.nameOf(target).name + ")" : "") + " (" + kv("href", href) + ").";
        } else if (/^(https?:)?\/\//i.test(href)) {
            let host = href;
            try { host = new URL(href, location.href).host; } catch (e) {}
            s = "Bấm vào thì **mở trang web ngoài** " + bt(host) + " (" + kv("href", href) + ").";
        } else if (/^mailto:/i.test(href)) s = "Bấm vào thì mở ứng dụng thư để gửi tới " + bt(href.slice(7)) + " (" + kv("href", href) + ").";
        else if (/^tel:/i.test(href)) s = "Bấm vào thì gọi số " + bt(href.slice(4)) + " (" + kv("href", href) + ").";
        else if (/\.html?(#|\?|$)/i.test(href)) {
            const [file, frag] = href.split("#");
            s = "Bấm vào thì **chuyển sang trang** " + bt(file) + (frag ? ", tới vị trí " + bt("#" + frag) : "") + " (" + kv("href", href) + ").";
        } else s = "Bấm vào thì mở hoặc tải " + bt(href) + " (" + kv("href", href) + ").";
        if (el.getAttribute("target") === "_blank") s += " Mở trong **tab mới** (" + kv("target", "_blank") + ").";
        return s;
    }

    function hoverAnswer(el) {
        let rules = [];
        try { rules = cssFor(el).filter((r) => /:hover/.test(r.selector) && !r.media); } catch (e) {}
        if (!rules.length) return null;
        const map = new Map();
        rules.forEach((r) => declsOf(r.text).forEach((d) => map.set(d.name, d)));
        const decls = [...map.values()].slice(0, 5);
        if (!decls.length) return null;
        let s = "Khi rê chuột vào thì đổi: " + decls.map((d) => kv(d.name, d.value) + (MEANING(d.name) ? " (" + MEANING(d.name) + ")" : "")).join("; ") + " (" + where(rules[0]) + ").";
        const tr = declaredOf(el).get("transition");
        if (tr) s += " Đổi mượt, không giật nhờ " + kv("transition", tr.value) + ".";
        return s;
    }

    function ariaStateAnswer(el) {
        const out = [];
        const p = el.getAttribute("aria-pressed"), x = el.getAttribute("aria-expanded");
        if (p !== null) out.push("Nút bật/tắt: " + bt("aria-pressed=\"" + p + "\"") + " nghĩa là hiện đang **" + (p === "true" ? "bật" : "tắt") + "**. JavaScript đổi giá trị này mỗi lần bấm.");
        if (x !== null) out.push("Khối mở/đóng: " + bt("aria-expanded=\"" + x + "\"") + " nghĩa là phần liên quan hiện đang **" + (x === "true" ? "mở" : "đóng") + "**.");
        return out.length ? out.join(" ") : null;
    }

    function labelStateAnswer(el) {
        const out = [];
        const al = el.getAttribute("aria-label");
        if (al) out.push("Tên đọc cho người dùng trình đọc màn hình: “" + al + "” (" + bt("aria-label") + ").");
        if (el.hasAttribute("disabled")) out.push("Đang **bị khóa**, bấm không được (" + bt("disabled") + ").");
        return out.length ? out.join(" ") : null;
    }

    function inputAnswer(el) {
        const tag = el.localName;
        if (!/^(input|textarea|select)$/.test(tag)) return null;
        const n = knowledge.nameOf(el);
        if (n.type === "hidden") return null;
        const bits = [];
        if (tag === "input") bits.push("Đây là " + n.name + " (" + bt("type=\"" + n.type + "\"") + ")");
        else if (tag === "select") bits.push("Đây là " + n.name + " với " + el.options.length + " lựa chọn");
        else bits.push("Đây là " + n.name);
        const ml = el.getAttribute("maxlength"), ph = el.getAttribute("placeholder");
        if (ml) bits.push("gõ tối đa " + ml + " ký tự (" + bt("maxlength=\"" + ml + "\"") + ")");
        if (ph) bits.push("chữ gợi ý mờ “" + ph + "” (" + bt("placeholder") + ")");
        if (el.hasAttribute("required")) bits.push("**bắt buộc** điền (" + bt("required") + ")");
        return bits.join(", ") + ".";
    }

    function formAnswer(el) {
        if (el.localName !== "form") return null;
        const fields = [...el.querySelectorAll("input,textarea,select")].filter((f) => !/^(hidden|submit|button|reset|image)$/.test(f.type));
        let s = "Biểu mẫu có " + fields.length + " ô nhập";
        const action = el.getAttribute("action");
        let js = [];
        if (hasSource()) {
            js = jsInfo(el).filter((r) => r.ev === "submit");
            if (!js.length) {
                Object.keys(files).filter((f) => /\.js$/.test(f) && !BOT_FILE.test(f)).forEach((f) => files[f].lines.forEach((t, i) => {
                    if (/["']submit["']/.test(t) && js.length < 1) js.push({ file: f, line: i + 1, fn: enclosingOf(files[f], i).fn });
                }));
            }
        }
        if (action) return s + ". Khi gửi thì dữ liệu đi tới " + bt(action) + " (" + kv("action", action) + ").";
        if (js.length) {
            const r = js[0], f = files[r.file];
            const prevent = f.lines.slice(r.line - 1, r.line + 4).some((t) => /preventDefault/.test(t));
            return s + ". Khi gửi, JavaScript tự bắt sự kiện " + bt("submit") + " ở " + bt(r.file) + " dòng " + r.line + (r.fn ? ", hàm " + bt(r.fn) : "") + (prevent ? " và chặn trang tải lại (" + bt("preventDefault") + ")" : "") + ".";
        }
        return s + ".";
    }

    function imageAnswer(el) {
        if (el.localName !== "img") return null;
        const src = el.getAttribute("src");
        let s = "Ảnh lấy từ " + (src ? bt(src) + " (" + bt("src") + ")" : "đường dẫn trong " + bt("src"));
        const r = el.getBoundingClientRect();
        if (el.complete && el.naturalWidth) s += ", kích thước gốc " + el.naturalWidth + "×" + el.naturalHeight + "px, đang hiện " + Math.round(r.width) + "×" + Math.round(r.height) + "px";
        else if (el.complete && src) s += ", nhưng **ảnh bị lỗi** (file chưa tải được, kiểm tra lại đường dẫn)";
        s += ".";
        const alt = el.getAttribute("alt");
        if (alt) s += " Chữ thay thế: “" + alt + "” (" + bt("alt") + ").";
        else if (alt === "") s += " " + bt("alt=\"\"") + " báo đây là ảnh trang trí.";
        if (el.getAttribute("loading") === "lazy") s += " " + bt("loading=\"lazy\"") + ": cuộn gần tới mới tải.";
        return s;
    }

    function mediaTagAnswer(el) {
        if (!/^(video|audio)$/.test(el.localName)) return null;
        const src = el.getAttribute("src") || ((el.querySelector("source") || {}).getAttribute && el.querySelector("source").getAttribute("src"));
        const name = el.localName === "video" ? "video" : "âm thanh";
        let s = "Phát " + name + (src ? " từ " + bt(src) : "") + ".";
        const flags = [["controls", "hiện thanh phát/dừng"], ["autoplay", "tự phát khi mở"], ["loop", "phát lặp lại"], ["muted", "tắt tiếng sẵn"]].filter((f) => el.hasAttribute(f[0]));
        if (flags.length) s += " " + flags.map((f) => bt(f[0]) + ": " + f[1]).join("; ") + ".";
        if (el.getAttribute("poster")) s += " Ảnh bìa " + bt(el.getAttribute("poster")) + " (" + bt("poster") + ").";
        return s;
    }

    function iframeAnswer(el) {
        if (el.localName !== "iframe") return null;
        const src = el.getAttribute("src") || "";
        const yt = /youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/.exec(src);
        let s;
        if (yt) s = "Nhúng video YouTube mã " + bt(yt[1]) + " (" + bt("src") + ").";
        else if (src) { let host = src; try { host = new URL(src, location.href).host || src; } catch (e) {} s = "Nhúng trang " + bt(host) + " vào trang này (" + bt("src") + ")."; }
        else return null;
        if (el.hasAttribute("allowfullscreen")) s += " Cho xem toàn màn hình (" + bt("allowfullscreen") + ").";
        return s;
    }

    function listAnswer(el) {
        const tag = el.localName;
        if (tag === "ul" || tag === "ol") {
            const n = [...el.children].filter((c) => c.localName === "li").length;
            return "Danh sách " + (tag === "ol" ? "có xếp thứ tự" : "không xếp thứ tự") + " này có **" + n + " mục** (mỗi mục là một thẻ " + bt("li") + ").";
        }
        if (tag === "li" && el.parentElement && /^(ul|ol|menu)$/.test(el.parentElement.localName)) {
            const sibs = [...el.parentElement.children].filter((c) => c.localName === "li");
            return "Đây là **mục thứ " + (sibs.indexOf(el) + 1) + "** trong " + sibs.length + " mục của " + knowledge.nameOf(el.parentElement).name + ".";
        }
        return null;
    }

    function tableAnswer(el) {
        const tag = el.localName;
        if (tag === "table") {
            const rows = el.rows.length, cols = Math.max(0, ...[...el.rows].map((r) => r.cells.length));
            return "Bảng có **" + rows + " hàng**, nhiều nhất " + cols + " ô mỗi hàng.";
        }
        if (tag === "tr") {
            const t = el.closest("table");
            return "Đây là **hàng thứ " + (el.rowIndex + 1) + "**" + (t ? " trong " + t.rows.length + " hàng" : "") + " của bảng, gồm " + el.cells.length + " ô.";
        }
        if (tag === "td" || tag === "th") {
            const tr = el.parentElement;
            let s = "Đây là ô ở **hàng " + (tr.rowIndex + 1) + ", cột " + (el.cellIndex + 1) + "** của bảng.";
            if (el.colSpan > 1) s += " Ô gộp " + el.colSpan + " cột (" + bt("colspan=\"" + el.colSpan + "\"") + ").";
            if (el.rowSpan > 1) s += " Ô gộp " + el.rowSpan + " hàng (" + bt("rowspan=\"" + el.rowSpan + "\"") + ").";
            return s;
        }
        return null;
    }

    function navAnswer(el) {
        if (el.localName !== "nav") return null;
        const links = [...el.querySelectorAll("a")];
        if (!links.length) return null;
        const label = (a) => (a.textContent || "").replace(/\s+/g, " ").trim();
        let s = "Menu có " + links.length + " mục: " + links.map((a) => "**" + label(a) + "**").join(", ") + ".";
        const cur = links.find((a) => a.hasAttribute("aria-current"));
        if (cur) s += " Mục đang sáng: **" + label(cur) + "** (" + bt("aria-current=\"" + cur.getAttribute("aria-current") + "\"") + ").";
        return s;
    }

    function detailsAnswer(el) {
        if (el.localName !== "details") return null;
        const sum = el.querySelector("summary");
        return "Khối đang **" + (el.open ? "mở" : "đóng") + "** (" + bt("open") + (el.open ? " đang bật" : " chưa bật") + "). Bấm dòng " + bt("summary") + (sum ? " “" + clip((sum.textContent || "").replace(/\s+/g, " ").trim(), 40) + "”" : "") + " để đổi.";
    }

    function dataAnswer(el) {
        const attrs = [...el.attributes].filter((a) => /^data-/.test(a.name));
        if (!attrs.length) return null;
        let s = "Thẻ mang dữ liệu: " + attrs.slice(0, 4).map((a) => bt(a.name + "=\"" + clip(a.value, 24) + "\"")).join(", ") + ".";
        if (hasSource()) {
            const spots = [];
            attrs.forEach((a) => {
                const camel = a.name.slice(5).replace(/-(\w)/g, (m, c) => c.toUpperCase());
                Object.keys(files).filter((f) => /\.js$/.test(f) && !BOT_FILE.test(f)).forEach((f) => files[f].lines.forEach((t, i) => {
                    if ((t.indexOf("dataset." + camel) >= 0 || t.indexOf(a.name) >= 0) && spots.length < 3) spots.push(bt(f) + " dòng " + (i + 1) + " (" + bt(t.indexOf("dataset." + camel) >= 0 ? "dataset." + camel : a.name) + ")");
                }));
            });
            if (spots.length) s += " JavaScript đọc ở " + spots.join(", ") + ".";
        }
        return s;
    }

    function projectAnswer(el) {
        const hits = [];
        (knowledge.sections || []).forEach((sec) => {
            try {
                const rank = el.matches(sec.selector) ? 0 : el.closest(sec.selector) ? 1 : -1;
                if (rank >= 0) hits.push({ sec, rank, i: hits.length });
            } catch (e) {}
        });
        if (!hits.length) return null;
        hits.sort((a, b) => a.rank - b.rank || a.i - b.i);
        return hits.slice(0, 3).map((h) => "• " + (h.rank ? "Nằm trong vùng " : "Vùng ") + bt(h.sec.selector) + ": " + h.sec.text).join("\n");
    }

    // ----- Tab "Sửa & mã" -----
    // Quy tắc CSS nên chỉ cho người xem: ưu tiên selector có class/id, bỏ :hover và @media
    function mainRules(el, max) {
        let rules = [];
        try { rules = cssFor(el).filter((r) => !r.note && !r.media); } catch (e) {}
        const score = (r) => (/[.#\[]/.test(r.selector) ? 1 : 0);
        return rules.map((r, i) => ({ r, i })).sort((a, b) => score(b.r) - score(a.r) || a.i - b.i).slice(0, max).map((x) => x.r);
    }

    function editAnswer(el, dm) {
        if (!hasSource()) return null;
        const out = [];
        let loc = null;
        try { loc = locate(el); } catch (e) {}
        const info = jsInfo(el);
        if (loc) out.push("Muốn đổi **chữ hoặc thẻ**: sửa trong " + bt(loc.file) + " dòng " + loc.line + (loc.endLine > loc.line ? "-" + loc.endLine : "") + ".");
        else {
            const made = info.find((r) => r.kind === "create");
            if (made) {
                const f = files[made.file], ci = findCreateLine(f, made.line - 1, el.localName), line = ci >= 0 ? ci + 1 : made.line;
                out.push("Thẻ này do JavaScript tạo nên **chữ và thẻ** sửa ở chỗ tạo: " + bt(made.file) + " dòng " + line + (made.fn ? ", hàm " + bt(made.fn) : "") + ".");
            }
        }
        const rules = mainRules(el, 3);
        if (rules.length) out.push("Muốn đổi **màu, cỡ chữ, bố cục**: sửa quy tắc " + rules.map((r) => bt(r.selector) + " (" + where(r) + ")").join(", ") + ".");
        const vars = new Set();
        dm.forEach((d) => { (d.value.match(/var\(\s*(--[\w-]+)/g) || []).forEach((v) => vars.add(v.replace(/var\(\s*/, ""))); });
        if (vars.size) {
            const spots = [];
            [...vars].slice(0, 3).forEach((v) => {
                const esc = v.replace(/[-]/g, "\\-");
                const re = new RegExp("^\\s*" + esc + "\\s*:");
                const names = Object.keys(files).filter((f) => /\.css$/.test(f) && !BOT_FILE.test(f)).sort((a, b) => (/theme\.css$/.test(b) ? 1 : 0) - (/theme\.css$/.test(a) ? 1 : 0));
                for (const f of names) {
                    const ls = [];
                    files[f].lines.forEach((t, i) => { if (re.test(t)) ls.push(i + 1); });
                    if (ls.length) { spots.push(bt(v) + " ở " + bt(f) + " dòng " + ls.slice(0, 4).join(", ") + (ls.length > 4 ? "…" : "") + (ls.length > 1 ? " (mỗi giao diện một dòng)" : "")); break; }
                }
            });
            if (spots.length) out.push("Màu lấy từ biến nên muốn đổi màu thì sửa giá trị biến: " + spots.join("; ") + ".");
        }
        const act = info.find((r) => r.kind === "handler" || r.ev);
        if (act) out.push("Muốn đổi **hành vi**: sửa JavaScript ở " + jsSpot(act) + ".");
        return out.length ? out.join("\n\n") : null;
    }

    function removeAnswer(el) {
        const all = el.querySelectorAll("*").length;
        const cs = getComputedStyle(el);
        const out = [];
        let s = "Thẻ biến mất cùng " + all + " thẻ con bên trong";
        const r = el.getBoundingClientRect();
        const inFlow = cs.display !== "none" && !/^(absolute|fixed)$/.test(cs.position) && r.height > 0;
        if (inFlow) {
            const mt = parseFloat(cs.marginTop) || 0, mb = parseFloat(cs.marginBottom) || 0;
            s += "; phần bên dưới dịch lên khoảng " + px(r.height + mt + mb);
        }
        out.push(s + ".");
        const ids = [el.id].concat([...el.querySelectorAll("[id]")].map((x) => x.id)).filter(Boolean);
        let anchors = 0;
        ids.forEach((id) => { anchors += document.querySelectorAll('a[href="#' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]').length; });
        if (anchors) out.push(anchors + " liên kết " + bt("a[href=\"#...\"]") + " trỏ tới thẻ này sẽ mất đích đến.");
        if (hasSource()) {
            const info = jsInfo(el).filter((x) => x.kind !== "create");
            if (info.length) out.push("JavaScript đang tìm thẻ này (" + info.slice(0, 2).map((x) => bt(x.file) + " dòng " + x.line).join(", ") + ") nên có thể báo lỗi nếu thẻ mất.");
            let made = false;
            try { made = !locate(el); } catch (e) {}
            if (made) out.push("Thẻ này do JavaScript tạo, không nằm trong file HTML nên muốn bỏ hẳn thì phải sửa chỗ tạo trong JavaScript.");
        }
        const classes = userClasses(el);
        const shared = classes.filter((c) => document.querySelectorAll("." + (window.CSS && CSS.escape ? CSS.escape(c) : c)).length > 1);
        if (shared.length) out.push("CSS của class " + shared.slice(0, 3).map((c) => bt(c)).join(", ") + " vẫn còn dùng cho thẻ khác nên quy tắc đó vẫn được giữ.");
        else if (classes.length) out.push("CSS của class " + classes.slice(0, 3).map((c) => bt(c)).join(", ") + " chỉ thẻ này dùng, xóa thẻ thì quy tắc đó thành thừa.");
        out.push("(Đây là suy luận từ mã, chưa chạy thử.)");
        return out.join(" ");
    }

    function codeAnswer(el) {
        return function () {
            const h = htmlOf(el);
            const parts = [];
            const shown = h.lines.length > MAX_HTML_LINES ? h.lines.slice(0, MAX_HTML_LINES).concat(["…(còn " + (h.lines.length - MAX_HTML_LINES) + " dòng nữa)"]) : h.lines;
            parts.push("**HTML**" + (h.where ? " (" + h.where + ")" : " (do JavaScript tạo, lấy từ trang đang chạy)") + "\n\n" + codeBlock("html", shown));
            const rules = mainRules(el, 4);
            if (rules.length) {
                rules.forEach((r) => {
                    const code = prettyRule(r.text);
                    parts.push("**CSS** " + bt(r.selector) + " (" + where(r) + ")\n\n" + codeBlock("css", code.length > 16 ? code.slice(0, 16).concat(["  …"]) : code));
                });
            } else parts.push("**CSS**: thẻ này thừa hưởng kiểu chữ và màu từ thẻ cha, chưa có quy tắc riêng.");
            return parts.join("\n\n");
        };
    }

    function questionsFor(el) {
        const list = [];
        const add = (tab, id, label, make) => {
            let answer = null;
            try { answer = make(); } catch (e) { answer = null; }
            if (answer) list.push({ tab, id, label, answer });
        };
        const n = knowledge.nameOf ? knowledge.nameOf(el) : { tag: el.localName, name: "thẻ " + el.localName, single: VOID.has(el.localName), type: "" };
        const form = n.single ? "thẻ đơn: không có thẻ đóng" : "thẻ đôi: `<" + n.tag + ">…</" + n.tag + ">`";
        const type = n.type ? " với `type=\"" + n.type + "\"`" : "";
        const tag = el.localName;
        const dm = declaredOf(el);
        let cs;
        try { cs = getComputedStyle(el); } catch (e) { cs = null; }
        const buttonLike = tag === "button" || tag === "summary" || el.getAttribute("role") === "button" || (tag === "input" && /^(button|submit|reset)$/.test(el.type));

        // --- Là gì ---
        add("what", "what", "Đây là gì", () => "Đây là **" + n.name + "**, dùng thẻ `" + n.tag + "`" + type + " (" + form + ").");
        add("what", "origin", "Có sẵn hay tự sinh ra?", () => originAnswer(el));

        // --- Trông thế nào ---
        add("look", "size", "Kích thước", () => sizeAnswer(el, dm));
        if (cs) {
            add("look", "font", "Cỡ chữ, kiểu chữ", () => isTextual(el) ? fontAnswer(el, dm, cs) : null);
            add("look", "color", "Màu chữ", () => isTextual(el) ? textColorAnswer(el, dm, cs) : null);
            add("look", "bg", "Màu nền", () => bgAnswer(el, dm, cs));
            add("look", "border", "Viền, bo góc, bóng", () => borderLines(el, dm, cs).join("\n") || null);
            add("look", "layout", "Căn chỉnh, bố cục", () => layoutAnswer(el, dm, cs));
            add("look", "position", "Vị trí đặc biệt", () => positionAnswer(el, dm, cs));
        }
        add("look", "media", "Màn hình nhỏ thì sao", () => mediaAnswer(el));

        // --- Làm gì ---
        if (hasSource()) add("do", buttonLike ? "click" : "js", buttonLike ? "Bấm vào thì làm gì" : "JavaScript điều khiển thẻ này", () => jsAnswer(el, buttonLike));
        add("do", "goto", "Bấm đi đâu", () => tag === "a" ? linkAnswer(el) : null);
        add("do", "hover", "Rê chuột vào thì sao", () => hoverAnswer(el));
        add("do", "toggle", "Bật / tắt, mở / đóng", () => ariaStateAnswer(el));
        add("do", "aria", "Nhãn và trạng thái khóa", () => labelStateAnswer(el));
        add("do", "input", "Ô nhập nhận gì", () => inputAnswer(el));
        add("do", "form", "Gửi biểu mẫu", () => formAnswer(el));
        add("do", "image", "Thông tin ảnh", () => imageAnswer(el));
        add("do", "media-tag", "Video / âm thanh", () => mediaTagAnswer(el));
        add("do", "iframe", "Khung nhúng", () => iframeAnswer(el));
        add("do", "list", tag === "li" ? "Mục thứ mấy" : "Danh sách có mấy mục", () => listAnswer(el));
        add("do", "table", "Vị trí trong bảng", () => tableAnswer(el));
        add("do", "nav", "Các mục menu", () => navAnswer(el));
        add("do", "details", "Mở / đóng", () => detailsAnswer(el));
        add("do", "data", "Dữ liệu gắn trên thẻ", () => dataAnswer(el));
        add("do", "project", "Trong dự án này", () => projectAnswer(el));

        // --- Sửa & mã ---
        add("edit", "where", "Muốn đổi thì sửa ở đâu", () => editAnswer(el, dm));
        add("edit", "remove", "Nếu xóa thẻ này thì sao", () => removeAnswer(el));
        add("edit", "code", "Xem mã", () => codeAnswer(el));
        return list;
    }

    return {
        questionsFor, ready, locate, describe, cssFor, jsRefs, search, buildContext,
        classifyQuestion, matchKnowledge, composeAspectsOffline,
        briefAnswer, explainRegions, offlineAnswer, projectMap, outline,
        currentPage, files: () => files, mode: () => sourceMode
    };
})();

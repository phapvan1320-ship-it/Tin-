// ===== AI CLIENT: gọi Gemini, TỰ ĐỔI MODEL / ĐỔI KEY khi gặp lỗi =====
// Cách hoạt động:
//   0. API key do người dùng nhập (nút 🔑 trong khung chat), lưu trong localStorage của họ.
//   1. Lấy danh sách model theo thứ tự ưu tiên (model người dùng chọn, rồi config.js), bỏ qua model đang "nghỉ" (cooldown).
//   2. Gọi thử. Thành công thì trả kết quả. Thất bại thì phân loại lỗi:
//        404 -> model không còn tồn tại        -> nghỉ 24 giờ
//        429 -> hết hạn mức                     -> nghỉ theo thời gian Google báo (hoặc 60 giây)
//        500/503/timeout -> model quá tải       -> nghỉ 30 giây
//        key sai / bị khóa                      -> bỏ key đó, thử key khác
//   3. Cả danh sách hỏng -> hỏi Google danh sách model hiện có (ListModels) và thử tiếp.
//   4. Trạng thái "nghỉ" lưu trong localStorage nên tải lại trang không phải thử lại model hỏng.
//   5. Trả lời theo kiểu STREAMING: chữ hiện dần ngay khi model viết, không đợi viết xong cả câu.
//   6. Xin model "suy nghĩ" ở mức thấp nhất (xem thinkingOptions) vì suy nghĩ sâu là nguyên nhân chính làm chậm.
window.AIClient = (function () {
    const cfg = window.BOT_CONFIG || {};
    const API = "https://generativelanguage.googleapis.com/v1beta";
    const STATE_KEY = "bot-ai-state-v2";
    const SEC = 1000, MIN = 60 * SEC, HOUR = 60 * MIN;

    const DEFAULT_MODELS = ["gemini-3.5-pro", "gemini-2.5-pro", "gemini-3.5-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite"];

    // ---------- Trạng thái lưu lại giữa các lần tải trang ----------
    let state = { cooldown: {}, badKeys: {}, discovered: null, lastGood: null, thinking: {} };
    try { Object.assign(state, JSON.parse(localStorage.getItem(STATE_KEY)) || {}); } catch (e) { }
    function saveState() { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) { } }

    // cooldown có 2 loại khóa: "model" (model đã chết, mọi key đều vậy) và "model#số_key" (hết hạn mức của riêng key đó)
    function setCooldown(id, ms, kind, reason) { state.cooldown[id] = { until: Date.now() + ms, kind, reason }; saveState(); }
    function cooling(id, force) {
        const c = state.cooldown[id];
        if (!c || c.until <= Date.now()) return false;
        return force ? c.kind === "dead" : true;     // force: chỉ tôn trọng model đã chết hẳn
    }

    // ---------- Key và model do NGƯỜI DÙNG nhập (lưu trong trình duyệt của họ, không nằm trong mã nguồn) ----------
    const USER_KEY = "bot-user-api-key", USER_MODEL = "bot-user-model";
    function lsGet(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
    function lsSet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { } }

    function getKeys() {
        const list = Array.isArray(cfg.GEMINI_API_KEYS) ? cfg.GEMINI_API_KEYS : [cfg.GEMINI_API_KEY];
        const keys = list.filter((k) => k && typeof k === "string" && !k.startsWith("YOUR_"));
        const mine = lsGet(USER_KEY);
        return mine ? [mine].concat(keys.filter((k) => k !== mine)) : keys;     // key của người dùng được dùng trước
    }
    function hasKey() { return getKeys().length > 0; }
    function hasUserKey() { return !!lsGet(USER_KEY); }
    function maskedKey() { const k = lsGet(USER_KEY); return k ? k.slice(0, 4) + "…" + k.slice(-4) : ""; }
    function getPreferredModel() { return lsGet(USER_MODEL); }
    function setPreferredModel(m) { lsSet(USER_MODEL, m || ""); }
    function clearKey() {
        lsSet(USER_KEY, ""); lsSet(USER_MODEL, "");
        state = { cooldown: {}, badKeys: {}, discovered: null, lastGood: null, thinking: {} }; saveState();
    }
    function keyUsable(i) { const until = state.badKeys[i]; return !until || until <= Date.now(); }

    // ---------- Phân loại lỗi ----------
    function parseRetryMs(err) {
        const detail = JSON.stringify(err.details || "");
        const m = /"retryDelay"\s*:\s*"([\d.]+)s"/.exec(detail) || /retry in ([\d.]+)s/i.exec(err.message || "");
        return m ? Math.ceil(parseFloat(m[1]) * 1000) + 2 * SEC : null;
    }

    function classify(status, data) {
        const err = (data && data.error) || {};
        const msg = String(err.message || "");
        const low = (msg + " " + JSON.stringify(err.details || "")).toLowerCase();
        if ((status === 400 && /api key not valid|api_key_invalid|api key expired/.test(low)) || status === 401 || status === 403) {
            return { kind: "key", wait: 6 * HOUR, reason: "key bị từ chối" };
        }
        if (status === 404) return { kind: "dead", wait: 24 * HOUR, reason: "model không tồn tại hoặc đã ngừng" };
        if (status === 429) {
            const daily = /perday|per day|daily/.test(low) || /limit:\s*0/.test(low);
            return { kind: "quota", wait: daily ? 6 * HOUR : (parseRetryMs(err) || MIN), reason: "hết hạn mức" };
        }
        if (status >= 500) return { kind: "busy", wait: 30 * SEC, reason: "quá tải" };
        if (status === 400) return { kind: "reject", wait: 10 * MIN, reason: "không nhận yêu cầu này" };
        return { kind: "other", wait: MIN, reason: "lỗi " + status };
    }

    // ---------- Mức "suy nghĩ" của model ----------
    // Model Gemini mới mặc định "suy nghĩ" trước khi viết câu trả lời; bước này có thể tốn hàng chục giây.
    // Hỏi đáp về mã nguồn không cần suy nghĩ sâu nên xin mức thấp nhất:
    //   Gemini 3 trở lên -> generationConfig.thinkingConfig.thinkingLevel ("minimal" hoặc "low")
    //   Gemini 2.5       -> thinkingConfig.thinkingBudget = 0 (tắt hẳn)
    // Mỗi đời model chỉ nhận đúng một kiểu tham số (gửi sai là lỗi 400), nên trả về DANH SÁCH để thử lần lượt:
    // model từ chối mức này thì thử mức kế, cuối cùng là không gửi gì (null). Mức nào chạy được sẽ được nhớ lại.
    function thinkingOptions(model, deep) {
        if (deep) return deepThinkingOptions(model);
        const opts = [];
        const m = /^gemini-(\d+)(?:\.(\d+))?-(flash-lite|flash|pro)/.exec(model);
        if (m) {
            const major = parseInt(m[1], 10), minor = m[2], tier = m[3];
            if (major >= 3) {
                if (major === 3 && tier !== "pro") opts.push({ thinkingLevel: "minimal" });   // bản Pro không có mức minimal
                opts.push({ thinkingLevel: "low" });
            } else if (major === 2 && minor === "5" && tier !== "pro") {
                opts.push({ thinkingBudget: 0 });
            }
        } else if (/^gemini-flash(-lite)?-latest$/.test(model)) {
            opts.push({ thinkingLevel: "minimal" }, { thinkingLevel: "low" });
        }
        opts.push(null);
        return opts;
    }

    // Chế độ "giải thích sâu": cho model suy nghĩ nhiều hơn (Gemini 3: medium, Gemini 2.5: có ngân sách token)
    function deepThinkingOptions(model) {
        const opts = [];
        const budget = cfg.DEEP_THINKING_BUDGET || 2048;
        const m = /^gemini-(\d+)(?:\.(\d+))?-(flash-lite|flash|pro)/.exec(model);
        if (m) {
            const major = parseInt(m[1], 10), minor = m[2], pro = m[3] === "pro";
            if (major >= 3) opts.push(pro ? { thinkingLevel: "high" } : { thinkingLevel: "medium" }, { thinkingLevel: "low" });
            else if (major === 2 && minor === "5") opts.push({ thinkingBudget: pro ? budget * 2 : budget });
        } else if (/^gemini-(flash|flash-lite|pro)-latest$/.test(model)) {
            opts.push(/pro/.test(model) ? { thinkingLevel: "high" } : { thinkingLevel: "medium" }, { thinkingLevel: "low" });
        }
        opts.push(null);
        return opts;
    }

    // ---------- 1 lần gọi API (streaming) ----------
    // onText(textSoFar) được gọi mỗi khi có thêm chữ. Hai mốc chờ:
    //   REQUEST_TIMEOUT_MS: chờ chữ ĐẦU TIÊN (mặc định 20 giây). IDLE: khoảng lặng tối đa giữa hai đoạn chữ.
    async function callOnce(model, key, body, onText, deep) {
        const FIRST = (deep && cfg.DEEP_TIMEOUT_MS) || cfg.REQUEST_TIMEOUT_MS || 20 * SEC;
        const IDLE = 20 * SEC;
        const ctrl = new AbortController();
        let timer = null, timedOut = false;
        const arm = (ms) => { clearTimeout(timer); timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, ms); };

        let text = "", finish = null, blockReason = null, streamError = null, failure = null;

        // Một "gói" dữ liệu của stream là một đoạn JSON GenerateContentResponse
        function handle(obj) {
            if (obj.error) { streamError = obj; return; }
            if (obj.promptFeedback && obj.promptFeedback.blockReason) blockReason = obj.promptFeedback.blockReason;
            const cand = obj.candidates && obj.candidates[0];
            if (!cand) return;
            if (cand.finishReason) finish = cand.finishReason;
            const add = ((cand.content && cand.content.parts) || []).filter((p) => p.text && !p.thought).map((p) => p.text).join("");
            if (add) { text += add; if (onText) { try { onText(text); } catch (e) { } } }
        }

        // Định dạng SSE: các sự kiện cách nhau một dòng trống, mỗi dòng dữ liệu bắt đầu bằng "data:"
        let buffer = "";
        function feed(chunk, last) {
            buffer = (buffer + chunk).replace(/\r\n/g, "\n");
            const events = buffer.split("\n\n");
            buffer = last ? "" : events.pop();
            events.forEach((ev) => {
                const data = ev.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("\n");
                if (!data || data === "[DONE]") return;
                try { handle(JSON.parse(data)); } catch (e) { }
            });
        }

        arm(FIRST);
        try {
            const res = await fetch(`${API}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
                signal: ctrl.signal
            });
            if (!res.ok) {
                let data = null;
                try { data = await res.json(); } catch (e) { }
                return Object.assign(classify(res.status, data), { ok: false, message: (data && data.error && data.error.message) || ("HTTP " + res.status) });
            }
            if (res.body && res.body.getReader) {
                const reader = res.body.getReader();
                const decoder = new TextDecoder();
                for (; ;) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    feed(decoder.decode(value, { stream: true }), false);
                    arm(IDLE);
                }
                feed(decoder.decode(), true);
            } else {
                feed(await res.text(), true);       // trình duyệt không hỗ trợ đọc stream: đọc một lượt
            }
        } catch (e) {
            failure = timedOut
                ? { kind: "busy", wait: 3 * MIN, reason: "không phản hồi kịp", message: "timeout" }
                : { kind: "network", wait: 15 * SEC, reason: "lỗi mạng", message: String(e && e.message) };
        } finally { clearTimeout(timer); }

        // Đã có chữ rồi mới đứt giữa chừng: vẫn giữ phần đã nhận
        if (text && failure) return { ok: true, text: text + "\n\n(Kết nối bị ngắt giữa chừng nên câu trả lời có thể chưa đầy đủ.)" };
        if (failure) return Object.assign({ ok: false }, failure);

        if (streamError && !text) {
            const err = streamError.error || {};
            return Object.assign(classify(Number(err.code) || 500, streamError), { ok: false, message: err.message || "lỗi trong luồng" });
        }
        if (!text) {
            if (blockReason) return { ok: false, kind: "blocked", wait: 0, reason: "câu hỏi bị chặn (" + blockReason + ")", message: blockReason };
            if (finish === "SAFETY" || finish === "RECITATION" || finish === "PROHIBITED_CONTENT" || finish === "BLOCKLIST" || finish === "SPII") {
                return { ok: false, kind: "blocked", wait: 0, reason: "câu trả lời bị chặn (" + finish + ")", message: finish };
            }
            if (finish === "MAX_TOKENS") {
                return { ok: false, kind: "busy", wait: 30 * SEC, reason: "suy nghĩ hết hạn mức token", message: "finishReason=MAX_TOKENS" };
            }
            return { ok: false, kind: "busy", wait: 2 * MIN, reason: "trả về rỗng", message: "finishReason=" + finish };
        }
        if (finish === "MAX_TOKENS") text += "\n\n(Câu trả lời dài nên bị cắt bớt. Hãy hỏi cụ thể hơn để xem tiếp.)";
        return { ok: true, text };
    }

    // Gọi một model, tự hạ mức "suy nghĩ" nếu model báo không hỗ trợ mức đang xin
    async function callModel(model, key, baseBody, onText, deep) {
        const options = thinkingOptions(model, deep);
        const sk = deep ? model + "|deep" : model;          // nhớ mức suy nghĩ riêng cho chế độ sâu
        let first = state.thinking && state.thinking[sk];
        if (typeof first !== "number" || first >= options.length) first = 0;
        let last = null;
        for (let i = first; i < options.length; i++) {
            const body = Object.assign({}, baseBody, {
                generationConfig: Object.assign({}, baseBody.generationConfig, options[i] ? { thinkingConfig: options[i] } : {})
            });
            const r = await callOnce(model, key, body, onText, deep);
            if (r.ok) {
                if (!state.thinking) state.thinking = {};
                if (state.thinking[sk] !== i) { state.thinking[sk] = i; saveState(); }
                return r;
            }
            last = r;
            if (r.kind === "reject" && /thinking/i.test(r.message || "") && i < options.length - 1) continue;
            return r;
        }
        return last;
    }

    // ---------- Tự tìm model mới qua ListModels ----------
    function modelRank(id) {
        const m = /^gemini-(\d+(?:\.\d+)?)-(flash-lite|flash|pro)/.exec(id);
        if (m) {
            const tier = { pro: 0, flash: 300, "flash-lite": 600 }[m[2]];
            return tier + (100 - parseFloat(m[1]) * 10);       // thấp hơn = ưu tiên hơn (Pro mạnh nhất đứng đầu)
        }
        if (id === "gemini-pro-latest") return 200;
        if (id === "gemini-flash-latest") return 500;
        if (id === "gemini-flash-lite-latest") return 800;
        return id.endsWith("-latest") ? 1000 : -1;
    }

    function fetchWithTimeout(url, options, timeoutMs) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeoutMs);
        return fetch(url, Object.assign({}, options || {}, { signal: ctrl.signal }))
            .finally(() => clearTimeout(timer));
    }

    async function discover(key, force) {
        if (!force && state.discovered && Date.now() - state.discovered.at < 12 * HOUR) return state.discovered.models;
        try {
            const res = await fetchWithTimeout(`${API}/models?pageSize=200&key=${encodeURIComponent(key)}`, null, 8 * SEC);
            if (!res.ok) return [];
            const data = await res.json();
            const bad = /tts|image|live|audio|embed|robotics|omni|computer|native|research|learnlm|gemma|exp|preview-\d/;
            const models = (data.models || [])
                .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
                .map((m) => String(m.name).replace(/^models\//, ""))
                .filter((id) => /^gemini-/.test(id) && !bad.test(id) && modelRank(id) >= 0)
                .sort((a, b) => modelRank(a) - modelRank(b));
            state.discovered = { at: Date.now(), models };
            saveState();
            return models;
        } catch (e) { return []; }
    }

    // Kiểm tra key người dùng vừa nhập: hỏi Google danh sách model key đó dùng được.
    // Trả về { ok, models } hoặc { ok:false, error }. Key đúng thì được lưu lại và dùng từ giờ về sau.
    async function setKey(key) {
        key = String(key || "").trim();
        if (!key) return { ok: false, error: "Chưa nhập key." };
        if (/\s/.test(key)) return { ok: false, error: "Key không được có dấu cách." };
        let res;
        try { res = await fetchWithTimeout(`${API}/models?pageSize=200&key=${encodeURIComponent(key)}`, null, 10 * SEC); }
        catch (e) { return { ok: false, error: "Không kết nối được tới Google. Kiểm tra mạng rồi thử lại." }; }
        if (res.status === 400 || res.status === 401 || res.status === 403) {
            return { ok: false, error: "Key không đúng, đã hết hạn hoặc bị khóa. Hãy tạo key mới ở aistudio.google.com/apikey." };
        }
        if (!res.ok) return { ok: false, error: "Google trả lỗi " + res.status + ", hãy thử lại sau." };
        lsSet(USER_KEY, key);
        state = { cooldown: {}, badKeys: {}, discovered: null, lastGood: null, thinking: {} }; saveState();   // key mới: xóa trạng thái "nghỉ" của key cũ
        return { ok: true, models: await discover(key, true) };
    }

    // Danh sách model key hiện tại dùng được (để người dùng chọn)
    async function listModels() {
        const key = getKeys()[0];
        return key ? discover(key, false) : [];
    }

    // ---------- Hàm chính ----------
    // opts: { system, history: [{role:"user"|"model", text}], prompt, deep (true = suy nghĩ sâu, trả lời dài), onStatus(text), onText(textSoFar) }
    // Trả về { ok, text, model, attempts } hoặc { ok:false, error, attempts }
    async function generateImpl(opts, run) {
        const keys = getKeys();
        const say = opts.onStatus || function () { };
        if (!keys.length) return { ok: false, needKey: true, error: "Bạn chưa nhập API key. Bấm nút 🔑 ở đầu khung chat để nhập key Gemini của bạn (miễn phí tại aistudio.google.com/apikey).", attempts: [] };
        if (typeof navigator !== "undefined" && navigator.onLine === false) {
            return { ok: false, error: "Máy đang mất kết nối mạng.", attempts: [] };
        }

        const body = {
            systemInstruction: { parts: [{ text: opts.system }] },
            contents: (opts.history || []).map((h) => ({ role: h.role, parts: [{ text: h.text }] }))
                .concat([{ role: "user", parts: [{ text: opts.prompt }] }]),
            generationConfig: { maxOutputTokens: (opts.deep && cfg.DEEP_MAX_OUTPUT_TOKENS) || cfg.MAX_OUTPUT_TOKENS || 1024 }
        };

        const attempts = [];                       // ghi lại từng lần thử để báo lỗi dễ hiểu
        const tried = new Set();
        const TOTAL_BUDGET = cfg.TOTAL_TIMEOUT_MS || 55 * SEC;
        let blockedMessage = null;
        let timeouts = 0;

        async function runPass(models, force) {
            for (const model of models) {
                if (Date.now() - run.start >= TOTAL_BUDGET || timeouts >= 2) return null;
                if (cooling(model, force)) { run.attempts.push({ model, skipped: skipReason(model) }); continue; }
                for (let ki = 0; ki < keys.length; ki++) {
                    if (Date.now() - run.start >= TOTAL_BUDGET || timeouts >= 2) return null;
                    const id = model + "#" + ki;
                    if (!keyUsable(ki) || cooling(id, force)) { if (keyUsable(ki)) run.attempts.push({ model, skipped: skipReason(id) }); continue; }
                    tried.add(model + "|" + ki);
                    say("Đang hỏi " + model + (keys.length > 1 ? " (key " + (ki + 1) + ")" : "") + "...");
                    const t0 = Date.now();
                    let firstMs = null;
                    const r = await callModel(model, keys[ki], body, (txt) => {
                        if (firstMs === null) firstMs = Date.now() - t0;       // chữ đầu tiên xuất hiện sau bao lâu
                        if (opts.onText) opts.onText(txt);
                    }, !!opts.deep);
                    const used = thinkingOptions(model, !!opts.deep)[(state.thinking && state.thinking[opts.deep ? model + "|deep" : model]) || 0];
                    run.attempts.push({ model, ms: Date.now() - t0, firstMs, ok: r.ok, reason: r.ok ? "" : (r.reason || r.kind), detail: r.ok ? "" : String(r.message || "").slice(0, 100), thinking: used ? JSON.stringify(used) : "không gửi" });
                    if (r.ok) {
                        state[opts.deep ? "lastGoodDeep" : "lastGood"] = model; saveState();
                        return { ok: true, text: r.text, model, attempts };
                    }
                    attempts.push({ model, kind: r.kind, reason: r.reason, message: r.message });
                    if (r.message === "timeout") timeouts++;
                    if (r.kind === "blocked") { blockedMessage = r.reason; return { ok: false, error: r.reason, attempts }; }
                    if (r.kind === "key") { state.badKeys[ki] = Date.now() + r.wait; saveState(); say("Key " + (ki + 1) + " bị từ chối, thử key khác..."); continue; }
                    if (r.kind === "dead") { setCooldown(model, r.wait, "dead", r.reason); say(model + " " + r.reason + ", chuyển model khác..."); break; }
                    setCooldown(id, r.wait, r.kind, r.reason);
                    if (r.kind === "network") return null;          // mạng hỏng thì đổi model cũng vô ích
                    say(model + " " + r.reason + ", chuyển model khác...");
                }
            }
            return null;
        }

        let configured = (cfg.MODELS && cfg.MODELS.length ? cfg.MODELS : DEFAULT_MODELS).slice();
        // Lọc trước theo danh sách model thật mà key đang có (tránh tốn thời gian gọi thử các model 404 ở câu đầu)
        if (cfg.AUTO_DISCOVER_MODELS !== false) {
            const firstKey = keys.find((_, i) => keyUsable(i));
            if (firstKey) {
                const avail = (await discover(firstKey, false)).slice().sort((a, b) => modelRank(a) - modelRank(b));
                if (avail.length) {
                    const known = configured.filter((m) => avail.includes(m));
                    configured = known.concat(avail.filter((m) => !known.includes(m)));
                }
            }
        }
        // Model do người dùng chọn thì thử trước tiên (hỏng thì vẫn tự chuyển sang các model còn lại)
        const preferred = getPreferredModel();
        if (preferred) configured = [preferred].concat(configured.filter((m) => m !== preferred));
        // Model vừa trả lời thành công lần trước thì thử trước: khỏi mất thời gian gõ cửa các model hỏng hoặc chưa có
        if (!preferred && state.lastGood && configured.includes(state.lastGood) && !cooling(state.lastGood, false)) {
            configured = [state.lastGood].concat(configured.filter((m) => m !== state.lastGood));
        }

        // Lượt 1: theo danh sách model thật khả dụng, bỏ qua model đang nghỉ
        let result = await runPass(configured, false);
        if (result) return result;

        // Lượt 2: làm mới danh sách từ Google phòng trường hợp cache đã cũ
        if (cfg.AUTO_DISCOVER_MODELS !== false && !blockedMessage && timeouts < 2 && Date.now() - run.start < TOTAL_BUDGET) {
            const firstKey = keys.find((_, i) => keyUsable(i));
            if (firstKey) {
                say("Đang tìm model khác còn hoạt động...");
                const found = (await discover(firstKey, true)).filter((m) => !configured.includes(m)).slice(0, 6);
                if (found.length) { result = await runPass(found, false); if (result) return result; }
            }
        }

        // Lượt 3: nếu các model cấu hình đều chưa được thử vì đang "nghỉ", thử lại bất chấp (thời gian nghỉ chỉ là ước đoán)
        const configuredTried = configured.some((m) => keys.some((_, ki) => tried.has(m + "|" + ki)));
        if (!configuredTried && !blockedMessage && timeouts < 2 && Date.now() - run.start < TOTAL_BUDGET) {
            result = await runPass(configured, true);
            if (result) return result;
        }

        return { ok: false, needKey: attempts.length > 0 && attempts.every((a) => a.kind === "key"), error: explainFailure(attempts, keys), attempts };
    }

    function skipReason(id) {
        const c = state.cooldown[id];
        return c && c.until > Date.now() ? c.reason + " (còn nghỉ " + Math.ceil((c.until - Date.now()) / SEC) + " giây)" : "đang nghỉ";
    }

    // Lần gọi gần nhất được ghi lại từng bước để lệnh /speed cho biết chậm ở đâu
    let lastRun = null;
    async function generate(opts) {
        const run = { start: Date.now(), total: 0, attempts: [] };
        lastRun = run;
        try { return await generateImpl(opts, run); } finally { run.total = Date.now() - run.start; }
    }

    function explainFailure(attempts, keys) {
        if (!attempts.length) return "Không có model nào khả dụng lúc này.";
        const allKey = attempts.every((a) => a.kind === "key");
        if (allKey) return "API key bị từ chối (sai, hết hạn hoặc bị khóa). Hãy tạo key mới ở aistudio.google.com/apikey rồi nhập lại bằng nút 🔑 ở đầu khung chat.";
        if (attempts.every((a) => a.kind === "network")) return "Không kết nối được tới Gemini. Kiểm tra mạng.";
        const waits = Object.values(state.cooldown).filter((c) => c.until > Date.now() && c.kind !== "dead").map((c) => c.until - Date.now());
        const soon = waits.length ? Math.ceil(Math.min.apply(null, waits) / SEC) : null;
        return "Tất cả model đều đang hết hạn mức hoặc quá tải" + (soon ? " (thử lại sau khoảng " + soon + " giây)" : "") + ".";
    }

    // ---------- Thông tin cho giao diện ----------
    function status() {
        const base = (cfg.MODELS && cfg.MODELS.length ? cfg.MODELS : DEFAULT_MODELS);
        const avail = state.discovered && Array.isArray(state.discovered.models) ? state.discovered.models : null;
        const all = avail && avail.length
            ? base.filter((m) => avail.includes(m)).concat(avail.filter((m) => !base.includes(m)).sort((a, b) => modelRank(a) - modelRank(b)))
            : base;
        return all.map((model) => {
            let c = state.cooldown[model];
            if (!c || c.until <= Date.now()) {
                const k = Object.keys(state.cooldown).find((id) => id.startsWith(model + "#") && state.cooldown[id].until > Date.now());
                c = k ? state.cooldown[k] : null;
            }
            const active = c && c.until > Date.now();
            return {
                model,
                ok: !active,
                reason: active ? c.reason : "",
                kind: active ? c.kind : "",
                seconds: active ? Math.ceil((c.until - Date.now()) / SEC) : 0,
                last: state.lastGood === model
            };
        });
    }

    function reset() { state = { cooldown: {}, badKeys: {}, discovered: null, lastGood: null, thinking: {} }; saveState(); }

    return { generate, status, reset, hasKey, hasUserKey, maskedKey, setKey, clearKey, listModels, getPreferredModel, setPreferredModel, lastModel: () => state.lastGood, lastRun: () => lastRun };
})();

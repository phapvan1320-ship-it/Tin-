// ===== SHARED HELPERS (storage, number format, toast, share) =====
window.SiteUtils = (function () {
    // Safe localStorage wrappers (storage can be blocked or full)
    function load(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (e) { return fallback; }
    }

    function save(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    }

    const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
    const formatCount = (n) => (n < 1000 ? String(n) : compact.format(n));

    // Short message at the bottom of the screen
    let toastTimer = null;
    function toast(message) {
        let el = document.querySelector(".toast");
        if (!el) {
            el = document.createElement("div");
            el.className = "toast";
            el.setAttribute("role", "status");
            document.body.appendChild(el);
        }
        el.textContent = message;
        el.classList.add("is-visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2200);
    }

    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (e) {
            const area = document.createElement("textarea");
            area.value = text;
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            let ok = false;
            try { ok = document.execCommand("copy"); } catch (err) {}
            area.remove();
            return ok;
        }
    }

    // Share a link: native share sheet when available, otherwise copy the link.
    // Returns "shared", "copied" or "cancelled".
    async function shareLink(title, url) {
        if (navigator.share) {
            try {
                await navigator.share({ title, url });
                return "shared";
            } catch (e) {
                if (e && e.name === "AbortError") return "cancelled";
            }
        }
        const ok = await copyText(url);
        toast(ok ? "Đã sao chép liên kết" : "Không sao chép được: " + url);
        return ok ? "copied" : "cancelled";
    }

    function timeAgo(timestamp) {
        const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
        if (seconds < 60) return "Vừa xong";
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return minutes + " phút trước";
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return hours + " giờ trước";
        return Math.floor(hours / 24) + " ngày trước";
    }

    return { load, save, formatCount, toast, copyText, shareLink, timeAgo };
})();

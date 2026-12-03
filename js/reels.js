// ===== REELS: TikTok-style vertical feed =====
// One video per screen. Only the visible reel has a live YouTube iframe; the others show a poster.
(function () {
    const feed = document.getElementById("reel-feed");
    if (!feed) return;
    const U = window.SiteUtils;
    const LIKES_KEY = "reel-likes";
    const SHARES_KEY = "reel-shares";
    const ACTIVATE_DELAY = 150;   // ms to wait so fast scrolling does not load every reel it passes

    const slides = [...feed.querySelectorAll(".reel-slide")];
    const likes = U.load(LIKES_KEY, {});
    const shares = U.load(SHARES_KEY, {});
    let muted = true;             // browsers only autoplay muted video until the user interacts
    let active = null;
    let activateTimer = null;

    // ---------- YouTube iframe helpers ----------
    function sendCommand(iframe, func) {
        if (!iframe || !iframe.contentWindow) return;
        iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
    }

    function loadVideo(slide) {
        if (slide.querySelector(".reel-video")) return;
        const id = slide.dataset.videoId;
        const iframe = document.createElement("iframe");
        iframe.className = "reel-video";
        iframe.title = slide.getAttribute("aria-label") || "Reel";
        iframe.allow = "autoplay; encrypted-media; picture-in-picture; web-share";
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        const originParam = /^https?:$/.test(location.protocol) && location.origin && location.origin !== "null"
            ? `&origin=${encodeURIComponent(location.origin)}` : "";
        iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=${muted ? 1 : 0}` +
            `&controls=0&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=${id}&enablejsapi=1${originParam}`;
        iframe.addEventListener("load", () => {
            slide.querySelector(".reel-poster").hidden = true;
            if (muted) slide.querySelector(".reel-frame").classList.remove("is-paused");
            // Ask the player to report play/pause changes
            if (iframe.contentWindow) {
                iframe.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*");
            }
        });
        slide.querySelector(".reel-frame").insertBefore(iframe, slide.querySelector(".reel-shield"));
    }

    function unloadVideo(slide) {
        const iframe = slide.querySelector(".reel-video");
        if (iframe) iframe.remove();
        slide.querySelector(".reel-poster").hidden = false;
        slide.querySelector(".reel-frame").classList.add("is-paused");
    }

    function activate(slide) {
        if (active === slide) return;
        if (active) unloadVideo(active);
        active = slide;
        loadVideo(slide);
    }

    // Track which reel is mostly on screen
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                clearTimeout(activateTimer);
                activateTimer = setTimeout(() => activate(entry.target), ACTIVATE_DELAY);
            }
        });
    }, { root: feed, threshold: 0.6 });
    slides.forEach((slide) => observer.observe(slide));

    // Play/pause state reported by the player
    window.addEventListener("message", (e) => {
        let host = "";
        try { host = new URL(e.origin).hostname; } catch (err) { return; }
        if (!/(^|\.)youtube\.com$/.test(host)) return;
        let data;
        try { data = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch (err) { return; }
        const state = data.event === "onStateChange" ? data.info : data.info && data.info.playerState;
        if (state === undefined) return;
        const slide = slides.find((s) => {
            const iframe = s.querySelector(".reel-video");
            return iframe && iframe.contentWindow === e.source;
        });
        if (slide && (state === 1 || state === 2 || state === -1 || state === 5)) {
            slide.querySelector(".reel-frame").classList.toggle("is-paused", state !== 1);
        }
    });

    // ---------- Per-reel controls ----------
    function refreshCounts(slide) {
        const id = slide.dataset.videoId;
        const like = slide.querySelector(".reel-like");
        like.setAttribute("aria-pressed", String(Boolean(likes[id])));
        like.classList.toggle("is-liked", Boolean(likes[id]));
        like.querySelector(".reel-action-count").textContent = U.formatCount(likes[id] ? 1 : 0);
        slide.querySelector(".reel-share .reel-action-count").textContent = U.formatCount(shares[id] || 0);
    }

    function updateSoundButtons() {
        document.querySelectorAll(".reel-sound").forEach((b) => {
            b.querySelector(".reel-action-icon").textContent = muted ? "🔇" : "🔊";
            b.setAttribute("aria-pressed", String(!muted));
            b.title = muted ? "Bật tiếng" : "Tắt tiếng";
        });
    }

    function goTo(index) {
        const target = slides[Math.min(Math.max(index, 0), slides.length - 1)];
        target.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function currentIndex() {
        return active ? slides.indexOf(active) : 0;
    }

    slides.forEach((slide, i) => {
        const id = slide.dataset.videoId;
        refreshCounts(slide);

        // Tap on the video: play/pause (or jump to this reel if it is not the active one)
        slide.querySelector(".reel-shield").addEventListener("click", () => {
            if (active !== slide) { goTo(i); return; }
            const frame = slide.querySelector(".reel-frame");
            const iframe = slide.querySelector(".reel-video");
            const paused = frame.classList.toggle("is-paused");
            sendCommand(iframe, paused ? "pauseVideo" : "playVideo");
        });

        slide.querySelector(".reel-like").addEventListener("click", () => {
            if (likes[id]) delete likes[id]; else likes[id] = true;
            U.save(LIKES_KEY, likes);
            refreshCounts(slide);
        });

        slide.querySelector(".reel-share").addEventListener("click", async () => {
            const result = await U.shareLink("Reel " + (i + 1), "https://youtu.be/" + id);
            if (result === "cancelled") return;
            shares[id] = (shares[id] || 0) + 1;
            U.save(SHARES_KEY, shares);
            refreshCounts(slide);
        });

        slide.querySelector(".reel-sound").addEventListener("click", () => {
            muted = !muted;
            sendCommand(active && active.querySelector(".reel-video"), muted ? "mute" : "unMute");
            updateSoundButtons();
        });

        slide.querySelector(".reel-prev").addEventListener("click", () => goTo(i - 1));
        slide.querySelector(".reel-next").addEventListener("click", () => goTo(i + 1));
    });
    updateSoundButtons();

    // Keyboard: arrows / J / K / Page keys move between reels
    document.addEventListener("keydown", (e) => {
        if (e.target.closest("input, textarea, select") || e.altKey || e.ctrlKey || e.metaKey) return;
        const next = ["ArrowDown", "PageDown", "j"].includes(e.key);
        const prev = ["ArrowUp", "PageUp", "k"].includes(e.key);
        if (!next && !prev) return;
        e.preventDefault();
        goTo(currentIndex() + (next ? 1 : -1));
    });
})();

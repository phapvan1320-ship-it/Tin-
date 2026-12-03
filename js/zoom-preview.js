// ===== ZOOM PREVIEW =====
// Chuột phải vào ảnh trong bảng tin → hiện overlay phóng to.
// Thả chuột phải (hoặc bấm nền tối / Esc) → đóng.
(function () {
    const MAX_W_RATIO = 0.82;
    const MAX_H_RATIO = 0.88;
    const SELECTOR = ".page-home table img.media";

    // ---- Tạo overlay ----
    const overlay = document.createElement("div");
    overlay.id = "zp-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
        <div id="zp-backdrop"></div>
        <div id="zp-box">
            <img id="zp-img" alt="">
        </div>`;
    document.body.appendChild(overlay);

    const backdrop = document.getElementById("zp-backdrop");
    const zpImg    = document.getElementById("zp-img");

    function show(src) {
        const vw = window.innerWidth  * MAX_W_RATIO;
        const vh = window.innerHeight * MAX_H_RATIO;
        zpImg.src = src;
        zpImg.style.maxWidth  = vw + "px";
        zpImg.style.maxHeight = vh + "px";
        overlay.classList.add("zp-visible");
        overlay.setAttribute("aria-hidden", "false");
    }

    function hide() {
        overlay.classList.remove("zp-visible");
        overlay.setAttribute("aria-hidden", "true");
    }

    // Chuột phải xuống → hiện
    document.addEventListener("mousedown", (e) => {
        if (e.button !== 2) return;
        const el = e.target.closest(SELECTOR);
        if (!el) return;

        e.preventDefault();   // chặn context menu

        if (el.src) show(el.src);
    });

    // Thả chuột phải → đóng
    document.addEventListener("mouseup", (e) => {
        if (e.button !== 2) return;
        hide();
    });

    // Chặn context menu xuất hiện trên ảnh trong bảng tin
    document.addEventListener("contextmenu", (e) => {
        if (e.target.closest(SELECTOR)) e.preventDefault();
    });

    // Bấm nền tối, mất focus cửa sổ hoặc nhấn Esc cũng đóng được
    backdrop.addEventListener("click", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
})();

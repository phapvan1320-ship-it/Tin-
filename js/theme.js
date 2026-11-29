// ===== TOOLBAR: theme, display size, fullscreen =====
// Builds the toolbar at the top-left of the sticky header (above the tab menu).
(function () {
    const THEME_KEY = "site-theme";
    const SIZE_KEY = "site-size";
    const DEFAULT_THEME = "light";
    const DEFAULT_SIZE = "md";
    const THEMES = [
        { id: "light", label: "Sáng" },
        { id: "soft", label: "Dịu" },
        { id: "dim", label: "Tối vừa" },
        { id: "dark", label: "Tối" },
    ];
    // Display sizes scale the whole page (everything uses rem): see html[data-size] in style.css
    const SIZES = [
        { id: "sm", text: "A", label: "Nhỏ (14px)" },
        { id: "md", text: "A", label: "Vừa (16px)" },
        { id: "lg", text: "A", label: "Lớn (18px)" },
        { id: "xl", text: "A", label: "Rất lớn (20px)" },
    ];

    function mark(selector, attr, value) {
        document.querySelectorAll(selector).forEach((btn) => {
            const selected = btn.dataset[attr] === value;
            btn.classList.toggle("is-selected", selected);
            btn.setAttribute("aria-pressed", String(selected));
        });
    }

    function applyTheme(id) {
        document.documentElement.setAttribute("data-theme", id);
        try { localStorage.setItem(THEME_KEY, id); } catch (e) {}
        mark(".theme-switch button", "themeId", id);
    }

    function applySize(id) {
        document.documentElement.setAttribute("data-size", id);
        try { localStorage.setItem(SIZE_KEY, id); } catch (e) {}
        mark(".size-switch button", "sizeId", id);
    }

    // Keep --header-height in sync so anchors and reels fit under the sticky header
    function syncHeaderHeight(header) {
        const update = () => document.documentElement.style.setProperty(
            "--header-height", header.offsetHeight + "px");
        update();
        if (window.ResizeObserver) new ResizeObserver(update).observe(header);
        else window.addEventListener("resize", update);
    }

    window.addEventListener("DOMContentLoaded", () => {
        const header = document.querySelector(".site-header");
        if (!header) return;

        const toolbar = document.createElement("div");
        toolbar.className = "site-toolbar";
        toolbar.innerHTML = `
            <div class="theme-switch" role="group" aria-label="Chọn giao diện">
                <span class="toolbar-label">Giao diện</span>
                ${THEMES.map((t) => `<button type="button" data-theme-id="${t.id}" title="${t.label}" aria-label="${t.label}"></button>`).join("")}
            </div>
            <div class="size-switch" role="group" aria-label="Cỡ hiển thị">
                <span class="toolbar-label">Cỡ</span>
                ${SIZES.map((s) => `<button type="button" data-size-id="${s.id}" title="${s.label}" aria-label="${s.label}">${s.text}</button>`).join("")}
                <button type="button" class="fullscreen-toggle" title="Toàn màn hình" aria-label="Toàn màn hình" hidden>⛶</button>
            </div>`;
        header.prepend(toolbar);

        toolbar.querySelectorAll(".theme-switch button").forEach((btn) =>
            btn.addEventListener("click", () => applyTheme(btn.dataset.themeId)));
        toolbar.querySelectorAll(".size-switch button[data-size-id]").forEach((btn) =>
            btn.addEventListener("click", () => applySize(btn.dataset.sizeId)));

        // Fullscreen (hidden where the browser does not support it, e.g. iPhone Safari)
        const fsButton = toolbar.querySelector(".fullscreen-toggle");
        const root = document.documentElement;
        if (root.requestFullscreen) {
            fsButton.hidden = false;
            fsButton.addEventListener("click", () => {
                if (document.fullscreenElement) document.exitFullscreen();
                else root.requestFullscreen().catch(() => {});
            });
            document.addEventListener("fullscreenchange", () => {
                const on = Boolean(document.fullscreenElement);
                fsButton.classList.toggle("is-selected", on);
                fsButton.setAttribute("aria-pressed", String(on));
                fsButton.title = on ? "Thoát toàn màn hình" : "Toàn màn hình";
            });
        }

        applyTheme(root.getAttribute("data-theme") || DEFAULT_THEME);
        applySize(root.getAttribute("data-size") || DEFAULT_SIZE);
        syncHeaderHeight(header);
    });
})();

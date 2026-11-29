// ===== ĐÓNG GÓI MÃ NGUỒN CHO TRỢ LÝ AI =====
// Khi mở trang bằng cách bấm đúp file (địa chỉ file:///...), trình duyệt CẤM trang tự đọc file khác,
// nên trợ lý không đọc được mã nguồn. File js/source-bundle.js giải quyết việc đó: nó chứa sẵn nội dung
// mọi file của dự án. Khi chạy bằng Live Server / máy chủ web thì trợ lý tự đọc file thật, không cần bundle.
//
// CÁCH DÙNG (chạy lại mỗi khi sửa code, trước buổi thuyết trình):
//     node tools/build-source-bundle.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const files = [];
fs.readdirSync(root).filter((f) => f.endsWith(".html")).sort().forEach((f) => files.push(f));
["css", "js"].forEach((dir) => {
    const full = path.join(root, dir);
    if (!fs.existsSync(full)) return;
    fs.readdirSync(full).sort().forEach((f) => {
        if (/\.(css|js)$/.test(f) && f !== "source-bundle.js") files.push(dir + "/" + f);
    });
});

const bundle = { builtAt: new Date().toISOString(), files: {} };
files.forEach((f) => {
    let text = fs.readFileSync(path.join(root, f), "utf8");
    // Không đưa API key vào bundle
    text = text.replace(/AIza[0-9A-Za-z_\-]{20,}|AQ\.[0-9A-Za-z_\-]{20,}/g, "(đã ẩn)");
    bundle.files[f] = text;
});

const out = "// File sinh tự động bởi tools/build-source-bundle.js, đừng sửa tay.\n" +
    "window.BOT_SOURCE = " + JSON.stringify(bundle) + ";\n";
fs.writeFileSync(path.join(root, "js", "source-bundle.js"), out, "utf8");
console.log("Đã đóng gói " + files.length + " file -> js/source-bundle.js (" + Math.round(out.length / 1024) + " KB)");

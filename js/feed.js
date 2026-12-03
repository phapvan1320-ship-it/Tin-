// ===== HOME FEED: like, comment + reply, share (saved in this browser only) =====
(function () {
    const U = window.SiteUtils;
    const KEYS = { likes: "post-likes", comments: "post-comments", shares: "post-shares", author: "comment-author" };
    const COLLAPSED_COMMENTS = 3;

    const likes = U.load(KEYS.likes, {});         // { postId: true }
    const comments = U.load(KEYS.comments, {});   // { postId: [{ id, parentId, name, text, time }] }
    const shares = U.load(KEYS.shares, {});       // { postId: number of shares made here }

    document.querySelectorAll(".post-footer").forEach(setupPost);

    function setupPost(footer) {
        const postId = footer.dataset.postId;
        const baseLikes = Number(footer.dataset.likes) || 0;
        const baseShares = Number(footer.dataset.shares) || 0;

        const likeButton = footer.querySelector(".action-like");
        const commentButton = footer.querySelector(".action-comment");
        const shareButton = footer.querySelector(".action-share");
        const section = footer.querySelector(".comment-section");
        const list = footer.querySelector(".comment-list");
        const form = footer.querySelector(".comment-form");
        const nameInput = footer.querySelector(".comment-name");
        const textInput = footer.querySelector(".comment-input");
        const moreButton = footer.querySelector(".comment-more");
        const banner = footer.querySelector(".reply-banner");
        const bannerName = footer.querySelector(".reply-name");

        let replyTo = null;   // { id (top-level comment id), name } while writing a reply

        nameInput.value = U.load(KEYS.author, "");

        // Comments written in the HTML: give each one an id and a Reply button
        [...list.children].forEach((li, i) => decorate(li, postId + "-s" + i, false));

        // Comments the user wrote earlier: top-level first, then replies under their parent
        const saved = comments[postId] || [];
        const hasStaticParent = (id) => [...list.children].some((li) => li.dataset.commentId === id);
        const topLevel = saved.filter((c) => !c.parentId || (!saved.some((p) => p.id === c.parentId) && !hasStaticParent(c.parentId)));
        topLevel.forEach((c) => list.appendChild(buildComment(c)));
        saved.filter((c) => !topLevel.includes(c)).forEach((c) => {
            const parentItem = [...list.children].find((li) => li.dataset.commentId === c.parentId);
            const parent = parentItem && parentItem.querySelector(":scope > .reply-list");
            if (parent) parent.appendChild(buildComment(c));
        });

        function refresh() {
            const liked = Boolean(likes[postId]);
            likeButton.setAttribute("aria-pressed", String(liked));
            likeButton.classList.toggle("is-liked", liked);
            likeButton.querySelector(".action-count").textContent = U.formatCount(baseLikes + (liked ? 1 : 0));

            commentButton.querySelector(".action-count").textContent =
                U.formatCount(list.querySelectorAll(".comment-item").length);
            shareButton.querySelector(".action-count").textContent = U.formatCount(baseShares + (shares[postId] || 0));

            const hidden = list.classList.contains("is-collapsed") ? Math.max(0, list.children.length - COLLAPSED_COMMENTS) : 0;
            moreButton.hidden = hidden === 0;
            moreButton.textContent = `Xem thêm ${hidden} bình luận`;
        }

        // Long lists start collapsed; "Xem thêm" opens them
        if (list.children.length > COLLAPSED_COMMENTS) list.classList.add("is-collapsed");
        moreButton.addEventListener("click", () => { list.classList.remove("is-collapsed"); refresh(); });

        function setReplyTarget(target) {
            replyTo = target;
            banner.hidden = !target;
            if (target) {
                bannerName.textContent = target.name;
                textInput.placeholder = "Viết trả lời...";
                textInput.focus();
            } else {
                textInput.placeholder = "Viết bình luận...";
            }
        }
        footer.querySelector(".reply-cancel").addEventListener("click", () => setReplyTarget(null));

        likeButton.addEventListener("click", () => {
            if (likes[postId]) delete likes[postId]; else likes[postId] = true;
            U.save(KEYS.likes, likes);
            refresh();
        });

        commentButton.addEventListener("click", () => {
            const open = section.hidden;
            section.hidden = !open;
            commentButton.setAttribute("aria-expanded", String(open));
            if (open) textInput.focus();
        });

        shareButton.addEventListener("click", async () => {
            const url = location.href.split("#")[0] + "#" + postId;
            const result = await U.shareLink(document.title, url);
            if (result === "cancelled") return;
            shares[postId] = (shares[postId] || 0) + 1;
            U.save(KEYS.shares, shares);
            refresh();
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const text = textInput.value.trim();
            if (!text) return;
            const name = nameInput.value.trim() || "Bạn";
            U.save(KEYS.author, nameInput.value.trim());

            const comment = {
                id: Date.now() + "-" + Math.random().toString(36).slice(2, 6),
                parentId: replyTo ? replyTo.id : null,
                name, text, time: Date.now(),
            };
            (comments[postId] = comments[postId] || []).push(comment);
            U.save(KEYS.comments, comments);

            const item = buildComment(comment);
            if (replyTo) {
                const parent = list.querySelector(`[data-comment-id="${replyTo.id}"] > .reply-list`);
                (parent || list).appendChild(item);
            } else {
                list.classList.remove("is-collapsed");
                list.appendChild(item);
            }
            textInput.value = "";
            setReplyTarget(null);
            refresh();
        });

        // Reply / delete buttons (event delegation)
        list.addEventListener("click", (e) => {
            const item = e.target.closest(".comment-item");
            if (!item) return;

            if (e.target.closest(".comment-reply")) {
                // Replies to a reply stay under the same top-level comment
                const root = item.parentElement.closest(".comment-item") || item;
                const authorEl = item.querySelector(".comment-author");
                const name = authorEl ? authorEl.textContent.replace(/:\s*$/, "") : "Ẩn danh";
                setReplyTarget({ id: root.dataset.commentId, name });
                if (root !== item) textInput.value = "@" + name + " ";
                return;
            }

            if (e.target.closest(".comment-delete")) {
                const id = item.dataset.commentId;
                // Delete the comment and every reply under it
                comments[postId] = (comments[postId] || []).filter((c) => c.id !== id && c.parentId !== id);
                U.save(KEYS.comments, comments);
                item.remove();
                if (replyTo && replyTo.id === id) setReplyTarget(null);
                refresh();
            }
        });

        refresh();
    }

    // Add id, author class, Reply (and Delete for own comments) and a reply list to a comment <li>
    function decorate(li, id, own) {
        li.dataset.commentId = id;
        const author = li.querySelector("b");
        if (author) author.classList.add("comment-author");

        const actions = document.createElement("span");
        actions.className = "comment-actions";
        const reply = document.createElement("button");
        reply.type = "button";
        reply.className = "comment-reply";
        reply.textContent = "Trả lời";
        actions.appendChild(reply);
        if (own) {
            const del = document.createElement("button");
            del.type = "button";
            del.className = "comment-delete";
            del.title = "Xóa bình luận";
            del.setAttribute("aria-label", "Xóa bình luận");
            del.textContent = "✕";
            actions.appendChild(del);
        }
        li.appendChild(actions);

        const replies = document.createElement("ul");
        replies.className = "reply-list";
        li.appendChild(replies);
    }

    function buildComment(c) {
        const li = document.createElement("li");
        li.className = "comment-item is-own";

        const author = document.createElement("b");
        author.textContent = c.name;
        const colon = document.createTextNode(": ");
        const text = document.createElement("span");
        text.className = "comment-text";
        text.textContent = c.text;
        const time = document.createElement("small");
        time.className = "comment-time";
        time.textContent = " · " + U.timeAgo(c.time);

        li.append(author, colon, text, time);
        decorate(li, c.id, true);
        return li;
    }

    // Opened from a shared link (#post-3): scroll to that post after layout & images settle
    if (location.hash.startsWith("#post-")) {
        const scrollTarget = () => {
            const target = document.getElementById(location.hash.slice(1));
            if (target) target.scrollIntoView();
        };
        if (document.readyState === "complete") scrollTarget();
        else window.addEventListener("load", scrollTarget, { once: true });
    }
})();

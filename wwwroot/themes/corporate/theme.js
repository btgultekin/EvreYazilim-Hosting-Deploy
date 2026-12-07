/* Evre Yazılım — Tema 2 (Kurumsal). Bağımlılık yok (jQuery/Bootstrap gerekmez). */
(() => {
    "use strict";

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
    const desktopNav = window.matchMedia("(min-width: 1100px)");

    /* ---------- Header gölgesi & yukarı çık ---------- */
    const header = $("#siteHeader");
    const topButton = $("#scrollTopButton");
    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            const y = window.scrollY;
            header?.classList.toggle("is-scrolled", y > 8);
            if (topButton) topButton.hidden = y < 600;
            ticking = false;
        });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    topButton?.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        $("#main")?.focus({ preventScroll: true });
    });

    /* ---------- Mobil menü ---------- */
    const nav = $("#mainNav");
    const navOpenButton = $("[data-nav-open]");
    const backdrop = $(".nav-backdrop");
    const setNav = (open) => {
        if (!nav) return;
        nav.classList.toggle("is-open", open);
        document.body.classList.toggle("nav-open", open);
        if (backdrop) backdrop.hidden = !open;
        navOpenButton?.setAttribute("aria-expanded", String(open));
        if (open) {
            $(".nav-link", nav)?.focus();
        } else if (nav.contains(document.activeElement)) {
            navOpenButton?.focus();
        }
    };
    navOpenButton?.addEventListener("click", () => setNav(true));
    $$("[data-nav-close]").forEach((el) => el.addEventListener("click", () => setNav(false)));
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        if (nav?.classList.contains("is-open")) setNav(false);
        $$(".has-sub.is-open").forEach((item) => toggleSub(item, false));
    });
    desktopNav.addEventListener?.("change", () => setNav(false));

    /* Alt menüler */
    const toggleSub = (item, open) => {
        item.classList.toggle("is-open", open);
        $(".sub-toggle", item)?.setAttribute("aria-expanded", String(open));
    };
    $$(".has-sub").forEach((item) => {
        const button = $(".sub-toggle", item);
        button?.addEventListener("click", (event) => {
            event.stopPropagation();
            const open = !item.classList.contains("is-open");
            if (desktopNav.matches) $$(".has-sub.is-open").forEach((other) => other !== item && toggleSub(other, false));
            toggleSub(item, open);
        });
        item.addEventListener("focusout", (event) => {
            if (desktopNav.matches && !item.contains(event.relatedTarget)) toggleSub(item, false);
        });
    });
    document.addEventListener("click", (event) => {
        if (!desktopNav.matches) return;
        $$(".has-sub.is-open").forEach((item) => !item.contains(event.target) && toggleSub(item, false));
    });

    /* ---------- Dialog yardımcıları ---------- */
    const openDialog = (dialog) => {
        if (!dialog) return;
        if (typeof dialog.showModal === "function") {
            if (!dialog.open) dialog.showModal();
        } else {
            dialog.setAttribute("open", "");
        }
    };
    const closeDialog = (dialog) => {
        if (!dialog) return;
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
    };
    $$("dialog").forEach((dialog) => {
        dialog.addEventListener("click", (event) => {
            // Arka plana (dialog'un kendisine) tıklanınca kapat.
            if (event.target === dialog) closeDialog(dialog);
        });
        $$("[data-dialog-close]", dialog).forEach((button) => button.addEventListener("click", () => closeDialog(dialog)));
    });

    /* ---------- Sizi arayalım ---------- */
    const callbackDialog = $("#callbackDialog");
    const openCallback = (projectId) => {
        if (!callbackDialog) return;
        setNav(false);
        const select = $("select[name='SoftwareProjectId']", callbackDialog);
        if (select && projectId) select.value = projectId;
        openDialog(callbackDialog);
        setTimeout(() => $("input[name='FullName']", callbackDialog)?.focus(), 30);
    };
    document.addEventListener("click", (event) => {
        const trigger = event.target.closest("[data-callback-open]");
        if (!trigger) return;
        event.preventDefault();
        openCallback(trigger.getAttribute("data-project-id"));
    });
    if (location.hash === "#callbackModal" || location.hash === "#iletisim-formu") {
        openCallback();
    }

    if (document.body.dataset.autoCallback === "true" && callbackDialog) {
        const key = "evre-callback-autoshown";
        try {
            if (sessionStorage.getItem(key) !== "1") {
                sessionStorage.setItem(key, "1");
                window.addEventListener("load", () => setTimeout(() => {
                    if (!document.querySelector("dialog[open]")) openCallback();
                }, 4000), { once: true });
            }
        } catch { /* sessionStorage kapalı olabilir */ }
    }

    /* Telefon maskesi: +90 (5xx) xxx xx xx */
    const maskPhone = (value) => {
        let digits = value.replace(/\D/g, "");
        if (digits.startsWith("90")) digits = digits.slice(2);
        if (digits.startsWith("0")) digits = digits.slice(1);
        digits = digits.slice(0, 10);
        if (!digits) return "+90 ";
        let out = "+90 (" + digits.slice(0, 3);
        if (digits.length < 3) return out;
        out += ")";
        if (digits.length > 3) out += " " + digits.slice(3, 6);
        if (digits.length > 6) out += " " + digits.slice(6, 8);
        if (digits.length > 8) out += " " + digits.slice(8, 10);
        return out;
    };
    $$("[data-phone-mask]").forEach((input) => {
        input.addEventListener("focus", () => { if (!input.value.trim()) input.value = "+90 "; });
        input.addEventListener("blur", () => { if (input.value.trim() === "+90") input.value = ""; });
        input.addEventListener("input", () => { input.value = maskPhone(input.value); });
    });

    $$("[data-callback-form]").forEach((form) => {
        const status = $(".form-status", form);
        const submit = $("button[type='submit']", form);
        const setStatus = (message, type) => {
            if (!status) return;
            status.textContent = message;
            status.classList.toggle("is-error", type === "error");
            status.classList.toggle("is-success", type === "success");
        };

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const nameInput = form.elements.namedItem("FullName");
            const phoneInput = form.elements.namedItem("Phone");
            nameInput?.removeAttribute("aria-invalid");
            phoneInput?.removeAttribute("aria-invalid");

            if (!nameInput?.value.trim()) {
                nameInput?.setAttribute("aria-invalid", "true");
                nameInput?.focus();
                setStatus("Lütfen adınızı ve soyadınızı yazın.", "error");
                return;
            }
            const phoneDigits = (phoneInput?.value || "").replace(/\D/g, "");
            if (phoneDigits.length < 12) {
                phoneInput?.setAttribute("aria-invalid", "true");
                phoneInput?.focus();
                setStatus("Lütfen telefon numaranızı +90 (5xx) xxx xx xx biçiminde eksiksiz yazın.", "error");
                return;
            }

            const token = $("input[name='__RequestVerificationToken']", form)?.value;
            submit?.setAttribute("disabled", "");
            setStatus("Gönderiliyor…", null);
            try {
                const response = await fetch("/callback/submit", {
                    method: "POST",
                    body: new FormData(form),
                    headers: token ? { RequestVerificationToken: token } : {}
                });
                let result = {};
                try { result = await response.json(); } catch { /* boş yanıt */ }
                if (!response.ok || !result.success) {
                    setStatus(result.message || "Talebiniz gönderilemedi. Lütfen tekrar deneyin.", "error");
                    return;
                }
                form.reset();
                setStatus("Teşekkürler! Talebiniz alındı, ekibimiz en kısa sürede sizi arayacak.", "success");
                if (callbackDialog?.contains(form)) {
                    setTimeout(() => { closeDialog(callbackDialog); setStatus("", null); }, 2600);
                }
            } catch {
                setStatus("Bağlantı hatası oluştu. Lütfen tekrar deneyin.", "error");
            } finally {
                submit?.removeAttribute("disabled");
            }
        });
    });

    /* ---------- Galeri (ürün ekran görüntüleri) ---------- */
    const galleryDialog = $("#galleryDialog");
    const galleryButtons = $$("[data-gallery-index]");
    if (galleryDialog && galleryButtons.length) {
        const image = $(".lightbox-image", galleryDialog);
        const counter = $(".lightbox-counter", galleryDialog);
        let current = 0;
        const show = (index) => {
            current = (index + galleryButtons.length) % galleryButtons.length;
            const button = galleryButtons[current];
            image.src = button.dataset.full;
            image.alt = $("img", button)?.alt || "";
            counter.textContent = `${current + 1} / ${galleryButtons.length}`;
        };
        galleryButtons.forEach((button, index) => button.addEventListener("click", () => { show(index); openDialog(galleryDialog); }));
        $("[data-gallery-prev]", galleryDialog)?.addEventListener("click", () => show(current - 1));
        $("[data-gallery-next]", galleryDialog)?.addEventListener("click", () => show(current + 1));
        galleryDialog.addEventListener("keydown", (event) => {
            if (event.key === "ArrowLeft") show(current - 1);
            if (event.key === "ArrowRight") show(current + 1);
        });
        let touchX = null;
        galleryDialog.addEventListener("touchstart", (event) => { touchX = event.touches[0].clientX; }, { passive: true });
        galleryDialog.addEventListener("touchend", (event) => {
            if (touchX === null) return;
            const delta = event.changedTouches[0].clientX - touchX;
            if (Math.abs(delta) > 50) show(current + (delta < 0 ? 1 : -1));
            touchX = null;
        });
    }

    /* ---------- Bildirim (toast) ---------- */
    $$(".toast").forEach((toast) => setTimeout(() => toast.remove(), 4500));

    /* ---------- Arka plan videoları ----------
       Sayfa hızını korumak için video yalnızca masaüstünde, sayfa tamamen yüklendikten sonra indirilir.
       Telefonda, "hareketi azalt" ve veri tasarrufu açıkken gösterilmez; görsel kalır. */
    const bgVideos = $$(".section-bg video[data-src]");
    const canPlayBgVideo = () => {
        const connection = navigator.connection;
        return window.matchMedia("(min-width: 992px)").matches
            && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
            && !(connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || "")));
    };
    if (bgVideos.length && canPlayBgVideo()) {
        const startVideos = () => bgVideos.forEach((video) => {
            video.addEventListener("playing", () => video.classList.add("is-playing"), { once: true });
            video.src = video.dataset.src;
            video.play().catch(() => { /* otomatik oynatma engellendi: görsel kalır */ });
        });
        const schedule = () => ("requestIdleCallback" in window)
            ? window.requestIdleCallback(startVideos, { timeout: 3000 })
            : setTimeout(startVideos, 1500);
        if (document.readyState === "complete") schedule();
        else window.addEventListener("load", schedule, { once: true });
    }
})();

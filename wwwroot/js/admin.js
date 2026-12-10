/* Evre Yazılım - Yönetim paneli ortak betikleri */

// Sunucudan ASCII gelen doğrulama metinlerini ekranda Türkçe karakterlerle göster (yalnızca görüntü).
// jQuery doğrulaması data-val-* niteliklerini sayfa hazır olduğunda okuduğu için bu adım ondan önce çalışır.
(() => {
    const map = window.evTextMap;
    if (!map) {
        return;
    }

    document.querySelectorAll("[data-val='true']").forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
            if (attr.name.startsWith("data-val-") && Object.prototype.hasOwnProperty.call(map, attr.value)) {
                el.setAttribute(attr.name, map[attr.value]);
            }
        });
    });

    document.querySelectorAll(".field-validation-error, .validation-summary-errors li").forEach((el) => {
        const text = el.textContent.trim();
        if (Object.prototype.hasOwnProperty.call(map, text)) {
            el.textContent = map[text];
        }
    });
})();

// Yan menü (mobilde açılır/kapanır)
(() => {
    const sidebar = document.getElementById("adminSidebar");
    const toggle = document.getElementById("sidebarToggle");
    if (!sidebar) {
        return;
    }

    const close = () => { sidebar.classList.remove("open"); syncLabel(); };
    // Geniş ekranda menü sabit durur; hamburger onu gizler/gösterir ve tercih hatırlanır.
    const desktop = window.matchMedia("(min-width: 1200px)");
    const root = document.documentElement;
    const syncLabel = () => {
        if (!toggle) return;
        const label = desktop.matches
            ? (root.classList.contains("sidebar-collapsed") ? "Menüyü göster" : "Menüyü gizle")
            : "Menüyü aç";
        toggle.setAttribute("aria-label", label);
        toggle.setAttribute("title", label);
        toggle.setAttribute("aria-expanded", String(desktop.matches ? !root.classList.contains("sidebar-collapsed") : sidebar.classList.contains("open")));
    };

    toggle?.addEventListener("click", (event) => {
        event.stopPropagation();
        if (desktop.matches) {
            const collapsed = root.classList.toggle("sidebar-collapsed");
            try { localStorage.setItem("ev-sidebar-collapsed", collapsed ? "1" : "0"); } catch (e) { }
        } else {
            sidebar.classList.toggle("open");
        }
        syncLabel();
    });
    desktop.addEventListener?.("change", () => { close(); syncLabel(); });
    syncLabel();

    document.querySelectorAll("[data-sidebar-close]").forEach((el) => el.addEventListener("click", close));
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            close();
        }
    });

    // Aktif menü öğesini görünür alana kaydır
    const active = sidebar.querySelector(".ev-nav-link.active");
    if (active && typeof active.scrollIntoView === "function") {
        active.scrollIntoView({ block: "nearest" });
    }
})();

// Silme onayı
(() => {
    const deleteForms = document.querySelectorAll("form[data-confirm-delete='true']");
    deleteForms.forEach((form) => {
        form.addEventListener("submit", async (event) => {
            if (form.dataset.confirmed === "true") {
                return;
            }

            event.preventDefault();
            const message = form.getAttribute("data-confirm-message") || "Bu kaydı silmek istediğinize emin misiniz?";

            if (typeof Swal === "undefined") {
                if (window.confirm(message)) {
                    form.dataset.confirmed = "true";
                    form.submit();
                }
                return;
            }

            const result = await Swal.fire({
                title: "Emin misiniz?",
                text: message,
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Evet, sil",
                cancelButtonText: "Vazgeç",
                confirmButtonColor: "#e5484d",
                reverseButtons: true,
                focusCancel: true
            });

            if (result.isConfirmed) {
                form.dataset.confirmed = "true";
                form.submit();
            }
        });
    });
})();

// Genel onay (ör. "Tamamlandı olarak işaretle")
(() => {
    document.querySelectorAll("form[data-confirm]").forEach((form) => {
        form.addEventListener("submit", async (event) => {
            if (form.dataset.confirmed === "true" || typeof Swal === "undefined") {
                return;
            }

            event.preventDefault();
            const result = await Swal.fire({
                title: form.getAttribute("data-confirm-title") || "Onaylıyor musunuz?",
                text: form.getAttribute("data-confirm") || "",
                icon: "question",
                showCancelButton: true,
                confirmButtonText: form.getAttribute("data-confirm-ok") || "Evet",
                cancelButtonText: "Vazgeç",
                reverseButtons: true
            });

            if (result.isConfirmed) {
                form.dataset.confirmed = "true";
                form.submit();
            }
        });
    });
})();

// Üst çubukta hızlı sayfa arama (Ctrl + K)
(() => {
    const input = document.getElementById("adminQuickSearch");
    const results = document.getElementById("adminQuickSearchResults");
    if (!input || !results) {
        return;
    }

    const normalize = (value) => (value || "")
        .toLocaleLowerCase("tr-TR")
        .replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u")
        .replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
        .trim();

    const pages = Array.from(document.querySelectorAll("#adminMenu .ev-nav-link")).map((link) => ({
        href: link.getAttribute("href"),
        text: link.dataset.navText || link.textContent.trim(),
        group: link.dataset.navGroup || "",
        icon: link.querySelector("i")?.className || "fa-solid fa-file"
    }));

    let activeIndex = 0;
    let current = [];

    const render = () => {
        const query = normalize(input.value);
        if (!query) {
            results.classList.remove("show");
            results.innerHTML = "";
            return;
        }

        current = pages.filter((p) => normalize(p.text).includes(query) || normalize(p.group).includes(query));
        activeIndex = 0;
        results.innerHTML = "";

        if (!current.length) {
            const empty = document.createElement("div");
            empty.className = "ev-search-empty";
            empty.textContent = "Eşleşen sayfa bulunamadı.";
            results.appendChild(empty);
        }

        current.forEach((page, index) => {
            const a = document.createElement("a");
            a.href = page.href;
            if (index === 0) {
                a.classList.add("is-active");
            }

            const icon = document.createElement("i");
            icon.className = page.icon;
            const label = document.createElement("span");
            label.textContent = page.text;
            const group = document.createElement("small");
            group.textContent = page.group;
            a.append(icon, label, group);
            results.appendChild(a);
        });

        results.classList.add("show");
    };

    const highlight = () => {
        results.querySelectorAll("a").forEach((a, i) => a.classList.toggle("is-active", i === activeIndex));
    };

    input.addEventListener("input", render);
    input.addEventListener("focus", render);
    input.addEventListener("keydown", (event) => {
        if (!current.length) {
            return;
        }

        if (event.key === "ArrowDown") {
            event.preventDefault();
            activeIndex = (activeIndex + 1) % current.length;
            highlight();
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            activeIndex = (activeIndex - 1 + current.length) % current.length;
            highlight();
        } else if (event.key === "Enter") {
            event.preventDefault();
            window.location.href = current[activeIndex].href;
        } else if (event.key === "Escape") {
            input.value = "";
            render();
            input.blur();
        }
    });

    document.addEventListener("click", (event) => {
        if (!input.parentElement.contains(event.target)) {
            results.classList.remove("show");
        }
    });

    document.addEventListener("keydown", (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            input.focus();
            input.select();
        }
    });
})();

// Tablo içi hızlı filtre: <input data-table-filter="#tabloId">
(() => {
    const lower = (value) => (value || "").toLocaleLowerCase("tr-TR");
    document.querySelectorAll("[data-table-filter]").forEach((input) => {
        const table = document.querySelector(input.getAttribute("data-table-filter"));
        if (!table) {
            return;
        }

        const rows = Array.from(table.querySelectorAll("tbody tr")).filter((r) => !r.querySelector(".ev-empty"));
        input.addEventListener("input", () => {
            const q = lower(input.value.trim());
            rows.forEach((row) => {
                row.style.display = !q || lower(row.textContent).includes(q) ? "" : "none";
            });
        });
    });
})();

// Dosya seçildiğinde anlık görsel önizleme: <input type="file" data-preview-target="#img">
(() => {
    document.querySelectorAll("input[type='file'][data-preview-target]").forEach((input) => {
        input.addEventListener("change", () => {
            const target = document.querySelector(input.getAttribute("data-preview-target"));
            const file = input.files && input.files[0];
            if (!target || !file || !file.type.startsWith("image/")) {
                return;
            }

            target.src = URL.createObjectURL(file);
            target.classList.remove("d-none");
            target.closest("[data-preview-wrap]")?.classList.remove("d-none");
        });
    });
})();

// Karakter sayacı: <span data-char-counter="AlanId" data-limit="60">
(() => {
    document.querySelectorAll("[data-char-counter]").forEach((counter) => {
        const field = document.getElementById(counter.getAttribute("data-char-counter"));
        const limit = parseInt(counter.getAttribute("data-limit") || "0", 10);
        if (!field) {
            return;
        }

        const update = () => {
            const length = field.value.length;
            counter.textContent = limit ? `${length} / ${limit}` : `${length}`;
            counter.classList.toggle("is-warn", limit > 0 && length > limit);
            counter.classList.toggle("is-good", limit > 0 && length > 0 && length <= limit);
        };

        field.addEventListener("input", update);
        update();
    });
})();

// Bootstrap ipuçları
(() => {
    if (!window.bootstrap?.Tooltip) {
        return;
    }

    document.querySelectorAll("[data-bs-toggle='tooltip']").forEach((el) => new bootstrap.Tooltip(el));
})();

/* Reservation List: نمایش، جست‌وجو و فیلتر رزروهای کاربر */
document.addEventListener("DOMContentLoaded", function () {
    const STORAGE_KEY = "frs_reservations";
    const $ = id => document.getElementById(id);

    const app = $("tracking-app");
    const authMessage = $("tracking-auth-message");
    const results = $("tracking-results");
    const emptyState = $("tracking-empty");
    const searchInput = $("tracking-search");
    if (!app || !results) return;

    let currentFilter = "all";
    let searchTerm = "";
    let currentUser = null;

    try {
        currentUser = window.AuthStorage?.getCurrentUser?.() || null;
    } catch (error) {
        console.error("خطا در دریافت کاربر:", error);
    }

    if (!currentUser) {
        authMessage.hidden = false;
        app.hidden = true;
        return;
    }

    authMessage.hidden = true;
    app.hidden = false;
    $("tracking-user-name").textContent = `سلام ${currentUser.name || "کاربر عزیز"}، رزروهای شما`;

    function readReservations() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("خطا در خواندن رزروها:", error);
            return [];
        }
    }

    function getUserReservations() {
        return readReservations().filter(reservation => {
            if (reservation.userId !== null && reservation.userId !== undefined) {
                return String(reservation.userId) === String(currentUser.id);
            }
            const name = reservation.customerName || reservation.userName || "";
            return name.trim() === String(currentUser.name || "").trim();
        });
    }

    const persianDigits = value =>
        String(value).replace(/\d/g, digit => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

    function formatDate(value) {
        if (!value) return "—";
        const parts = value.split("-");
        return parts.length === 3
            ? persianDigits(`${parts[2]}/${parts[1]}/${parts[0]}`)
            : value;
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function createCard(item) {
        const card = el("article", "tracking-card");
        const header = el("div", "tracking-card-header");
        const foodIcon = el("span", "tracking-food-icon");
        foodIcon.append(el("i", "bi bi-egg-fried"));

        const titleBox = el("div", "tracking-card-title");
        titleBox.append(
            el("h3", "", item.foodName || "غذای ثبت‌نشده"),
            el("span", "tracking-code", `کد پیگیری: ${item.id || "—"}`)
        );

        const statusArea = el("div", "tracking-status-area");
        statusArea.append(
            window.TrackingStatus
                ? TrackingStatus.createBadge(item.status)
                : el("span", "tracking-status-badge", item.status || "نامشخص")
        );

        header.append(foodIcon, titleBox, statusArea);

        const details = el("div", "tracking-card-details");
        [
            ["bi-calendar-event", "تاریخ", formatDate(item.date)],
            ["bi-sun", "وعده", item.mealTime || "—"],
            ["bi-people", "تعداد پرس", persianDigits(item.quantity ?? "—")]
        ].forEach(([iconClass, label, value]) => {
            const detail = el("div", "tracking-detail");
            detail.append(el("i", `bi ${iconClass}`));
            const text = el("div");
            text.append(el("span", "tracking-detail-label", label));
            text.append(el("strong", "tracking-detail-value", String(value)));
            detail.append(text);
            details.append(detail);
        });

        card.append(header, details);

        if (item.notes) card.append(el("p", "tracking-notes", `توضیحات: ${item.notes}`));

        if (item.createdAt) {
            const created = new Date(item.createdAt);
            if (!Number.isNaN(created.getTime())) {
                card.append(el("div", "tracking-card-footer",
                    `ثبت درخواست: ${created.toLocaleDateString("fa-IR")}`));
            }
        }
        return card;
    }

    function updateSummary(items) {
        $("tracking-total").textContent = persianDigits(items.length);
        $("tracking-pending").textContent = persianDigits(
            items.filter(item => (item.status || "pending") === "pending").length
        );
        $("tracking-approved").textContent = persianDigits(
            items.filter(item => ["approved", "confirmed"].includes(item.status)).length
        );
    }

    function render() {
        const items = getUserReservations();
        updateSummary(items);

        const filtered = items.filter(item => {
            const status = item.status || "pending";
            const statusMatch = currentFilter === "all" ||
                (currentFilter === "approved"
                    ? ["approved", "confirmed"].includes(status)
                    : status === currentFilter);
            const searchMatch =
                `${item.foodName || ""} ${item.id || ""}`.toLowerCase().includes(searchTerm);
            return statusMatch && searchMatch;
        });

        results.replaceChildren();
        emptyState.hidden = filtered.length !== 0;

        filtered.sort((a, b) =>
            new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        ).forEach(item => results.append(createCard(item)));
    }

    document.querySelectorAll(".tracking-filter").forEach(button => {
        button.addEventListener("click", function () {
            document.querySelectorAll(".tracking-filter").forEach(item => {
                item.classList.remove("active");
                item.setAttribute("aria-pressed", "false");
            });
            this.classList.add("active");
            this.setAttribute("aria-pressed", "true");
            currentFilter = this.dataset.filter || "all";
            render();
        });
    });

    searchInput.addEventListener("input", function () {
        searchTerm = this.value.trim().toLowerCase();
        render();
    });

    window.addEventListener("storage", event => {
        if (event.key === STORAGE_KEY) render();
    });
    window.addEventListener("reservationStatusChanged", render);

    render();
});

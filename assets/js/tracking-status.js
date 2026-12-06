/* Reservation Status: نمایش برچسب وضعیت رزروها */
(function () {
    const STATUS_MAP = {
        pending:   { label: "در انتظار بررسی", className: "status-pending", icon: "bi-hourglass-split" },
        approved:  { label: "تأیید شده", className: "status-approved", icon: "bi-check-circle" },
        confirmed: { label: "تأیید شده", className: "status-approved", icon: "bi-check-circle" },
        cancelled: { label: "لغو شده", className: "status-cancelled", icon: "bi-x-circle" },
        completed: { label: "انجام شده", className: "status-completed", icon: "bi-check2-all" }
    };

    function getStatus(status) {
        return STATUS_MAP[String(status || "pending").toLowerCase()] || {
            label: "وضعیت نامشخص",
            className: "status-unknown",
            icon: "bi-question-circle"
        };
    }

    function createBadge(status) {
        const config = getStatus(status);
        const badge = document.createElement("span");
        badge.className = `tracking-status-badge ${config.className}`;

        const icon = document.createElement("i");
        icon.className = `bi ${config.icon}`;
        icon.setAttribute("aria-hidden", "true");

        const label = document.createElement("span");
        label.textContent = config.label;
        badge.append(icon, label);
        return badge;
    }

    function renderStatus(container, status) {
        if (container) container.replaceChildren(createBadge(status));
    }

    window.TrackingStatus = { getStatus, createBadge, renderStatus };
})();

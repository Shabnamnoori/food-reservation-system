/* =====================================
   MAIN JAVASCRIPT
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // LOAD HEADER
    // =====================================

    fetch("sections/header.html")
        .then(response => {
            if (!response.ok) {
                throw new Error("Header file not found");
            }
            return response.text();
        })
        .then(data => {

            const header = document.getElementById("site-header");

            if (header) {
                header.innerHTML = data;
                initializeNavigation();
            }

        })
        .catch(error => console.error("Header Error:", error));


    // =====================================
    // LOAD MAIN SECTION
    // =====================================

    fetch("sections/main-section.html")
        .then(response => {
            if (!response.ok) {
                throw new Error("Main Section file not found");
            }
            return response.text();
        })
        .then(data => {

            const mainContent = document.getElementById("main-content");

            if (mainContent) {
                mainContent.innerHTML = data;
            }

        })
        .catch(error => console.error("Main Section Error:", error));


    // =====================================
    // LOAD FOOTER
    // =====================================

    fetch("sections/footer.html")
        .then(response => {
            if (!response.ok) {
                throw new Error("Footer file not found");
            }
            return response.text();
        })
        .then(data => {

            const footer = document.getElementById("site-footer");

            if (footer) {
                footer.innerHTML = data;
            }

        })
        .catch(error => console.error("Footer Error:", error));

});


/* =====================================
   MOBILE NAVIGATION
===================================== */

function initializeNavigation() {

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (!menuToggle || !mainNav) return;


    // Open and close menu

    menuToggle.addEventListener("click", function () {

        const isOpen = mainNav.classList.toggle("show");

        menuToggle.classList.toggle("active", isOpen);

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "بستن منو" : "باز کردن منو"
        );

    });


    // Close menu after selecting a link

    mainNav.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {

            mainNav.classList.remove("show");

            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

        });

    });


    // Close menu when clicking outside

    document.addEventListener("click", function (event) {

        if (
            !menuToggle.contains(event.target) &&
            !mainNav.contains(event.target)
        ) {

            mainNav.classList.remove("show");

            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

        }

    });

}
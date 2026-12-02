/* =====================================
   MAIN JAVASCRIPT
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const headerContainer = document.getElementById("site-header");

    fetch("sections/header.html")

        .then(response => {

            if (!response.ok) {
                throw new Error("Header loading failed");
            }

            return response.text();

        })

        .then(data => {

            headerContainer.innerHTML = data;

            initializeNavigation();

        })

        .catch(error => {

            console.error("Header Error:", error);

        });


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
/* =====================================
   MAIN JAVASCRIPT
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Load shared page sections only on pages that contain their placeholders.
    const hasSharedSections =
        document.getElementById("site-header") ||
        document.getElementById("main-content") ||
        document.getElementById("site-footer");

    if (!hasSharedSections) return;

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
        .then(async data => {

            const mainContent = document.getElementById("main-content");
            if (!mainContent) return;

            mainContent.innerHTML = data;

            // Sprint 1: load Daily Food and popular food cards after the homepage hero.
            const sections = [
                "sections/daily-food.html",
                "sections/home-foods.html"
            ];

            for (const sectionPath of sections) {
                try {
                    const response = await fetch(sectionPath);
                    if (!response.ok) throw new Error(sectionPath + " not found");
                    mainContent.insertAdjacentHTML("beforeend", await response.text());
                } catch (error) {
                    console.error("Homepage section error:", error);
                }
            }

            // Load the reusable food-card component after its container exists.
            try {
                const cardResponse = await fetch("sections/food-card.htm");
                if (!cardResponse.ok) throw new Error("Food card component not found");
                const cardMarkup = await cardResponse.text();
                const foodGrid = document.getElementById("home-food-grid");
                if (foodGrid) foodGrid.innerHTML = cardMarkup;
            } catch (error) {
                console.error("Home food cards error:", error);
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

    // Highlight the navigation item matching the current page.
    const currentPath = window.location.pathname.replace(/\\/g, "/");
    mainNav.querySelectorAll(".nav-link").forEach(function (link) {
        link.classList.remove("active");
        const linkPath = new URL(link.getAttribute("href"), document.baseURI).pathname;
        if (linkPath === currentPath || (currentPath.endsWith("/") && linkPath.endsWith("/index.html"))) {
            link.classList.add("active");
        }
    });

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

/* =====================================
   LOGIN PAGE JAVASCRIPT
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");

    if (!loginForm) return;

    const emailInput = document.getElementById("loginEmail");
    const passwordInput = document.getElementById("loginPassword");

    const emailError = document.getElementById("emailError");
    const passwordError = document.getElementById("passwordError");

    const loginMessage = document.getElementById("loginMessage");

    const togglePassword = document.getElementById("togglePassword");


    // Show and hide password

    togglePassword.addEventListener("click", function () {

        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            togglePassword.innerHTML = '<i class="bi bi-eye-slash"></i>';
        } else {
            passwordInput.type = "password";
            togglePassword.innerHTML = '<i class="bi bi-eye"></i>';
        }

    });


    // Login form validation

    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        emailError.textContent = "";
        passwordError.textContent = "";

        loginMessage.textContent = "";
        loginMessage.className = "login-message";

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        let isValid = true;

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (email === "") {
            emailError.textContent = "Please enter your email.";
            isValid = false;
        } else if (!emailPattern.test(email)) {
            emailError.textContent = "Please enter a valid email address.";
            isValid = false;
        }

        if (password === "") {
            passwordError.textContent = "Please enter your password.";
            isValid = false;
        } else if (password.length < 6) {
            passwordError.textContent = "Password must be at least 6 characters.";
            isValid = false;
        }

        if (!isValid) return;


        // Authenticate using the same storage as registration
        if (!window.AuthStorage) {
            loginMessage.textContent = "سامانه ورود بارگذاری نشده است. صفحه را دوباره بارگذاری کنید.";
            loginMessage.classList.add("error");
            return;
        }

        AuthStorage.login(email, password).then(function (result) {
            if (!result.success) {
                loginMessage.textContent = result.message;
                loginMessage.classList.add("error");
                return;
            }

        // Remember me

        if (document.getElementById("rememberMe").checked) {
            localStorage.setItem("rememberedEmail", email);
        } else {
            localStorage.removeItem("rememberedEmail");
        }


        // Success message

        loginMessage.textContent = "Login successful!";
        loginMessage.classList.add("success");

        setTimeout(function () {
            window.location.href = "index.html";
        }, 1000);
        }).catch(function () {
            loginMessage.textContent = "خطایی هنگام ورود رخ داد.";
            loginMessage.classList.add("error");
        });

    });


    // Restore remembered email

    const rememberedEmail = localStorage.getItem("rememberedEmail");

    if (rememberedEmail) {
        emailInput.value = rememberedEmail;
        document.getElementById("rememberMe").checked = true;
    }

});
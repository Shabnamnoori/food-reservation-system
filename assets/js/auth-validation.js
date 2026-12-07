شبنم, [12/4/2026 4:52 AM]
auth-validation.js

شبنم, [12/4/2026 4:52 AM]
document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("register-form");
    const loginForm = document.getElementById("login-form");

    function showError(id, message) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = message;
        }
    }

    function clearErrors() {
        document.querySelectorAll(".error-message").forEach(function (item) {
            item.textContent = "";
        });

        const message = document.getElementById("form-message");

        if (message) {
            message.innerHTML = "";
        }
    }

    function showMessage(message, type) {
        const box = document.getElementById("form-message");

        if (!box) return;

        box.innerHTML = 
            <div class="alert alert-${type}" role="alert">
                ${message}
            </div>
        ;
    }

    function validEmail(email) {
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return pattern.test(email);
    }

    // ثبت نام
    if (registerForm) {

        registerForm.addEventListener("submit", async function (event) {

            event.preventDefault();
            clearErrors();

            const name = document.getElementById("register-name").value.trim();
            const email = document.getElementById("register-email").value.trim().toLowerCase();
            const password = document.getElementById("register-password").value;
            const confirmPassword = document.getElementById("confirm-password").value;

            let hasError = false;

            if (name.length < 3) {
                showError("name-error", "نام باید حداقل ۳ کاراکتر باشد.");
                hasError = true;
            }

            if (!validEmail(email)) {
                showError("email-error", "ایمیل واردشده معتبر نیست.");
                hasError = true;
            }

            if (password.length < 8) {
                showError("password-error", "رمز عبور باید حداقل ۸ کاراکتر باشد.");
                hasError = true;
            }

            if (password !== confirmPassword) {
                showError("confirm-password-error", "تکرار رمز عبور با رمز اصلی یکسان نیست.");
                hasError = true;
            }

            if (hasError) return;

            try {

                const result = await AuthStorage.register({
                    name: name,
                    email: email,
                    password: password
                });

                if (!result.success) {
                    showMessage(result.message, "danger");
                    return;
                }

                showMessage("ثبت‌نام با موفقیت انجام شد. اکنون می‌توانید وارد شوید.", "success");

                registerForm.reset();

                setTimeout(function () {
                    window.location.href = "login.html";
                }, 1500);

            } catch (error) {
                showMessage("خطایی هنگام ثبت‌نام رخ داد.", "danger");
                console.error(error);
            }

        });

    }

    // ورود
    if (loginForm) {

        loginForm.addEventListener("submit", async function (event) {

            event.preventDefault();
            clearErrors();

            const email = document.getElementById("login-email").value.trim().toLowerCase();
            const password = document.getElementById("login-password").value;

            let hasError = false;

            if (!validEmail(email)) {
                showError("email-error", "ایمیل معتبر وارد کنید.");
                hasError = true;
            }

            if (password.length === 0) {
                showError("password-error", "رمز عبور را وارد کنید.");
                hasError = true;
            }

            if (hasError) return;

            try {

                const result = await AuthStorage.login(email, password);

                if (!result.success) {
                    showMessage(result.message, "danger");
                    return;
                }
                showMessage("ورود با موفقیت انجام شد.", "success");

                setTimeout(function () {
                    window.location.href = "../index.html";
                }, 1000);

            } catch (error) {
                showMessage("خطایی هنگام ورود رخ داد.", "danger");
                console.error(error);
            }

        });

    }

});
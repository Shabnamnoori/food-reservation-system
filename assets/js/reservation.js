[12/6/2026 1:48 PM] ShabnamNouri: document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("reservation-form");

    if (!form) return;

    const $ = (id) => document.getElementById(id);

    const foodInput = $("food-name");
    const dateInput = $("reservation-date");
    const mealInput = $("meal-time");
    const quantityInput = $("quantity");
    const customerInput = $("customer-name");
    const notesInput = $("reservation-notes");
    const feedback = $("reservation-message");

    const STORAGE_KEY = "frs_reservations";

    // تاریخ امروز بر اساس زمان محلی دستگاه
    function getLocalDate() {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return ${year}-${month}-${day};
    }

    const today = getLocalDate();

    // جلوگیری از انتخاب تاریخ گذشته
    dateInput.min = today;

    // دریافت غذای انتخاب‌شده از صفحه‌های دیگر
    const params = new URLSearchParams(window.location.search);
    const requestedFood = params.get("food");

    if (requestedFood) {
        const matchingOption = [...foodInput.options].find(option =>
            option.value === requestedFood ||
            option.textContent.trim() === requestedFood
        );

        if (matchingOption) {
            foodInput.value = matchingOption.value;
        }
    }

    // دریافت اطلاعات کاربر واردشده، در صورت وجود AuthStorage
    function getCurrentUser() {
        try {
            if (window.AuthStorage?.getCurrentUser) {
                return AuthStorage.getCurrentUser();
            }
        } catch (error) {
            console.error("خطا در دریافت اطلاعات کاربر:", error);
        }

        return null;
    }

    const currentUser = getCurrentUser();

    if (currentUser && customerInput) {
        customerInput.value =
            currentUser.name ||
            currentUser.fullName ||
            "";
    }

    // نمایش خطاهای فرم
    function showError(id, message) {
        const errorElement = $(id);

        if (errorElement) {
            errorElement.textContent = message;
        }
    }

    // پاک کردن خطاها
    function clearErrors() {
        [
            "food-error",
            "date-error",
            "meal-error",
            "quantity-error",
            "name-error"
        ].forEach(id => showError(id, ""));
    }

    // نمایش پیام نتیجه
    function showFeedback(message, type) {
        feedback.textContent = message;
        feedback.className = "form-feedback show " + type;
    }

    // دریافت رزروهای قبلی
    function getReservations() {
        try {
            const savedReservations = localStorage.getItem(STORAGE_KEY);

            if (!savedReservations) return [];

            const parsedReservations = JSON.parse(savedReservations);

            return Array.isArray(parsedReservations)
                ? parsedReservations
                : [];

        } catch (error) {
            console.error("خطا در خواندن رزروها:", error);
            return null;
        }
    }

    // اعتبارسنجی فرم
    function validateForm() {

        clearErrors();

        feedback.textContent = "";
        feedback.className = "form-feedback";

        let valid = true;

        const food = foodInput.value.trim();
        const date = dateInput.value;
        const meal = mealInput.value;
        const quantity = Number(quantityInput.value);
        const customerName = customerInput.value.trim();

        if (!food) {
            showError("food-error", "لطفاً غذا را انتخاب کنید.");
            valid = false;
        }

        if (!date || date < today) {
            showError(
                "date-error",
                "تاریخ باید امروز یا روزی در آینده باشد."
            );

            valid = false;
        }

        if (!meal) {
            showError("meal-error", "لطفاً وعده غذایی را انتخاب کنید.");
            valid = false;
        }
[12/6/2026 1:48 PM] ShabnamNouri: if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 10
        ) {
            showError(
                "quantity-error",
                "تعداد پرس باید عددی بین ۱ تا ۱۰ باشد."
            );

            valid = false;
        }

        if (customerName.length < 2) {
            showError(
                "name-error",
                "لطفاً نام و نام خانوادگی خود را وارد کنید."
            );

            valid = false;
        }

        return valid;
    }

    // ایجاد کد پیگیری
    function generateReservationId() {
        return "FR-" + Date.now().toString(36).toUpperCase();
    }

    // ثبت درخواست رزرو
    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!validateForm()) return;

        const food = foodInput.value.trim();
        const date = dateInput.value;
        const meal = mealInput.value;
        const quantity = Number(quantityInput.value);
        const customerName = customerInput.value.trim();
        const notes = notesInput.value.trim();

        const reservations = getReservations();

        if (reservations === null) {
            showFeedback(
                "خطا در دریافت اطلاعات رزروها. لطفاً صفحه را دوباره بارگذاری کنید.",
                "error"
            );

            return;
        }

        const user = getCurrentUser();

        const userId = user?.id || null;

        // جلوگیری از ثبت رزرو تکراری
        const duplicate = reservations.some(item => {

            const sameUser = userId
                ? item.userId === userId
                : !item.userId && item.customerName === customerName;

            return (
                sameUser &&
                item.foodName === food &&
                item.date === date &&
                item.mealTime === meal &&
                item.status !== "cancelled"
            );
        });

        if (duplicate) {
            showFeedback(
                "برای این غذا، تاریخ و وعده قبلاً درخواست رزرو ثبت کرده‌اید.",
                "error"
            );

            return;
        }

        // ساخت اطلاعات رزرو
        const reservation = {
            id: generateReservationId(),

            userId: userId,

            userName: customerName,

            customerName: customerName,

            foodName: food,

            date: date,

            mealTime: meal,

            quantity: quantity,

            notes: notes,

            status: "pending",

            createdAt: new Date().toISOString()
        };

        // ذخیره اطلاعات در LocalStorage
        try {

            reservations.push(reservation);

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(reservations)
            );

        } catch (error) {

            console.error("خطا در ذخیره رزرو:", error);

            showFeedback(
                "ذخیره درخواست انجام نشد. فضای ذخیره‌سازی مرورگر را بررسی کنید.",
                "error"
            );

            return;
        }

        // نمایش کد پیگیری
        feedback.textContent = "";

        feedback.append(
            document.createTextNode(
                "درخواست شما با موفقیت ثبت شد. کد پیگیری: "
            )
        );

        const code = document.createElement("strong");
        code.textContent = reservation.id;

        feedback.append(code);

        feedback.className = "form-feedback show success";

        // پاک کردن فرم پس از ثبت موفق
        form.reset();

        // تنظیم مجدد حداقل تاریخ
        dateInput.min = today;

        // پاک کردن خطاهای احتمالی
        clearErrors();

        // حفظ نام کاربر واردشده
        if (user && customerInput) {
            customerInput.value =
                user.name ||
                user.fullName ||
                "";
        }

    });

});
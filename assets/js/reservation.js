document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("reservation-form");
  if (!form) return;

  const $ = id => document.getElementById(id);
  const dateInput = $("reservation-date");
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  dateInput.min = localToday;

  const params = new URLSearchParams(location.search);
  const requestedFood = params.get("food");
  if (requestedFood && [...$("food-name").options].some(option => option.value === requestedFood || option.text === requestedFood)) {
    $("food-name").value = requestedFood;
  }
  if (window.AuthStorage?.getCurrentUser) {
    const currentUser = AuthStorage.getCurrentUser();
    if (currentUser) $("customer-name").value = currentUser.name || "";
  }

  const showError = (id, message) => { $(id).textContent = message; };
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    ["food-error","date-error","meal-error","quantity-error","name-error"].forEach(id => showError(id,""));
    const feedback = $("reservation-message");
    feedback.className = "form-feedback";
    feedback.textContent = "";

    const food = $("food-name").value;
    const date = dateInput.value;
    const meal = $("meal-time").value;
    const quantity = Number($("quantity").value);
    const customerName = $("customer-name").value.trim();
    let valid = true;

    if (!food) { showError("food-error","لطفاً غذا را انتخاب کنید."); valid = false; }
    if (!date || date < localToday) { showError("date-error","تاریخ باید امروز یا روزی در آینده باشد."); valid = false; }
    if (!meal) { showError("meal-error","وعده غذایی را انتخاب کنید."); valid = false; }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) { showError("quantity-error","تعداد باید عددی بین ۱ تا ۱۰ باشد."); valid = false; }
    if (customerName.length < 2) { showError("name-error","نام رزروکننده را وارد کنید."); valid = false; }
    if (!valid) return;

    const key = "frs_reservations";
    let reservations = [];
    try { reservations = JSON.parse(localStorage.getItem(key) || "[]"); } catch (_) { reservations = []; }

    const currentUser = window.AuthStorage?.getCurrentUser?.() || null;
    const duplicate = reservations.some(item =>
      item.foodName === food && item.date === date && item.mealTime === meal &&
      (item.userId || item.customerName) === (currentUser?.id || customerName)
    );
    if (duplicate) {
      feedback.textContent = "برای این غذا، تاریخ و وعده قبلاً رزرو ثبت کرده‌اید.";
      feedback.classList.add("show","error");
      return;
    }

    const reservation = {
      id: "FR-" + Date.now().toString(36).toUpperCase(),
      userId: currentUser?.id || null,
      userName: customerName,
      customerName,
      foodName: food,
      date,
      mealTime: meal,
      quantity,
      notes: $("reservation-notes").value.trim(),
      status: "pending",
      createdAt: new Date().toISOString()
    };
    reservations.push(reservation);
    localStorage.setItem(key, JSON.stringify(reservations));

    feedback.innerHTML = "";
    feedback.append(document.createTextNode("درخواست شما با موفقیت ثبت شد. کد پیگیری: "));
    const code = document.createElement("strong"); code.textContent = reservation.id;
    feedback.append(code);
    feedback.classList.add("show","success");
    form.reset();
    dateInput.min = localToday;
  });
});

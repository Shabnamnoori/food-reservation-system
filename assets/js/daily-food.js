
document.addEventListener("DOMContentLoaded", () => {

    const dailyFoodContainer = document.getElementById("daily-food-list");
    const dailyFoodDate = document.getElementById("daily-food-date");

    // نمایش تاریخ امروز
    if (dailyFoodDate) {
        dailyFoodDate.textContent = new Date().toLocaleDateString("fa-IR", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    }

    // اطلاعات غذاهای روز
    const dailyFoods = [
        {
            id: 1,
            name: "زرشک پلو با مرغ",
            price: 180000,
            image: "assets/images/foods/zereshk-polo.jpg",
            description: "زرشک پلو با مرغ زعفرانی و برنج ایرانی"
        },
        {
            id: 2,
            name: "قرمه سبزی",
            price: 160000,
            image: "assets/images/foods/ghormeh-sabzi.jpg",
            description: "خورشت قرمه سبزی با گوشت تازه و برنج ایرانی"
        },
        {
            id: 3,
            name: "چلوکباب کوبیده",
            price: 220000,
            image: "assets/images/foods/kebab.jpg",
            description: "کباب کوبیده تازه همراه با برنج و گوجه"
        }
    ];

    // نمایش غذاها
    function renderDailyFoods() {

        if (!dailyFoodContainer) {
            console.warn("عنصر daily-food-list در صفحه پیدا نشد.");
            return;
        }

        dailyFoodContainer.innerHTML = "";

        dailyFoods.forEach(food => {

            const foodCard = document.createElement("article");

            foodCard.className = "daily-food-card";

            foodCard.innerHTML = `
                <img
                    src="${food.image}"
                    alt="${food.name}"
                    class="daily-food-image"
                    onerror="this.src='assets/images/food-placeholder.png'"
                >

                <div class="daily-food-info">

                    <h3>${food.name}</h3>

                    <p>${food.description}</p>

                    <span class="daily-food-price">
                        ${food.price.toLocaleString("fa-IR")} تومان
                    </span>

                    <a
                        href="pages/reservation.html?food=${encodeURIComponent(food.name)}"
                        class="daily-food-reserve"
                    >
                        رزرو غذا
                    </a>

                </div>
            `;

            dailyFoodContainer.appendChild(foodCard);

        });
    }

    // اجرای تابع نمایش غذاها
    renderDailyFoods();
    

});

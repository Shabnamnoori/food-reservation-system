document.addEventListener("DOMContentLoaded", function () {
    const grid = document.getElementById("menu-grid");
    const search = document.getElementById("food-search");
    const buttons = [...document.querySelectorAll(".filter-btn")];
    const empty = document.getElementById("menu-empty");

    if (!grid) {
        console.warn("Menu grid was not found.");
        return;
    }

    // اطلاعات غذاهای منو
    const foods = [
        {
            name: "زرشک پلو با مرغ",
            description: "مرغ زعفرانی، برنج ایرانی و زرشک تازه.",
            category: "iranian",
            label: "غذای ایرانی",
            price: "۱۸۰٬۰۰۰ تومان",
            image: "assets/images/product/chicken.jpg"
        },
        {
            name: "قرمه سبزی",
            description: "خورشت جاافتاده با سبزی معطر و گوشت.",
            category: "iranian",
            label: "غذای ایرانی",
            price: "۱۶۰٬۰۰۰ تومان",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSDpKnQrjJ-y8Rm6fMjhtJ92aYMA1btNaBd3WDo8SZdXA&s=10"
        },
        {
            name: "قیمه سیب‌زمینی",
            description: "خورشت قیمه با لپه و سیب‌زمینی خلالی.",
            category: "iranian",
            label: "غذای ایرانی",
            price: "۱۵۰٬۰۰۰ تومان",
            image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTw5G3NQxzcJj0GZJCkrG5xuk5YkEuZeLpsUe5peI3JvIrvYFTW8Fn2EwHt&s=10"
        },
        {
            name: "چلوکباب کوبیده",
            description: "دو سیخ کوبیده با برنج و گوجه کبابی.",
            category: "kebab",
            label: "کباب",
            price: "۳۲۰٬۰۰۰ تومان",
            image: "assets/images/product/kobideh.jpg"
        },
        {
            name: "جوجه کباب زعفرانی",
            description: "جوجه مزه‌دارشده با زعفران و کره.",
            category: "kebab",
            label: "کباب",
            price: "۱۹۰٬۰۰۰ تومان",
            image: "https://blog.okcs.com/wp-content/uploads/2019/11/%D8%AC%D9%88%D8%AC%D9%87-%DA%A9%D8%A8%D8%A7%D8%A8-%DB%B2.jpg"
        },
        {
            name: "کباب مخصوص",
            description: "کباب تازه با دورچین فصل.",
            category: "kebab",
            label: "کباب",
            price: "۳۵۰٬۰۰۰ تومان",
            image: "assets/images/product/kebab.jpg"
        },
        {
            name: "پیتزا مخصوص",
            description: "پنیر، قارچ و مخلفات تازه.",
            category: "fastfood",
            label: "فست‌فود",
            price: "۲۹۰٬۰۰۰ تومان",
            image: "assets/images/product/pizza.jpg"
        },
        {
            name: "برگر ویژه",
            description: "برگر گوشت با پنیر و سبزیجات.",
            category: "fastfood",
            label: "فست‌فود",
            price: "۲۶۰٬۰۰۰ تومان",
            image: "assets/images/product/burger.jpg"
        },
        {
            name: "پاستا آلفردو",
            description: "پاستا با سس آلفردو و مرغ.",
            category: "fastfood",
            label: "فست‌فود",
            price: "۲۸۰٬۰۰۰ تومان",
            image: "assets/images/product/pasta.jpg"
        }
    ];

    let currentCategory = "all";
    let cardTemplate = null;

    // بارگذاری قالب کارت غذا
    async function loadTemplate() {
        try {
            const response = await fetch("sections/menu-card.html");

            if (!response.ok) {
                throw new Error("خطا در دریافت قالب کارت غذا");
            }

            const markup = await response.text();
            const holder = document.createElement("div");
            holder.innerHTML = markup;

            cardTemplate = holder.querySelector("#menu-card-template");

            if (!cardTemplate) {
                throw new Error("قالب menu-card-template پیدا نشد.");
            }

            renderFoods();

        } catch (error) {
            console.error("Menu loading error:", error);

            grid.replaceChildren();

            const message = document.createElement("p");
            message.className = "menu-empty";
            message.textContent = "بارگذاری منو با مشکل مواجه شد. لطفاً دوباره تلاش کنید.";

            grid.appendChild(message);
        }
    }

    // جست‌وجو و فیلتر غذاها
    function getFilteredFoods() {
        const term = (search?.value || "").trim().toLocaleLowerCase("fa");return foods.filter(food => {
            const matchesCategory =
                currentCategory === "all" ||
                food.category === currentCategory;

            const searchableText = [
                food.name,
                food.description,
                food.label
            ].join(" ").toLocaleLowerCase("fa");

            const matchesSearch = searchableText.includes(term);

            return matchesCategory && matchesSearch;
        });
    }

    // ساخت کارت غذا
    function createFoodCard(food) {
        const fragment = cardTemplate.content.cloneNode(true);

        const image = fragment.querySelector(".menu-card-image-source");
        const name = fragment.querySelector(".menu-card-name");
        const category = fragment.querySelector(".menu-food-category");
        const description = fragment.querySelector(".menu-card-description");
        const price = fragment.querySelector(".menu-food-price");
        const reserve = fragment.querySelector(".menu-card-reserve");

        if (image) {
            image.src = food.image;
            image.alt = food.name;

            image.addEventListener("error", function () {
                this.style.display = "none";
            }, { once: true });
        }

        if (name) name.textContent = food.name;
        if (category) category.textContent = food.label;
        if (description) description.textContent = food.description;
        if (price) price.textContent = food.price;

        if (reserve) {
            reserve.href =
                "pages/reservation.html?food=" +
                encodeURIComponent(food.name);
        }

        return fragment;
    }

    // نمایش غذاها
    function renderFoods() {
        if (!cardTemplate) return;

        const filteredFoods = getFilteredFoods();

        grid.replaceChildren();

        filteredFoods.forEach(food => {
            grid.appendChild(createFoodCard(food));
        });

        if (empty) {
            empty.hidden = filteredFoods.length !== 0;
        }
    }

    // جست‌وجوی زنده
    if (search) {
        search.addEventListener("input", renderFoods);
    }

    // فیلتر دسته‌بندی
    buttons.forEach(button => {
        button.addEventListener("click", function () {
            currentCategory = this.dataset.category || "all";

            buttons.forEach(item => {
                const isActive = item === this;

                item.classList.toggle("active", isActive);
                item.setAttribute("aria-pressed", String(isActive));
            });

            renderFoods();
        });
    });
    

    // شروع بارگذاری
    loadTemplate();
});
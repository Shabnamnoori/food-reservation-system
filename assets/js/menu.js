document.addEventListener("DOMContentLoaded", function () {
  const grid = document.getElementById("menu-grid");
  const search = document.getElementById("food-search");
  const buttons = [...document.querySelectorAll(".filter-btn")];
  const empty = document.getElementById("menu-empty");
  if (!grid) return;

  // داده‌های نمونه منو؛ تصاویر از پوشه product خود پروژه خوانده می‌شوند.
  const foods = [
    {name:"زرشک پلو با مرغ",description:"مرغ زعفرانی، برنج ایرانی و زرشک تازه.",category:"iranian",label:"غذای ایرانی",price:"۱۸۰٬۰۰۰ تومان",image:"assets/images/product/chicken.jpg"},
    {name:"قرمه سبزی",description:"خورشت جاافتاده با سبزی معطر و گوشت.",category:"iranian",label:"غذای ایرانی",price:"۱۶۰٬۰۰۰ تومان",image:"assets/images/product/pasta.jpg"},
    {name:"قیمه سیب‌زمینی",description:"خورشت قیمه با لپه و سیب‌زمینی خلالی.",category:"iranian",label:"غذای ایرانی",price:"۱۵۰٬۰۰۰ تومان",image:"assets/images/product/pasta.jpg"},
    {name:"چلوکباب کوبیده",description:"دو سیخ کوبیده با برنج و گوجه کبابی.",category:"kebab",label:"کباب",price:"۳۲۰٬۰۰۰ تومان",image:"assets/images/product/kobideh.jpg"},
    {name:"جوجه کباب زعفرانی",description:"جوجه مزه‌دارشده با زعفران و کره.",category:"kebab",label:"کباب",price:"۱۹۰٬۰۰۰ تومان",image:"assets/images/product/chicken.jpg"},
    {name:"کباب مخصوص",description:"کباب تازه با دورچین فصل.",category:"kebab",label:"کباب",price:"۳۵۰٬۰۰۰ تومان",image:"assets/images/product/kebab.jpg"},
    {name:"پیتزا مخصوص",description:"پنیر، قارچ و مخلفات تازه.",category:"fastfood",label:"فست‌فود",price:"۲۹۰٬۰۰۰ تومان",image:"assets/images/product/pizza.jpg"},
    {name:"برگر ویژه",description:"برگر گوشت با پنیر و سبزیجات.",category:"fastfood",label:"فست‌فود",price:"۲۶۰٬۰۰۰ تومان",image:"assets/images/product/burger.jpg"},
    {name:"پاستا آلفردو",description:"پاستا با سس آلفردو و مرغ.",category:"fastfood",label:"فست‌فود",price:"۲۸۰٬۰۰۰ تومان",image:"assets/images/product/pasta.jpg"}
  ];
  let category = "all";
  let cardTemplate = null;

  fetch("sections/menu-card.html")
    .then(response => { if (!response.ok) throw new Error("menu-card.html not found"); return response.text(); })
    .then(markup => {
      const holder = document.createElement("div");
      holder.innerHTML = markup;
      cardTemplate = holder.querySelector("#menu-card-template");
      if (!cardTemplate) throw new Error("Menu card template is missing");
      render();
    })
    .catch(error => {
      console.error("Menu card template error:", error);
      grid.innerHTML = '<p class="menu-empty">قالب کارت غذا بارگذاری نشد.</p>';
    });

  function render() {
    const term = (search?.value || "").trim().toLocaleLowerCase("fa");
    const result = foods.filter(food =>
      (category === "all" || food.category === category) &&
      (food.name.toLocaleLowerCase("fa").includes(term) || food.description.toLocaleLowerCase("fa").includes(term))
    );
    grid.replaceChildren();
    result.forEach(food => {
      if (!cardTemplate) return;
      const fragment = cardTemplate.content.cloneNode(true);
      const image = fragment.querySelector(".menu-card-image-source");
      image.src = food.image; image.alt = food.name;
      fragment.querySelector(".menu-card-name").textContent = food.name;
      fragment.querySelector(".menu-food-category").textContent = food.label;
      fragment.querySelector(".menu-card-description").textContent = food.description;
      fragment.querySelector(".menu-food-price").textContent = food.price;
      fragment.querySelector(".menu-card-reserve").href = "pages/reservation.html?food=" + encodeURIComponent(food.name);
      grid.append(fragment);
    });
    if (empty) empty.hidden = result.length > 0;
  }
  search?.addEventListener("input", render);
  buttons.forEach(button => button.addEventListener("click", () => {
    category = button.dataset.category || "all";
    buttons.forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    render();
  }));
});

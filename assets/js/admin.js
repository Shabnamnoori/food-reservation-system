/* Admin demo: LocalStorage front-end only; not secure server authorization */
document.addEventListener("DOMContentLoaded", () => {
  const RES_KEY = "frs_reservations", FOOD_KEY = "frs_admin_foods";
  const $ = id => document.getElementById(id);
  const read = key => { try { const x = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(x) ? x : []; } catch(e) { console.error(e); return []; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const fa = n => String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[+d]);
  const status = s => ({pending:["در انتظار بررسی","pending"],approved:["تأییدشده","approved"],confirmed:["تأییدشده","approved"],cancelled:["لغوشده","cancelled"],completed:["انجام‌شده","completed"]}[s || "pending"] || ["نامشخص","pending"]);

  if ($("admin-today")) {
    $("admin-today").textContent = new Date().toLocaleDateString("fa-IR",{year:"numeric",month:"long",day:"numeric"});
    const rows = read(RES_KEY);
    $("stat-total").textContent = fa(rows.length);
    $("stat-pending").textContent = fa(rows.filter(x => (x.status || "pending")==="pending").length);
    $("stat-approved").textContent = fa(rows.filter(x => ["approved","confirmed"].includes(x.status)).length);
    $("stat-cancelled").textContent = fa(rows.filter(x => x.status==="cancelled").length);
    const body = $("recent-reservations"), latest = [...rows].sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0)).slice(0,6);
    $("dashboard-empty").hidden = latest.length > 0;
    latest.forEach(r => {
      const tr = document.createElement("tr");
      [r.id||"—",r.customerName||r.userName||"—",r.foodName||"—",r.date||"—"].forEach((v,i)=>{const td=document.createElement("td");td.textContent=v;if(i===0)td.className="admin-code";tr.append(td);});
      const td=document.createElement("td"), badge=document.createElement("span"), [label,cls]=status(r.status);badge.className=`admin-status ${cls}`;badge.textContent=label;td.append(badge);tr.append(td);body.append(tr);
    });
  }

  if ($("admin-reservations-body")) {
    const body=$("admin-reservations-body"), search=$("admin-reservation-search"), filter=$("admin-status-filter");
    function render() {
      const term=search.value.trim().toLocaleLowerCase("fa"), selected=filter.value;
      const list=read(RES_KEY).filter(r=>{
        const s=r.status||"pending", ok=selected==="all"||(selected==="approved"?["approved","confirmed"].includes(s):s===selected);
        return ok&&`${r.id||""} ${r.customerName||""} ${r.userName||""} ${r.foodName||""}`.toLocaleLowerCase("fa").includes(term);
      }).sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0));
      body.replaceChildren();$("reservations-empty").hidden=list.length>0;
      list.forEach(r=>{
        const tr=document.createElement("tr");
        [`${r.id||"—"}`,r.customerName||r.userName||"—",`${r.foodName||"—"} (${r.quantity||1} پرس)`,`${r.date||"—"} / ${r.mealTime||"—"}`].forEach((v,i)=>{const td=document.createElement("td");td.textContent=v;if(i===0)td.className="admin-code";tr.append(td);});
        const cell=document.createElement("td"), badge=document.createElement("span"),[label,cls]=status(r.status);badge.className=`admin-status ${cls}`;badge.textContent=label;cell.append(badge);tr.append(cell);
        const action=document.createElement("td"), select=document.createElement("select");select.className="admin-action-select";select.setAttribute("aria-label",`تغییر وضعیت رزرو ${r.id||""}`);
        [["pending","در انتظار"],["approved","تأیید"],["cancelled","لغو"],["completed","انجام‌شده"]].forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;if((r.status||"pending")===v||(v==="approved"&&r.status==="confirmed"))o.selected=true;select.append(o);});
        select.addEventListener("change",()=>{const all=read(RES_KEY),i=all.findIndex(x=>String(x.id)===String(r.id));if(i<0)return;all[i].status=select.value;write(RES_KEY,all);render();window.dispatchEvent(new Event("reservationStatusChanged"));});
        action.append(select);tr.append(action);body.append(tr);
      });
    }
    search.addEventListener("input",render);filter.addEventListener("change",render);
    window.addEventListener("storage",e=>{if(e.key===RES_KEY)render();});render();
  }

  if ($("admin-food-form")) {
    const form=$("admin-food-form"), feedback=$("food-form-feedback");
    function renderFoods(){
      const foods=read(FOOD_KEY), list=$("admin-food-list");$("admin-food-count").textContent=`${fa(foods.length)} مورد`;list.replaceChildren();$("admin-food-empty").hidden=foods.length>0;
      foods.forEach(food=>{const item=document.createElement("div");item.className="admin-food-item";const info=document.createElement("div"),name=document.createElement("strong"),detail=document.createElement("small");name.textContent=food.name;detail.textContent=`${Number(food.price).toLocaleString("fa-IR")} تومان · ${food.categoryLabel}`;info.append(name,detail);item.append(info);list.append(item);});
    }
    form.addEventListener("submit",e=>{
      e.preventDefault();const name=$("food-name").value.trim(),price=Number($("food-price").value),category=$("food-category").value;
      if(!name||!Number.isFinite(price)||price<=0||!category){feedback.textContent="نام، قیمت معتبر و دسته‌بندی را وارد کنید.";feedback.className="admin-feedback error";return;}
      const labels={iranian:"غذای ایرانی",kebab:"کباب",fastfood:"فست‌فود"}, foods=read(FOOD_KEY);
      foods.unshift({id:`FD-${Date.now()}`,name,price,category,categoryLabel:labels[category],image:$("food-image").value.trim(),description:$("food-description").value.trim(),createdAt:new Date().toISOString()});
      write(FOOD_KEY,foods);form.reset();feedback.textContent="غذا در فهرست مدیریتی همین مرورگر ذخیره شد.";feedback.className="admin-feedback";renderFoods();
    });
    renderFoods();
  }
});
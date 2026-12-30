// Shows the items from data.js and runs the basket. Nothing is sent anywhere.
{
  const { key, items, noun } = SHOP;
  const $ = (id) => document.getElementById(id);
  const money = (n) => "$" + n.toFixed(2);
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  const save = () => { try { localStorage.setItem(key, JSON.stringify(cart)); } catch {} };
  const lines = () => Object.entries(cart).map(([k, n]) => { const [id, size] = k.split("|"); return { k, n, size, item: items.find((i) => i.id === id) }; }).filter((l) => l.item);

  // Items and filter
  const cats = ["All", ...new Set(items.map((i) => i.cat))];
  let cat = "All";
  function list() {
    $("filter").innerHTML = cats.map((c) => `<button type="button" aria-pressed="${c === cat}">${c}</button>`).join("");
    $("list").innerHTML = items.filter((i) => cat === "All" || i.cat === cat).map((i) => `
      <li class="item" data-id="${i.id}">
        <div class="pic"><img src="img/${i.img}.webp" alt="${i.name}" loading="lazy"></div>
        <h3>${i.name}</h3><p>${i.text}</p>
        ${i.sizes ? `<label>Size <select aria-label="Size for ${i.name}">${i.sizes.map((s) => `<option>${s}</option>`).join("")}</select></label>` : ""}
        <div class="buy"><strong>${money(i.price)}</strong><button class="btn add" type="button" aria-label="Add ${i.name} to ${noun}">Add</button></div>
      </li>`).join("");
    document.dispatchEvent(new Event("listed"));
  }
  function add(k, img) {
    cart[k] = (cart[k] || 0) + 1; draw();
    document.dispatchEvent(new CustomEvent("added", { detail: img }));
  }
  document.addEventListener("take", (e) => add(e.detail.id, e.detail.img));
  $("filter").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; cat = b.textContent; list(); [...$("filter").children].find((x) => x.textContent === cat).focus(); };
  $("list").onclick = (e) => {
    if (!e.target.closest(".add")) return;
    const li = e.target.closest("li"), size = li.querySelector("select")?.value;
    const k = li.dataset.id + (size ? "|" + size : "");
    add(k, li.querySelector("img"));
    e.target.textContent = "Added"; setTimeout(() => (e.target.textContent = "Add"), 1200);
  };

  // Basket
  const box = $("cart");
  function draw() {
    save();
    const l = lines(), count = l.reduce((a, x) => a + x.n, 0), sum = l.reduce((a, x) => a + x.n * x.item.price, 0);
    $("open").textContent = `${noun[0].toUpperCase() + noun.slice(1)} (${count})`;
    $("rows").innerHTML = l.length ? l.map((x) => `<li><span>${x.item.name}${x.size ? `, size ${x.size}` : ""}<br><small>${money(x.item.price * x.n)}</small></span>
      <span class="qty"><button type="button" data-k="${x.k}" data-d="-1" aria-label="One less ${x.item.name}">−</button>${x.n}<button type="button" data-k="${x.k}" data-d="1" aria-label="One more ${x.item.name}">+</button></span></li>`).join("") : `<li>Your ${noun} is empty.</li>`;
    $("sum").textContent = money(sum);
    $("pay").disabled = !count;
  }
  $("rows").onclick = (e) => {
    const { k, d } = e.target.dataset; if (!k) return;
    cart[k] += +d; if (cart[k] < 1) delete cart[k]; draw();
    (box.querySelector(`[data-k="${k}"][data-d="${d}"]`) || $("shut")).focus();
  };
  $("open").onclick = () => { $("done").textContent = ""; box.showModal(); };
  $("shut").onclick = () => box.close();
  box.onclick = (e) => { if (e.target === box) box.close(); };
  $("pay").onclick = () => { cart = {}; draw(); $("done").textContent = "Thank you! This is a demo shop, so no order was sent and nothing was charged."; $("shut").focus(); };
  list(); draw();
}

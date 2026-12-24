const $ = id => document.getElementById(id),
    TEXT = {zh: ["数据目录", "搜索...", "EN"], en: ["Data Directory", "Search...", "中文"]},
    {data, CATA} = await fetch("./data.json").then(r => r.json());

let isEN = new URLSearchParams(location.search).get("lang") === "en";

const clean = s => s.replace(/^【.*?】/, ""),
    txt = v => isEN ? CATA[v] || v : v,
    name = i => isEN ? i["English-title"] || clean(i.title) : clean(i.title),
    match = (i, k) => !k || [i.title, i["English-title"], i.cata].some(v => v?.toLowerCase().includes(k)),
    hl = (s, k) => k ? s.replace(new RegExp(`(${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"), '<span class="hl">$1</span>') : s;

const render = (k = "") => {
    const map = {};
    data.forEach(i => {
        if (match(i, k)) (map[i.cata] ||= []).push(
            `<div class="item"><a href="https://www.goofish.com/item?id=${i.itemId}" target="_blank" rel="noopener">${hl(name(i), k)}</a></div>`
        );
    });
    $("app").innerHTML = Object.entries(map).map(([c, v]) =>
        `<div class="card"><div class="card-header">${hl(`${txt(c)} (${v.length})`, k)}</div><div class="grid">${v.join("")}</div></div>`
    ).join("");
};

const erlin = () => {
    const [t, s, b] = TEXT[isEN ? "en" : "zh"];
    $("title").innerText = t;
    $("search").placeholder = s;
    $("langBtn").innerText = b;
};

$("search").oninput = e => render(e.target.value.trim().toLowerCase());

$("langBtn").onclick = () => {
    isEN = !isEN;
    const u = new URL(location);
    u.searchParams.set("lang", isEN ? "en" : "zh");
    history.replaceState(null, "", u);
    erlin();
    render($("search").value.trim().toLowerCase());
};

$("app").onclick = e => {
    const h = e.target.closest(".card-header");
    if (h) h.nextElementSibling.classList.toggle("hide");
};

erlin();
render();

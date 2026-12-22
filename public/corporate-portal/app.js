"use strict";

const D = (typeof module !== "undefined" && module.exports)
  ? require("./data.js")
  : (typeof window !== "undefined" ? window.__CORP_DATA__ : null);

if (!D) {
  throw new Error("data.js could not be loaded for preview build");
}

const { audiences, audienceIconKeys, iconSvg, groups, pageRows, status, xsOpenThailand } = D;

  // 41 หน้าที่ตอบ 200 ตาม audit §2
  const REGISTRY_PATHS = new Set([
    "/", "/developers", "/developers/quickstart", "/developers/authentication",
    "/developers/api/spec", "/developers/api/query", "/developers/errors",
    "/developers/integrations", "/login",
    ...groups.flatMap(g => g.items.map(i => i.url))
  ]);

/* ============================================================
   Audience grid + detail
   ============================================================ */
function svgFor(key) {
  const s = iconSvg[key];
  if (!s) return "";
  return s;
}

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k === "textContent") node.textContent = v;
      else if (k === "html") node.insertAdjacentHTML("beforeend", v);
      else if (v === true) node.setAttribute(k, "");
      else if (v == null) node.removeAttribute(k);
      else node.setAttribute(k, String(v));
    }
  }
  if (children) {
    for (const c of children) {
      if (typeof c === "string") node.appendChild(document.createTextNode(c));
      else if (c && c.nodeType) node.appendChild(c);
    }
  }
  return node;
}

function renderAudiences() {
  const grid = document.getElementById("audienceGrid");
  if (!grid) return;
  grid.innerHTML = "";
  audiences.forEach((a, i) => {
    const card = el("button", {
      class: "audience-card",
      "aria-selected": i === 0 ? "true" : "false",
      "aria-controls": "audienceDetail",
      role: "tab",
      type: "button",
      tabindex: i === 0 ? 0 : -1
    }, [
      el("span", {class:"audience-card__icon", html: svgFor(audienceIconKeys[a.id])}),
      el("span", {class:"audience-card__body"}, [
        el("p", {class:"audience-card__title", textContent:a.label}),
        el("p", {class:"audience-card__sub", textContent:a.sub})
      ])
    ]);
    card.addEventListener("click", () => renderAudienceDetail(a));
    grid.appendChild(card);
  });
}

function renderAudienceDetail(a) {
  const container = document.getElementById("audienceDetail");
  container.setAttribute("role", "tabpanel");
  container.setAttribute("aria-labelledby", "audienceHead");
  if (!container) return;
  const cards = document.querySelectorAll("#audienceGrid .audience-card");
  cards.forEach((c, i) => c.setAttribute("aria-selected", i === audiences.indexOf(a) ? "true" : "false"));

  const wrap = el("div", {class:"audience-detail__inner"}, [
    el("div", {class:"audience-detail__head"}, [
      el("h2", {class:"audience-detail__title", id:"audienceHead", textContent:a.label}),
      el("p", {class:"audience-detail__count", textContent:"กลุ่มผู้ใช้ · "+audiences.indexOf(a)+1+" / "+audiences.length})
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"คำอธิบาย"}),
      el("p", {textContent:a.description})
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"ทางเข้าใช้งาน"}),
      el("div", {class:"audience-block__cta"}, a.entries.map(e =>
        el("a", {class:"link-btn", href:e.href, target:"_blank", rel:"noreferrer", textContent:e.label},
           [el("span", {class:"arrow", textContent:"↗"})])
      ))
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"ความสามารถ"}),
      el("ul", {class:"audience-list"}, a.capabilities.map(c =>
        el("li", {textContent:c})
      ))
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"ช่องทางเชื่อมต่อ"}),
      el("ul", {class:"audience-list"}, a.channels.map(c =>
        el("li", {textContent:c})
      ))
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"ช่องทางขอความร่วมมือ"}),
      el("ul", {class:"audience-list"}, (a.cooperation || []).map(c =>
        el("li", {textContent:c})
      ))
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"เอกสารอ้างอิง"}),
      el("div", {class:"audience-chips"}, a.docs.map(d =>
        el("a", {class:"chip", href:d.href || "#", target:"_blank", rel:"noreferrer", "aria-label":d.label, textContent:d.label})
      ))
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"ช่องว่าง (ยังไม่มีจริง)"}),
      el("p", {class:"audience-gap", textContent:a.gap})
    ])
  ]);
  container.appendChild(wrap);

  // initial collapse on first render? We show expanded by default.
}

/* ============================================================
   Catalog (groups + filter + search)
   ============================================================ */
const AUDIENCE_ORDER = ["all","users","developers","providers","infra","partners","investors","education"];

function renderCatalog() {
  const groupsEl = document.getElementById("catalogGroups");
  const countEl = document.getElementById("catalogCount");
  if (!groupsEl) return;

  // build master item list per group
  const byGroup = {};
  groups.forEach(g => {
    byGroup[g.key] = g.items;
  });

  // initial render of all groups (filter only hides items; groups stay for structure)
  renderGroupHTML(groupsEl, byGroup, (id) => true);

  // count
  const total = groups.reduce((n,g) => n + g.items.length, 0);
  countEl.textContent = "แสดง "+total+" รายการใน "+groups.length+" หมวด";

  // filter chips
  document.querySelectorAll(".catalog-toolbar .filter .chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".catalog-toolbar .filter .chip").forEach(c => c.classList.toggle("is-on", c === chip));
      const audience = chip.getAttribute("data-audience");
      applyFilter(audience, byGroup, groupsEl);
    });
  });

  // search
  const searchInput = document.getElementById("catalogSearch");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const audience = document.querySelector(".catalog-toolbar .filter .chip.is-on").getAttribute("data-audience");
      const q = searchInput.value.trim().toLowerCase();
      applyFilter(audience, byGroup, groupsEl, q);
    });
  }
}

function applyFilter(audience, byGroup, groupsEl, q) {
  renderGroupHTML(groupsEl, byGroup, (item) => {
    const matchAudience = audience === "all" || (item.audiences || []).includes(audience);
    const matchText = !q || (!q || item.label.toLowerCase().includes(q) || (item.desc||"").toLowerCase().includes(q));
    return matchAudience && matchText;
  });
  const total = groups.reduce((n,g) => n + g.items.length, 0);
  const shown = groups.reduce((n,g) => n + g.items.filter(it => {
    const matchAudience = audience === "all" || (it.audiences || []).includes(audience);
    const matchText = !q || it.label.toLowerCase().includes(q) || (it.desc||"").toLowerCase().includes(q);
    return matchAudience && matchText;
  }).length, 0);
  const countEl = document.getElementById("catalogCount");
  if (countEl) countEl.textContent = "แสดง "+shown+" / "+total+" รายการ";

  const empty = document.getElementById("catalogEmpty");
  if (empty) empty.hidden = shown > 0;
}

function renderGroupHTML(groupsEl, byGroup, predicate) {
  groupsEl.innerHTML = "";
  groups.forEach(g => {
    const groupWrap = el("section", {class:"catalog-group"}, [
      el("div", {class:"catalog-group__head"}, [
        el("h3", {textContent:g.title}),
        g.note ? el("p", {class:"group-note", textContent:g.note}) : null
      ]),
      el("div", {class:"catalog-group__body"}, [])
    ]);
    const body = groupWrap.querySelector(".catalog-group__body");
    g.items.forEach(item => {
      if (!predicate(item)) return;
      const groupIcon = iconSvg[g.icon] || iconSvg.user || "";
      const hasDoc = !!item.doc;
      const noLink = (item.doc === null);
      const itemEl = el("article", {class:"catalog-item"}, [
        el("span", {class:"catalog-item__icon", html: groupIcon}),
        el("div", {class:"catalog-item__meta"}, [
          el("span", {class:"tag", textContent: (item.audiences || []).map(a => ({
            users:"ผู้ใช้งาน",
            developers:"นักพัฒนา",
            providers:"ผู้ให้บริการเทคโนโลยี",
            infra:"โครงสร้างพื้นฐาน",
            partners:"พันธมิตร",
            investors:"นักลงทุน",
            education:"การศึกษาและวิจัย"
          }[a])).filter(Boolean).join(" · ")})
        ]),
        el("div", {class:"catalog-item__body"}, [
          el("p", {class:"catalog-item__desc", textContent: item.desc})
        ]),
        el("div", {class:"catalog-item__actions"}, [
          el("a", {class:"catalog-item__link", href:"https://dnaos.dev"+item.url, target:"_blank", rel:"noreferrer", textContent:"คู่มือ ↗"}, [
            el("span", {class:"tilde", textContent:"↗"})
          ]),
          hasDoc
            ? el("a", {class:"catalog-item__doc", href:item.doc.href, target:"_blank", rel:"noreferrer", textContent:item.doc.label}, [
                el("span", {class:"doc-label", textContent:"(เอกสารผู้ให้บริการ)"})
              ])
            : el("span", {class:"catalog-item__empty", textContent:"ไม่มีเอกสารผู้ให้บริการ"})
        ])
      ]);
      body.appendChild(itemEl);
    });
    groupsEl.appendChild(groupWrap);
  });
}

/* ============================================================
   Page table
   ============================================================ */
function renderPageTable() {
  const tbody = document.getElementById("pageTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  pageRows.forEach(row => {
    const tr = el("tr", {}, [
      el("td", {class:"cat", textContent:row.cat}),
      el("td", {class:"pages-list"}, row.pages.map((p, i) => {
        const text = String(p).replace(/`/g, "");
        const m = String(p).match(/^`([^`]+)`/);
        const path = m && /^\//.test(m[1]) && REGISTRY_PATHS.has(m[1]) ? m[1] : null;
        return path
          ? el("a", {href:"https://dnaos.dev"+path, target:"_blank", rel:"noreferrer", textContent:text})
          : el("span", {class:"no-link", textContent:text});
      })),
      el("td", {class:"pointer"}, row.links.map(l => el("a", {href:l, target:"_blank", rel:"noreferrer", textContent:"ดูที่เว็บ ↗"}))),
      el("td", {class:"pointer", textContent:row.note})
    ]);
    tbody.appendChild(tr);
  });
}

/* ============================================================
   Status lists
   ============================================================ */
function renderStatus() {
  const broken = document.getElementById("brokenList");
  const noLink = document.getElementById("noLinkList");
  const duplicate = document.getElementById("duplicateList");
  const decisions = document.getElementById("decisionList");
  if (!broken || !noLink || !duplicate || !decisions) return;

  broken.innerHTML = "";
  status.broken.forEach(b => {
    const li = el("li", {}, [
      el("strong", {textContent:b.label}),
      el("span", {textContent:" — "+b.note}),
      el("span", {textContent:"("+b.kind+")"})
    ]);
    broken.appendChild(li);
  });

  noLink.innerHTML = "";
  status.noLink.forEach(n => {
    const li = el("li", {class:"internal"}, [
      el("strong", {textContent:n.label}),
      el("span", {textContent:" — "+(n.kind||"ไม่มีปลายทาง")})
    ]);
    noLink.appendChild(li);
  });

  duplicate.innerHTML = "";
  status.duplicate.forEach(d => {
    const li = el("li", {}, [
      el("strong", {textContent:d.label}),
      el("span", {textContent:" — "+(d.kind||"รายการซ้ำ")})
    ]);
    duplicate.appendChild(li);
  });

  decisions.innerHTML = "";
  status.decisions.forEach(d => {
    const li = el("li", {}, [
      el("b", {textContent:d.title}),
      el("span", {textContent:d.text})
    ]);
    decisions.appendChild(li);
  });
}

/* ============================================================
   XS OPEN THAILAND vision
   ============================================================ */
function renderXsOpen() {
  const container = document.getElementById("xsOpenContainer");
  if (!container || !xsOpenThailand) return;
  container.innerHTML = "";
  const v = xsOpenThailand;
  const wrap = el("div", {class:"xsopen__inner"}, [
    el("div", {class:"xsopen__head"}, [
      el("p", {class:"kicker", textContent:"Vision · XS OPEN THAILAND"}),
      el("h2", {textContent:v.name}),
      el("p", {class:"xsopen__role", textContent:v.role}),
      el("p", {class:"xsopen__sep", textContent:v.separateFrom})
    ]),
    el("p", {class:"xsopen__desc", textContent:v.description}),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"คำอธิบาย"}),
      el("p", {textContent:v.summary})
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"ความสามารถ"}),
      el("ul", {class:"audience-list"}, v.capabilities.map(c => el("li", {textContent:c})))
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"ช่องทางเข้าใช้งาน"}),
      el("ul", {class:"audience-list"}, v.channels.map(c => el("li", {textContent:c})))
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"ช่องทางขอความร่วมมือ"}),
      el("ul", {class:"audience-list"}, v.cooperation.map(c => el("li", {textContent:c})))
    ]),
    el("section", {class:"audience-block"}, [
      el("p", {class:"audience-block__label", textContent:"ช่องว่าง (ยังไม่มีจริง)"}),
      el("p", {class:"audience-gap", textContent:v.gap})
    ])
  ]);
  container.appendChild(wrap);
}

/* ============================================================
   Init
   ============================================================ */
function init() {
  renderAudiences();
  renderAudienceDetail(audiences[0]);
  renderCatalog();
  renderPageTable();
  renderStatus();
  renderXsOpen();
}

if (typeof window !== "undefined") {
  window.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

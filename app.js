const services = [
  {
    id: "poster",
    name: "海报推文包",
    icon: "i-file",
    color: "#ffe1db",
    text: "活动海报、推文头图、门店内容排版",
    price: "80-300元",
    days: 3
  },
  {
    id: "ppt",
    name: "PPT美化",
    icon: "i-briefcase",
    color: "#dcecff",
    text: "10-20页商业展示、路演材料优化",
    price: "300-800元",
    days: 5
  },
  {
    id: "survey",
    name: "校园快调",
    icon: "i-chart",
    color: "#d9f0ea",
    text: "匿名问卷、基础统计、3页结论",
    price: "500-1000元",
    days: 7
  },
  {
    id: "excel",
    name: "Excel看板",
    icon: "i-ledger",
    color: "#fff0d5",
    text: "销售表、库存表、可视化数据面板",
    price: "300-1000元",
    days: 5
  },
  {
    id: "video",
    name: "短视频剪辑",
    icon: "i-send",
    color: "#f1e7ff",
    text: "30秒至2分钟活动回顾或产品素材",
    price: "200-800元",
    days: 6
  },
  {
    id: "event",
    name: "活动执行",
    icon: "i-check",
    color: "#e8efd4",
    text: "流程表、物料清单、现场协助",
    price: "500-2000元",
    days: 10
  }
];

const seedOrders = [
  {
    id: 260601,
    service: "poster",
    customerType: "校园周边商户",
    title: "咖啡店毕业季推文",
    contact: "林店长",
    deadline: "2026-06-12",
    budget: 260,
    detail: "需要一张公众号头图和一篇短推文，素材已准备。",
    status: "进行中",
    owner: "E宣组",
    createdAt: "2026-06-08"
  },
  {
    id: 260602,
    service: "survey",
    customerType: "校友企业",
    title: "AI办公需求快调",
    contact: "周师兄",
    deadline: "2026-06-18",
    budget: 900,
    detail: "只需要匿名统计和结论页，不收集个人联系方式。",
    status: "待合规审核",
    owner: "外联组",
    createdAt: "2026-06-08"
  },
  {
    id: 260603,
    service: "ppt",
    customerType: "社区组织",
    title: "公益项目路演PPT",
    contact: "陈老师",
    deadline: "2026-06-15",
    budget: 600,
    detail: "已有初稿15页，需要统一版式和数据图表。",
    status: "已入账",
    owner: "网技组",
    createdAt: "2026-06-06"
  }
];

const state = {
  mode: "client",
  view: "home",
  filter: "all",
  orders: []
};

const storeKey = "sparkOrderDeskOrders";

const els = {
  serviceGrid: document.querySelector("#serviceGrid"),
  serviceSelect: document.querySelector("#serviceSelect"),
  orderForm: document.querySelector("#orderForm"),
  orderList: document.querySelector("#orderList"),
  ledgerList: document.querySelector("#ledgerList"),
  toast: document.querySelector("#toast"),
  statusFilter: document.querySelector("#statusFilter"),
  modeLabel: document.querySelector("#modeLabel"),
  stats: {
    pending: document.querySelector("#statPending"),
    doing: document.querySelector("#statDoing"),
    revenue: document.querySelector("#statRevenue"),
    return: document.querySelector("#statReturn"),
    ledgerRevenue: document.querySelector("#ledgerRevenue")
  }
};

function loadOrders() {
  const saved = localStorage.getItem(storeKey);
  state.orders = saved ? JSON.parse(saved) : seedOrders;
}

function saveOrders() {
  localStorage.setItem(storeKey, JSON.stringify(state.orders));
}

function yuan(value) {
  return `${Number(value).toLocaleString("zh-CN")}元`;
}

function getService(id) {
  return services.find((service) => service.id === id) || services[0];
}

function icon(id) {
  return `<svg><use href="#${id}"></use></svg>`;
}

function renderServices() {
  els.serviceGrid.innerHTML = services.map((service) => `
    <button class="service-card" type="button" data-service="${service.id}">
      <span class="service-icon" style="background:${service.color}">${icon(service.icon)}</span>
      <h4>${service.name}</h4>
      <p>${service.text}</p>
      <span class="price">${service.price}</span>
    </button>
  `).join("");

  els.serviceSelect.innerHTML = services.map((service) => `
    <option value="${service.id}">${service.name} · ${service.price}</option>
  `).join("");
}

function statusClass(status) {
  return {
    "待评估": "pending",
    "待合规审核": "review",
    "进行中": "doing",
    "待验收": "accept",
    "已入账": "done"
  }[status] || "pending";
}

function nextAction(status) {
  return {
    "待评估": ["送合规审核", "待合规审核"],
    "待合规审核": ["确认接单", "进行中"],
    "进行中": ["提交验收", "待验收"],
    "待验收": ["验收入账", "已入账"],
    "已入账": ["查看台账", "已入账"]
  }[status] || ["更新状态", "待评估"];
}

function renderOrders() {
  const orders = state.orders.filter((order) => state.filter === "all" || order.status === state.filter);

  if (!orders.length) {
    els.orderList.innerHTML = `<div class="empty">当前没有符合条件的订单</div>`;
    return;
  }

  els.orderList.innerHTML = orders.map((order) => {
    const service = getService(order.service);
    const [actionLabel] = nextAction(order.status);
    const isDone = order.status === "已入账";
    return `
      <article class="order-card">
        <header>
          <div>
            <h4>${order.title}</h4>
            <p>${service.name} · ${order.customerType}</p>
          </div>
          <span class="status ${statusClass(order.status)}">${order.status}</span>
        </header>
        <p>${order.detail}</p>
        <div class="order-meta">
          <span>${yuan(order.budget)}</span>
          <span>${order.deadline}</span>
          <span>${order.owner || "待分派"}</span>
        </div>
        <div class="order-actions">
          <button type="button" data-jump="order">复制需求</button>
          <button class="primary-action" type="button" data-next="${order.id}" ${isDone ? "data-ledger=true" : ""}>${actionLabel}</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderLedger() {
  const done = state.orders.filter((order) => order.status === "已入账");

  if (!done.length) {
    els.ledgerList.innerHTML = `<div class="empty">还没有入账订单</div>`;
    return;
  }

  els.ledgerList.innerHTML = done.map((order) => {
    const service = getService(order.service);
    return `
      <div class="ledger-row">
        <div>
          <strong>${order.title}</strong>
          <span>${service.name} · ${order.createdAt}</span>
        </div>
        <div class="amount">${yuan(order.budget)}</div>
      </div>
    `;
  }).join("");
}

function renderStats() {
  const pending = state.orders.filter((order) => order.status === "待评估" || order.status === "待合规审核").length;
  const doing = state.orders.filter((order) => order.status === "进行中" || order.status === "待验收").length;
  const revenue = state.orders
    .filter((order) => order.status === "已入账")
    .reduce((sum, order) => sum + Number(order.budget), 0);
  const returned = Math.round(revenue * 0.4);

  els.stats.pending.textContent = pending;
  els.stats.doing.textContent = doing;
  els.stats.revenue.textContent = revenue >= 1000 ? `${(revenue / 1000).toFixed(1)}k` : revenue;
  els.stats.return.textContent = returned >= 1000 ? `${(returned / 1000).toFixed(1)}k` : returned;
  els.stats.ledgerRevenue.textContent = yuan(revenue);
}

function renderAll() {
  renderOrders();
  renderLedger();
  renderStats();
  els.modeLabel.textContent = state.mode === "client" ? "客户视图" : "内部视图";
}

function switchView(view) {
  state.view = view;
  document.querySelectorAll(".view").forEach((node) => {
    node.classList.toggle("active", node.id === `view-${view}`);
  });
  document.querySelectorAll(".tab").forEach((node) => {
    node.classList.toggle("active", node.dataset.view === view);
  });
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll(".seg").forEach((node) => {
    node.classList.toggle("active", node.dataset.mode === mode);
  });
  renderAll();
  showToast(mode === "client" ? "已切换到客户下单视图" : "已切换到内部接单视图");
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    els.toast.classList.remove("show");
  }, 1800);
}

function addOrder(formData) {
  const today = new Date().toISOString().slice(0, 10);
  const order = {
    id: Date.now(),
    service: formData.get("service"),
    customerType: formData.get("customerType"),
    title: formData.get("title").trim(),
    contact: formData.get("contact").trim(),
    deadline: formData.get("deadline"),
    budget: Number(formData.get("budget")),
    detail: formData.get("detail").trim(),
    status: "待评估",
    owner: "",
    createdAt: today
  };

  state.orders.unshift(order);
  saveOrders();
  renderAll();
  switchView("orders");
  showToast("需求已提交，等待接单评估");
}

function advanceOrder(orderId) {
  const order = state.orders.find((item) => item.id === Number(orderId));
  if (!order) return;

  const [, nextStatus] = nextAction(order.status);
  if (order.status === "已入账") {
    switchView("ledger");
    return;
  }

  order.status = nextStatus;
  if (nextStatus === "进行中" && !order.owner) {
    order.owner = "外联组";
  }
  saveOrders();
  renderAll();
  showToast(`订单已更新为：${nextStatus}`);
}

function setDefaultDate() {
  const input = els.orderForm.elements.deadline;
  const date = new Date();
  date.setDate(date.getDate() + 5);
  input.value = date.toISOString().slice(0, 10);
}

function resetDemo() {
  state.orders = seedOrders.map((order) => ({ ...order }));
  saveOrders();
  renderAll();
  showToast("演示数据已重置");
}

document.addEventListener("click", (event) => {
  const tab = event.target.closest(".tab");
  const jump = event.target.closest("[data-jump]");
  const service = event.target.closest("[data-service]");
  const mode = event.target.closest(".seg");
  const next = event.target.closest("[data-next]");

  if (tab) switchView(tab.dataset.view);
  if (jump) switchView(jump.dataset.jump);
  if (service) {
    els.serviceSelect.value = service.dataset.service;
    switchView("order");
  }
  if (mode) setMode(mode.dataset.mode);
  if (next) advanceOrder(next.dataset.next);
});

els.orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addOrder(new FormData(els.orderForm));
  els.orderForm.reset();
  setDefaultDate();
});

els.statusFilter.addEventListener("change", (event) => {
  state.filter = event.target.value;
  renderOrders();
});

document.querySelector("#resetDemo").addEventListener("click", resetDemo);

loadOrders();
renderServices();
setDefaultDate();
renderAll();

/* Banking dashboard logic */
(() => {
  const STORAGE_KEY = "fab_dashboard_v2";

  const selectors = {
    loginOverlay: "#loginOverlay",
    loginForm: "#loginForm",
    signupForm: "#signupForm",
    showLoginBtn: "#showLoginBtn",
    showSignupBtn: "#showSignupBtn",
    backToLogin: "#backToLogin",
    loginUsername: "#loginUsername",
    loginPassword: "#loginPassword",
    signupUsername: "#signupUsername",
    signupPassword: "#signupPassword",
    signupConfirm: "#signupConfirm",

    userFullName: "#userFullName",
    ownerName: "#ownerName",
    accountNumber: "#accountNumber",
    balance: "#balance",
    lastUpdated: "#last-updated",
    recentActivity: "#recentActivity",
    recentSummary: "#recentSummary",

    accountSelect: "#accountSelect",
    sendBtn: "#sendBtn",
    receiveBtn: "#receiveBtn",
    manageBtn: "#manageBtn",
    logoutBtn: "#logoutBtn",

    searchInput: "#searchInput",
    filterType: "#filterType",
    filterCategory: "#filterCategory",
    exportBtn: "#exportBtn",
    statementBtn: "#statementBtn",

    transactionsBody: "#transactionsBody",

    fabAddTxn: "#fabAddTxn",

    modal: "#modal",
    modalTitle: "#modalTitle",
    closeModal: "#closeModal",
    transactionForm: "#transactionForm",
    txDate: "#txDate",
    txDescription: "#txDescription",
    txFrom: "#txFrom",
    txTo: "#txTo",
    txMode: "#txMode",
    txType: "#txType",
    txCategory: "#txCategory",
    txAmount: "#txAmount",
    transferFields: "#transferFields",
    txFromAccount: "#txFromAccount",
    txToAccount: "#txToAccount",
    cancelBtn: "#cancelBtn",

    manageModal: "#manageModal",
    closeManage: "#closeManage",
    recurringBtn: "#recurringBtn",
    settingsBtn: "#settingsBtn",

    toastContainer: "#toastContainer",

    balanceChart: "#balanceChart",
    categoryChart: "#categoryChart",
    spendingTrendChart: "#spendingTrendChart",

    statBalance: "#statBalance",
    statUpdated: "#statUpdated",
    statChange: "#statChange",
    statBreakdown: "#statBreakdown",
    statPending: "#statPending",
  };

  const DEFAULT_USER = {
    id: "user_1",
    username: "user",
    password: "password",
    fullName: "OSEMENE CLARK DESTINY",
    accounts: [
      {
        id: "account_checking",
        name: "Everyday Checking",
        type: "Checking",
        number: "1234 5678 9012",
        balance: 10000000,
        transactions: [
          {
            id: "txn_1",
            date: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10),
            description: "Grocery Market",
            from: "Grocery Store",
            to: "You",
            category: "Food",
            type: "debit",
            amount: 122.47,
            mode: "normal",
          },
          {
            id: "txn_2",
            date: new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10),
            description: "Salary",
            from: "Employer",
            to: "You",
            category: "Income",
            type: "credit",
            amount: 4500.0,
            mode: "normal",
          },
          {
            id: "txn_3",
            date: new Date(Date.now() - 1 * 86400000).toISOString().slice(0, 10),
            description: "Coffee",
            from: "Coffee Shop",
            to: "You",
            category: "Food",
            type: "debit",
            amount: 8.75,
            mode: "normal",
          },
        ],
      },
      {
        id: "account_savings",
        name: "Rainy Day Savings",
        type: "Savings",
        number: "9876 5432 1098",
        balance: 2500000,
        transactions: [],
      },
    ],
  };

  const state = {
    data: null,
    currentUserId: null,
    currentAccountId: null,
    charts: {
      balance: null,
      category: null,
      spending: null,
    },
  };

  function $(selector) {
    return document.querySelector(selector);
  }

  function $all(selector) {
    return Array.from(document.querySelectorAll(selector));
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
  }

  function loadData() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        state.data = JSON.parse(stored);
        return;
      }
    } catch (e) {
      console.warn("Failed to parse stored data", e);
    }

    state.data = {
      users: [DEFAULT_USER],
      currentUserId: null,
    };
    saveData();
  }

  function getCurrentUser() {
    if (!state.data || !state.data.users) return null;
    return state.data.users.find((u) => u.id === state.currentUserId) || null;
  }

  function getCurrentAccount() {
    const user = getCurrentUser();
    if (!user || !user.accounts) return null;
    return user.accounts.find((acct) => acct.id === state.currentAccountId) || user.accounts[0];
  }

  function formatMoney(value) {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value);
  }

  function formatShortDate(dateString) {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function pluralize(value, singular, plural) {
    return value === 1 ? singular : plural;
  }

  function randomBetween(min, max) {
    return Math.round(min + Math.random() * (max - min));
  }

  function seedRecentTransactions(account, days = 30) {
    if (!account || !Array.isArray(account.transactions)) return;

    const baseBalance = 10000000;

    const categories = ["Income", "Rent", "Food", "Utilities", "Shopping", "Travel", "Entertainment", "Health"];
    const vendors = {
      Income: ["ACME Corp", "Star Tech", "Direct Deposit"],
      Rent: ["Landlord", "Property Management"],
      Food: ["Cafe Nero", "Green Grocery", "City Deli", "Burger Barn"],
      Utilities: ["Power Grid", "Water Co.", "Internet Co.", "Gas Co."],
      Shopping: ["Tech Shop", "Bookstore", "Home Goods", "Clothing Co."],
      Travel: ["Taxi Co.", "Airline", "Train Co.", "RideShare"],
      Entertainment: ["Cinema", "Music Venue", "Gym", "Streaming Service"],
      Health: ["Pharmacy", "Doctor's Office", "Dental Care", "Yoga Studio"],
    };

    const templates = {
      Income: ["Salary", "Bonus", "Payment"],
      Rent: ["Monthly rent", "Rent payment"],
      Food: ["Coffee", "Lunch", "Groceries", "Dinner"],
      Utilities: ["Monthly bill", "Service charge", "Subscription"],
      Shopping: ["Purchase", "Order", "Retail"],
      Travel: ["Ride", "Ticket", "Booking"],
      Entertainment: ["Ticket", "Subscription", "Event"],
      Health: ["Visit", "Medication", "Consultation"],
    };

    const today = new Date();
    const transactions = [];
    let netChange = 0;

    // Add salary every 14 days and rent on the 5th of each month.
    const salaryAmount = randomBetween(3200, 4500);
    const rentAmount = randomBetween(1500, 2100);

    for (let i = 0; i < days; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - (days - 1 - i));
      const date = d.toISOString().slice(0, 10);

      const dayOfMonth = d.getDate();
      const isSalaryDay = dayOfMonth === 1 || dayOfMonth === 15;
      const isRentDay = dayOfMonth === 5;

      if (isSalaryDay) {
        transactions.push({
          id: `txn_salary_${date}`,
          date,
          description: `Salary - ${vendors.Income[0]}`,
          from: vendors.Income[0],
          to: "You",
          category: "Income",
          type: "credit",
          mode: "normal",
          amount: salaryAmount,
        });
        netChange += salaryAmount;
      }

      if (isRentDay) {
        transactions.push({
          id: `txn_rent_${date}`,
          date,
          description: `Rent - ${vendors.Rent[0]}`,
          from: "You",
          to: vendors.Rent[0],
          category: "Rent",
          type: "debit",
          mode: "normal",
          amount: rentAmount,
        });
        netChange -= rentAmount;
      }

      const dailyExpenses = randomBetween(1, 3);
      for (let j = 0; j < dailyExpenses; j++) {
        const category = categories[randomBetween(2, categories.length - 1)];
        const type = "debit";
        const amount = randomBetween(25, 420);
        const vendor = vendors[category][randomBetween(0, vendors[category].length - 1)];
        const template = templates[category][randomBetween(0, templates[category].length - 1)];

        transactions.push({
          id: `txn_${category.toLowerCase()}_${date}_${j}_${Math.round(Math.random() * 1e6)}`,
          date,
          description: `${template} @ ${vendor}`,
          from: "You",
          to: vendor,
          category,
          type,
          mode: "normal",
          amount,
        });

        netChange -= amount;
      }
    }

    // Adjust one transaction to keep balance around baseBalance.
    if (transactions.length) {
      const adjustment = -netChange;
      if (adjustment !== 0) {
        const idx = randomBetween(0, transactions.length - 1);
        const txn = transactions[idx];
        if (txn.type === "debit") {
          txn.amount = Math.max(1, txn.amount + adjustment);
        } else {
          txn.amount = Math.max(1, txn.amount - adjustment);
        }
      }
    }

    account.transactions = transactions;
    account.balance = baseBalance;
  }

  function toast(message, type = "success", duration = 2500) {
    const container = $(selectors.toastContainer);
    if (!container) return;
    const toastEl = document.createElement("div");
    toastEl.className = `toast ${type}`;
    toastEl.textContent = message;
    container.appendChild(toastEl);

    const timeout = setTimeout(() => {
      toastEl.classList.add("fadeOut");
      toastEl.addEventListener("animationend", () => toastEl.remove());
    }, duration);

    toastEl.addEventListener("click", () => {
      clearTimeout(timeout);
      toastEl.remove();
    });
  }

  function setLoadingState(isLoading) {
    const balanceEl = $(selectors.balance);
    if (!balanceEl) return;
    if (isLoading) {
      balanceEl.innerHTML = "<span class='loading'>Loading…</span>";
    }
  }

  function updateSummary() {
    const account = getCurrentAccount();
    if (!account) return;

    $(selectors.balance).textContent = formatMoney(account.balance);
    $(selectors.accountNumber).textContent = `Acct # ${account.number}`;
    $(selectors.ownerName).textContent = getCurrentUser()?.fullName || "—";

    const lastTxn = account.transactions
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

    if (lastTxn) {
      $(selectors.recentActivity).textContent = `${account.transactions.length} ${pluralize(account.transactions.length, "transaction", "transactions")}`;
      $(selectors.recentSummary).textContent = `${lastTxn.description} • ${formatMoney(lastTxn.amount)}`;
      $(selectors.lastUpdated).textContent = `Updated ${formatShortDate(lastTxn.date)}`;
    } else {
      $(selectors.recentActivity).textContent = "No recent activity";
      $(selectors.recentSummary).textContent = "Start by adding a transaction.";
      $(selectors.lastUpdated).textContent = "—";
    }

    // Update stats
    const stats = computeStats(account);
    $(selectors.statBalance).textContent = formatMoney(account.balance);
    $(selectors.statUpdated).textContent = `Updated ${formatShortDate(lastTxn?.date)}`;
    $(selectors.statChange).textContent = `${formatMoney(stats.netChange)} (${stats.netChange >= 0 ? "+" : ""}${((stats.netChange / (account.balance - stats.netChange || 1)) * 100).toFixed(1)}%)`;
    $(selectors.statBreakdown).textContent = `${formatMoney(stats.totalIn)} in / ${formatMoney(stats.totalOut)} out`;
    $(selectors.statPending).textContent = formatMoney(stats.pending);
  }

  function computeStats(account) {
    const last30 = new Date();
    last30.setDate(last30.getDate() - 30);
    const recent = account.transactions.filter((t) => new Date(t.date) >= last30);

    const totalIn = recent
      .filter((t) => t.type === "credit")
      .reduce((sum, t) => sum + t.amount, 0);
    const totalOut = recent
      .filter((t) => t.type === "debit")
      .reduce((sum, t) => sum + t.amount, 0);

    const netChange = totalIn - totalOut;
    const pending = 0; // placeholder for future feature

    return { totalIn, totalOut, netChange, pending };
  }

  function getCategoryIcon(category) {
    const map = {
      Income: "💰",
      Rent: "🏠",
      Food: "🍔",
      Utilities: "💡",
      Shopping: "🛍️",
      Travel: "✈️",
      Entertainment: "🎬",
      Health: "💊",
      Default: "💳",
    };
    return map[category] || map.Default;
  }

  function buildTransactionCard(transaction, runningBalance) {
    const card = document.createElement("article");
    card.className = "transaction-card";

    const icon = document.createElement("div");
    icon.className = "transaction-icon";
    icon.textContent = getCategoryIcon(transaction.category);

    const details = document.createElement("div");
    details.className = "transaction-details";

    const title = document.createElement("div");
    title.className = "transaction-title";
    title.textContent = transaction.description;

    const meta = document.createElement("div");
    meta.className = "transaction-meta";
    meta.innerHTML = `
      <span>${formatShortDate(transaction.date)}</span>
      <span>${transaction.category}</span>
      <span>${transaction.from} → ${transaction.to}</span>
      <span>Balance: ${formatMoney(runningBalance)}</span>
    `;

    details.appendChild(title);
    details.appendChild(meta);

    const amount = document.createElement("div");
    amount.className = `transaction-amount ${transaction.type === "credit" ? "credit" : "debit"}`;
    amount.textContent = `${transaction.type === "credit" ? "+" : "-"}${formatMoney(transaction.amount)}`;

    const actions = document.createElement("div");
    actions.className = "transaction-actions";

    const repeatBtn = document.createElement("button");
    repeatBtn.className = "btn";
    repeatBtn.textContent = "Repeat";
    repeatBtn.type = "button";
    repeatBtn.addEventListener("click", () => {
      openTransactionModal(transaction.type, {
        date: new Date().toISOString().slice(0, 10),
        description: transaction.description,
        from: transaction.from,
        to: transaction.to,
        category: transaction.category,
        type: transaction.type,
        amount: transaction.amount,
      });
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.type = "button";
    deleteBtn.addEventListener("click", () => deleteTransaction(transaction.id));

    actions.appendChild(repeatBtn);
    actions.appendChild(deleteBtn);

    card.appendChild(icon);
    card.appendChild(details);
    card.appendChild(amount);
    card.appendChild(actions);

    return card;
  }

  function renderTransactions() {
    const account = getCurrentAccount();
    if (!account) return;

    const tbody = $(selectors.transactionsBody);
    tbody.innerHTML = "";

    const search = $(selectors.searchInput).value.trim().toLowerCase();
    const typeFilter = $(selectors.filterType).value;
    const categoryFilter = $(selectors.filterCategory).value;

    const transactions = account.transactions
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .filter((txn) => {
        const matchesSearch = [txn.description, txn.from, txn.to].some((field) => field.toLowerCase().includes(search)) || txn.amount.toString().includes(search);
        const matchesType = typeFilter === "all" || txn.type === typeFilter || (typeFilter === "transfer" && txn.mode === "transfer");
        const matchesCategory = categoryFilter === "all" || txn.category === categoryFilter;
        return matchesSearch && matchesType && matchesCategory;
      });

    if (!transactions.length) {
      const tr = document.createElement("tr");
      tr.className = "empty-row";
      tr.innerHTML = `<td colspan="8">No matching transactions. Try adding one.</td>`;
      tbody.appendChild(tr);
      return;
    }

    let runningBalance = account.balance;
    for (const txn of transactions) {
      const row = buildRow(txn, runningBalance);
      tbody.appendChild(row);
      // Move balance backwards in time for the next row
      if (txn.type === "debit") {
        runningBalance += txn.amount;
      } else {
        runningBalance -= txn.amount;
      }
    }

    populateCategoryFilter(account.transactions);
  }

  function populateCategoryFilter(transactions) {
    const select = $(selectors.filterCategory);
    if (!select) return;

    const categories = [...new Set(transactions.map((t) => t.category))].sort();
    const current = select.value;

    select.innerHTML = `<option value="all">All categories</option>`;
    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      select.appendChild(option);
    });

    if (["all", ...categories].includes(current)) {
      select.value = current;
    }
  }

  function updateAccountSelect() {
    const user = getCurrentUser();
    const select = $(selectors.accountSelect);
    if (!user || !select) return;

    select.innerHTML = "";
    user.accounts.forEach((acct) => {
      const option = document.createElement("option");
      option.value = acct.id;
      option.textContent = `${acct.name} (${acct.type})`;
      select.appendChild(option);
    });

    if (!state.currentAccountId && user.accounts.length) {
      state.currentAccountId = user.accounts[0].id;
    }

    select.value = state.currentAccountId || user.accounts[0]?.id;
  }

  function syncCharts() {
    const account = getCurrentAccount();
    if (!account) return;

    const transactions = account.transactions.slice().sort((a, b) => new Date(a.date) - new Date(b.date));

    let dateLabels;
    let balanceSeries;
    let categoryTotals;
    let spendingTotals;

    if (!transactions.length) {
      const today = new Date();
      const baseBalance = account.balance || 10000000;
      dateLabels = Array.from({ length: 30 }, (_, idx) => {
        const d = new Date(today);
        d.setDate(today.getDate() - (29 - idx));
        return d.toISOString().slice(0, 10);
      });
      balanceSeries = dateLabels.map(() => baseBalance);
      categoryTotals = { "No activity": 1 };
      spendingTotals = { "No spending": 1 };
    } else {
      dateLabels = Array.from(new Set(transactions.map((t) => t.date))).sort();

      const totalNetChange = transactions.reduce((sum, t) => sum + (t.type === "credit" ? t.amount : -t.amount), 0);
      const baseline = account.balance - totalNetChange;

      balanceSeries = [];
      let running = baseline;

      dateLabels.forEach((date) => {
        const slice = transactions.filter((t) => t.date === date);
        slice.forEach((t) => {
          running += t.type === "credit" ? t.amount : -t.amount;
        });
        balanceSeries.push(running);
      });

      categoryTotals = transactions.reduce((acc, t) => {
        if (!acc[t.category]) acc[t.category] = 0;
        acc[t.category] += t.type === "credit" ? t.amount : -t.amount;
        return acc;
      }, {});

      spendingTotals = transactions
        .filter((t) => t.type === "debit")
        .reduce((acc, t) => {
          if (!acc[t.category]) acc[t.category] = 0;
          acc[t.category] += t.amount;
          return acc;
        }, {});
    }

    const colors = ["#1c6dd0", "#ff6f61", "#1b9a56", "#fcb040", "#6b5b95", "#ff7b8f"];

    const balanceCtx = $(selectors.balanceChart)?.getContext("2d");
    const categoryCtx = $(selectors.categoryChart)?.getContext("2d");
    const spendingCtx = $(selectors.spendingTrendChart)?.getContext("2d");

    if (balanceCtx) {
      state.charts.balance?.destroy();
      state.charts.balance = new Chart(balanceCtx, {
        type: "line",
        data: {
          labels: dateLabels,
          datasets: [
            {
              label: "Balance",
              data: balanceSeries,
              borderColor: "rgba(28, 109, 208, 0.9)",
              backgroundColor: "rgba(28, 109, 208, 0.25)",
              fill: true,
              tension: 0.35,
              pointRadius: 4,
              pointHoverRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false },
            tooltip: { mode: "index", intersect: false },
          },
          scales: {
            x: { grid: { display: false } },
            y: { ticks: { callback: (val) => formatMoney(val) } },
          },
        },
      });
    }

    if (categoryCtx) {
      state.charts.category?.destroy();
      state.charts.category = new Chart(categoryCtx, {
        type: "doughnut",
        data: {
          labels: Object.keys(categoryTotals),
          datasets: [
            {
              data: Object.values(categoryTotals).map((v) => Math.abs(v)),
              backgroundColor: Object.keys(categoryTotals).map((_, idx) => colors[idx % colors.length]),
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: "bottom" },
            tooltip: {
              callbacks: {
                label: (context) => `${context.label}: ${formatMoney(context.raw)}`,
              },
            },
          },
        },
      });
    }

    if (spendingCtx) {
      state.charts.spending?.destroy();

      state.charts.spending = new Chart(spendingCtx, {
        type: "bar",
        data: {
          labels: Object.keys(spendingTotals),
          datasets: [
            {
              label: "Spending",
              data: Object.values(spendingTotals),
              backgroundColor: "rgba(255, 111, 97, 0.85)",
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false },
          },
          scales: {
            x: { grid: { display: false } },
            y: { ticks: { callback: (val) => formatMoney(val) } },
          },
        },
      });
    }
  }

  function openModal(modalEl) {
    modalEl.classList.remove("hidden");
    requestAnimationFrame(() => modalEl.classList.add("visible"));
  }

  function closeModal(modalEl) {
    modalEl.classList.add("hidden");
    modalEl.classList.remove("visible");
  }

  function openTransactionModal(mode = "normal", preset = {}) {
    const modal = $(selectors.modal);
    if (!modal) return;

    $(selectors.txDate).value = preset.date || new Date().toISOString().slice(0, 10);
    $(selectors.txDescription).value = preset.description || "";
    $(selectors.txFrom).value = preset.from || (mode === "credit" ? "Employer" : "You");
    $(selectors.txTo).value = preset.to || "You";
    $(selectors.txMode).value = preset.mode || mode;
    $(selectors.txType).value = preset.type || (mode === "credit" ? "credit" : "debit");
    $(selectors.txCategory).value = preset.category || "Other";
    $(selectors.txAmount).value = preset.amount || "";

    renderAccountOptions();
    toggleTransferFields();

    $(selectors.modalTitle).textContent = `Add ${mode === "credit" ? "Income" : "Expense"}`;
    openModal(modal);
  }

  function renderAccountOptions() {
    const user = getCurrentUser();
    if (!user) return;

    const fromSelect = $(selectors.txFromAccount);
    const toSelect = $(selectors.txToAccount);
    if (!fromSelect || !toSelect) return;

    const prevFrom = fromSelect.value;
    const prevTo = toSelect.value;

    fromSelect.innerHTML = "";
    toSelect.innerHTML = "";

    user.accounts.forEach((acct) => {
      const optionA = document.createElement("option");
      optionA.value = acct.id;
      optionA.textContent = acct.name;
      fromSelect.appendChild(optionA);

      const optionB = document.createElement("option");
      optionB.value = acct.id;
      optionB.textContent = acct.name;
      toSelect.appendChild(optionB);
    });

    if ([...fromSelect.options].some((opt) => opt.value === prevFrom)) {
      fromSelect.value = prevFrom;
    }
    if ([...toSelect.options].some((opt) => opt.value === prevTo)) {
      toSelect.value = prevTo;
    }
  }

  function toggleTransferFields() {
    const mode = $(selectors.txMode).value;
    const transferFields = $(selectors.transferFields);
    if (!transferFields) return;
    transferFields.classList.toggle("hidden", mode !== "transfer");
  }

  function applyTransaction(evt) {
    evt.preventDefault();
    const account = getCurrentAccount();
    if (!account) return;

    const date = $(selectors.txDate).value;
    const description = $(selectors.txDescription).value.trim();
    const from = $(selectors.txFrom).value.trim();
    const to = $(selectors.txTo).value.trim();
    const mode = $(selectors.txMode).value;
    const type = $(selectors.txType).value;
    const category = $(selectors.txCategory).value;
    const amount = Number($(selectors.txAmount).value);

    if (!description || !amount || Number.isNaN(amount)) {
      toast("Please provide a valid description and amount.", "error");
      return;
    }

    const txn = {
      id: `txn_${Date.now()}`,
      date,
      description,
      from,
      to,
      category,
      type,
      mode,
      amount,
    };

    account.transactions.unshift(txn);

    // adjust balances
    if (mode === "transfer") {
      const fromAcct = getCurrentUser().accounts.find((a) => a.id === $(selectors.txFromAccount).value);
      const toAcct = getCurrentUser().accounts.find((a) => a.id === $(selectors.txToAccount).value);
      if (!fromAcct || !toAcct || fromAcct.id === toAcct.id) {
        toast("Please choose two different accounts for transfer.", "error");
        return;
      }
      fromAcct.balance -= amount;
      toAcct.balance += amount;
      toast(`Transferred ${formatMoney(amount)} from ${fromAcct.name} to ${toAcct.name}.`);
    } else {
      if (type === "debit") {
        account.balance -= amount;
      } else {
        account.balance += amount;
      }
      toast(`${type === "credit" ? "Received" : "Spent"} ${formatMoney(amount)}.`);
    }

    saveData();
    handleAccountChange();
    closeModal($(selectors.modal));
  }

  function deleteTransaction(txnId) {
    const account = getCurrentAccount();
    if (!account) return;

    const index = account.transactions.findIndex((t) => t.id === txnId);
    if (index === -1) return;

    const txn = account.transactions[index];
    account.transactions.splice(index, 1);

    if (txn.type === "debit") {
      account.balance += txn.amount;
    } else {
      account.balance -= txn.amount;
    }

    saveData();
    handleAccountChange();
    toast("Transaction removed.", "success");
  }

  function handleAccountChange() {
    updateSummary();
    renderTransactions();
    syncCharts();
  }

  function openManageModal() {
    const modal = $(selectors.manageModal);
    if (!modal) return;
    openModal(modal);
  }

  function closeManageModal() {
    const modal = $(selectors.manageModal);
    if (!modal) return;
    closeModal(modal);
  }

  function exportCsv() {
    const account = getCurrentAccount();
    if (!account) return;

    const headings = ["Date", "Description", "From", "To", "Category", "Type", "Amount", "Balance"].join(",");
    let balance = account.balance;
    const rows = account.transactions
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((txn) => {
        balance += txn.type === "credit" ? txn.amount : -txn.amount;
        return [
          txn.date,
          `"${txn.description}"`,
          txn.from,
          txn.to,
          txn.category,
          txn.type,
          txn.amount.toFixed(2),
          balance.toFixed(2),
        ].join(",");
      });

    const csv = [headings, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `FAB-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("CSV exported.", "success");
  }

  function printStatement() {
    const account = getCurrentAccount();
    if (!account) return;

    const rows = account.transactions
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map(
        (txn) => `
          <tr>
            <td>${formatShortDate(txn.date)}</td>
            <td>${txn.description}</td>
            <td>${txn.from}</td>
            <td>${txn.to}</td>
            <td>${txn.category}</td>
            <td>${txn.type}</td>
            <td>${formatMoney(txn.amount)}</td>
          </tr>`
      )
      .join("");

    const html = `
      <html>
        <head>
          <title>Statement - ${account.name}</title>
          <style>
            body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 24px; }
            h1 { margin-bottom: 14px; }
            table { width: 100%; border-collapse: collapse; margin-top: 14px; }
            th, td { padding: 10px 8px; border: 1px solid #ddd; text-align: left; }
            th { background: #f4f6fb; }
          </style>
        </head>
        <body>
          <h1>Statement – ${account.name}</h1>
          <p>Account owner: ${getCurrentUser().fullName}</p>
          <p>Balance: ${formatMoney(account.balance)}</p>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>From</th>
                <th>To</th>
                <th>Category</th>
                <th>Type</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
          <script>window.onload = () => { window.print(); window.onafterprint = () => window.close(); };</script>
        </body>
      </html>
    `;

    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  }

  function showLoginOverlay(showSignup = false) {
    const overlay = $(selectors.loginOverlay);
    const loginPane = $("#loginPane");
    const signupPane = $("#signupPane");
    const loginBtn = $(selectors.showLoginBtn);
    const signupBtn = $(selectors.showSignupBtn);
    if (!overlay || !loginPane || !signupPane || !loginBtn || !signupBtn) return;

    loginPane.classList.toggle("hidden", showSignup);
    signupPane.classList.toggle("hidden", !showSignup);
    loginBtn.classList.toggle("active", !showSignup);
    signupBtn.classList.toggle("active", showSignup);
    overlay.classList.remove("hidden");
  }

  function hideLoginOverlay() {
    const overlay = $(selectors.loginOverlay);
    if (!overlay) return;
    overlay.classList.add("hidden");
    overlay.style.display = "none";
  }

  function showLoginOverlay(showSignup = false) {
    const overlay = $(selectors.loginOverlay);
    const loginPane = $("#loginPane");
    const signupPane = $("#signupPane");
    const loginBtn = $(selectors.showLoginBtn);
    const signupBtn = $(selectors.showSignupBtn);
    if (!overlay || !loginPane || !signupPane || !loginBtn || !signupBtn) return;

    overlay.style.display = "grid";
    loginPane.classList.toggle("hidden", showSignup);
    signupPane.classList.toggle("hidden", !showSignup);
    loginBtn.classList.toggle("active", !showSignup);
    signupBtn.classList.toggle("active", showSignup);
    overlay.classList.remove("hidden");
  }

  function handleLogin(evt) {
    evt.preventDefault();
    const username = $(selectors.loginUsername).value.trim();
    const password = $(selectors.loginPassword).value;
    const user = state.data.users.find((u) => u.username === username && u.password === password);

    if (!user) {
      toast("Invalid credentials. Try user/password.", "error");
      const passwordInput = $(selectors.loginPassword);
      if (passwordInput) {
        passwordInput.value = "";
        passwordInput.focus();
      }
      return;
    }

    state.currentUserId = user.id;
    state.currentAccountId = user.accounts[0]?.id;
    state.data.currentUserId = user.id;
    saveData();

    hideLoginOverlay();
    initializeDashboard();
    toast(`Welcome back, ${user.fullName}!`);
  }

  function handleSignup(evt) {
    evt.preventDefault();
    const username = $(selectors.signupUsername).value.trim();
    const password = $(selectors.signupPassword).value;
    const confirm = $(selectors.signupConfirm).value;

    if (!username || !password) {
      toast("Please fill in both username and password.", "error");
      return;
    }

    if (password !== confirm) {
      toast("Passwords do not match.", "error");
      return;
    }

    if (state.data.users.some((u) => u.username === username)) {
      toast("This username is already taken.", "error");
      return;
    }

    const newUser = {
      id: `user_${Date.now()}`,
      username,
      password,
      fullName: "OSEMENE CLARK DESTINY",
      accounts: [
        {
          id: `account_${Date.now()}`,
          name: "My Checking",
          type: "Checking",
          number: String(Math.floor(1000 + Math.random() * 9000)) + " " + String(Math.floor(1000 + Math.random() * 9000)) + " " + String(Math.floor(1000 + Math.random() * 9000)),
          balance: 5000,
          transactions: [],
        },
      ],
    };

    state.data.users.push(newUser);
    saveData();

    toast("Account created. You can now sign in.", "success");
    showLoginOverlay(false);
  }

  function handleLogout() {
    state.currentUserId = null;
    state.currentAccountId = null;
    state.data.currentUserId = null;
    saveData();
    showLoginOverlay(false);
    showLoginOverlay();
  }

  function bindEvents() {
    $(selectors.loginForm)?.addEventListener("submit", handleLogin);
    $(selectors.signupForm)?.addEventListener("submit", handleSignup);
    $(selectors.showLoginBtn)?.addEventListener("click", () => showLoginOverlay(false));
    $(selectors.showSignupBtn)?.addEventListener("click", () => showLoginOverlay(true));
    $(selectors.backToLogin)?.addEventListener("click", () => showLoginOverlay(false));

    $(selectors.accountSelect)?.addEventListener("change", (evt) => {
      state.currentAccountId = evt.target.value;
      handleAccountChange();
    });

    $(selectors.sendBtn)?.addEventListener("click", () => openTransactionModal("debit", { from: "You", to: "Merchant" }));
    $(selectors.receiveBtn)?.addEventListener("click", () => openTransactionModal("credit", { from: "Employer", to: "You" }));
    $(selectors.manageBtn)?.addEventListener("click", openManageModal);
    $(selectors.logoutBtn)?.addEventListener("click", handleLogout);
    $(selectors.searchInput)?.addEventListener("input", renderTransactions);
    $(selectors.filterType)?.addEventListener("change", renderTransactions);
    $(selectors.filterCategory)?.addEventListener("change", renderTransactions);
    $(selectors.exportBtn)?.addEventListener("click", exportCsv);
    $(selectors.statementBtn)?.addEventListener("click", printStatement);

    $(selectors.fabAddTxn)?.addEventListener("click", () => openTransactionModal("debit"));
    $(selectors.closeModal)?.addEventListener("click", () => closeModal($(selectors.modal)));
    $(selectors.txMode)?.addEventListener("change", toggleTransferFields);
    $(selectors.transactionForm)?.addEventListener("submit", applyTransaction);
    $(selectors.cancelBtn)?.addEventListener("click", () => closeModal($(selectors.modal)));

    $(selectors.closeManage)?.addEventListener("click", closeManageModal);
    $(selectors.recurringBtn)?.addEventListener("click", () => toast("Recurring transactions coming soon!", "success"));
    $(selectors.settingsBtn)?.addEventListener("click", () => toast("Account settings coming soon!", "success"));

    $(selectors.manageModal)?.addEventListener("click", (evt) => {
      if (evt.target === evt.currentTarget) closeManageModal();
    });

    $(selectors.modal)?.addEventListener("click", (evt) => {
      if (evt.target === evt.currentTarget) closeModal(evt.currentTarget);
    });

    document.body.addEventListener("click", (evt) => {
      const deleteBtn = evt.target.closest("button[data-action='delete']");
      if (deleteBtn) {
        deleteTransaction(deleteBtn.dataset.id);
      }
    });
  }

  function initializeDashboard() {
    const user = getCurrentUser();
    if (!user) return;

    $(selectors.userFullName).textContent = user.fullName;

    // Ensure accounts have a realistic 30-day transaction history
    user.accounts.forEach((acct) => {
      if (!acct.transactions || acct.transactions.length === 0) {
        seedRecentTransactions(acct, 30);
      }
    });

    const account = getCurrentAccount();
    if (account && (!account.transactions || account.transactions.length === 0)) {
      account.balance = 10000000; // fallback, should be set by seedRecentTransactions
    }

    saveData();
    updateAccountSelect();
    handleAccountChange();
  }

  function init() {
    loadData();
    bindEvents();

    const lastUserId = state.data.currentUserId;
    if (lastUserId) {
      state.currentUserId = lastUserId;
      state.currentAccountId = getCurrentUser()?.accounts[0]?.id;
      hideLoginOverlay();
      initializeDashboard();
    } else {
      showLoginOverlay(false);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();

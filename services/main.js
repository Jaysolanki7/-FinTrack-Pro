import { getStore, clearStore, setStore } from "./Store.js";
import { consumeFlashNotification, setFlashNotification, showNotification } from "./notification.js";
import { showConfirmDialog } from "./confirmDialog.js";
let usernameEle = document.querySelector("#username");
let SettingsUsernameele = document.querySelector("#settings-username");
let settingCurrency = document.querySelector("#settingCurrency");
let saveChangesBtn = document.querySelector(".save-changes-btn");
let user = getStore("user");
if (!user) {
  window.location.href = "./login.html";
} else {
  console.log("Login successful");
  usernameEle.textContent = user.username;
  SettingsUsernameele.value = user.username;
  settingCurrency.value = user.currency;
  consumeFlashNotification();
}

const logoutButton = document.querySelector("#logout-button");
if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    showConfirmDialog({
      title: "Logout",
      message: "Are you sure you want to logout?",
      confirmText: "Logout",
      cancelText: "Stay",
      type: "warning",
    }).then((confirmed) => {
      if (!confirmed) return;

      if (clearStore("user")) {
        setFlashNotification("Logout successful", "success");
        window.location.href = "./login.html";
      }
    });
  });
}

saveChangesBtn.addEventListener("click", (e) => {
  e.preventDefault();
  const newUsername = SettingsUsernameele?.value?.trim();
  const newCurrency = settingCurrency?.value;

  if (!newUsername || !newCurrency) {
    return;
  }

  const oldUsername = user.username;
  const oldTransactionKey = `allTransition${oldUsername}`;
  const newTransactionKey = `allTransition${newUsername}`;

  if (newUsername !== oldUsername) {
    const existingTransactions = getStore(oldTransactionKey) || [];
    setStore(existingTransactions, newTransactionKey);
    clearStore(oldTransactionKey);

    user.username = newUsername;
  }

  user.currency = newCurrency;

  setStore(user, "user");
  usernameEle.textContent = user.username;
  SettingsUsernameele.value = user.username;
  settingCurrency.value = user.currency;
  updateAllTransitions();
  showNotification("Profile updated successfully", "update");
});
const currentBalanceEle = document.querySelector("#currentBalance");
const totalIncomeEle = document.querySelector("#totalIncome");
const totalExpenseEle = document.querySelector("#totalExpense");
const totalTransationsEle = document.querySelector("#totalTransations");

const allTransactionList = getStore(`allTransition${user.username}`) || [];
const transactionTableBody = document.getElementById("transactionTableBody");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
let transactionSearchTerm = "";
let transactionTypeValue = "all";

if (transactionTableBody) {
  transactionTableBody.addEventListener("click", handleTransactionAction);
}

if (searchInput) {
  searchInput.addEventListener("input", (event) => {
    transactionSearchTerm = event.target.value.trim().toLowerCase();
    displayAllTransactions();
  });
}

if (typeFilter) {
  typeFilter.addEventListener("change", (event) => {
    transactionTypeValue = event.target.value;
    displayAllTransactions();
  });
}

function handleTransactionAction(event) {
  const editButton = event.target.closest(".edit-btn");
  const deleteButton = event.target.closest(".delete-btn");

  if (editButton) {
    const index = Number(editButton.dataset.index);
    editTransaction(index);
    return;
  }

  if (deleteButton) {
    const index = Number(deleteButton.dataset.index);
    deleteTransaction(index);
  }
}

function calculateTransactionTotals() {
  let totalIncome = 0;
  let totalExpenses = 0;
  let currentBalance = 0;

  allTransactionList.forEach((transaction) => {
    const amount = parseFloat(transaction.Amount) || 0;
    if (transaction.type === "income") {
      totalIncome += amount;
    } else if (transaction.type === "expense") {
      totalExpenses += amount;
    }
  });
  currentBalance = totalIncome - totalExpenses;

  return { totalIncome, totalExpenses, currentBalance };
}
function updateDashboardCardData() {
  const { totalIncome, totalExpenses, currentBalance } =
    calculateTransactionTotals();

  currentBalanceEle.textContent = `${user.currency}${currentBalance}`;
  totalIncomeEle.textContent = `${user.currency}${totalIncome}`;
  totalExpenseEle.textContent = `${user.currency}${totalExpenses}`;
  totalTransationsEle.textContent = allTransactionList.length;
}
updateDashboardCardData();
displayAllTransactions();

function updateChartData() {
  if (!chartInstance) return;

  const { totalIncome, totalExpenses } = calculateTransactionTotals();
  let maxYaxisValue = totalIncome > totalExpenses ? totalIncome : totalExpenses;

  chartInstance.scales.y.max = maxYaxisValue;
  chartInstance.data.datasets[0].data = [totalIncome];
  chartInstance.data.datasets[1].data = [totalExpenses];
  chartInstance.update("none");
}

function updateAllTransitions() {
  updateDashboardCardData();
  updateChartData();
  displayAllTransactions();
}

function displayAllTransactions() {
  if (!transactionTableBody) return;

  transactionTableBody.innerHTML = "";
  const filteredTransactions = allTransactionList.filter((transaction) => {
    const searchValue = [
      transaction.Date,
      transaction.Description,
      transaction.Category,
      transaction.Amount,
      transaction.type,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      transactionSearchTerm.length === 0 ||
      searchValue.includes(transactionSearchTerm);
    const matchesType =
      transactionTypeValue === "all" ||
      transaction.type === transactionTypeValue;

    return matchesSearch && matchesType;
  });

  if (allTransactionList.length === 0) {
    transactionTableBody.innerHTML =
      '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #999;">No transactions yet</td></tr>';
    return;
  }

  if (filteredTransactions.length === 0) {
    transactionTableBody.innerHTML =
      '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #999;">No matching transactions found</td></tr>';
    return;
  }

  filteredTransactions.forEach((transaction) => {
    const index = allTransactionList.indexOf(transaction);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${transaction.Date}</td>
      <td>${transaction.Description}</td>
      <td>${transaction.Category}</td>
      <td style="color: ${transaction.type === "income" ? "#166534" : "#991b1b"}; font-weight: 600;">
        ${transaction.type === "income" ? "+" : "-"}${user.currency}${parseFloat(transaction.Amount).toFixed(2)}
      </td>
      <td style="display: flex; gap: 15px; align-items: center;">
        <button class="edit-btn" data-index="${index}">
          <i class="fa-solid fa-pen"></i>
        </button>
        <button class="delete-btn" data-index="${index}">
          <i class="fa-solid fa-trash"></i>
        </button>
      </td>
    `;
    transactionTableBody.appendChild(row);
  });
}

function getChartColors() {
  const root = document.documentElement;
  const styles = getComputedStyle(root);

  return {
    textColor: styles.getPropertyValue("--chart-text").trim(),
    gridColor: styles.getPropertyValue("--chart-grid").trim(),
    tooltipBg: styles.getPropertyValue("--chart-tooltip").trim(),
  };
}

let chartInstance = null;

function updateChartColors() {
  if (!chartInstance) return;

  const colors = getChartColors();

  chartInstance.options.plugins.legend.labels.color = colors.textColor;
  chartInstance.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
  chartInstance.options.plugins.tooltip.titleColor = colors.textColor;
  chartInstance.options.plugins.tooltip.bodyColor = colors.textColor;

  chartInstance.options.scales.y.ticks.color = colors.textColor;
  chartInstance.options.scales.y.grid.color = colors.gridColor;
  chartInstance.options.scales.x.ticks.color = colors.textColor;
  chartInstance.options.scales.x.grid.color = colors.gridColor;

  chartInstance.update("none");
}

function initializeChart() {
  const chartCanvas = document.getElementById("cashFlowChart");
  if (!chartCanvas) {
    console.log("Chart canvas not found");
    return;
  }

  try {
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }

    const ctx = chartCanvas.getContext("2d");
    const colors = getChartColors();
    const { totalIncome, totalExpenses } = calculateTransactionTotals();
    let maxYaxisValue =
      totalIncome > totalExpenses ? totalIncome : totalExpenses;
    chartInstance = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Income vs Expenses"],
        datasets: [
          {
            label: "Income",
            data: [totalIncome],
            backgroundColor: "#166534",
            borderRadius: 8,
            borderColor: "#166534",
            borderWidth: 1,
          },
          {
            label: "Expenses",
            data: [totalExpenses],
            backgroundColor: "#991b1b",
            borderRadius: 8,
            borderColor: "#991b1b",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: "top",
            labels: {
              font: {
                size: 14,
                family: "'Inter', sans-serif",
                weight: "600",
              },
              padding: 20,
              color: colors.textColor,
            },
          },
          tooltip: {
            backgroundColor: colors.tooltipBg,
            padding: 12,
            titleFont: {
              size: 14,
            },
            bodyFont: {
              size: 13,
            },
            cornerRadius: 8,
            titleColor: colors.textColor,
            bodyColor: colors.textColor,
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: maxYaxisValue || 10000,
            ticks: {
              font: {
                family: "'Inter', sans-serif",
                size: 8,
              },
              color: colors.textColor,
              callback: function (value) {
                return "$" + value.toLocaleString();
              },
            },
            grid: {
              color: colors.gridColor,
            },
          },
          x: {
            ticks: {
              font: {
                family: "'Inter', sans-serif",
                size: 12,
              },
              color: colors.textColor,
            },
            grid: {
              color: colors.gridColor,
            },
          },
        },
      },
    });
    console.log("Chart initialized successfully");
  } catch (error) {
    console.error("Error initializing chart:", error);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeChart);
} else {
  initializeChart();
}

const addTransactionBtn = document.querySelector(".btn");
const addTransactionModal = document.getElementById("addTransactionModal");
const closeModal = document.getElementById("closeModal");
const addTransactionForm = document.getElementById("addTransactionForm");
const addTransactionModalh2 = document.querySelector(".addTransactionModalh2");
const saveTransactionBtn = document.querySelector(".save-btn");
const transactionTypeInput = document.getElementById("transactionType");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const categoryInput = document.getElementById("category");
let editingTransactionIndex = null;

function openTransactionModal(mode = "add", index = null) {
  if (!addTransactionForm || !addTransactionModal) return;

  editingTransactionIndex = mode === "edit" ? index : null;
  addTransactionForm.reset();

  if (mode === "edit" && typeof index === "number") {
    const transaction = allTransactionList[index];
    if (!transaction) return;

    if (transactionTypeInput) transactionTypeInput.value = transaction.type;
    if (descriptionInput) descriptionInput.value = transaction.Description;
    if (amountInput) amountInput.value = transaction.Amount;
    if (dateInput) dateInput.value = transaction.Date;
    if (categoryInput) categoryInput.value = transaction.Category;
    if (addTransactionModalh2)
      addTransactionModalh2.textContent = "Edit Transaction";
    if (saveTransactionBtn)
      saveTransactionBtn.textContent = "Update Transaction";
  } else {
    const today = new Date().toISOString().split("T")[0];
    if (dateInput) dateInput.value = today;
    if (addTransactionModalh2)
      addTransactionModalh2.textContent = "Add Transaction";
    if (saveTransactionBtn) saveTransactionBtn.textContent = "Save Transaction";
  }

  addTransactionModal.classList.remove("hidden");
}

window.addEventListener("DOMContentLoaded", function () {
  const today = new Date().toISOString().split("T")[0];
  if (dateInput) {
    dateInput.value = today;
  }
});

addTransactionBtn.addEventListener("click", () => {
  openTransactionModal("add");
});

closeModal.addEventListener("click", () => {
  addTransactionModal.classList.add("hidden");
  editingTransactionIndex = null;
  if (addTransactionModalh2)
    addTransactionModalh2.textContent = "Add Transaction";
  if (saveTransactionBtn) saveTransactionBtn.textContent = "Save Transaction";
});

addTransactionModal.addEventListener("click", (e) => {
  if (e.target === addTransactionModal) {
    addTransactionModal.classList.add("hidden");
    editingTransactionIndex = null;
    if (addTransactionModalh2)
      addTransactionModalh2.textContent = "Add Transaction";
    if (saveTransactionBtn) saveTransactionBtn.textContent = "Save Transaction";
  }
});

addTransactionForm.addEventListener("submit", (e) => {
  e.preventDefault();
  let type = transactionTypeInput?.value;
  let Description = descriptionInput?.value;
  let Amount = amountInput?.value;
  let Date = dateInput?.value;
  let Category = categoryInput?.value;

  const updatedTransaction = { type, Description, Amount, Date, Category };

  if (editingTransactionIndex !== null) {
    allTransactionList[editingTransactionIndex] = updatedTransaction;
    showNotification("Transaction updated successfully", "update");
  } else {
    allTransactionList.push(updatedTransaction);
    showNotification("Transaction added successfully", "add");
  }

  setStore(allTransactionList, `allTransition${user.username}`);

  addTransactionModal.classList.add("hidden");
  addTransactionForm.reset();
  editingTransactionIndex = null;
  transactionSearchTerm = "";
  transactionTypeValue = "all";
  if (searchInput) searchInput.value = "";
  if (typeFilter) typeFilter.value = "all";

  updateAllTransitions();
});
function editTransaction(index) {
  const transaction = allTransactionList[index];
  console.log("Edit transaction:", transaction);
  openTransactionModal("edit", index);
}

function deleteTransaction(index) {
  showConfirmDialog({
    title: "Delete Transaction",
    message: "This transaction will be removed permanently.",
    confirmText: "Delete",
    cancelText: "Cancel",
    type: "delete",
  }).then((confirmed) => {
    if (!confirmed) return;

    allTransactionList.splice(index, 1);
    setStore(allTransactionList, `allTransition${user.username}`);
    updateAllTransitions();
    displayAllTransactions();
    showNotification("Transaction deleted successfully", "delete");
  });
}

const dashboardBtn = document.getElementById("dashboard");
const settingsBtn = document.getElementById("settings");
const dashboardMain = document.querySelector(".right-dashboard-main");
const settingsMain = document.querySelector(".settings-main");

if (dashboardBtn) {
  dashboardBtn.addEventListener("click", () => {
    dashboardMain.classList.remove("hidden");
    settingsMain.classList.add("hidden");
    dashboardBtn.style.backgroundColor = "var(--primary-blue)";
    dashboardBtn.style.color = "var(--primary-blue-text)";
    settingsBtn.style.backgroundColor = "transparent";
    settingsBtn.style.color = "var(--text-dark)";
  });
}

if (settingsBtn) {
  settingsBtn.addEventListener("click", () => {
    settingsMain.classList.remove("hidden");
    dashboardMain.classList.add("hidden");
    settingsBtn.style.backgroundColor = "var(--primary-blue)";
    settingsBtn.style.color = "var(--primary-blue-text)";
    dashboardBtn.style.backgroundColor = "transparent";
    dashboardBtn.style.color = "var(--text-dark)";
  });
}

const darkModeToggle = document.getElementById("darkModeToggle");
const htmlElement = document.documentElement;

const currentTheme = localStorage.getItem("theme") || "light";
htmlElement.setAttribute("data-theme", currentTheme);

if (currentTheme === "dark") {
  if (darkModeToggle) {
    darkModeToggle.checked = true;
  }
}

if (darkModeToggle) {
  darkModeToggle.addEventListener("change", () => {
    const theme = darkModeToggle.checked ? "dark" : "light";
    htmlElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);

    if (typeof updateChartColors === "function") {
      updateChartColors();
    }
  });
}
const removeAllData = document.querySelector("#resetDataBtn");
if (removeAllData) {
  removeAllData.addEventListener("click", () => {
    showConfirmDialog({
      title: "Reset All Data",
      message: "This will delete all transactions permanently.",
      confirmText: "Reset",
      cancelText: "Cancel",
      type: "delete",
    }).then((confirmed) => {
      if (!confirmed) return;

      clearStore(`allTransition${user.username}`);
      allTransactionList.length = 0;
      transactionSearchTerm = "";
      transactionTypeValue = "all";
      if (searchInput) searchInput.value = "";
      if (typeFilter) typeFilter.value = "all";
      updateAllTransitions();
      showNotification("All data removed successfully", "delete");
    });
  });
}

let categories = JSON.parse(localStorage.getItem("categories")) || [
    "Housing",
    "Groceries",
    "Transport",
    "Shopping",
    "Bills",
    "Entertainment",
    "Health",
    "Education",
    "Others"
];

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

const categorySelect = document.getElementById("category");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const filterSelect = document.getElementById("filter");
const totalDisplay = document.getElementById("total");
const chartCanvas = document.getElementById("expenseChart");

let expenseChart;

// Set default date to today
dateInput.valueAsDate = new Date();

// Load categories into dropdown
function loadCategories() {
    categorySelect.innerHTML = "";
    categories.sort().forEach(cat => {
        let option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        categorySelect.appendChild(option);
    });
}

// Add new category
document.getElementById("addCategoryBtn").addEventListener("click", () => {
    const newCat = document.getElementById("newCategory").value.trim();
    if (newCat && !categories.includes(newCat)) {
        categories.push(newCat);
        localStorage.setItem("categories", JSON.stringify(categories));
        loadCategories();
        document.getElementById("newCategory").value = "";
    }
});

// Add expense
document.getElementById("addExpenseBtn").addEventListener("click", () => {
    const amount = parseFloat(amountInput.value);
    const category = categorySelect.value;
    const date = dateInput.value;

    if (!amount || amount <= 0 || !date) return;

    expenses.push({ amount, category, date });
    localStorage.setItem("expenses", JSON.stringify(expenses));

    amountInput.value = "";
    updateUI();
});

function updateUI() {
    updateTotal();
    updateChart();
}

// Update total (based on current filter)
function updateTotal() {
    const filteredExpenses = getFilteredExpenses();
    const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    totalDisplay.textContent = total.toFixed(2);
}

function getFilteredExpenses() {
    const filter = filterSelect.value;
    if (filter === "all") return expenses;

    const now = new Date();
    let cutoffDate = new Date();

    if (filter === "week") cutoffDate.setDate(now.getDate() - 7);
    else if (filter === "month") cutoffDate.setMonth(now.getMonth() - 1);
    else if (filter === "year") cutoffDate.setFullYear(now.getFullYear() - 1);

    return expenses.filter(exp => new Date(exp.date) >= cutoffDate);
}

// Update chart
function updateChart() {
    const filteredExpenses = getFilteredExpenses();
    const categoryTotals = {};

    filteredExpenses.forEach(exp => {
        categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });

    const labels = Object.keys(categoryTotals).map(cat => `${cat}: ₹${categoryTotals[cat].toFixed(2)}`);
    const data = Object.values(categoryTotals);

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(chartCanvas, {
        type: "doughnut",
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    "#6366f1",
                    "#8b5cf6",
                    "#3b82f6",
                    "#06b6d4",
                    "#ec4899",
                    "#f43f5e",
                    "#10b981",
                    "#f59e0b",
                    "#6b7280"
                ],
                borderWidth: 0
            }]
        },
        options: {
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: 'white',
                        font: { size: 11 },
                        padding: 15
                    }
                }
            },
            cutout: '70%',
            maintainAspectRatio: false
        }
    });
}

// Reset Feature Elements
const resetBtn = document.getElementById("resetBtn");
const resetModal = document.getElementById("resetModal");
const timeframeOptions = document.getElementById("timeframeOptions");
const confirmSection = document.getElementById("confirmSection");
const timeframeLabel = document.getElementById("timeframeLabel");
const executeReset = document.getElementById("executeReset");
const cancelReset = document.getElementById("cancelReset");
const closeModal = document.getElementById("closeModal");

let selectedTimeframe = "";

// Reset Logic
resetBtn.onclick = () => {
    resetModal.style.display = "flex";
    confirmSection.classList.add("hidden");
    timeframeOptions.classList.remove("hidden");
};

document.querySelectorAll(".opt-btn").forEach(btn => {
    btn.onclick = () => {
        selectedTimeframe = btn.dataset.time;
        timeframeLabel.innerText = btn.innerText;
        timeframeOptions.classList.add("hidden");
        confirmSection.classList.remove("hidden");
    };
});

cancelReset.onclick = () => {
    confirmSection.classList.add("hidden");
    timeframeOptions.classList.remove("hidden");
};

executeReset.onclick = () => {
    const now = new Date();
    let cutoffDate = new Date();

    if (selectedTimeframe === "today") {
        cutoffDate.setHours(0, 0, 0, 0);
    } else if (selectedTimeframe === "week") {
        cutoffDate.setDate(now.getDate() - 7);
    } else if (selectedTimeframe === "month") {
        cutoffDate.setMonth(now.getMonth() - 1);
    }

    if (selectedTimeframe === "all") {
        expenses = [];
    } else {
        expenses = expenses.filter(exp => new Date(exp.date) < cutoffDate);
    }

    localStorage.setItem("expenses", JSON.stringify(expenses));
    updateUI();
    resetModal.style.display = "none";
};

closeModal.onclick = () => resetModal.style.display = "none";

// Category Management Elements
const manageCategories = document.getElementById("manageCategories");
const categoryModal = document.getElementById("categoryModal");
const categoryList = document.getElementById("categoryList");
const closeCategoryModal = document.getElementById("closeCategoryModal");

function renderCategoryList() {
    categoryList.innerHTML = "";
    categories.sort().forEach(cat => {
        const div = document.createElement("div");
        div.className = "cat-item";
        div.innerHTML = `
            <span>${cat}</span>
            <button class="delete-cat-btn" data-cat="${cat}" title="Delete Category">×</button>
        `;
        categoryList.appendChild(div);
    });

    // Add delete event listeners
    document.querySelectorAll(".delete-cat-btn").forEach(btn => {
        btn.onclick = () => {
            const catToDelete = btn.dataset.cat;
            
            // Check if category is in use
            const inUse = expenses.some(exp => exp.category === catToDelete);
            if (inUse) {
                if (!confirm(`Warning: The category "${catToDelete}" is used in existing expenses. Are you sure you want to delete it?`)) {
                    return;
                }
            }

            categories = categories.filter(c => c !== catToDelete);
            localStorage.setItem("categories", JSON.stringify(categories));
            loadCategories();
            renderCategoryList();
        };
    });
}

manageCategories.onclick = (e) => {
    e.preventDefault();
    categoryModal.style.display = "flex";
    renderCategoryList();
};

closeCategoryModal.onclick = () => categoryModal.style.display = "none";

window.onclick = (e) => {
    if (e.target == resetModal) resetModal.style.display = "none";
    if (e.target == categoryModal) categoryModal.style.display = "none";
};

filterSelect.addEventListener("change", updateUI);

// Initialize
loadCategories();
updateUI();

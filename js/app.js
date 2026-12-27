
const $ = (s) => document.querySelector(s);

let activeCategory = "All";

const configs = {
  emi: {
    category: "MONEY",
    title: "EMI Calculator",
    fields: [
      ["Loan amount (₹)", "principal", "100000"],
      ["Annual interest rate (%)", "rate", "10"],
      ["Loan period (months)", "months", "12"]
    ],
    calc: v => {
      const p = v.principal, r = v.rate / 1200, n = v.months;
      if (p <= 0 || n <= 0 || r < 0) throw Error("Enter valid values.");
      const emi = r === 0 ? p / n : p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
      return `Monthly EMI: ₹${fmt(emi)}<br>Total payment: ₹${fmt(emi*n)}<br>Total interest: ₹${fmt(emi*n-p)}`;
    }
  },
  percentage: {
    category: "STUDENTS",
    title: "Percentage Calculator",
    fields: [
      ["Marks obtained", "obtained", "425"],
      ["Total marks", "total", "500"]
    ],
    calc: v => {
      if (v.total <= 0 || v.obtained < 0) throw Error("Enter valid marks.");
      return `Your percentage: ${fmt(v.obtained/v.total*100)}%`;
    }
  },
  budget: {
    category: "MONEY",
    title: "Monthly Budget Planner",
    fields: [
      ["Monthly income (₹)", "income", "25000"],
      ["Monthly expenses (₹)", "expenses", "18000"]
    ],
    calc: v => {
      if (v.income < 0 || v.expenses < 0) throw Error("Invalid values.");
      const left = v.income-v.expenses;
      return `Remaining: ₹${fmt(Math.abs(left))}<br>Savings rate: ${fmt(v.income ? left/v.income*100 : 0)}%`;
    }
  },
  electricity: {
    category: "DAILY LIFE",
    title: "Electricity Cost Estimator",
    fields: [
      ["Units consumed", "units", "150"],
      ["Rate per unit (₹)", "rate", "7"]
    ],
    calc: v => {
      if (v.units < 0 || v.rate < 0) throw Error("Invalid values.");
      return `Estimated cost: ₹${fmt(v.units*v.rate)}<br>Actual bills may include extra charges.`;
    }
  },
  study: {
    category: "STUDENTS",
    title: "Study Session Planner",
    fields: [
      ["Available minutes", "minutes", "120"],
      ["Number of subjects", "subjects", "3"]
    ],
    calc: v => {
      if (v.minutes <= 0 || v.subjects <= 0 || !Number.isInteger(v.subjects))
        throw Error("Enter valid values.");
      return `Study ${Math.floor(v.minutes/v.subjects)} minutes per subject.`;
    }
  },
  age: {
    category: "DAILY LIFE",
    title: "Age Calculator",
    fields: [
      ["Date of birth", "dob", "2000-01-01", "date"]
    ],
    calc: v => {
      const b = new Date(v.dob + "T00:00:00");
      const now = new Date();
      if (!v.dob || isNaN(b) || b > now) throw Error("Enter a valid birth date.");
      let y = now.getFullYear()-b.getFullYear();
      let m = now.getMonth()-b.getMonth();
      let d = now.getDate()-b.getDate();
      if (d < 0) { m--; d += new Date(now.getFullYear(),now.getMonth(),0).getDate(); }
      if (m < 0) { y--; m += 12; }
      return `Your age: ${y} years, ${m} months and ${d} days.`;
    }
  }
};

function fmt(n) {
  return Number(n).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2
  });
}

function filterTools() {
  const q = $("#searchInput").value.trim().toLowerCase();
  let count = 0;

  document.querySelectorAll(".tool-card").forEach(card => {
    const category = activeCategory === "All" ||
      card.dataset.category === activeCategory;
    const matches = (card.dataset.search + " " + card.innerText)
      .toLowerCase().includes(q);

    card.hidden = !(category && matches);
    if (!card.hidden) count++;
  });

  $("#toolCount").textContent = `${count} useful tools`;
  $("#emptyState").hidden = count !== 0;
}

$("#searchInput").addEventListener("input", filterTools);

document.querySelectorAll(".chip").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    filterTools();
  });
});

function openTool(key) {
  const c = configs[key];
  if (!c) return;

  $("#dialogCategory").textContent = c.category;
  $("#dialogTitle").textContent = c.title;
  $("#toolResult").classList.remove("show");

  $("#toolForm").innerHTML = c.fields.map(([label,name,value,type]) =>
    `<label>${label}<input required type="${type || "number"}" name="${name}" value="${value}" ${type ? "" : 'min="0" step="any"'}></label>`
  ).join("") + '<button class="calculate-btn" type="button" id="calculateBtn">Calculate</button>';

  $("#calculateBtn").addEventListener("click", () => {
    const values = {};
    c.fields.forEach(([,name,,,type]) => {
      const raw = $(`[name="${name}"]`).value;
      values[name] = type === "date" ? raw : Number(raw);
    });

    const result = $("#toolResult");
    try {
      result.innerHTML = c.calc(values);
    } catch (e) {
      result.textContent = e.message;
    }
    result.classList.add("show");
  });

  $("#toolDialog").showModal();
}

$("#toolGrid").addEventListener("click", e => {
  const btn = e.target.closest("[data-tool]");
  if (btn) openTool(btn.dataset.tool);
});

$("#closeDialog").addEventListener("click", () => $("#toolDialog").close());

$("#toolDialog").addEventListener("click", e => {
  if (e.target === $("#toolDialog")) $("#toolDialog").close();
});

$("#year").textContent = new Date().getFullYear();

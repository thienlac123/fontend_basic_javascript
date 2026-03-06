// =========================
// PHẦN DÙNG CHUNG
// =========================
function formatCurrency(number) {
  return Number(number).toLocaleString("vi-VN") + " VNĐ";
}

function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}

// =========================
// ĐĂNG KÝ
// =========================
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("registerUsername").value.trim();
    const password = document.getElementById("registerPassword").value.trim();
    const confirmPassword = document.getElementById("confirmPassword").value.trim();
    const message = document.getElementById("registerMessage");

    if (!username || !password || !confirmPassword) {
      message.style.color = "red";
      message.textContent = "Vui lòng nhập đầy đủ thông tin.";
      return;
    }

    if (password.length < 6) {
      message.style.color = "red";
      message.textContent = "Mật khẩu phải có ít nhất 6 ký tự.";
      return;
    }

    if (password !== confirmPassword) {
      message.style.color = "red";
      message.textContent = "Mật khẩu xác nhận không khớp.";
      return;
    }

    const users = getUsers();
    const existedUser = users.find((user) => user.username === username);

    if (existedUser) {
      message.style.color = "red";
      message.textContent = "Tên đăng nhập đã tồn tại.";
      return;
    }

    users.push({ username, password });
    saveUsers(users);

    message.style.color = "green";
    message.textContent = "Đăng ký thành công! Chuyển sang trang đăng nhập...";

    setTimeout(() => {
      window.location.href = "./login.html";
    }, 1200);
  });
}

// =========================
// ĐĂNG NHẬP
// =========================
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value.trim();
    const message = document.getElementById("loginMessage");

    if (!username || !password) {
      message.style.color = "red";
      message.textContent = "Vui lòng nhập tên đăng nhập và mật khẩu.";
      return;
    }

    const users = getUsers();
    const foundUser = users.find(
      (user) => user.username === username && user.password === password
    );

    if (!foundUser) {
      message.style.color = "red";
      message.textContent = "Sai tên đăng nhập hoặc mật khẩu.";
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify(foundUser));
    message.style.color = "green";
    message.textContent = "Đăng nhập thành công!";

    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
  });
}

// =========================
// BẢO VỆ TRANG INDEX
// =========================
const currentPage = window.location.pathname.split("/").pop();

if (currentPage === "index.html" || currentPage === "") {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    window.location.href = "login.html";
  } else {
    const welcomeUser = document.getElementById("welcomeUser");
    if (welcomeUser) {
      welcomeUser.textContent = "Xin chào, " + currentUser.username;
    }
  }
}

// =========================
// ĐĂNG XUẤT
// =========================
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", function () {
    localStorage.removeItem("currentUser");
    window.location.href = "./login.html";
  });
}

// =========================
// TÍNH KHOẢN VAY
// =========================
const calculateBtn = document.getElementById("calculateBtn");
const resetBtn = document.getElementById("resetBtn");

if (calculateBtn) {
  calculateBtn.addEventListener("click", function () {
    const loanAmount = Number(document.getElementById("loanAmount").value);
    const loanTerm = Number(document.getElementById("loanTerm").value);
    const interestRate = Number(document.getElementById("interestRate").value);
    const loanType = document.getElementById("loanType").value;

    if (!loanAmount || !loanTerm || !interestRate) {
      alert("Vui lòng nhập đầy đủ thông tin khoản vay.");
      return;
    }

    if (loanType === "giamDan") {
      calculateReducingBalance(loanAmount, loanTerm, interestRate);
    } else {
      calculateFixedPayment(loanAmount, loanTerm, interestRate);
    }
  });
}

if (resetBtn) {
  resetBtn.addEventListener("click", function () {
    document.getElementById("loanAmount").value = "";
    document.getElementById("loanTerm").value = "";
    document.getElementById("interestRate").value = "";
    document.getElementById("loanType").value = "giamDan";

    document.getElementById("sumLoan").textContent = "0 VNĐ";
    document.getElementById("sumInterest").textContent = "0 VNĐ";
    document.getElementById("sumTotal").textContent = "0 VNĐ";
    document.getElementById("firstPayment").textContent = "0 VNĐ";
    document.getElementById("scheduleBody").innerHTML = "";
  });
}

// =========================
// DƯ NỢ GIẢM DẦN
// =========================
function calculateReducingBalance(principal, months, yearlyRate) {
  const monthlyRate = yearlyRate / 12 / 100;
  const principalPerMonth = principal / months;
  let remaining = principal;
  let totalInterest = 0;
  let firstPayment = 0;
  let html = "";

  for (let month = 1; month <= months; month++) {
    const interest = remaining * monthlyRate;
    const totalPayment = principalPerMonth + interest;
    remaining -= principalPerMonth;

    if (remaining < 0) remaining = 0;
    if (month === 1) firstPayment = totalPayment;

    totalInterest += interest;

    html += `
      <tr>
        <td>${month}</td>
        <td>${formatCurrency(principalPerMonth.toFixed(0))}</td>
        <td>${formatCurrency(interest.toFixed(0))}</td>
        <td>${formatCurrency(totalPayment.toFixed(0))}</td>
        <td>${formatCurrency(remaining.toFixed(0))}</td>
      </tr>
    `;
  }

  document.getElementById("scheduleBody").innerHTML = html;
  document.getElementById("sumLoan").textContent = formatCurrency(principal);
  document.getElementById("sumInterest").textContent = formatCurrency(totalInterest.toFixed(0));
  document.getElementById("sumTotal").textContent = formatCurrency((principal + totalInterest).toFixed(0));
  document.getElementById("firstPayment").textContent = formatCurrency(firstPayment.toFixed(0));
}

// =========================
// DƯ NỢ ĐỀU (TRẢ GÓP ĐỀU)
// =========================
function calculateFixedPayment(principal, months, yearlyRate) {
  const monthlyRate = yearlyRate / 12 / 100;
  const monthlyPayment =
    (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
    (Math.pow(1 + monthlyRate, months) - 1);

  let remaining = principal;
  let totalInterest = 0;
  let html = "";

  for (let month = 1; month <= months; month++) {
    const interest = remaining * monthlyRate;
    const principalPaid = monthlyPayment - interest;
    remaining -= principalPaid;

    if (remaining < 0) remaining = 0;
    totalInterest += interest;

    html += `
      <tr>
        <td>${month}</td>
        <td>${formatCurrency(principalPaid.toFixed(0))}</td>
        <td>${formatCurrency(interest.toFixed(0))}</td>
        <td>${formatCurrency(monthlyPayment.toFixed(0))}</td>
        <td>${formatCurrency(remaining.toFixed(0))}</td>
      </tr>
    `;
  }

  document.getElementById("scheduleBody").innerHTML = html;
  document.getElementById("sumLoan").textContent = formatCurrency(principal);
  document.getElementById("sumInterest").textContent = formatCurrency(totalInterest.toFixed(0));
  document.getElementById("sumTotal").textContent = formatCurrency((principal + totalInterest).toFixed(0));
  document.getElementById("firstPayment").textContent = formatCurrency(monthlyPayment.toFixed(0));
}
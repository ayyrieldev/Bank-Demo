(() => {
  const STORAGE_KEY = "bankDigitalProfesionalState";
  const DEMO_PIN = "123456";
  const DEMO_OTP = "123456";

  const defaultState = {
    user: "Ayyriel",
    identity: "ayyriel",
    accountNumber: "1234 5678 9012",
    accountMasked: "1234 **** **** 9012",
    balance: 12500000,
    balanceHidden: false,
    otp: DEMO_OTP,
    transferDraft: null,
    topupDraft: null,
    billDraft: null,
    lastReceipt: null,
    transactions: [
      {
        id: "TRX-IN-001",
        title: "Transfer masuk dari Budi",
        amount: 500000,
        direction: "in",
        category: "Transfer",
        icon: "arrow_downward",
        date: "Hari ini, 14:30",
      },
      {
        id: "TRX-PAY-001",
        title: "Pembayaran listrik",
        amount: -250000,
        direction: "out",
        category: "Tagihan",
        icon: "payments",
        date: "Kemarin, 09:15",
      },
      {
        id: "TRX-TOP-001",
        title: "Top Up E-Wallet",
        amount: -100000,
        direction: "out",
        category: "Top Up",
        icon: "account_balance_wallet",
        date: "20 Okt 2024",
      },
      {
        id: "TRX-OUT-001",
        title: "Transfer ke Andi",
        amount: -300000,
        direction: "out",
        category: "Transfer",
        icon: "arrow_upward",
        date: "18 Okt 2024",
      },
    ],
  };

  const transferFavorites = {
    Budi: {
      account: "1234 5678 8901",
      bank: "Bank Digital Profesional",
      name: "Budi Santoso",
    },
    Andi: {
      account: "9876 5432 1098",
      bank: "Bank Digital Profesional",
      name: "Andi Pratama",
    },
    Citra: {
      account: "5555 4444 3333",
      bank: "Bank Digital Profesional",
      name: "Citra Lestari",
    },
    Eka: {
      account: "2222 3333 4444",
      bank: "Bank Digital Profesional",
      name: "Eka Wijaya",
    },
  };

  const billCatalog = {
    Listrik: { icon: "bolt", provider: "PLN Postpaid", amount: 245000 },
    Air: { icon: "water_drop", provider: "PDAM", amount: 120000 },
    Internet: { icon: "wifi", provider: "Internet Rumah", amount: 350000 },
    BPJS: {
      icon: "health_and_safety",
      provider: "BPJS Kesehatan",
      amount: 150000,
    },
    Pendidikan: {
      icon: "school",
      provider: "Biaya Pendidikan",
      amount: 750000,
    },
    Pajak: {
      icon: "account_balance",
      provider: "Pajak Online",
      amount: 425000,
    },
    "Kartu Kredit": {
      icon: "credit_card",
      provider: "Kartu Kredit",
      amount: 900000,
    },
    Cicilan: { icon: "receipt_long", provider: "Cicilan", amount: 625000 },
    "Pulsa Pascabayar": {
      icon: "phone_iphone",
      provider: "Pulsa Pascabayar",
      amount: 85000,
    },
  };

  const topupFavorites = {
    "DANA Ayyriel": { service: "DANA", destination: "081234564590" },
    "GoPay Ayyriel": { service: "GoPay", destination: "081300001122" },
    "Pulsa Telkomsel": { service: "Pulsa", destination: "082100007788" },
  };

  let state = loadState();

  document.addEventListener("DOMContentLoaded", () => {
    const page = currentPage();

    installGlobalUtilities();
    renderSharedAccountText();

    if (page === "Login.html") initLoginPage();
    if (page === "Verifikasi.html") initOtpPage();
    if (page === "Dashboard.html") initDashboardPage();
    if (page === "Sembunyikan.html") initDashboardPage(true);
    if (page === "DetailRekening.html") initAccountDetailPage();
    if (page === "Transfer.html") initTransferPage();
    if (page === "KonfirmasiTransfer.html") initTransferConfirmPage();
    if (page === "BuktiTransfer.html") initTransferReceiptPage();
    if (page === "FiturTopUp.html") initTopupFeaturePage();
    if (page === "IsiSaldo.html") initTopupInputPage();
    if (page === "Konfirmasi.html") initTopupConfirmPage();
    if (page === "BuktiTopUp.html") initTopupReceiptPage();
    if (page === "FiturBayar.html") initPaymentFeaturePage();
    if (page === "DetailTagihan.html") initBillDetailPage();
    if (page === "BuktiPembayaran.html") initPaymentReceiptPage();
  });

  function loadState() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return { ...clone(defaultState), ...stored };
    } catch (error) {
      return clone(defaultState);
    }
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function updateState(mutator) {
    mutator(state);
    saveState();
  }

  function currentPage() {
    return decodeURIComponent(
      location.pathname.split("/").pop() || "Login.html",
    );
  }

  function go(file) {
    location.href = file;
  }

  function qs(selector, root = document) {
    return root.querySelector(selector);
  }

  function qsa(selector, root = document) {
    return [...root.querySelectorAll(selector)];
  }

  function cleanText(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function findByText(selector, text, root = document) {
    const needle = text.toLowerCase();
    return qsa(selector, root).find((el) =>
      cleanText(el.textContent).toLowerCase().includes(needle),
    );
  }

  function findButton(text, root = document) {
    return findByText("button, a", text, root);
  }

  function setButtonAction(text, handler, root = document) {
    const button = findButton(text, root);
    if (!button) return null;
    button.onclick = (event) => {
      event.preventDefault();
      handler(event, button);
    };
    if (button.tagName === "BUTTON" && !button.getAttribute("type")) {
      button.setAttribute("type", "button");
    }
    return button;
  }

  function money(value) {
    return `Rp ${new Intl.NumberFormat("id-ID").format(Number(value) || 0)}`;
  }

  function parseMoney(value) {
    return Number(String(value || "").replace(/[^0-9]/g, "")) || 0;
  }

  function todayTime() {
    return new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function todayTransactionLabel() {
    return new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function receiptId(prefix) {
    return `${prefix}-${Date.now().toString().slice(-8)}`;
  }

  function visibleBalance() {
    return state.balanceHidden ? "Rp **********" : money(state.balance);
  }

  function visibleAccount() {
    return state.balanceHidden ? state.accountMasked : state.accountNumber;
  }

  function showToast(message) {
    let toast = qs("#app-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "app-toast";
      toast.className =
        "fixed left-1/2 top-4 z-[9999] max-w-[90vw] -translate-x-1/2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-lg transition-opacity";
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.opacity = "1";
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
      toast.style.opacity = "0";
    }, 2600);
  }

  function replaceText(root, replacements) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((node) => {
      let value = node.nodeValue;
      replacements.forEach(([from, to]) => {
        value = value.replaceAll(from, to);
      });
      node.nodeValue = value;
    });
  }

  function ensurePinHint(container = document) {
    const label = findByText("label, h3, p", "PIN", container);
    if (!label || qs("[data-pin-hint]", container)) return;
    const hint = document.createElement("p");
    hint.dataset.pinHint = "true";
    hint.className =
      "font-label-sm text-label-sm text-on-surface-variant text-center";
    hint.textContent = `PIN demo: ${DEMO_PIN}`;
    label.insertAdjacentElement("afterend", hint);
  }

  function ensureOtpHint() {
    const card = qs("main .bg-surface-container-lowest");
    if (!card || qs("[data-otp-hint]")) return;
    const hint = document.createElement("p");
    hint.dataset.otpHint = "true";
    hint.className = "font-label-sm text-label-sm text-primary mb-4";
    hint.textContent = `Kode OTP demo: ${DEMO_OTP}`;
    const otpContainer = qs("#otp-container", card);
    otpContainer?.insertAdjacentElement("beforebegin", hint);
  }

  function installGlobalUtilities() {
    qsa("button").forEach((button) => {
      if (!button.getAttribute("type")) button.setAttribute("type", "button");
    });

    qsa("button").forEach((button) => {
      const text = cleanText(button.textContent).toLowerCase();
      const icon = cleanText(
        qs(".material-symbols-outlined", button)?.textContent,
      );

      if (icon === "content_copy") {
        button.onclick = () => copyNearestText(button);
      }

      if (text.includes("lupa pin")) {
        button.onclick = () =>
          showToast("Gunakan PIN demo 123456 untuk website ini.");
      }

      if (text.includes("unduh pdf") || text.includes("unduh excel")) {
        button.onclick = () =>
          showToast(
            "Fitur ekspor demo aktif. Gunakan tombol Unduh Bukti pada struk transaksi.",
          );
      }
    });
  }

  function copyNearestText(button) {
    const text = cleanText(
      button.closest("div")?.textContent.replace("content_copy", "") ||
        state.accountNumber,
    );
    navigator.clipboard
      ?.writeText(text)
      .then(() => showToast("Berhasil disalin."))
      .catch(() => showToast(text));
  }

  function renderSharedAccountText() {
    replaceText(document.body, [
      ["Ayyriel", state.user],
      ["Rp 12.500.000", money(state.balance)],
      ["Rp 15.450.000", money(state.balance)],
      ["Rp 5.240.000", money(state.balance)],
      ["Rp 5.250.000", money(state.balance)],
      ["1234 5678 9012", state.accountNumber],
      ["1234-5678-9012", state.accountNumber.replaceAll(" ", "-")],
    ]);
  }

  function addTransaction(transaction) {
    state.transactions.unshift({
      id: transaction.id || receiptId("TRX"),
      date: transaction.date || `Hari ini, ${todayTransactionLabel()}`,
      icon: transaction.icon || "receipt_long",
      ...transaction,
    });
    state.transactions = state.transactions.slice(0, 20);
  }

  function receiptText(receipt = state.lastReceipt) {
    if (!receipt) return "Belum ada bukti transaksi.";
    const rows = [
      "Bank Digital Profesional",
      `No Referensi: ${receipt.id}`,
      `Tanggal: ${receipt.dateTime}`,
      `Jenis: ${receipt.type}`,
      `Keterangan: ${receipt.title}`,
      `Nominal: ${money(receipt.amount)}`,
      `Biaya Admin: ${money(receipt.fee || 0)}`,
      `Total: ${money(receipt.total || receipt.amount)}`,
    ];

    if (receipt.recipientName) rows.push(`Penerima: ${receipt.recipientName}`);
    if (receipt.recipientAccount)
      rows.push(`Rekening: ${receipt.recipientAccount}`);
    if (receipt.service) rows.push(`Layanan: ${receipt.service}`);
    if (receipt.destination) rows.push(`Nomor Tujuan: ${receipt.destination}`);
    if (receipt.customerId) rows.push(`ID Pelanggan: ${receipt.customerId}`);

    return rows.join("\n");
  }

  function downloadReceipt(receipt = state.lastReceipt) {
    const blob = new Blob([receiptText(receipt)], {
      type: "text/plain;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${receipt?.id || "bukti-transaksi"}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function shareReceipt(receipt = state.lastReceipt) {
    const text = receiptText(receipt);
    if (navigator.share) {
      await navigator.share({ title: "Bukti Transaksi", text });
      return;
    }

    await navigator.clipboard?.writeText(text);
    showToast("Bukti transaksi disalin untuk dibagikan.");
  }

  function initLoginPage() {
    const form = qs("form");
    const loginButton = findButton("Masuk ke Akun");

    const submitLogin = () => {
      const identity = qs("#identity")?.value.trim();
      const password = qs("#password")?.value.trim();

      if (!identity || !password) {
        showToast("Isi email/username dan kata sandi terlebih dahulu.");
        return;
      }

      updateState((draft) => {
        draft.identity = identity;
        draft.user = identity.includes("@")
          ? identity.split("@")[0] || "Ayyriel"
          : identity;
        draft.otp = DEMO_OTP;
      });

      go("Verifikasi.html");
    };

    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      submitLogin();
    });

    if (loginButton) loginButton.onclick = submitLogin;

    setButtonAction("Lupa Kata Sandi", () => {
      showToast("Reset kata sandi demo dikirim ke kontak terdaftar.");
    });

    qsa("a").forEach((link) => {
      if (cleanText(link.textContent).includes("Daftar")) {
        link.onclick = (event) => {
          event.preventDefault();
          showToast(
            "Pendaftaran demo belum membutuhkan akun baru. Silakan login dengan data apa saja.",
          );
        };
      }
    });
  }

  function initOtpPage() {
    ensureOtpHint();
    const inputs = qsa("#otp-container input");
    const verifyButton = findButton("Verifikasi Kode");

    if (!verifyButton) return;

    verifyButton.onclick = () => {
      const code = inputs.map((input) => input.value.trim()).join("");
      if (code !== state.otp) {
        showToast(`Kode OTP salah. Gunakan kode demo ${state.otp}.`);
        return;
      }

      showToast("Verifikasi berhasil.");
      go("Dashboard.html");
    };

    const resendButton = qs("#resend-btn");
    resendButton?.addEventListener("click", () => {
      updateState((draft) => {
        draft.otp = DEMO_OTP;
      });
      showToast(`OTP baru: ${DEMO_OTP}`);
    });
  }

  function initDashboardPage(forceHidden) {
    if (typeof forceHidden === "boolean") {
      updateState((draft) => {
        draft.balanceHidden = forceHidden;
      });
    }

    renderDashboardCard();
    renderDashboardActivity();
    renderBalanceToggleButton();

    const toggleButton = qs('[data-action="toggle-balance"]');
    if (!toggleButton) return;

    toggleButton.onclick = (event) => {
      event.preventDefault();
      updateState((draft) => {
        draft.balanceHidden = !draft.balanceHidden;
      });
      renderDashboardCard();
      renderBalanceToggleButton();
      showToast(
        state.balanceHidden
          ? "Saldo disembunyikan."
          : "Saldo ditampilkan kembali.",
      );
    };
  }

  function renderBalanceToggleButton() {
    const toggleButton = qs('[data-action="toggle-balance"]');
    if (!toggleButton) return;

    toggleButton.innerHTML = state.balanceHidden
      ? '<span class="material-symbols-outlined text-sm">visibility</span>Tampilkan'
      : '<span class="material-symbols-outlined text-sm">visibility_off</span>Sembunyikan';
  }

  function renderDashboardCard() {
    const card = qsa("div").find(
      (div) =>
        div.className.includes("bg-primary-container") &&
        div.textContent.includes("Tabungan Digital"),
    );
    if (!card) return;

    const amount = qs("h2", card);
    const account = qs(".tracking-widest", card);
    if (amount) amount.textContent = visibleBalance();
    if (account) account.textContent = visibleAccount();

    const helper = findByText("p", "Saldo disembunyikan", card);
    if (helper) helper.classList.toggle("hidden", !state.balanceHidden);
  }

  function renderDashboardActivity() {
    const heading = findByText("h3", "Aktivitas Terbaru");
    const container = heading
      ?.closest("section")
      ?.querySelector(".flex.flex-col.gap-4.flex-1");
    if (!container) return;

    container.innerHTML = state.transactions
      .slice(0, 4)
      .map(transactionRow)
      .join("");
  }

  function transactionRow(tx) {
    const isIn = tx.amount > 0;
    return `
      <div class="flex justify-between items-center py-2 border-b border-surface-container-high last:border-0">
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-full bg-surface flex items-center justify-center ${isIn ? "text-primary" : "text-error"}">
            <span class="material-symbols-outlined text-sm" style="font-variation-settings: 'FILL' 1">${tx.icon || (isIn ? "arrow_downward" : "arrow_upward")}</span>
          </div>
          <div>
            <p class="font-label-md text-label-md text-on-surface font-semibold">${tx.title}</p>
            <p class="font-label-sm text-label-sm text-on-surface-variant">${tx.date}</p>
          </div>
        </div>
        <span class="font-label-md text-label-md font-bold ${isIn ? "text-primary" : "text-on-surface"}">${isIn ? "+" : "-"}${money(Math.abs(tx.amount))}</span>
      </div>`;
  }

  function initAccountDetailPage() {
    renderAccountDetail();
    setupTransactionFilters();
  }

  function renderAccountDetail() {
    replaceText(document.body, [
      ["Rp 12.500.000", money(state.balance)],
      ["1234 5678 9012", state.accountNumber],
    ]);
    renderAccountHistory(state.transactions);
  }

  function renderAccountHistory(transactions) {
    const title = findByText("h2", "Riwayat Transaksi");
    const panel = title?.closest('[class*="lg:col-span-8"]');
    const list = panel?.querySelector(
      ".flex.flex-col.bg-surface-container-lowest",
    );
    if (!list) return;

    list.innerHTML = transactions
      .map((tx, index) => {
        const isIn = tx.amount > 0;
        const rounded =
          index === transactions.length - 1
            ? "rounded-b-xl"
            : "border-b border-outline-variant/20";
        return `
          <div class="flex items-center justify-between p-4 hover:bg-surface-container transition-colors cursor-pointer ${rounded} group">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 rounded-full ${isIn ? "bg-primary-fixed text-primary" : "bg-error-container text-on-error-container"} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <span class="material-symbols-outlined">${tx.icon || (isIn ? "arrow_downward" : "arrow_upward")}</span>
              </div>
              <div class="flex flex-col">
                <span class="font-label-md text-label-md text-on-surface font-semibold">${tx.title}</span>
                <span class="font-body-sm text-label-sm text-on-surface-variant font-normal">${tx.date}</span>
              </div>
            </div>
            <div class="font-label-md text-label-md font-semibold ${isIn ? "text-[#10b981]" : "text-error"}">${isIn ? "+" : "-"}${money(Math.abs(tx.amount))}</div>
          </div>`;
      })
      .join("");
  }

  function setupTransactionFilters() {
    let type = "all";
    let query = "";

    const apply = () => {
      const filtered = state.transactions.filter((tx) => {
        const typeMatch =
          type === "all" ||
          (type === "in" && tx.amount > 0) ||
          (type === "out" && tx.amount < 0);
        const queryMatch = tx.title.toLowerCase().includes(query.toLowerCase());
        return typeMatch && queryMatch;
      });
      renderAccountHistory(filtered);
    };

    setButtonAction("Semua", () => {
      type = "all";
      apply();
    });
    setButtonAction("Masuk", () => {
      type = "in";
      apply();
    });
    setButtonAction("Keluar", () => {
      type = "out";
      apply();
    });

    const search = qs('input[placeholder="Cari transaksi..."]');
    search?.addEventListener("input", (event) => {
      query = event.target.value;
      apply();
    });

    const reset = findByText("button", "restart_alt");
    if (reset) {
      reset.onclick = () => {
        query = "";
        type = "all";
        if (search) search.value = "";
        apply();
      };
    }
  }

  function initTransferPage() {
    const textInputs = qsa('main input[type="text"]');
    const recipientInput = textInputs[0];
    const amountInput = textInputs[1];
    const noteInput = textInputs[2];
    let recipient = null;

    qsa("button").forEach((button) => {
      if (cleanText(button.textContent) === "Pilih") {
        const name = cleanText(
          button.parentElement?.querySelector("span")?.textContent,
        );
        button.onclick = () => {
          recipient = transferFavorites[name] || null;
          if (recipientInput && recipient)
            recipientInput.value = recipient.account;
          showToast(`${recipient?.name || name} dipilih sebagai penerima.`);
        };
      }
    });

    const searchButton = findByText("button", "person_search");
    if (searchButton) {
      searchButton.onclick = () => {
        recipient = transferFavorites.Budi;
        recipientInput.value = recipient.account;
        showToast("Data penerima ditemukan: Budi Santoso.");
      };
    }

    amountInput?.addEventListener("blur", () => {
      const amount = parseMoney(amountInput.value);
      if (amount > 0) amountInput.value = money(amount);
    });

    setButtonAction("Lanjutkan", () => {
      const account = cleanText(recipientInput?.value);
      const amount = parseMoney(amountInput?.value);
      const note = cleanText(noteInput?.value);

      if (!account || amount <= 0) {
        showToast("Isi rekening tujuan dan nominal transfer terlebih dahulu.");
        return;
      }
      if (amount > state.balance) {
        showToast("Saldo tidak cukup untuk transfer ini.");
        return;
      }

      const found =
        recipient ||
        Object.values(transferFavorites).find(
          (item) => item.account === account,
        );

      updateState((draft) => {
        draft.transferDraft = {
          account,
          amount,
          note,
          bank: found?.bank || "Bank Digital Profesional",
          recipientName: found?.name || "Penerima Baru",
        };
      });

      go("KonfirmasiTransfer.html");
    });
  }

  function initTransferConfirmPage() {
    const draft = state.transferDraft || {
      account: "1234 5678 8901",
      amount: 500000,
      bank: "Bank Digital Profesional",
      recipientName: "Budi Santoso",
      note: "",
    };

    replaceText(document.body, [
      ["Rp 500.000", money(draft.amount)],
      ["Budi Santoso", draft.recipientName],
      [
        "1234 5678 8901 • Bank Digital Profesional",
        `${draft.account} - ${draft.bank}`,
      ],
    ]);

    ensurePinHint();
    setButtonAction("Konfirmasi Transfer", () => {
      const pin = prompt(`Masukkan PIN transaksi demo (${DEMO_PIN})`);
      if (pin !== DEMO_PIN) {
        showToast("PIN salah. Gunakan PIN demo 123456.");
        return;
      }
      processTransfer(draft);
      go("BuktiTransfer.html");
    });
  }

  function processTransfer(draft) {
    const receipt = {
      id: receiptId("TRF"),
      type: "Transfer",
      title: `Transfer ke ${draft.recipientName}`,
      dateTime: todayTime(),
      amount: draft.amount,
      fee: 0,
      total: draft.amount,
      recipientName: draft.recipientName,
      recipientAccount: draft.account,
      service: draft.bank,
    };

    updateState((next) => {
      next.balance -= draft.amount;
      next.lastReceipt = receipt;
      next.transferDraft = null;
      addTransaction({
        id: receipt.id,
        title: receipt.title,
        amount: -draft.amount,
        direction: "out",
        category: "Transfer",
        icon: "arrow_upward",
      });
    });
  }

  function initTransferReceiptPage() {
    const receipt =
      state.lastReceipt?.type === "Transfer" ? state.lastReceipt : null;
    if (receipt) {
      replaceText(document.body, [
        ["24 Okt 2024, 14:30 WIB", receipt.dateTime],
        ["Rp 500.000", money(receipt.amount)],
        ["TRX-987654321", receipt.id],
        ["Budi Santoso", receipt.recipientName],
      ]);
    }

    setButtonAction("Unduh Bukti", () => downloadReceipt(receipt));
    setButtonAction("Bagikan", () => shareReceipt(receipt));
  }

  function initTopupFeaturePage() {
    const categoryHeading = findByText("h2", "Kategori Top Up");
    const categorySection = categoryHeading?.closest("section");
    qsa("button", categorySection).forEach((button) => {
      const service = cleanText(
        button.querySelector("span.font-label-md")?.textContent,
      );
      if (!service) return;
      button.onclick = () => {
        updateState((draft) => {
          draft.topupDraft = { service, destination: "", amount: 0, fee: 1500 };
        });
        go("IsiSaldo.html");
      };
    });

    qsa('[role="button"], [tabindex="0"]').forEach((card) => {
      const title = cleanText(card.querySelector("h3")?.textContent);
      if (!topupFavorites[title]) return;
      card.onclick = () => {
        updateState((draft) => {
          draft.topupDraft = {
            ...topupFavorites[title],
            amount: 100000,
            fee: 1500,
          };
        });
        go("IsiSaldo.html");
      };
    });
  }

  function initTopupInputPage() {
    const draft = state.topupDraft || {
      service: "DANA",
      destination: "081234567890",
      amount: 100000,
      fee: 1500,
    };
    const destination = qs("#destination-number");
    const amount = qs("#topup-amount");

    if (destination)
      destination.value = draft.destination.replace(/^0/, "") || "81234567890";
    if (amount && draft.amount > 0) amount.value = money(draft.amount);

    const serviceButtons = qsa("main section:first-of-type button");
    serviceButtons.forEach((button) => {
      const service = cleanText(button.textContent).split(" ").pop();
      button.onclick = () => {
        draft.service = service;
        serviceButtons.forEach((item) =>
          item.classList.remove("border-2", "border-primary"),
        );
        button.classList.add("border-2", "border-primary");
        showToast(`${service} dipilih.`);
      };
    });

    qsa("button").forEach((button) => {
      const value = cleanText(button.textContent);
      if (/^Rp\s/.test(value)) {
        button.onclick = () => {
          if (amount) amount.value = value;
        };
      }
    });

    setButtonAction("Lanjutkan", () => {
      const value = parseMoney(amount?.value);
      const phone = `0${String(destination?.value || "")
        .replace(/[^0-9]/g, "")
        .replace(/^0+/, "")}`;

      if (!phone || value <= 0) {
        showToast("Isi nomor tujuan dan nominal top up terlebih dahulu.");
        return;
      }

      const total = value + 1500;
      if (total > state.balance) {
        showToast("Saldo tidak cukup untuk top up ini.");
        return;
      }

      updateState((next) => {
        next.topupDraft = {
          service: draft.service || "DANA",
          destination: phone,
          amount: value,
          fee: 1500,
        };
      });
      go("Konfirmasi.html");
    });
  }

  function initTopupConfirmPage() {
    const draft = state.topupDraft || {
      service: "DANA",
      destination: "081234564590",
      amount: 100000,
      fee: 1000,
    };
    const total = draft.amount + draft.fee;

    replaceText(document.body, [
      ["DANA", draft.service],
      ["0812 3456 4590", draft.destination],
      ["Rp 100.000", money(draft.amount)],
      ["Rp 1.000", money(draft.fee)],
      ["Rp 101.000", money(total)],
    ]);

    ensurePinHint();
    setButtonAction("Konfirmasi Top Up", () => {
      const pin = qsa('input[type="password"]')
        .map((input) => input.value)
        .join("");
      if (pin !== DEMO_PIN) {
        showToast("Masukkan 6 digit PIN demo 123456.");
        return;
      }
      processTopup(draft);
      go("BuktiTopUp.html");
    });
  }

  function processTopup(draft) {
    const receipt = {
      id: receiptId("TOP"),
      type: "Top Up",
      title: `Top Up ${draft.service}`,
      dateTime: todayTime(),
      amount: draft.amount,
      fee: draft.fee,
      total: draft.amount + draft.fee,
      service: draft.service,
      destination: draft.destination,
    };

    updateState((next) => {
      next.balance -= receipt.total;
      next.lastReceipt = receipt;
      next.topupDraft = null;
      addTransaction({
        id: receipt.id,
        title: receipt.title,
        amount: -receipt.total,
        direction: "out",
        category: "Top Up",
        icon: "account_balance_wallet",
      });
    });
  }

  function initTopupReceiptPage() {
    const receipt =
      state.lastReceipt?.type === "Top Up" ? state.lastReceipt : null;
    if (receipt) {
      replaceText(document.body, [
        ["Total Rp 501.500", `Total ${money(receipt.total)}`],
        ["24 Okt 2024, 14:30 WIB", receipt.dateTime],
        ["TRX-992817364", receipt.id],
        ["DANA", receipt.service],
        ["0812-3456-7890", receipt.destination],
        ["Rp 500.000", money(receipt.amount)],
        ["Rp 1.500", money(receipt.fee)],
        ["Rp 501.500", money(receipt.total)],
      ]);
    }

    setButtonAction("Unduh Bukti", () => downloadReceipt(receipt));
  }

  function initPaymentFeaturePage() {
    const categoryButtons = qsa("main button");
    categoryButtons.forEach((button) => {
      const label = cleanText(
        button.querySelector("span.font-label-md")?.textContent,
      );
      if (!label || !billCatalog[label]) return;
      button.onclick = () => {
        createBillDraft(label);
        go("DetailTagihan.html");
      };
    });

    qsa('[role="button"], .cursor-pointer').forEach((row) => {
      const label = cleanText(row.querySelector("p")?.textContent);
      if (!billCatalog[label]) return;
      row.onclick = () => {
        createBillDraft(label);
        go("DetailTagihan.html");
      };
    });
  }

  function createBillDraft(type) {
    const catalog = billCatalog[type] || billCatalog.Listrik;
    updateState((draft) => {
      draft.billDraft = {
        type,
        provider: catalog.provider,
        icon: catalog.icon,
        customerId: "543210987654",
        customerName: draft.user,
        period: "Oktober 2024",
        amount: catalog.amount,
        fee: 5000,
        checked: false,
      };
    });
  }

  function initBillDetailPage() {
    if (!state.billDraft) createBillDraft("Listrik");
    const draft = state.billDraft;
    renderBillDetail(draft);

    const customerInput = qs("#customerIdInput");
    if (customerInput) customerInput.value = draft.customerId;

    const checkButton = qs("#checkBillBtn");
    checkButton?.addEventListener("click", () => {
      updateState((next) => {
        next.billDraft = {
          ...draft,
          customerId: cleanText(customerInput?.value) || draft.customerId,
          checked: true,
        };
      });
      renderBillDetail(state.billDraft);
    });

    const payButton = qs("#payActionContainer button");
    if (payButton) {
      payButton.onclick = () => {
        updateState((next) => {
          next.billDraft = {
            ...next.billDraft,
            customerId:
              cleanText(customerInput?.value) || next.billDraft.customerId,
            checked: true,
          };
        });
        if (state.billDraft.amount + state.billDraft.fee > state.balance) {
          showToast("Saldo tidak cukup untuk membayar tagihan ini.");
          return;
        }
        go("BuktiPembayaran.html");
      };
    }
  }

  function renderBillDetail(draft) {
    replaceText(document.body, [
      ["Pembayaran Listrik", `Pembayaran ${draft.type}`],
      ["PLN Postpaid", draft.provider],
      ["Ayyriel", draft.customerName],
      ["543210987654", draft.customerId],
      ["Oktober 2024", draft.period],
      ["Rp 245.000", money(draft.amount)],
      ["Rp 5.000", money(draft.fee)],
      ["Rp 250.000", money(draft.amount + draft.fee)],
    ]);
  }

  function initPaymentReceiptPage() {
    const draft = state.billDraft || {
      type: "Listrik",
      provider: "PLN Postpaid",
      customerId: "123456789012",
      customerName: "Budi Santoso",
      period: "Oktober 2024",
      amount: 247500,
      fee: 2500,
    };
    renderPaymentPage(draft);
    ensurePinHint();

    window.simulatePayment = () => {
      const pin = qsa(".pin-input")
        .map((input) => input.value)
        .join("");
      if (pin !== DEMO_PIN) {
        showToast("PIN salah. Gunakan PIN demo 123456.");
        return;
      }

      if (draft.amount + draft.fee > state.balance) {
        showToast("Saldo tidak cukup untuk membayar tagihan ini.");
        return;
      }
      const receipt = processPayment(draft);
      renderPaymentSuccess(receipt);
      qs("#step1")?.classList.remove("active");
      qs("#step2")?.classList.add("active");
    };

    setButtonAction("Bayar Lagi", () => go("FiturBayar.html"));
    setButtonAction("Kembali ke Dashboard", () => go("Dashboard.html"));
    setButtonAction("Unduh Bukti", () => downloadReceipt(state.lastReceipt));
  }

  function renderPaymentPage(draft) {
    replaceText(document.body, [
      ["Tagihan Listrik PLN", `Tagihan ${draft.type}`],
      ["ID Pelanggan: 123456789012", `ID Pelanggan: ${draft.customerId}`],
      ["Budi Santoso", draft.customerName],
      ["Oktober 2024", draft.period],
      ["Rp 247.500", money(draft.amount)],
      ["Rp 2.500", money(draft.fee)],
      ["Rp 250.000", money(draft.amount + draft.fee)],
      ["**** 4567", `**** ${state.accountNumber.slice(-4)}`],
    ]);
  }

  function processPayment(draft) {
    const receipt = {
      id: receiptId("PAY"),
      type: "Pembayaran",
      title: `Pembayaran ${draft.type}`,
      dateTime: todayTime(),
      amount: draft.amount,
      fee: draft.fee,
      total: draft.amount + draft.fee,
      service: draft.provider,
      customerId: draft.customerId,
    };

    updateState((next) => {
      next.balance -= receipt.total;
      next.lastReceipt = receipt;
      next.billDraft = null;
      addTransaction({
        id: receipt.id,
        title: receipt.title,
        amount: -receipt.total,
        direction: "out",
        category: "Tagihan",
        icon: "payments",
      });
    });

    return receipt;
  }

  function renderPaymentSuccess(receipt) {
    replaceText(document.body, [
      ["TRX-PAY-8829", receipt.id],
      ["24 Okt 2024", receipt.dateTime.split(",")[0] || receipt.dateTime],
      ["14:32:45 WIB", receipt.dateTime.split(",")[1]?.trim() || ""],
      ["123456789012", receipt.customerId],
      ["Rp 247.500", money(receipt.amount)],
      ["Rp 2.500", money(receipt.fee)],
      ["Rp 250.000", money(receipt.total)],
    ]);
  }
})();

"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Language = "en" | "ta";
type TxnType = "Debit" | "Credit";

type Account = { id: string; name: string; number: string; openingBalance: number };
type Category = { id: string; name: string; page: number };
type Vehicle = { id: string; name: string; notes: string };
type Person = { id: string; name: string; role: string; phone: string };
type Entry = {
  id: string;
  date: string;
  type: TxnType;
  accountId: string;
  categoryId: string;
  vehicleId: string;
  personId: string;
  amount: number;
  remarks: string;
  verified: boolean;
};
type QuickAddKind = "account" | "category" | "vehicle" | "person";
type QuickAddValues = {
  name: string;
  number: string;
  openingBalance: string;
  page: string;
  notes: string;
  role: string;
  phone: string;
};

const defaultAccounts: Account[] = [
  { id: "federal", name: "Federal 13964 Cmt A/c", number: "13964", openingBalance: 0 },
  { id: "sbi", name: "SBI 1299 Cmt A/c", number: "1299", openingBalance: 0 },
  { id: "cash", name: "Cash / ATM Cash", number: "CASH", openingBalance: 0 },
];

const defaultCategories: Category[] = [
  ["OFFICE EXPENSES", 1], ["SALARY EXPENSES", 2], ["TRAVELLING EXPENSES", 3],
  ["WELFARE EXPENSES", 4], ["DRIVER BATTA", 5], ["DRIVER ADVANCES", 6],
  ["CLEANER ADVANCE AND BATTA", 7], ["WORKSHOP EXPENSES", 8],
  ["AUTO SPARE PARTS EXPENSES", 9], ["TAX AND INSURANCE EXPENSES", 10],
  ["FUEL EXPENSES", 11], ["FASTAG EXPENSES", 12], ["POSTAGE EXPENSES", 13],
  ["BANK EXPENSES", 14], ["PHONE EXPENSES", 15], ["TYRE EXPENSES", 16],
  ["MARKET VEHICLES", 17], ["MISC EXPENSES", 18],
  ["NEW JEEP AND TRAILER PURCHASES", 19], ["JEEP AND TRAILER SALES", 20],
].map(([name, page], index) => ({
  id: `cat-${index + 1}`,
  name: String(name).toLowerCase(),
  page: Number(page),
}));

const defaultVehicles: Vehicle[] = [
  { id: "vehicle-ac7150", name: "AC 7150", notes: "Fleet" },
  { id: "vehicle-k5277", name: "K 5277", notes: "Fleet" },
  { id: "office", name: "Office / N/A", notes: "Non-vehicle" },
];

const defaultPeople: Person[] = [
  { id: "person-1", name: "Manimaran", role: "Driver", phone: "" },
  { id: "person-2", name: "Raguvaran", role: "Driver", phone: "" },
];

const copy = {
  en: {
    title: "Daybook", dashboard: "Dashboard", ledger: "Ledger Entry", masters: "Masters",
    reports: "Reports", debit: "Debit", credit: "Credit", addEntry: "Save Entry",
    todayDebits: "Today's Debits", todayCredits: "Today's Credits", net: "Net Cash Flow",
    voucher: "Voucher / Entry No.", date: "Date", type: "Transaction Type",
    account: "Bank / Source A/c", category: "Expense Category", page: "Ledger Page",
    vehicle: "Vehicle No.", person: "Driver / Receiver", amount: "Amount (₹)",
    words: "Amount in Words", remarks: "Remarks / Notes", verified: "Verified",
    filters: "Filters", from: "From", to: "To", all: "All",
    filteredAmount: "Filtered Amount", count: "Transaction Count", export: "Export CSV",
    print: "Print / PDF", logout: "Logout", balance: "Available Balance",
  },
  ta: {
    title: "நாள் புத்தகம்", dashboard: "முகப்பு", ledger: "புத்தகப் பதிவு", masters: "மாஸ்டர்கள்",
    reports: "அறிக்கைகள்", debit: "பற்று", credit: "வரவு", addEntry: "பதிவைச் சேமி",
    todayDebits: "இன்றைய செலவுகள்", todayCredits: "இன்றைய வரவு", net: "நிகர பணப்புழக்கம்",
    voucher: "வௌச்சர் / பதிவு எண்", date: "தேதி", type: "பரிவர்த்தனை வகை",
    account: "வங்கி / மூலம்", category: "செலவு வகை", page: "லெட்ஜர் பக்கம்",
    vehicle: "வண்டி நெம்பர்", person: "ஓட்டுநர் / பெறுநர்", amount: "தொகை (₹)",
    words: "தொகை எழுத்தில்", remarks: "குறிப்பு", verified: "சரிபார்க்கப்பட்டது",
    filters: "வடிகட்டிகள்", from: "இருந்து", to: "வரை", all: "அனைத்தும்",
    filteredAmount: "வடிகட்டிய தொகை", count: "பரிவர்த்தனை எண்ணிக்கை", export: "CSV ஏற்றுமதி",
    print: "அச்சு / PDF", logout: "வெளியேறு", balance: "கிடைக்கும் இருப்பு",
  },
};

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function money(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
}

function amountWords(amount: number, language: Language) {
  if (!amount) return "Zero Only";
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (n: number) => n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ""}`;
  const belowHundred = (n: number) => n < 100 ? two(n) : `${ones[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${two(n % 100)}` : ""}`;
  let n = Math.floor(amount);
  const parts: string[] = [];
  const groups = [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"]];
  groups.forEach(([div, name]) => {
    const divisor = Number(div);
    if (n >= divisor) { const q = Math.floor(n / divisor); parts.push(`${belowHundred(q)} ${name}`); n %= divisor; }
  });
  if (n) parts.push(belowHundred(n));
  return `${parts.join(" ").replace(/\s+/g, " ").trim()} Only`;
}

function SearchCombo({
  label,
  value,
  options,
  placeholder,
  onChange,
  onAdd,
}: {
  label: string;
  value: string;
  options: Array<{ id: string; name: string }>;
  placeholder: string;
  onChange: (id: string) => void;
  onAdd: () => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const selectedName = options.find(option => option.id === value)?.name || "";

  useEffect(() => {
    if (!open) setQuery(selectedName);
  }, [open, selectedName]);

  const filtered = options.filter(option => option.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <label className="daybook-category-select">
      <span>{label}</span>
      <div className="daybook-category-combo">
        <div className="daybook-category-input-wrap">
          <input
            value={open ? query : (selectedName || query)}
            placeholder={placeholder}
            onFocus={() => { setOpen(true); setQuery(selectedName); }}
            onBlur={() => setOpen(false)}
            onChange={event => { setQuery(event.target.value); setOpen(true); }}
            onKeyDown={event => {
              if (event.key === "Enter") {
                event.preventDefault();
                const match = options.find(option => option.name.toLowerCase().includes(query.toLowerCase()));
                if (match) { onChange(match.id); setQuery(match.name); setOpen(false); }
              }
              if (event.key === "Escape") setOpen(false);
            }}
          />
          {open && (
            <div className="daybook-category-menu">
              {filtered.map(option => (
                <button type="button" key={option.id} onMouseDown={event => event.preventDefault()} onClick={() => { onChange(option.id); setQuery(option.name); setOpen(false); }}>{option.name}</button>
              ))}
            </div>
          )}
        </div>
        <button type="button" onClick={onAdd}>+</button>
      </div>
    </label>
  );
}

export default function Daybook() {
  const language: Language = "en";
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<"ledger" | "masters" | "reports">("ledger");
  const [reportPage, setReportPage] = useState(1);
  const [activePreset, setActivePreset] = useState<"today" | "week" | "month" | null>(null);
  const [accounts, setAccounts] = useState<Account[]>(defaultAccounts);
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [vehicles, setVehicles] = useState<Vehicle[]>(defaultVehicles);
  const [people, setPeople] = useState<Person[]>(defaultPeople);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [dialogMessage, setDialogMessage] = useState("");
  const [confirmCancelEntry, setConfirmCancelEntry] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmTripSheet, setConfirmTripSheet] = useState(false);
  const [confirmInsufficientBalance, setConfirmInsufficientBalance] = useState(false);
  const [pendingDeleteEntry, setPendingDeleteEntry] = useState<Entry | null>(null);
  const [quickAddKind, setQuickAddKind] = useState<QuickAddKind | null>(null);
  const [quickAddError, setQuickAddError] = useState("");
  const [quickAddValues, setQuickAddValues] = useState<QuickAddValues>({
    name: "",
    number: "",
    openingBalance: "0",
    page: "0",
    notes: "",
    role: "Driver",
    phone: "",
  });
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [viewingEntry, setViewingEntry] = useState<Entry | null>(null);
  const [categoryQuery, setCategoryQuery] = useState("");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [reportSearch, setReportSearch] = useState("");
  const [form, setForm] = useState({ date: localDate(), type: "" as TxnType | "", accountId: "", categoryId: "", vehicleId: "", personId: "", amount: "", remarks: "", verified: false });
  const [filters, setFilters] = useState({ from: "", to: "", transactionType: "" as TxnType | "", categoryId: "", personId: "", vehicleId: "", accountId: "" });

  useEffect(() => {
    if (!loginError) return;
    const timeout = window.setTimeout(() => setLoginError(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [loginError]);

  useEffect(() => {
    setAuthenticated(sessionStorage.getItem("daybook-auth") === "true");
    try {
      const saved = JSON.parse(localStorage.getItem("daybook-data") || "null");
      if (saved) {
        setAccounts(saved.accounts || defaultAccounts);
        const legacyCategoryNames = new Set([
          "driver batta", "cleaner batta", "fuel / diesel", "loading", "unloading", "fastag",
          "rto", "pc", "toll", "repair & maintenance", "tyre", "spare parts", "insurance",
          "permit", "salary", "office expense", "freight income", "advance", "commission / tds", "other",
        ]);
        const savedCategories = Array.isArray(saved.categories)
          ? saved.categories.filter((category: Category) => !legacyCategoryNames.has(category.name.trim().toLowerCase()))
          : [];
        const categoryIds = new Set(defaultCategories.map(category => category.id));
        const uniqueCustomCategories = savedCategories.filter((category: Category) => {
          if (categoryIds.has(category.id)) return false;
          categoryIds.add(category.id);
          return true;
        });
        setCategories([...defaultCategories, ...uniqueCustomCategories]);
        setVehicles(saved.vehicles || defaultVehicles);
        setPeople(saved.people || defaultPeople);
        setEntries(saved.entries || []);
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("daybook-data", JSON.stringify({ accounts, categories, vehicles, people, entries }));
  }, [accounts, categories, vehicles, people, entries, loaded]);

  const t = copy[language];
  const voucherNo = editingEntryId || `VCH-${String(entries.length + 1).padStart(3, "0")}`;

  function login(event: FormEvent) {
    event.preventDefault();
    if (username.trim() === "daybook.com" && password === "admin@321") {
      sessionStorage.setItem("daybook-auth", "true");
      setAuthenticated(true);
      setLoginError("");
    } else setLoginError("Invalid username or password");
  }

  const balances = useMemo(() => {
    return Object.fromEntries(accounts.map((account) => {
      const balance = entries.reduce((total, entry) => entry.accountId === account.id
        ? total + (entry.type === "Credit" ? entry.amount : -entry.amount)
        : total, account.openingBalance);
      return [account.id, balance];
    }));
  }, [accounts, entries]);

  const today = localDate();
  const todayEntries = entries.filter((entry) => entry.date === today);
  const hasDateFilter = Boolean(filters.from || filters.to);
  const periodEndDate = filters.to || today;
  const summaryEntries = hasDateFilter
    ? entries.filter(entry => (!filters.from || entry.date >= filters.from) && (!filters.to || entry.date <= filters.to))
    : todayEntries;
  const summaryDebits = summaryEntries.filter(entry => entry.type === "Debit").reduce((sum, entry) => sum + entry.amount, 0);
  const summaryCredits = summaryEntries.filter(entry => entry.type === "Credit").reduce((sum, entry) => sum + entry.amount, 0);
  const reportBalances = useMemo(() => Object.fromEntries(accounts.map(account => [
    account.id,
    entries.reduce((balance, entry) => {
      if (entry.accountId !== account.id || entry.date > periodEndDate) return balance;
      return balance + (entry.type === "Credit" ? entry.amount : -entry.amount);
    }, account.openingBalance),
  ])), [accounts, entries, periodEndDate]);

  const filteredEntries = useMemo(() => entries.filter((entry) => {
    const searchText = [
      entry.id,
      entry.date,
      entry.type,
      accounts.find(account => account.id === entry.accountId)?.name,
      categories.find(category => category.id === entry.categoryId)?.name,
      vehicles.find(vehicle => vehicle.id === entry.vehicleId)?.name,
      people.find(person => person.id === entry.personId)?.name,
      entry.amount,
      entry.remarks,
    ].join(" ").toLowerCase();
    return (!reportSearch || searchText.includes(reportSearch.trim().toLowerCase()))
      && (!filters.from || entry.date >= filters.from)
      && (!filters.to || entry.date <= filters.to)
      && (!filters.transactionType || entry.type === filters.transactionType)
      && (!filters.categoryId || entry.categoryId === filters.categoryId)
      && (!filters.personId || entry.personId === filters.personId)
      && (!filters.vehicleId || entry.vehicleId === filters.vehicleId)
      && (!filters.accountId || entry.accountId === filters.accountId);
  }).sort((a, b) => b.date.localeCompare(a.date)), [accounts, categories, entries, filters, people, reportSearch, vehicles]);
  const filteredAmount = filteredEntries.reduce((sum, entry) => sum + (entry.type === "Debit" ? -entry.amount : entry.amount), 0);
  const reportPageSize = 5;
  const reportPageCount = Math.max(1, Math.ceil(filteredEntries.length / reportPageSize));
  const pageEntries = filteredEntries.slice((reportPage - 1) * reportPageSize, reportPage * reportPageSize);

  useEffect(() => {
    setReportPage(1);
  }, [filters, reportSearch]);

  useEffect(() => {
    if (reportPage > reportPageCount) setReportPage(reportPageCount);
  }, [reportPage, reportPageCount]);

  function commitEntry(amount: number) {
    const editingEntry = editingEntryId ? entries.find(entry => entry.id === editingEntryId) : undefined;
    const savedEntry: Entry = {
      id: editingEntryId || `VCH-${String(entries.length + 1).padStart(3, "0")}`,
      date: form.date,
      type: form.type as TxnType,
      accountId: form.accountId,
      categoryId: form.categoryId,
      vehicleId: form.vehicleId,
      personId: form.personId,
      amount,
      remarks: form.remarks,
      verified: form.verified,
    };
    setEntries(current => editingEntryId
      ? current.map(entry => entry.id === editingEntryId ? savedEntry : entry)
      : [savedEntry, ...current]);
    setCategoryOpen(false);
    const wasEditing = Boolean(editingEntryId);
    setSaveStatus(wasEditing ? "Successfully updated" : "Entry saved successfully");
    window.setTimeout(() => {
      setSaveStatus("");
      setCategoryQuery("");
      setForm({ date: localDate(), type: "", accountId: "", categoryId: "", vehicleId: "", personId: "", amount: "", remarks: "", verified: false });
      if (wasEditing) {
        setEditingEntryId(null);
        setTab("reports");
      }
    }, 3000);
  }

  function saveEntry(event: FormEvent) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.type) { setDialogMessage("Select a transaction type"); return; }
    if (!form.accountId) { setDialogMessage("Select a bank / source account"); return; }
    if (!amount || amount <= 0) { setDialogMessage("Amount must be greater than zero"); return; }
    if (!form.verified) { setDialogMessage("Please verify the entry before saving"); return; }
    const editingEntry = editingEntryId ? entries.find(entry => entry.id === editingEntryId) : undefined;
    const availableBalance = (balances[form.accountId] || 0)
      - (editingEntry?.accountId === form.accountId ? (editingEntry.type === "Credit" ? editingEntry.amount : -editingEntry.amount) : 0);
    if (form.type === "Debit" && amount > availableBalance) {
      setConfirmInsufficientBalance(true);
      return;
    }
    commitEntry(amount);
  }

  function confirmSaveWithInsufficientBalance() {
    setConfirmInsufficientBalance(false);
    commitEntry(Number(form.amount));
  }

  function confirmCancelCurrentEntry() {
    setForm({ date: localDate(), type: "", accountId: "", categoryId: "", vehicleId: "", personId: "", amount: "", remarks: "", verified: false });
    setEditingEntryId(null);
    setCategoryQuery("");
    setCategoryOpen(false);
    setSaveStatus("");
    setConfirmCancelEntry(false);
    if (editingEntryId) setTab("reports");
  }

  function logout() {
    sessionStorage.removeItem("daybook-auth");
    sessionStorage.removeItem("trip-sheet-auth");
    setConfirmLogout(false);
    window.location.href = "/";
  }

  function openTripSheetLogin() {
    sessionStorage.removeItem("trip-sheet-auth");
    window.location.href = "/";
  }

  function quickAdd(kind: QuickAddKind) {
    setQuickAddKind(kind);
    setQuickAddError("");
    setQuickAddValues({
      name: "",
      number: "",
      openingBalance: "0",
      page: "0",
      notes: "",
      role: "Driver",
      phone: "",
    });
  }

  function saveQuickAdd(event: FormEvent) {
    event.preventDefault();
    if (!quickAddKind) return;
    const name = quickAddValues.name.trim();
    if (!name) {
      setQuickAddError("Enter a name before saving.");
      return;
    }

    if (quickAddKind === "account") {
      const openingBalance = Number(quickAddValues.openingBalance) || 0;
      setAccounts((current) => [...current, {
        id: uid("account"),
        name,
        number: quickAddValues.number.trim(),
        openingBalance,
      }]);
    } else if (quickAddKind === "category") {
      const id = uid("category");
      setCategories((current) => [...current, { id, name, page: Number(quickAddValues.page) || 0 }]);
      setForm((current) => ({ ...current, categoryId: id }));
      setCategoryQuery(name);
    } else if (quickAddKind === "vehicle") {
      setVehicles((current) => [...current, { id: uid("vehicle"), name, notes: quickAddValues.notes.trim() }]);
    } else {
      setPeople((current) => [...current, {
        id: uid("person"),
        name,
        role: quickAddValues.role.trim() || "Driver",
        phone: quickAddValues.phone.trim(),
      }]);
    }
    setQuickAddKind(null);
    setQuickAddError("");
  }

  function preset(kind: "today" | "week" | "month") {
    const end = localDate();
    const date = new Date();
    let start = date;
    if (kind === "week") start = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 6);
    if (kind === "month") start = new Date(date.getFullYear(), date.getMonth(), 1);
    setFilters((current) => ({ ...current, from: kind === "today" ? end : localDate(start), to: end }));
    setActivePreset(kind);
  }

  function exportCsv() {
    const rows = [["Voucher", "Date", "Type", "Account", "Category", "Page", "Vehicle", "Person", "Amount", "Remarks", "Verified"], ...filteredEntries.map((e) => [
      e.id, e.date, e.type, accounts.find(a => a.id === e.accountId)?.name || "", categories.find(c => c.id === e.categoryId)?.name || "",
      categories.find(c => c.id === e.categoryId)?.page || "", vehicles.find(v => v.id === e.vehicleId)?.name || "",
      people.find(p => p.id === e.personId)?.name || "", e.amount, e.remarks, e.verified ? "Yes" : "No",
    ])];
    const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "daybook-ledger.csv";
    link.click();
  }

  function editEntry(entry: Entry) {
    setEditingEntryId(entry.id);
    setForm({
      date: entry.date,
      type: entry.type,
      accountId: entry.accountId,
      categoryId: entry.categoryId,
      vehicleId: entry.vehicleId,
      personId: entry.personId,
      amount: String(entry.amount),
      remarks: entry.remarks,
      verified: entry.verified,
    });
    setTab("ledger");
  }

  function deleteEntry(entry: Entry) {
    setPendingDeleteEntry(entry);
  }

  function confirmDeleteEntry() {
    if (!pendingDeleteEntry) return;
    setEntries(current => current.filter(item => item.id !== pendingDeleteEntry.id));
    if (editingEntryId === pendingDeleteEntry.id) setEditingEntryId(null);
    setPendingDeleteEntry(null);
  }

  useEffect(() => {
    document.title = "Daybook Sheet";
  }, []);

  if (!authenticated) {
    return (
      <main className="daybook-login">
        <form className="daybook-login-card" onSubmit={login}>
          <div className="daybook-brand">DB</div>
          <h1>{t.title}</h1>
          <p>Sign in to continue</p>
          <label><span>Username</span><input value={username} onChange={e => setUsername(e.target.value)} /></label>
          <label>
            <span>Password</span>
            <div className="daybook-password-input">
              <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} />
              <button
                type="button"
                className="daybook-password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword(visible => !visible)}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  {showPassword ? (
                    <>
                      <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                      <path d="M9.9 5.2A10.7 10.7 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.1 3.9M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.4 0 2.7-.3 3.8-.8" />
                    </>
                  ) : (
                    <>
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </label>
          <button type="submit" className="daybook-primary">Login</button>
          <div className="daybook-login-error" role="alert" aria-live="polite">{loginError}</div>
        </form>
      </main>
    );
  }

  return (
    <main className="daybook-app">
      <header className="daybook-header">
        <div><strong>GM</strong><h1>{t.title}</h1></div>
        <nav>
          <button className={tab === "ledger" ? "active" : ""} onClick={() => {
            if (editingEntryId) {
              setEditingEntryId(null);
              setForm({ date: localDate(), type: "", accountId: "", categoryId: "", vehicleId: "", personId: "", amount: "", remarks: "", verified: false });
            }
            setTab("ledger");
          }}>{t.ledger}</button>
          <button className={tab === "masters" ? "active" : ""} onClick={() => setTab("masters")}>{t.masters}</button>
          <button className={tab === "reports" ? "active" : ""} onClick={() => setTab("reports")}>{t.reports}</button>
        </nav>
        <div className="daybook-header-actions">
          <button className="daybook-trip-sheet-button" type="button" onClick={() => setConfirmTripSheet(true)}>Trip Sheet</button>
          <button onClick={() => setConfirmLogout(true)}>{t.logout}</button>
        </div>
      </header>

      {dialogMessage && (
        <div className="daybook-modal-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="daybook-message-title">
          <section className="daybook-message-modal">
            <h2 id="daybook-message-title">Entry not saved</h2>
            <p>{dialogMessage}</p>
            <button type="button" className="daybook-primary" onClick={() => setDialogMessage("")}>OK</button>
          </section>
        </div>
      )}

      {confirmCancelEntry && (
        <div className="daybook-modal-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="daybook-cancel-entry-title">
          <section className="daybook-message-modal">
            <h2 id="daybook-cancel-entry-title">Cancel this entry?</h2>
            <p>Are you sure? Unsaved changes will be lost.</p>
            <div className="daybook-message-actions">
              <button type="button" onClick={() => setConfirmCancelEntry(false)}>Keep editing</button>
              <button type="button" className="daybook-danger" onClick={confirmCancelCurrentEntry}>Yes, cancel</button>
            </div>
          </section>
        </div>
      )}

      {confirmLogout && (
        <div className="daybook-modal-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="daybook-logout-title">
          <section className="daybook-message-modal">
            <h2 id="daybook-logout-title">Log out?</h2>
            <p>Are you sure you want to log out?</p>
            <div className="daybook-message-actions">
              <button type="button" onClick={() => setConfirmLogout(false)}>Stay logged in</button>
              <button type="button" className="daybook-danger" onClick={logout}>Logout</button>
            </div>
          </section>
        </div>
      )}

      {confirmTripSheet && (
        <div className="daybook-modal-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="daybook-trip-sheet-title">
          <section className="daybook-message-modal">
            <button type="button" className="daybook-message-close" aria-label="Close" onClick={() => setConfirmTripSheet(false)}>×</button>
            <h2 id="daybook-trip-sheet-title">Go to Trip Sheet?</h2>
            <p>Are you sure you want to leave Daybook and open Trip Sheet sign-in?</p>
            <div className="daybook-message-actions">
              <button type="button" onClick={() => setConfirmTripSheet(false)}>Stay on Daybook</button>
              <button type="button" className="daybook-primary" onClick={openTripSheetLogin}>Continue</button>
            </div>
          </section>
        </div>
      )}

      {confirmInsufficientBalance && (
        <div className="daybook-modal-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="daybook-balance-title">
          <section className="daybook-message-modal">
            <h2 id="daybook-balance-title">Insufficient balance</h2>
            <p>Insufficient balance in selected account. Save anyway?</p>
            <div className="daybook-message-actions">
              <button type="button" onClick={() => setConfirmInsufficientBalance(false)}>Cancel</button>
              <button type="button" className="daybook-primary" onClick={confirmSaveWithInsufficientBalance}>Save anyway</button>
            </div>
          </section>
        </div>
      )}

      {quickAddKind && (
        <div className="daybook-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="daybook-quick-add-title">
          <form className="daybook-message-modal daybook-quick-add-modal" onSubmit={saveQuickAdd}>
            <h2 id="daybook-quick-add-title">
              {quickAddKind === "account" ? "Add bank / source account"
                : quickAddKind === "category" ? "Add expense category"
                  : quickAddKind === "vehicle" ? "Add vehicle"
                    : "Add driver / vendor"}
            </h2>
            <div className="daybook-quick-add-fields">
              <label>
                <span>{quickAddKind === "vehicle" ? "Vehicle number" : quickAddKind === "person" ? "Name" : quickAddKind === "category" ? "Category name" : "Account name"}</span>
                <input autoFocus value={quickAddValues.name} onChange={event => setQuickAddValues(current => ({ ...current, name: event.target.value }))} />
              </label>
              {quickAddKind === "account" && (
                <>
                  <label><span>Account number</span><input value={quickAddValues.number} onChange={event => setQuickAddValues(current => ({ ...current, number: event.target.value }))} /></label>
                  <label><span>Opening balance</span><input type="number" step="0.01" value={quickAddValues.openingBalance} onChange={event => setQuickAddValues(current => ({ ...current, openingBalance: event.target.value }))} /></label>
                </>
              )}
              {quickAddKind === "category" && (
                <label><span>Ledger page</span><input type="number" min="0" value={quickAddValues.page} onChange={event => setQuickAddValues(current => ({ ...current, page: event.target.value }))} /></label>
              )}
              {quickAddKind === "vehicle" && (
                <label><span>Notes</span><input value={quickAddValues.notes} onChange={event => setQuickAddValues(current => ({ ...current, notes: event.target.value }))} /></label>
              )}
              {quickAddKind === "person" && (
                <>
                  <label><span>Role</span><input value={quickAddValues.role} onChange={event => setQuickAddValues(current => ({ ...current, role: event.target.value }))} /></label>
                  <label><span>Phone</span><input value={quickAddValues.phone} onChange={event => setQuickAddValues(current => ({ ...current, phone: event.target.value }))} /></label>
                </>
              )}
            </div>
            {quickAddError && <p className="daybook-error" role="alert">{quickAddError}</p>}
            <div className="daybook-message-actions">
              <button type="button" onClick={() => setQuickAddKind(null)}>Cancel</button>
              <button type="submit" className="daybook-primary">Save</button>
            </div>
          </form>
        </div>
      )}

      {pendingDeleteEntry && (
        <div className="daybook-modal-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="daybook-delete-title">
          <section className="daybook-message-modal">
            <h2 id="daybook-delete-title">Delete entry?</h2>
            <p>Delete {pendingDeleteEntry.id}? This cannot be undone.</p>
            <div className="daybook-message-actions">
              <button type="button" onClick={() => setPendingDeleteEntry(null)}>Cancel</button>
              <button type="button" className="daybook-danger" onClick={confirmDeleteEntry}>Delete</button>
            </div>
          </section>
        </div>
      )}

      {tab === "reports" && (
        <>
          <h1 className="daybook-print-title">Daybook Sheet</h1>
          <div className="daybook-report-topline">
            <section className="daybook-balances">
              {accounts.map(account => (
                <div className="daybook-balance-card" key={account.id}><span>{account.name}</span><strong>{money(reportBalances[account.id] || 0)}</strong><small>{hasDateFilter ? `Balance as of ${periodEndDate}` : t.balance}</small></div>
              ))}
            </section>
            <section className="daybook-summary">
              <div><span>{hasDateFilter ? "Period Debits" : t.todayDebits}</span><strong>{money(summaryDebits)}</strong></div>
              <div><span>{hasDateFilter ? "Period Credits" : t.todayCredits}</span><strong>{money(summaryCredits)}</strong></div>
              <div><span>{hasDateFilter ? "Period Net Cash Flow" : t.net}</span><strong>{money(summaryCredits - summaryDebits)}</strong></div>
            </section>
          </div>
        </>
      )}

      {tab === "ledger" && (
        <>
          <form className="daybook-entry" onSubmit={saveEntry}>
            <div className="daybook-section-title"><h2>{editingEntryId ? "Edit Entry" : t.ledger}</h2><div className="daybook-form-actions"><b>{voucherNo}</b>{editingEntryId && <button type="button" onClick={() => { setEditingEntryId(null); setForm({ date: localDate(), type: "", accountId: "", categoryId: "", vehicleId: "", personId: "", amount: "", remarks: "", verified: false }); setTab("reports"); }}>Back to Reports</button>}</div></div>
            <div className="daybook-save-success-slot" aria-live="polite">
              {saveStatus && <div className="daybook-save-success" role="status"><span aria-hidden="true">✓</span>{saveStatus}</div>}
            </div>
            <div className="daybook-form-grid">
              <label><span>{t.date}</span><input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></label>
              <fieldset className="daybook-type-field">
                <legend>{t.type}</legend>
                <label><input type="radio" name="transaction-type" value="Debit" checked={form.type === "Debit"} onChange={() => setForm({ ...form, type: "Debit" })} /><span>{t.debit}</span></label>
                <label><input type="radio" name="transaction-type" value="Credit" checked={form.type === "Credit"} onChange={() => setForm({ ...form, type: "Credit" })} /><span>{t.credit}</span></label>
              </fieldset>
              <SearchCombo label={t.account} value={form.accountId} options={accounts} placeholder="Select account" onChange={id => setForm(current => ({ ...current, accountId: id }))} onAdd={() => quickAdd("account")} />
              <SearchCombo label={t.category} value={form.categoryId} options={categories} placeholder="Select category" onChange={id => setForm(current => ({ ...current, categoryId: id }))} onAdd={() => quickAdd("category")} />
              <SearchCombo label={t.vehicle} value={form.vehicleId} options={vehicles} placeholder="Select vehicle" onChange={id => setForm(current => ({ ...current, vehicleId: id }))} onAdd={() => quickAdd("vehicle")} />
              <SearchCombo label={t.person} value={form.personId} options={people} placeholder="Select driver / receiver" onChange={id => setForm(current => ({ ...current, personId: id }))} onAdd={() => quickAdd("person")} />
              <label><span>{t.amount}</span><input type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></label>
              <label className="daybook-words"><span>{t.words}</span><input readOnly value={amountWords(Number(form.amount) || 0, language)} /></label>
              <label className="daybook-remarks"><span>{t.remarks}</span><input value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} /></label>
              <label className="daybook-check"><input type="checkbox" checked={form.verified} onChange={e => setForm({ ...form, verified: e.target.checked })} /><span>{t.verified}</span></label>
              <div className="daybook-submit-row">
                <button className="daybook-cancel" type="button" onClick={() => setConfirmCancelEntry(true)} disabled={Boolean(saveStatus)}>Cancel</button>
                <button className="daybook-primary" type="submit" disabled={Boolean(saveStatus)}>{editingEntryId ? "Update Entry" : t.addEntry}</button>
              </div>
            </div>
          </form>
        </>
      )}

      {tab === "masters" && (
        <section className="daybook-masters">
          {[
            ["Banks / Accounts", accounts.map(a => `${a.name} — ${a.number} — ${money(a.openingBalance)}`), () => quickAdd("account")],
            ["Categories", categories.map(c => `${c.name} — Page ${c.page}`), () => quickAdd("category")],
            ["Vehicles", vehicles.map(v => `${v.name} — ${v.notes}`), () => quickAdd("vehicle")],
            ["Drivers / Vendors", people.map(p => `${p.name} — ${p.role} — ${p.phone}`), () => quickAdd("person")],
          ].map(([title, list, add]) => (
            <div className="daybook-master-card" key={String(title)}><div><h2>{String(title)}</h2>{String(title) !== "Categories" && <button onClick={add as () => void}>+ Add</button>}</div><ul>{(list as string[]).map((item, i) => <li key={i}>{item}</li>)}</ul></div>
          ))}
        </section>
      )}

      {tab === "reports" && <LedgerTable />}
      {viewingEntry && (
        <div className="daybook-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setViewingEntry(null); }}>
          <section className="daybook-view-modal" role="dialog" aria-modal="true" aria-labelledby="daybook-view-title">
            <div className="daybook-section-title"><h2 id="daybook-view-title">Entry Details</h2><button type="button" onClick={() => setViewingEntry(null)}>Close</button></div>
            <dl>
              <dt>Voucher</dt><dd>{viewingEntry.id}</dd>
              <dt>{t.date}</dt><dd>{viewingEntry.date}</dd>
              <dt>{t.type}</dt><dd>{viewingEntry.type}</dd>
              <dt>{t.account}</dt><dd>{accounts.find(account => account.id === viewingEntry.accountId)?.name || ""}</dd>
              <dt>{t.category}</dt><dd>{categories.find(category => category.id === viewingEntry.categoryId)?.name || ""}</dd>
              <dt>{t.vehicle}</dt><dd>{vehicles.find(vehicle => vehicle.id === viewingEntry.vehicleId)?.name || ""}</dd>
              <dt>{t.person}</dt><dd>{people.find(person => person.id === viewingEntry.personId)?.name || ""}</dd>
              <dt>{t.amount}</dt><dd>{money(viewingEntry.amount)}</dd>
              <dt>{t.remarks}</dt><dd>{viewingEntry.remarks || "—"}</dd>
              <dt>{t.verified}</dt><dd>{viewingEntry.verified ? "✓" : "—"}</dd>
            </dl>
          </section>
        </div>
      )}
    </main>
  );

  function LedgerTable() {
    const renderRows = (rows: Entry[], showActions = true) => rows.map(entry => (
      <tr key={entry.id}>
        <td>{entry.id}</td><td>{entry.date}</td><td>{entry.type}</td>
        <td>{accounts.find(a => a.id === entry.accountId)?.name}</td>
        <td>{categories.find(c => c.id === entry.categoryId)?.name}</td>
        <td>{vehicles.find(v => v.id === entry.vehicleId)?.name}</td>
        <td>{people.find(p => p.id === entry.personId)?.name}</td>
        <td>{money(entry.amount)}</td><td>{entry.remarks}</td><td>{entry.verified ? "✓" : ""}</td>
        {showActions && <td><div className="daybook-row-actions">
          <button type="button" onClick={() => setViewingEntry(entry)}>View</button>
          <button type="button" onClick={() => editEntry(entry)}>Edit</button>
          <button type="button" onClick={() => deleteEntry(entry)}>Delete</button>
        </div></td>}
      </tr>
    ));

    return (
      <section className="daybook-ledger">
        <div className="daybook-filter-head"><h2>{t.filters}</h2><div><button className={activePreset === "today" ? "daybook-filter-active" : ""} onClick={() => preset("today")}>Today</button><button className={activePreset === "week" ? "daybook-filter-active" : ""} onClick={() => preset("week")}>This Week</button><button className={activePreset === "month" ? "daybook-filter-active" : ""} onClick={() => preset("month")}>This Month</button><button className="daybook-clear-filters" type="button" onClick={() => { setFilters({ from: "", to: "", transactionType: "", categoryId: "", personId: "", vehicleId: "", accountId: "" }); setReportSearch(""); setReportPage(1); setActivePreset(null); }}>Clear Filters</button></div></div>
        <div className="daybook-filters">
          <label><span>{t.from}</span><input type="date" value={filters.from} onChange={e => { setFilters({ ...filters, from: e.target.value }); setActivePreset(null); }} /></label>
          <label><span>{t.to}</span><input type="date" value={filters.to} onChange={e => { setFilters({ ...filters, to: e.target.value }); setActivePreset(null); }} /></label>
          <label><span>{t.type}</span><select value={filters.transactionType} onChange={e => { const selectedType = e.target.value; setFilters({ ...filters, transactionType: selectedType === "Debit" || selectedType === "Credit" ? selectedType : "" }); setActivePreset(null); }}><option value="">{t.all}</option><option value="Debit">{t.debit}</option><option value="Credit">{t.credit}</option></select></label>
          <label><span>{t.category}</span><select value={filters.categoryId} onChange={e => { setFilters({ ...filters, categoryId: e.target.value }); setActivePreset(null); }}><option value="">{t.all}</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label><span>{t.person}</span><select value={filters.personId} onChange={e => { setFilters({ ...filters, personId: e.target.value }); setActivePreset(null); }}><option value="">{t.all}</option>{people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label><span>{t.vehicle}</span><select value={filters.vehicleId} onChange={e => { setFilters({ ...filters, vehicleId: e.target.value }); setActivePreset(null); }}><option value="">{t.all}</option>{vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
          <label><span>{t.account}</span><select value={filters.accountId} onChange={e => { setFilters({ ...filters, accountId: e.target.value }); setActivePreset(null); }}><option value="">{t.all}</option>{accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
        </div>
        <div className="daybook-filter-summary"><input className="daybook-report-search" type="search" placeholder="Search ledger..." value={reportSearch} onChange={event => setReportSearch(event.target.value)} aria-label="Search ledger" /><span>{t.filteredAmount}: <strong>{money(filteredAmount)}</strong></span><span>{t.count}: <strong>{filteredEntries.length}</strong></span><button onClick={exportCsv}>{t.export}</button><button onClick={() => window.print()}>{t.print}</button></div>
        <div className="daybook-table-wrap daybook-screen-table"><table><thead><tr><th>Voucher</th><th>{t.date}</th><th>{t.type}</th><th>{t.account}</th><th>{t.category}</th><th>{t.vehicle}</th><th>{t.person}</th><th>{t.amount}</th><th>{t.remarks}</th><th>{t.verified}</th><th>Actions</th></tr></thead><tbody>
          {renderRows(pageEntries)}
          {!filteredEntries.length && <tr><td colSpan={11}>No entries</td></tr>}
        </tbody></table></div>
        <div className="daybook-print-table daybook-table-wrap"><table><thead><tr><th>Voucher</th><th>{t.date}</th><th>{t.type}</th><th>{t.account}</th><th>{t.category}</th><th>{t.vehicle}</th><th>{t.person}</th><th>{t.amount}</th><th>{t.remarks}</th><th>{t.verified}</th></tr></thead><tbody>
          {renderRows(filteredEntries, false)}
          {!filteredEntries.length && <tr><td colSpan={10}>No entries</td></tr>}
        </tbody></table></div>
        <div className="daybook-pagination">
          <span>Page {reportPage} of {reportPageCount}</span>
          <button type="button" disabled={reportPage <= 1} onClick={() => setReportPage(page => Math.max(1, page - 1))}>Previous</button>
          <button type="button" disabled={reportPage >= reportPageCount} onClick={() => setReportPage(page => Math.min(reportPageCount, page + 1))}>Next</button>
        </div>
      </section>
    );
  }
}

"use client";

import { useEffect, useRef, useState } from "react";

type Language = "en" | "ta";
type Field = {
  id: string;
  en: string;
  ta: string;
  type?: "text" | "number" | "date";
  placeholder?: { en: string; ta: string };
};
type BillLine = {
  id: string;
  description: string;
  amount: string;
  billType?: "withBill" | "withoutBill";
  dateMode?: "single" | "range";
  dateStart?: string;
  dateEnd?: string;
  dateDraftMode?: "single" | "range";
  dateDraftStart?: string;
  dateDraftEnd?: string;
};
type PendingTripImport = {
  source: "excel" | "pdf";
  values: Record<string, string>;
  expenseValues: Record<string, string>;
  rtoLines: BillLine[];
  pcLines: BillLine[];
  billLines: BillLine[];
};

const text = {
  en: {
    language: "Language",
    brand: "Golden Murugavilas",
    brandSub: "TRANSPORTS · NAMAKKAL",
    draft: "Draft sheet",
    print: "Print sheet",
    tripManagement: "TRIP MANAGEMENT",
    title: "Trip sheet",
    intro: "Record trip details, expenses and advances in one place.",
    route: "SET YOUR ROUTE",
    from: "Starting place",
    to: "Destination",
    startLocation: "Start location",
    endLocation: "End location",
    startTime: "Starting time",
    endTime: "Ending time",
    routeDistance: "Route distance",
    placePlaceholder: "Enter place",
    distancePlaceholder: "Distance",
    company: "GOLDEN MURUGAVILAS TRANSPORTS, NAMAKKAL",
    companySub: "Reliable transport. Every mile.",
    contacts: "Transport company contact details",
    phone: "CELL",
    tripRecord: "TRIP RECORD",
    tripInformation: "Trip information",
    newSheet: "NEW",
    newSheetButton: "New Sheet",
    nextPage: "Next page",
    previousPage: "Previous page",
    daybook: "Daybook",
    daybookConfirmPrompt: "Are you sure you want to go to Daybook?",
    daybookConfirmHint: "You will continue to the GM Applications sign-in page.",
    daybookConfirmGo: "Continue to Daybook",
    logout: "Logout",
    logoutConfirmPrompt: "Are you sure you want to log out?",
    savedSuccess: "Trip Sheet saved successfully.",
    updatedSuccess: "Trip Sheet updated successfully.",
    saveFailed: "Could not save the Trip Sheet. Please try again.",
    updateFailed: "Could not update the Trip Sheet. Please try again.",
    draftLoadFailed: "Saved drafts could not be loaded. Saving is disabled to protect existing data.",
    unsavedChanges: "You have unsaved changes. Are you sure you want to leave this page?",
    stay: "Stay",
    leave: "Leave",
    cancelConfirmPrompt: "Are you sure you want to cancel?",
    cancelConfirmHint: "Selecting Cancel will take you to a new sheet.",
    goBack: "Go back",
    unloadingDateValidationError: "Unloading Date cannot be before Loading Date.",
    unloadingPointDateValidationError: "Unloading Point Arrival Date cannot be before Loading Point Out Date.",
    importReview: "Review imported details",
    importReviewPrompt: "Are you sure you want to import these details?",
    confirm: "Yes, import",
    decline: "No, cancel",
    headerCancel: "Cancel",
    chassisNumber: "VIN No. / Chassis No.",
    noImportDetails: "No details were found in this file.",
    tripDetails: "Trip details",
    tripDetailsSub: "Vehicle, route, load & dates",
    advanceDetails: "ADVANCE DETAILS",
    advances: "Advances & payments",
    advancesSub: "Amounts paid towards this trip",
    totalAdvances: "Total advances",
    expenses: "Trip expenses",
    expensesSub: "Enter each expense amount in rupees",
    rtoPc: "RTO & PC EXPENSES",
    rto: "RTO",
    pc: "PC",
    rtoTotal: "RTO total",
    pcTotal: "PC total",
    otherExpenseTotal: "Other expense total",
    addRto: "Add RTO",
    addPc: "Add PC",
    chargeDescriptionPlaceholder: "Enter charge details",
    expenseCategory: "EXPENSE CATEGORY",
    amount: "AMOUNT",
    withBill: "With bill",
    withoutBill: "Without bill",
    addBillWithBill: "Add with bill",
    addBillWithoutBill: "Add without bill",
    billDescription: "Expense / bill description",
    descriptionPlaceholder: "Enter description",
    remove: "Remove line",
    oneDay: "One day",
    dateRange: "Date range",
    selectDate: "Select date",
    startDate: "Start date",
    endDate: "End date",
    openDateSelector: "Select expense date",
    close: "Close",
    save: "Save",
    update: "Update",
    importDocument: "Import Excel / PDF",
    importingDocument: "Importing...",
    excelImported: "Excel data imported",
    excelImportFailed: "Excel import failed",
    pdfImported: "PDF data imported",
    pdfImportFailed: "PDF import failed",
    totalExpense: "Total expense",
    balance: "Balance / extra amount",
    currencyNotice: "All amounts are in Indian Rupees (₹)",
    footerCompany: "GOLDEN MURUGAVILAS · NAMAKKAL",
    notSaved: "Trip sheet is not saved yet. Print it or save a PDF copy.",
    printRoute: "to",
    kms: "kms",
    details: "DETAILS",
    otherExpenseBill: "OTHER EXPENSE / BILL DETAILS",
    expenseDetails: "TOTAL EXPENSE DETAILS",
    rupees: "₹",
    paise: "PAISE",
    totalAmount: "Total amount",
    emptyExpense: "No amount entered",
  },
  ta: {
    language: "மொழி",
    brand: "கோல்டன் முருகவிலாஸ்",
    brandSub: "போக்குவரத்து · நாமக்கல்",
    draft: "வரைவுப் பட்டியல்",
    print: "அச்சிடு",
    tripManagement: "பயண மேலாண்மை",
    title: "பயணச் செலவுப் பட்டியல்",
    intro: "பயண விவரங்கள், செலவுகள் மற்றும் முன்பணங்களைப் பதிவு செய்யவும்.",
    route: "பயண வழியை அமைக்கவும்",
    from: "புறப்படும் இடம்",
    to: "சேரும் இடம்",
    startLocation: "புறப்படும் இடம்",
    endLocation: "சேரும் இடம்",
    startTime: "புறப்படும் நேரம்",
    endTime: "சேரும் நேரம்",
    routeDistance: "பயண தூரம்",
    placePlaceholder: "இடத்தை உள்ளிடவும்",
    distancePlaceholder: "தூரம்",
    company: "கோல்டன் முருகவிலாஸ் டிரான்ஸ்போர்ட்ஸ், நாமக்கல்",
    companySub: "நம்பகமான போக்குவரத்து. ஒவ்வொரு பயணத்திலும்.",
    contacts: "போக்குவரத்து நிறுவனத் தொடர்பு விவரங்கள்",
    phone: "அலைபேசி",
    tripRecord: "பயணப் பதிவு",
    tripInformation: "பயண விவரங்கள்",
    newSheet: "புதியது",
    newSheetButton: "புதிய தாள்",
    nextPage: "அடுத்த பக்கம்",
    previousPage: "முந்தைய பக்கம்",
    daybook: "தினசரி கணக்கு",
    daybookConfirmPrompt: "தினசரி கணக்கிற்குச் செல்ல விரும்புகிறீர்களா?",
    daybookConfirmHint: "GM Applications உள்நுழைவு பக்கத்திற்குச் செல்வீர்கள்.",
    daybookConfirmGo: "தினசரி கணக்கிற்குச் செல்",
    logout: "வெளியேறு",
    logoutConfirmPrompt: "வெளியேற விரும்புகிறீர்களா?",
    savedSuccess: "Trip Sheet saved successfully.",
    updatedSuccess: "Trip Sheet updated successfully.",
    saveFailed: "பயணப் பட்டியலைச் சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    updateFailed: "பயணப் பட்டியலைப் புதுப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    draftLoadFailed: "ஏற்கனவே உள்ள வரைவுகளைப் பாதுகாக்க, அவற்றை ஏற்ற முடியாததால் சேமிப்பு முடக்கப்பட்டுள்ளது.",
    unsavedChanges: "சேமிக்காத மாற்றங்கள் உள்ளன. இந்தப் பக்கத்தை விட்டு வெளியேற வேண்டுமா?",
    stay: "இங்கேயே இரு",
    leave: "வெளியேறு",
    cancelConfirmPrompt: "ரத்து செய்ய விரும்புகிறீர்களா?",
    cancelConfirmHint: "ரத்து செய் என்பதைத் தேர்ந்தெடுத்தால் புதிய தாளுக்குச் செல்லும்.",
    goBack: "திரும்பிச் செல்",
    unloadingDateValidationError: "லோடு இறக்கிய தேதி, லோடு ஏற்றிய தேதிக்கு முந்தையதாக இருக்கக்கூடாது.",
    unloadingPointDateValidationError: "அன்லோடிங் பாயிண்ட் வருகை தேதி, லோடிங் பாயிண்ட் அவுட் தேதிக்கு முந்தையதாக இருக்கக்கூடாது.",
    importReview: "இறக்குமதி விவரங்களைச் சரிபார்க்கவும்",
    importReviewPrompt: "இந்த விவரங்களை இறக்குமதி செய்ய விரும்புகிறீர்களா?",
    confirm: "ஆம், இறக்குமதி செய்",
    decline: "இல்லை, ரத்து செய்",
    headerCancel: "ரத்து செய்",
    chassisNumber: "VIN எண் / சேஸிஸ் எண்",
    noImportDetails: "இந்தக் கோப்பில் விவரங்கள் எதுவும் கிடைக்கவில்லை.",
    tripDetails: "பயண விவரங்கள்",
    tripDetailsSub: "வண்டி, வழி, சரக்கு மற்றும் தேதிகள்",
    advanceDetails: "அட்வான்ஸ் விவரங்கள்",
    advances: "அட்வான்ஸ் மற்றும் செலுத்திய தொகைகள்",
    advancesSub: "இந்தப் பயணத்திற்குச் செலுத்திய தொகைகள்",
    expenses: "பயணச் செலவுகள்",
    expensesSub: "ஒவ்வொரு செலவுத் தொகையையும் ரூபாயில் உள்ளிடவும்",
    rtoPc: "RTO & PC செலவுகள்",
    rto: "RTO",
    pc: "PC",
    rtoTotal: "RTO மொத்தத் தொகை",
    pcTotal: "PC மொத்தத் தொகை",
    otherExpenseTotal: "இதர செலவு மொத்தத் தொகை",
    addRto: "RTO சேர்க்க",
    addPc: "PC சேர்க்க",
    chargeDescriptionPlaceholder: "செலவு விவரத்தை உள்ளிடவும்",
    expenseCategory: "செலவு வகை",
    amount: "தொகை",
    withBill: "பில் உடன்",
    withoutBill: "பில் இல்லாமல்",
    addBillWithBill: "பில் உடன் சேர்க்க",
    addBillWithoutBill: "பில் இல்லாமல் சேர்க்க",
    billDescription: "செலவு / பில் விவரம்",
    descriptionPlaceholder: "விவரத்தை உள்ளிடவும்",
    remove: "இந்த வரியை நீக்கவும்",
    oneDay: "ஒரு நாள்",
    dateRange: "தேதி வரம்பு",
    selectDate: "தேதியைத் தேர்ந்தெடுக்கவும்",
    startDate: "தொடக்க தேதி",
    endDate: "முடிவு தேதி",
    openDateSelector: "செலவு தேதியைத் தேர்ந்தெடுக்கவும்",
    close: "மூடு",
    save: "சேமி",
    update: "புதுப்பி",
    importDocument: "Excel / PDF இறக்குமதி",
    importingDocument: "இறக்குமதி...",
    excelImported: "Excel தரவு நிரப்பப்பட்டது",
    excelImportFailed: "Excel இறக்குமதி தோல்வி",
    pdfImported: "PDF தரவு இறக்குமதி செய்யப்பட்டது",
    pdfImportFailed: "PDF இறக்குமதி தோல்வி",
    totalExpense: "மொத்த செலவு",
    balance: "மீதம் / கூடுதல் தொகை",
    currencyNotice: "அனைத்து தொகைகளும் இந்திய ரூபாயில் (₹)",
    footerCompany: "கோல்டன் முருகவிலாஸ் · நாமக்கல்",
    notSaved: "பயணப் பட்டியல் இன்னும் சேமிக்கப்படவில்லை. அச்சிடவும் அல்லது PDF ஆகச் சேமிக்கவும்.",
    printRoute: "முதல்",
    kms: "கி.மீ.",
    details: "விவரம்",
    otherExpenseBill: "இதர செலவு / பில் விவரம்",
    expenseDetails: "மொத்த செலவு விவரம்",
    rupees: "ரூ",
    paise: "பைசா",
    totalAmount: "மொத்தத் தொகை",
    emptyExpense: "தொகை உள்ளிடப்படவில்லை",
  },
} as const;

const tripFields: Field[] = [
  { id: "vehicle", en: "Vehicle number", ta: "வண்டி நெம்பர்", placeholder: { en: "e.g. KA 01 AL 6477", ta: "எ.கா. KA 01 AL 6477" } },
  { id: "driver1", en: "Driver 1", ta: "டிரைவர் 1" },
  { id: "driver2", en: "Driver 2", ta: "டிரைவர் 2" },
  { id: "cleaner", en: "Cleaner", ta: "கிளீனர்" },
  { id: "totalKm", en: "Total KM", ta: "மொத்த கி.மீ.", type: "number", placeholder: { en: "0", ta: "0" } },
  { id: "dimensions", en: "L × W × H", ta: "நீளம் × அகலம் × உயரம்", placeholder: { en: "Length × width × height", ta: "நீளம் × அகலம் × உயரம்" } },
  { id: "loadingDetails", en: "Loading details", ta: "லோடின் விவரம்" },
  { id: "loadWeight", en: "Loading Weight", ta: "லோடிங் எடை", placeholder: { en: "e.g. 10 Ton, 12000 KG", ta: "எ.கா. 10 Ton, 12000 KG" } },
  { id: "totalRent", en: "Total rent", ta: "மொத்த வாடகை", type: "number", placeholder: { en: "0.00", ta: "0.00" } },
];
const chassisNumberField: Field = {
  id: "chassisNo",
  en: "VIN No. / Chassis No.",
  ta: "VIN எண் / சேஸிஸ் எண்",
};

const tripDateFields: Field[] = [
  { id: "loadingDate", en: "Loading date", ta: "லோடு ஏற்றிய தேதி", type: "date" },
  { id: "unloadingDate", en: "Unloading date", ta: "லோடு இறக்கிய தேதி", type: "date" },
  { id: "loadingPointDate", en: "Loading point out date", ta: "லோடுங் பாயிண்ட் ஆல்ட் தேதி", type: "date" },
  { id: "unloadingPointDate", en: "Unloading Point Arrival Date", ta: "அன்லோடிங் பாயிண்ட் வருகை தேதி", type: "date" },
];

const expenses: Field[] = [
  { id: "diesel", en: "Diesel bill", ta: "டீசல் பில்படி" },
  { id: "driverBatta", en: "Driver allowance", ta: "டிரைவர் படி" },
  { id: "cleanerBatta", en: "Cleaner allowance", ta: "கிளீனர் படி" },
  { id: "loading", en: "Loading charges", ta: "ஏற்று மாமூல்" },
  { id: "unloading", en: "Unloading charges", ta: "இறக்கு மாமூல்" },
  { id: "route", en: "Route expenses", ta: "வழி செலவு" },
  { id: "other", en: "Other expenses", ta: "இதர செலவு" },
  { id: "fastagOnline", en: "Fastag online payment", ta: "ஃபாஸ்டேக் இணையவழிக் கட்டணம்" },
  { id: "fastagCash", en: "Fastag cash", ta: "ஃபாஸ்டேக் ரொக்கக் கட்டணம்" },
  { id: "billExpense", en: "Bill expenses", ta: "பில்படி செலவு" },
  { id: "fuel", en: "Fuel consumed", ta: "பயன்படுத்திய எரிபொருள்" },
  { id: "commission", en: "Commission / TDS", ta: "கமிஷன் / TDS" },
  { id: "fleetCard", en: "Fleet card charges", ta: "ஃப்ளீட் கார்டு கட்டணம்" },
];

const advanceFields: Field[] = [
  { id: "transportAdvance", en: "Transport advance", ta: "போக்குவரத்து முன்பணம்" },
  { id: "atmAdvance", en: "ATM advances", ta: "ஏ.டி.எம். முன்பணம்" },
  { id: "fuelCard", en: "HSD card amount", ta: "HSD கார்டு தொகை" },
  { id: "fastagAmount", en: "Fastag amount", ta: "ஃபாஸ்டேக் தொகை" },
  { id: "legalAmount", en: "Cash amount", ta: "கேஷ் தொகை" },
];

const trackingFields: Field[] = [
  { id: "totalRunning", en: "Total running", ta: "மொத்த இயக்க நேரம்" },
  { id: "totalStoppage", en: "Total stoppage", ta: "மொத்த நிறுத்தம்" },
  { id: "totalIdling", en: "Total idling", ta: "மொத்த இழுப்பு நேரம்" },
  { id: "averageSpeed", en: "Average speed", ta: "சராசரி வேகம்" },
];

function amountValue(value: string | undefined) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function splitAmount(value: string | number | undefined) {
  if (value === undefined || value === "") return { rupees: "", paise: "" };
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) return { rupees: "", paise: "" };
  const paiseTotal = Math.round(amount * 100);
  return {
    rupees: new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.floor(paiseTotal / 100)),
    paise: String(paiseTotal % 100).padStart(2, "0"),
  };
}

function dateInputValue(value: string | undefined) {
  if (!value) return "";
  const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return value;
  const displayMatch = value.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (!displayMatch) return "";
  const [, day, month, year] = displayMatch;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function printDate(value: string | undefined) {
  const isoValue = dateInputValue(value);
  if (!isoValue) return value || "";
  const [year, month, day] = isoValue.split("-");
  return `${day}/${month}/${year}`;
}

function normalizeLabel(value: unknown) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0b80-\u0bff]/gi, "");
}

function excelCellText(value: unknown) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "object" && value !== null && "text" in value) return String((value as { text?: unknown }).text ?? "");
  if (typeof value === "object" && value !== null && "result" in value) return String((value as { result?: unknown }).result ?? "");
  return String(value ?? "").trim();
}

function excelDateText(value: unknown) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = excelCellText(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? text : parsed.toISOString().slice(0, 10);
}

type AdvanceBackRow = { id: number; date: string; amount: string };
type DieselBackRow = { id: number; date: string; place: string; km: string; litres: string; rate: string; cash: string; credit: string };
type TripSheetFormData = {
  values: Record<string, string>;
  expenseValues: Record<string, string>;
  rtoLines: BillLine[];
  pcLines: BillLine[];
  billLines: BillLine[];
  backAdvanceRows: AdvanceBackRow[];
  backDieselRows: DieselBackRow[];
  backOfficeValues: Record<string, string>;
};
type TripSheetRecord = TripSheetFormData & { id: string; savedAt: string };

function isTripSheetRecord(value: unknown): value is TripSheetRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string"
    && typeof record.savedAt === "string"
    && typeof record.values === "object"
    && record.values !== null
    && !Array.isArray(record.values);
}

function createEmptyTripSheetForm(): TripSheetFormData {
  return {
    values: {},
    expenseValues: {},
    rtoLines: [{ id: "rto-1", description: "", amount: "" }],
    pcLines: [{ id: "pc-1", description: "", amount: "" }],
    billLines: ensureBillGroupRows([]),
    backAdvanceRows: [{ id: 1, date: "", amount: "" }],
    backDieselRows: [{ id: 1, date: "", place: "", km: "", litres: "", rate: "", cash: "", credit: "" }],
    backOfficeValues: {},
  };
}

function ensureBillGroupRows(lines: BillLine[]): BillLine[] {
  const withBillLines = lines.filter((line) => line.billType !== "withoutBill");
  const withoutBillLines = lines.filter((line) => line.billType === "withoutBill");
  return [
    ...(withBillLines.length ? withBillLines : [{ id: "bill-default-with", description: "", amount: "", billType: "withBill" as const }]),
    ...(withoutBillLines.length ? withoutBillLines : [{ id: "bill-default-without", description: "", amount: "", billType: "withoutBill" as const }]),
  ];
}

function tripSheetSnapshot(data: TripSheetFormData) {
  const { totalHire: _totalHire, totalExpenses: _totalExpenses, profitLoss: _profitLoss, ...officeValues } = data.backOfficeValues;
  return JSON.stringify({ ...data, backOfficeValues: officeValues });
}

function TripSheetBackPage({
  language,
  variant,
  advanceRows,
  setAdvanceRows,
  dieselRows,
  setDieselRows,
  totalRent,
  baseTotalExpense,
  officeValues,
  setOfficeValues,
}: {
  language: Language;
  variant: "screen" | "print";
  advanceRows: AdvanceBackRow[];
  setAdvanceRows: React.Dispatch<React.SetStateAction<AdvanceBackRow[]>>;
  dieselRows: DieselBackRow[];
  setDieselRows: React.Dispatch<React.SetStateAction<DieselBackRow[]>>;
  totalRent: number;
  baseTotalExpense: number;
  officeValues: Record<string, string>;
  setOfficeValues: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}) {
  const ta = language === "ta";
  const advanceTotal = advanceRows.reduce((total, row) => total + amountValue(row.amount), 0);
  const totalDieselLitres = dieselRows.reduce((total, row) => total + amountValue(row.litres), 0);
  const calculatedDieselCredit = dieselRows.reduce(
    (total, row) => total + amountValue(row.litres) * amountValue(row.rate),
    0,
  );
  const totalHire = amountValue(String(totalRent));
  const totalExpenses = baseTotalExpense + calculatedDieselCredit;
  const profitLossAmount = Number((totalHire - totalExpenses).toFixed(2));
  const profitLossText = `${profitLossAmount >= 0 ? (ta ? "இலாபம்" : "Profit") : (ta ? "நஷ்டம்" : "Loss")} ${formatCurrency(Math.abs(profitLossAmount))}`;

  useEffect(() => {
    setOfficeValues((current) => {
      const next = {
        totalHire: String(totalHire),
        totalExpenses: String(totalExpenses),
        profitLoss: profitLossText,
      };
      if (
        current.totalHire === next.totalHire &&
        current.totalExpenses === next.totalExpenses &&
        current.profitLoss === next.profitLoss
      ) return current;
      return { ...current, ...next };
    });
  }, [profitLossText, setOfficeValues, totalExpenses, totalHire]);

  const officeInput = (key: string, valueClass = "") => (
    <input
      className={valueClass}
      value={officeValues[key] || ""}
      placeholder={key.startsWith("empty") ? (ta ? "காலி" : "Empty") : key.startsWith("load") ? (ta ? "சுமை" : "Load") : ""}
      onChange={(event) => setOfficeValues((current) => ({ ...current, [key]: event.target.value }))}
    />
  );

  const updateAdvance = (id: number, key: "date" | "amount", value: string) => {
    setAdvanceRows((rows) => rows.map((row) => row.id === id ? { ...row, [key]: value } : row));
  };

  const updateDiesel = (id: number, key: "date" | "place" | "km" | "litres" | "rate" | "cash" | "credit", value: string) => {
    setDieselRows((rows) => rows.map((row) => row.id === id ? { ...row, [key]: value } : row));
  };

  if (variant === "print") {
    const rowCount = Math.max(advanceRows.length, dieselRows.length);
    return (
      <div className="trip-back-page">
        <table className="back-detail-table">
          <thead>
            <tr>
              <th colSpan={3}>{ta ? "அட்வான்ஸ்" : "Advance"}</th>
              <th colSpan={6}>{ta ? "டீசல் பிடிக்கும் விபரம்" : "Diesel Filling Details"}</th>
            </tr>
            <tr>
              <th>{ta ? "தேதி" : "Date"}</th><th>{ta ? "அட்வான்ஸ் தொகை" : "Advance Amt"}</th><th>{ta ? "தேதி" : "Date"}</th>
              <th>{ta ? "ஊரின் பெயர்" : "Place Name"}</th><th>{ta ? "கி.மீ." : "KM"}</th><th>{ta ? "மொத்த டீசல் லிட்டர்ஸ்" : "Total Litres"}</th>
              <th>{ta ? "1 லிட்டர் விலை" : "Rate/Litre"}</th><th>{ta ? "ரொக்கம்" : "Cash"}</th><th>{ta ? "கடன்" : "Credit"}</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rowCount }, (_, index) => {
              const advance = advanceRows[index];
              const diesel = dieselRows[index];
              return (
                <tr key={advance?.id || diesel?.id || index}>
                  <td>{advance?.date || ""}</td><td>{advance?.amount || ""}</td><td>{diesel?.date || ""}</td>
                  <td>{diesel?.place || ""}</td><td>{diesel?.km || ""}</td><td>{diesel?.litres || ""}</td>
                  <td>{diesel?.rate || ""}</td><td>{diesel?.cash || ""}</td><td>{diesel ? (amountValue(diesel.litres) * amountValue(diesel.rate)).toFixed(2) : ""}</td>
                </tr>
              );
            })}
            <tr>
              <td colSpan={2}><b>{ta ? "மொத்த அட்வான்ஸ்" : "Total Advance"}: {formatCurrency(advanceTotal)}</b></td>
              <td colSpan={3}><b>{ta ? "மொத்த டீசல் லிட்டர்ஸ்" : "Total Diesel Litres"}: {totalDieselLitres}</b></td>
              <td colSpan={4}><b>{ta ? "கடன்" : "Credit"}: {formatCurrency(calculatedDieselCredit)}</b></td>
            </tr>
          </tbody>
        </table>
        <table className="back-reference-office">
          <tbody>
            <tr>
              <td rowSpan={2} className="reference-driver-sign">
                {ta ? "டிரைவர் கையொப்பம்" : "Driver Signature"}<br />
                1. ____________________<br />2. ____________________
              </td>
              <td colSpan={2} className="reference-office-heading">{ta ? "அலுவலகப் பயன்பாடு" : "Office Use"}</td>
              <td colSpan={2} className="reference-pl-heading">{ta ? "இலாப நஷ்டம்" : "P & L"}</td>
            </tr>
            <tr>
              <td>{ta ? "காலி வண்டி பயண மைலேஜ்" : "Trip Millage on Empty"} = <b>{officeValues.emptyMileage || ""}</b></td>
              <td>{ta ? "சுமை வண்டி பயண மைலேஜ்" : "Trip Millage on Load"} = <b>{officeValues.loadMileage || ""}</b></td>
              <td rowSpan={10}>{ta ? "மொத்த வாடகை" : "Total Hire"} = <b>{formatCurrency(totalHire)}</b><br /><br />{ta ? "மொத்த செலவு" : "Total Expenses"} = <b>{formatCurrency(totalExpenses)}</b></td>
              <td rowSpan={10}>{ta ? "இலாபம் / நஷ்டம்" : "Profit / Loss"} = <b>{profitLossText}</b></td>
            </tr>
            <tr>
              <td rowSpan={9} className="reference-written">
                {ta ? "எழுதியவர்" : "Written by"}: {officeValues.writtenBy || "______________"}<br /><br />
                {ta ? "சரிபார்த்தவர்" : "Checked by"}: {officeValues.checkedBy || "______________"}<br /><br />
                {ta ? "உரிமையாளர் கையொப்பம்" : "Owner's Signature"}: ______________
              </td>
              <td>{ta ? "தொடக்க கி.மீ." : "Open KM"} = <b>{officeValues.emptyOpenKm || ""}</b></td>
              <td>{ta ? "தொடக்க கி.மீ." : "Open KM"} = <b>{officeValues.loadOpenKm || ""}</b></td>
            </tr>
            <tr>
              <td>{ta ? "முடிவு கி.மீ." : "Closing KM"} = <b>{officeValues.emptyClosingKm || ""}</b></td>
              <td>{ta ? "முடிவு கி.மீ." : "Closing KM"} = <b>{officeValues.loadClosingKm || ""}</b></td>
            </tr>
            <tr>
              <td>{ta ? "மொத்த கி.மீ." : "Total KM"} = <b>{officeValues.emptyTotalKm || ""}</b></td>
              <td>{ta ? "மொத்த கி.மீ." : "Total KM"} = <b>{officeValues.loadTotalKm || ""}</b></td>
            </tr>
            <tr>
              <td>{ta ? "புறப்படும் இடம்" : "Starting place"} = <b>{officeValues.emptyPlace || ""}</b></td>
              <td>{ta ? "புறப்படும் இடம்" : "Starting place"} = <b>{officeValues.loadPlace || ""}</b></td>
            </tr>
            <tr>
              <td>{ta ? "டீசல் அளவு" : "Qty. of Diesel"} = <b>{officeValues.emptyDieselQty || ""}</b></td>
              <td>{ta ? "டீசல் அளவு" : "Qty. of Diesel"} = <b>{officeValues.loadDieselQty || ""}</b></td>
            </tr>
            <tr>
              <td>{ta ? "டீசல் அடித்தது" : "Diesel Filled"} = <b>{officeValues.emptyDieselFilled || ""}</b></td>
              <td>{ta ? "டீசல் அடித்தது" : "Diesel Filled"} = <b>{officeValues.loadDieselFilled || ""}</b></td>
            </tr>
            <tr>
              <td>{ta ? "சேரும் இடம்" : "Destination"} = <b>{officeValues.emptyDestination || ""}</b></td>
              <td>{ta ? "சேரும் இடம்" : "Destination"} = <b>{officeValues.loadDestination || ""}</b></td>
            </tr>
            <tr>
              <td>{ta ? "டீசல் அளவு" : "Qty. of Diesel"} = <b>{officeValues.emptyDieselQtyEnd || ""}</b></td>
              <td>{ta ? "டீசல் அளவு" : "Qty. of Diesel"} = <b>{officeValues.loadDieselQtyEnd || ""}</b></td>
            </tr>
            <tr>
              <td>{ta ? "மைலேஜ்" : "Mileage"} = <b>{officeValues.emptyMileageValue || ""}</b></td>
              <td>{ta ? "மைலேஜ்" : "Mileage"} = <b>{officeValues.loadMileageValue || ""}</b></td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="trip-back-page">
      <section className="back-form-section">
        <div className="back-form-heading">
          <div className="back-section-title">
            <span className="back-section-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h5" />
              </svg>
            </span>
            <div className="back-section-copy">
              <h2>{ta ? "அட்வான்ஸ்" : "Advance"}</h2>
              <p>{ta ? "முன்பணத் தேதி மற்றும் தொகை" : "Advance date and amount"}</p>
            </div>
          </div>
          <div className="back-total"><span>{ta ? "அட்வான்ஸ் தொகை" : "Advance Amount"}</span><strong>{formatCurrency(advanceTotal)}</strong></div>
          <button type="button" onClick={() => setAdvanceRows((rows) => [...rows, { id: Date.now(), date: "", amount: "" }])}>+ {ta ? "முன்பணம் சேர்க்க" : "Add Advance"}</button>
        </div>
        {advanceRows.map((row, index) => (
          <div className="back-form-row" key={row.id}>
            <label><span>{ta ? "தேதி" : "Date"}</span><input type="date" value={row.date} onChange={(event) => updateAdvance(row.id, "date", event.target.value)} /></label>
            <label><span>{ta ? "அட்வான்ஸ் தொகை" : "Advance Amount"}</span><input type="number" min="0" step="any" value={row.amount} onChange={(event) => updateAdvance(row.id, "amount", event.target.value)} /></label>
            {advanceRows.length > 1 && <button type="button" className="back-remove" onClick={() => setAdvanceRows((rows) => rows.filter((item) => item.id !== row.id))}>×</button>}
          </div>
        ))}
      </section>

      <section className="back-form-section">
        <div className="back-form-heading">
          <div className="back-section-title">
            <span className="back-section-icon back-section-icon-diesel" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M5 21V4h10v17M3 21h14M7 8h6M17 7h2l2 3v7a2 2 0 0 1-2 2h-1" />
              </svg>
            </span>
            <div className="back-section-copy">
              <h2>{ta ? "டீசல் பிடிக்கும் விபரம்" : "Diesel Filling Details"}</h2>
              <p>{ta ? "டீசல் தேதி, இடம் மற்றும் விவரங்கள்" : "Diesel date, place and details"}</p>
            </div>
          </div>
          <div className="back-total diesel-back-totals">
            <span>{ta ? "மொத்த டீசல் லிட்டர்ஸ்" : "Total Diesel Litres"}: <strong>{totalDieselLitres}</strong></span>
            <span>{ta ? "கடன்" : "Credit"}: <strong>{formatCurrency(calculatedDieselCredit)}</strong></span>
          </div>
          <button type="button" onClick={() => setDieselRows((rows) => [...rows, { id: Date.now(), date: "", place: "", km: "", litres: "", rate: "", cash: "", credit: "" }])}>+ {ta ? "டீசல் சேர்க்க" : "Add Diesel"}</button>
        </div>
        {dieselRows.map((row) => (
          <div className="back-form-row diesel-form-row" key={row.id}>
            <label><span>{ta ? "தேதி" : "Date"}</span><input type="date" value={row.date} onChange={(event) => updateDiesel(row.id, "date", event.target.value)} /></label>
            <label><span>{ta ? "ஊரின் பெயர்" : "Place Name"}</span><input value={row.place} onChange={(event) => updateDiesel(row.id, "place", event.target.value)} /></label>
            <label><span>{ta ? "கி.மீ." : "KM"}</span><input type="number" min="0" step="any" value={row.km} onChange={(event) => updateDiesel(row.id, "km", event.target.value)} /></label>
            <label><span>{ta ? "மொத்த டீசல் லிட்டர்ஸ்" : "Total Litres"}</span><input type="number" min="0" step="any" value={row.litres} onChange={(event) => updateDiesel(row.id, "litres", event.target.value)} /></label>
            <label><span>{ta ? "1 லிட்டர் விலை" : "Rate/Litre"}</span><input type="number" min="0" step="any" value={row.rate} onChange={(event) => updateDiesel(row.id, "rate", event.target.value)} /></label>
            <label><span>{ta ? "ரொக்கம்" : "Cash"}</span><input type="number" min="0" step="any" value={row.cash} onChange={(event) => updateDiesel(row.id, "cash", event.target.value)} /></label>
            <label><span>{ta ? "கடன்" : "Credit"}</span><input type="number" value={(amountValue(row.litres) * amountValue(row.rate)).toFixed(2)} readOnly /></label>
            {dieselRows.length > 1 && <button type="button" className="back-remove" onClick={() => setDieselRows((rows) => rows.filter((item) => item.id !== row.id))}>×</button>}
          </div>
        ))}
      </section>

      <section className="back-office-form">
        <div className="back-office-column">
          <div className="back-section-title back-office-title">
            <span className="back-section-icon back-section-icon-office" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 20V8h16v12M8 20v-5h8v5M8 11h.01M12 11h.01M16 11h.01M7 8V4h10v4" />
              </svg>
            </span>
            <div className="back-section-copy">
              <h2>{ta ? "அலுவலகப் பயன்பாடு" : "Office Use"}</h2>
              <p>{ta ? "பயண மைலேஜ், கி.மீ. மற்றும் டீசல் விவரங்கள்" : "Trip mileage, KM and diesel details"}</p>
            </div>
          </div>
          <div className="back-office-mileage-panel">
            <div className="back-mileage-headings">
              <div>{ta ? "காலி வண்டி பயண மைலேஜ்" : "Trip Millage on Empty"}</div>
              <div>{ta ? "சுமை வண்டி பயண மைலேஜ்" : "Trip Millage on Load"}</div>
            </div>
            <div className="back-form-row"><label><span>{ta ? "தொடக்க கி.மீ." : "Open KM"}</span>{officeInput("emptyOpenKm")}</label><label><span>{ta ? "தொடக்க கி.மீ." : "Open KM"}</span>{officeInput("loadOpenKm")}</label></div>
            <div className="back-form-row"><label><span>{ta ? "முடிவு கி.மீ." : "Closing KM"}</span>{officeInput("emptyClosingKm")}</label><label><span>{ta ? "முடிவு கி.மீ." : "Closing KM"}</span>{officeInput("loadClosingKm")}</label></div>
            <div className="back-form-row"><label><span>{ta ? "மொத்த கி.மீ." : "Total KM"}</span>{officeInput("emptyTotalKm")}</label><label><span>{ta ? "மொத்த கி.மீ." : "Total KM"}</span>{officeInput("loadTotalKm")}</label></div>
            <div className="back-form-row"><label><span>{ta ? "புறப்படும் இடம்" : "Starting place"}</span>{officeInput("emptyPlace")}</label><label><span>{ta ? "புறப்படும் இடம்" : "Starting place"}</span>{officeInput("loadPlace")}</label></div>
            <div className="back-form-row"><label><span>{ta ? "டீசல் அளவு" : "Qty. of Diesel"}</span>{officeInput("emptyDieselQty")}</label><label><span>{ta ? "டீசல் அளவு" : "Qty. of Diesel"}</span>{officeInput("loadDieselQty")}</label></div>
            <div className="back-form-row"><label><span>{ta ? "டீசல் அடித்தது" : "Diesel Filled"}</span>{officeInput("emptyDieselFilled")}</label><label><span>{ta ? "டீசல் அடித்தது" : "Diesel Filled"}</span>{officeInput("loadDieselFilled")}</label></div>
            <div className="back-form-row"><label><span>{ta ? "சேரும் இடம்" : "Destination"}</span>{officeInput("emptyDestination")}</label><label><span>{ta ? "சேரும் இடம்" : "Destination"}</span>{officeInput("loadDestination")}</label></div>
            <div className="back-form-row"><label><span>{ta ? "டீசல் அளவு" : "Qty. of Diesel"}</span>{officeInput("emptyDieselQtyEnd")}</label><label><span>{ta ? "டீசல் அளவு" : "Qty. of Diesel"}</span>{officeInput("loadDieselQtyEnd")}</label></div>
            <div className="back-form-row"><label><span>{ta ? "மைலேஜ்" : "Mileage"}</span>{officeInput("emptyMileageValue")}</label><label><span>{ta ? "மைலேஜ்" : "Mileage"}</span>{officeInput("loadMileageValue")}</label></div>
          </div>
          <section className="back-signature-form back-signature-office">
            <label><span>{ta ? "எழுதியவர்" : "Written by"}</span><input value={officeValues.writtenBy || ""} onChange={(event) => setOfficeValues((current) => ({ ...current, writtenBy: event.target.value }))} /></label>
            <label><span>{ta ? "சரிபார்த்தவர்" : "Checked by"}</span><input value={officeValues.checkedBy || ""} onChange={(event) => setOfficeValues((current) => ({ ...current, checkedBy: event.target.value }))} /></label>
            <label><span>{ta ? "உரிமையாளர் கையொப்பம்" : "Owner's Signature"}</span><input /></label>
            <label><span>{ta ? "டிரைவர் கையொப்பம்" : "Driver Signature"}</span><input /></label>
          </section>
        </div>

        <div className="back-office-column back-pl-form">
          <div className="back-section-title back-pl-title">
            <span className="back-section-icon back-section-icon-pl" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 20V10h4v10M10 20V4h4v16M16 20v-7h4v7M3 20h18" />
              </svg>
            </span>
            <div className="back-section-copy">
              <h2>{ta ? "இலாப நஷ்டம்" : "P & L"}</h2>
              <p>{ta ? "மொத்த வாடகை, செலவு மற்றும் இலாபம்" : "Hire, expenses and profit"}</p>
            </div>
          </div>
          <label><span>{ta ? "மொத்த வாடகை" : "Total Hire"}</span><input value={formatCurrency(totalHire)} readOnly /></label>
          <label><span>{ta ? "மொத்த செலவு" : "Total Expenses"}</span><input value={formatCurrency(totalExpenses)} readOnly /></label>
          <label><span>{ta ? "இலாபம் / நஷ்டம்" : "Profit / Loss"}</span><input value={profitLossText} readOnly /></label>
        </div>
      </section>

    </div>
  );
}

function displayDate(value: unknown) {
  const iso = excelDateText(value);
  const [year, month, day] = iso.split("-");
  return year && month && day ? `${day}-${month}-${year}` : String(value ?? "").trim();
}

function splitDimensions(value: string | undefined): [string, string, string] {
  const parts = (value || "").split(/\s*[x×]\s*/i);
  return [parts[0] || "", parts[1] || "", parts.slice(2).join(" × ") || ""];
}

function excelDateTimeValue(value: unknown) {
  if (value instanceof Date) {
    const local = new Date(value.getTime() - value.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }
  const text = excelCellText(value).trim();
  const match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})[ T](\d{1,2}:\d{2})/);
  if (match) {
    const [, day, month, year, time] = match;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T${time}`;
  }
  return text;
}

export default function TripSheet() {
  const [language, setLanguage] = useState<Language>("en");
  const [values, setValues] = useState<Record<string, string>>({});
  const [expenseValues, setExpenseValues] = useState<Record<string, string>>({});
  const [rtoLines, setRtoLines] = useState<BillLine[]>([{ id: "rto-1", description: "", amount: "" }]);
  const [pcLines, setPcLines] = useState<BillLine[]>([{ id: "pc-1", description: "", amount: "" }]);
  const [billLines, setBillLines] = useState<BillLine[]>(() => ensureBillGroupRows([]));
  const [openDateId, setOpenDateId] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [pendingImport, setPendingImport] = useState<PendingTripImport | null>(null);
  const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showDaybookConfirm, setShowDaybookConfirm] = useState(false);
  const [showTripLogoutConfirm, setShowTripLogoutConfirm] = useState(false);
  const [actionStatus, setActionStatus] = useState("");
  const [actionStatusKind, setActionStatusKind] = useState<"success" | "error">("success");
  const [isSaving, setIsSaving] = useState(false);
  const [activePage, setActivePage] = useState<0 | 1>(0);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
  const [draftSearch, setDraftSearch] = useState("");
  const [draftDateFilter, setDraftDateFilter] = useState("");
  const [draftPage, setDraftPage] = useState(1);
  const [historyItems, setHistoryItems] = useState<TripSheetRecord[]>([]);
  const [historyReady, setHistoryReady] = useState(false);
  const [historyLoadFailed, setHistoryLoadFailed] = useState(false);
  const [backAdvanceRows, setBackAdvanceRows] = useState<AdvanceBackRow[]>([{ id: 1, date: "", amount: "" }]);
  const [backDieselRows, setBackDieselRows] = useState<DieselBackRow[]>([{ id: 1, date: "", place: "", km: "", litres: "", rate: "", cash: "", credit: "" }]);
  const [backOfficeValues, setBackOfficeValues] = useState<Record<string, string>>({});
  const documentInputRef = useRef<HTMLInputElement>(null);
  const saveInProgressRef = useRef(false);
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingNavigationRef = useRef<(() => void) | null>(null);
  const t = text[language];
  const formData: TripSheetFormData = {
    values,
    expenseValues,
    rtoLines,
    pcLines,
    billLines,
    backAdvanceRows,
    backDieselRows,
    backOfficeValues,
  };
  const currentFormSnapshot = tripSheetSnapshot(formData);
  const baselineSnapshotRef = useRef(currentFormSnapshot);
  const isDirty = currentFormSnapshot !== baselineSnapshotRef.current;
  const isDirtyRef = useRef(isDirty);
  isDirtyRef.current = isDirty;
  const loadingDateValue = dateInputValue(values.loadingDate);
  const unloadingDateValue = dateInputValue(values.unloadingDate);
  const loadingPointOutDateValue = dateInputValue(values.loadingPointDate);
  const unloadingArrivalDateValue = dateInputValue(values.unloadingPointDate);
  const dateValidationErrors: Record<string, string> = {};
  if (loadingDateValue && unloadingDateValue && unloadingDateValue < loadingDateValue) {
    dateValidationErrors.unloadingDate = t.unloadingDateValidationError;
  }
  if (loadingPointOutDateValue && unloadingArrivalDateValue && unloadingArrivalDateValue < loadingPointOutDateValue) {
    dateValidationErrors.unloadingPointDate = t.unloadingPointDateValidationError;
  }

  function showActionStatus(message: string, kind: "success" | "error" = "error") {
    if (statusTimerRef.current !== null) clearTimeout(statusTimerRef.current);
    setActionStatus(message);
    setActionStatusKind(kind);
    statusTimerRef.current = setTimeout(() => {
      setActionStatus("");
      statusTimerRef.current = null;
    }, 5000);
  }

  function requestNavigation(action: () => void) {
    if (!isDirtyRef.current) {
      action();
      return;
    }
    pendingNavigationRef.current = action;
    setShowUnsavedConfirm(true);
  }

  function stayOnForm() {
    pendingNavigationRef.current = null;
    setShowUnsavedConfirm(false);
  }

  function leaveForm() {
    const action = pendingNavigationRef.current;
    pendingNavigationRef.current = null;
    setShowUnsavedConfirm(false);
    if (!action) return;
    isDirtyRef.current = false;
    action();
  }

  function openDaybookSignIn() {
    sessionStorage.removeItem("trip-sheet-auth");
    sessionStorage.removeItem("daybook-auth");
    window.location.href = "/";
  }

  function confirmTripSheetLogout() {
    setShowTripLogoutConfirm(false);
    window.dispatchEvent(new Event("trip-sheet-logout"));
  }

  const filteredHistoryItems = [...historyItems]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .filter((item) => (item.values.vehicle || "").toLowerCase().includes(draftSearch.trim().toLowerCase()))
    .filter((item) => {
      if (!draftDateFilter) return true;
      const savedDate = new Date(Number(item.id));
      if (Number.isNaN(savedDate.getTime())) return false;
      const localDate = `${savedDate.getFullYear()}-${String(savedDate.getMonth() + 1).padStart(2, "0")}-${String(savedDate.getDate()).padStart(2, "0")}`;
      return localDate === draftDateFilter;
    });
  const draftPageSize = 5;
  const draftPageCount = Math.max(1, Math.ceil(filteredHistoryItems.length / draftPageSize));
  const pagedHistoryItems = filteredHistoryItems.slice((draftPage - 1) * draftPageSize, draftPage * draftPageSize);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("trip-sheet-history") || "[]");
      if (!Array.isArray(saved) || !saved.every(isTripSheetRecord)) {
        throw new Error("Saved trip sheet data has an invalid format.");
      }
      setHistoryItems(saved);
    } catch (error) {
      console.error("Trip sheet drafts could not be loaded", error);
      setHistoryLoadFailed(true);
      setActionStatus(t.draftLoadFailed);
      setActionStatusKind("error");
    } finally {
      setHistoryReady(true);
    }
  }, []);

  function saveHistory(): boolean {
    if (!historyReady || historyLoadFailed) {
      showActionStatus(t.draftLoadFailed);
      return false;
    }
    if (saveInProgressRef.current) return false;
    const invalidDateMessage = dateValidationErrors.unloadingDate || dateValidationErrors.unloadingPointDate;
    if (invalidDateMessage) {
      showActionStatus(invalidDateMessage);
      return false;
    }
    const updating = selectedDraftId !== null;
    saveInProgressRef.current = true;
    setIsSaving(true);
    try {
      const currentIndex = updating ? historyItems.findIndex((item) => item.id === selectedDraftId) : -1;
      if (updating && currentIndex < 0) throw new Error("The selected trip sheet no longer exists in local storage.");
      let id = selectedDraftId || `${Date.now()}`;
      while (!updating && historyItems.some((item) => item.id === id)) id = `${Number(id) + 1}`;
      const item: TripSheetRecord = {
        ...formData,
        id,
        savedAt: new Date().toLocaleString(),
      };
      const next = updating
        ? historyItems.map((existing) => existing.id === item.id ? item : existing)
        : [item, ...historyItems].slice(0, 30);
      localStorage.setItem("trip-sheet-history", JSON.stringify(next));
      setHistoryItems(next);
      resetTripSheet();
      showActionStatus(updating ? t.updatedSuccess : t.savedSuccess, "success");
      return true;
    } catch (error) {
      console.error("Trip sheet save failed", error);
      showActionStatus(updating ? t.updateFailed : t.saveFailed);
      return false;
    } finally {
      saveInProgressRef.current = false;
      setIsSaving(false);
    }
  }

  function saveFromUnsavedDialog() {
    if (!saveHistory()) return;
    pendingNavigationRef.current = null;
    setShowUnsavedConfirm(false);
  }

  function applyPendingImport() {
    if (!pendingImport) return;
    setValues((current) => ({ ...current, ...pendingImport.values }));
    setExpenseValues((current) => ({ ...current, ...pendingImport.expenseValues }));
    if (pendingImport.rtoLines.length > 0) setRtoLines(pendingImport.rtoLines);
    if (pendingImport.pcLines.length > 0) setPcLines(pendingImport.pcLines);
    if (pendingImport.billLines.length > 0) setBillLines(ensureBillGroupRows(pendingImport.billLines));
    setImportStatus(pendingImport.source === "excel" ? t.excelImported : t.pdfImported);
    setPendingImport(null);
  }

  function cancelToNewSheet() {
    setPendingImport(null);
    if (documentInputRef.current) documentInputRef.current.value = "";
    resetTripSheet();
  }

  function confirmCancelToNewSheet() {
    setShowCancelConfirm(false);
    cancelToNewSheet();
  }

  function restoreHistory(item: TripSheetRecord) {
    const defaults = createEmptyTripSheetForm();
    const restored: TripSheetFormData = {
      values: item.values || {},
      expenseValues: item.expenseValues || {},
      rtoLines: item.rtoLines?.length ? item.rtoLines : defaults.rtoLines,
      pcLines: item.pcLines?.length ? item.pcLines : defaults.pcLines,
      billLines: ensureBillGroupRows(item.billLines?.length ? item.billLines : defaults.billLines),
      backAdvanceRows: item.backAdvanceRows?.length ? item.backAdvanceRows : defaults.backAdvanceRows,
      backDieselRows: item.backDieselRows?.length ? item.backDieselRows : defaults.backDieselRows,
      backOfficeValues: item.backOfficeValues || {},
    };
    setSelectedDraftId(item.id);
    setValues(restored.values);
    setExpenseValues(restored.expenseValues);
    setRtoLines(restored.rtoLines);
    setPcLines(restored.pcLines);
    setBillLines(restored.billLines);
    setBackAdvanceRows(restored.backAdvanceRows);
    setBackDieselRows(restored.backDieselRows);
    setBackOfficeValues(restored.backOfficeValues);
    baselineSnapshotRef.current = tripSheetSnapshot(restored);
    isDirtyRef.current = false;
    setActionStatus("");
    setImportStatus("");
    setActivePage(0);
  }

  function resetTripSheet() {
    const empty = createEmptyTripSheetForm();
    setValues(empty.values);
    setExpenseValues(empty.expenseValues);
    setRtoLines(empty.rtoLines);
    setPcLines(empty.pcLines);
    setBillLines(empty.billLines);
    setBackAdvanceRows(empty.backAdvanceRows);
    setBackDieselRows(empty.backDieselRows);
    setBackOfficeValues(empty.backOfficeValues);
    setSelectedDraftId(null);
    setActivePage(0);
    setImportStatus("");
    setActionStatus("");
    setShowHistory(false);
    baselineSnapshotRef.current = tripSheetSnapshot(empty);
    isDirtyRef.current = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === "ta"
      ? "பயணச் செலவுப் பட்டியல் | கோல்டன் முருகவிலாஸ்"
      : "Trip Sheet | Golden Murugavilas Transports";
  }, [language]);

  useEffect(() => {
    const logout = () => {
      sessionStorage.removeItem("trip-sheet-auth");
      window.location.reload();
    };
    const history = () => setShowHistory(true);
    window.addEventListener("trip-sheet-logout", logout);
    window.addEventListener("trip-sheet-history", history);
    return () => {
      window.removeEventListener("trip-sheet-logout", logout);
      window.removeEventListener("trip-sheet-history", history);
    };
  }, []);

  useEffect(() => {
    const ensureGuardState = () => {
      const state = window.history.state;
      if (state && typeof state === "object" && state.tripSheetGuard === true) return;
      const nextState = state && typeof state === "object"
        ? { ...state, tripSheetGuard: true }
        : { tripSheetGuard: true };
      window.history.pushState(nextState, "", window.location.href);
    };
    const handlePopState = () => {
      if (!isDirtyRef.current) return;
      ensureGuardState();
      requestNavigation(() => window.history.back());
    };
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirtyRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    ensureGuardState();
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => () => {
    if (statusTimerRef.current !== null) clearTimeout(statusTimerRef.current);
  }, []);

  useEffect(() => {
    if (!openDateId) return;
    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || target.closest(".bill-date-picker")) return;
      const [category, lineId] = openDateId.split(":");
      const line = category === "bill" ? billLines.find((item) => item.id === lineId) : undefined;
      const rangeIsComplete = line?.dateDraftMode !== "range"
        || Boolean(line.dateDraftStart && line.dateDraftEnd && line.dateDraftEnd >= line.dateDraftStart);
      if (line?.dateDraftStart && rangeIsComplete) {
        saveDate("bill", lineId);
      } else {
        setOpenDateId(null);
      }
    };
    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [openDateId, billLines]);

  const rtoTotal = rtoLines.reduce((total, line) => total + amountValue(line.amount), 0);
  const pcTotal = pcLines.reduce((total, line) => total + amountValue(line.amount), 0);
  const billExpenseTotal = billLines
    .filter((line) => line.billType !== "withoutBill")
    .reduce((total, line) => total + amountValue(line.amount), 0);
  const noBillExpenseTotal = billLines
    .filter((line) => line.billType === "withoutBill")
    .reduce((total, line) => total + amountValue(line.amount), 0);
  const otherExpenseTotal = billLines.reduce((total, line) => total + amountValue(line.amount), 0);
  const totalExpense = rtoTotal
    + pcTotal
    + expenses.reduce((total, expense) => total + amountValue(expenseValues[expense.id]), 0)
    + otherExpenseTotal;
  const totalAdvance = advanceFields.reduce(
    (total, field) => total + amountValue(values[field.id]),
    0,
  );
  const balanceAmount = Number((totalAdvance - totalExpense).toFixed(2));

  function navigateToPage(page: 0 | 1) {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateValue(id: string, value: string) {
    setValues((current) => ({ ...current, [id]: value }));
  }

  function updateDimension(index: number, value: string) {
    setValues((current) => {
      const dimensions = splitDimensions(current.dimensions);
      dimensions[index] = value;
      return { ...current, dimensions: dimensions.join(" × ") };
    });
  }

  function updateExpense(id: string, value: string) {
    setExpenseValues((current) => ({ ...current, [id]: value }));
  }

  function updateBillLine(id: string, key: "description" | "amount" | "dateMode" | "dateStart" | "dateEnd", value: string) {
    setBillLines((current) => current.map((line) => (
      line.id === id ? { ...line, [key]: value } : line
    )));
  }

  function openDateEditor(category: "rto" | "pc" | "bill", line: BillLine) {
    const key = `${category}:${line.id}`;
    if (openDateId === key) {
      setOpenDateId(null);
      return;
    }
    const setLines = category === "rto" ? setRtoLines : category === "pc" ? setPcLines : setBillLines;
    setLines((current) => current.map((item) => item.id === line.id ? {
      ...item,
      dateDraftMode: item.dateMode || "single",
      dateDraftStart: item.dateStart || "",
      dateDraftEnd: item.dateEnd || "",
    } : item));
    setOpenDateId(key);
  }

  function updateDateDraft(category: "rto" | "pc" | "bill", id: string, key: "dateDraftMode" | "dateDraftStart" | "dateDraftEnd", value: string) {
    const setLines = category === "rto" ? setRtoLines : category === "pc" ? setPcLines : setBillLines;
    setLines((current) => current.map((line) => line.id === id ? { ...line, [key]: value } : line));
  }

  function saveDate(category: "rto" | "pc" | "bill", id: string) {
    const setLines = category === "rto" ? setRtoLines : category === "pc" ? setPcLines : setBillLines;
    setLines((current) => current.map((line) => line.id === id ? {
      ...line,
      dateMode: line.dateDraftMode || "single",
      dateStart: line.dateDraftStart || "",
      dateEnd: line.dateDraftMode === "range" ? line.dateDraftEnd || "" : "",
    } : line));
    setOpenDateId(null);
  }

  async function importExcel(file: File) {
    setIsImporting(true);
    setImportStatus("");
    try {
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const rows = workbook.worksheets.flatMap((worksheet) => worksheet.getSheetValues().slice(1).map((row) =>
        (Array.isArray(row) ? row.slice(1) : []).map((cell) => {
          if (typeof cell === "object" && cell !== null && "text" in cell) return (cell as { text?: unknown }).text ?? "";
          if (typeof cell === "object" && cell !== null && "result" in cell) return (cell as { result?: unknown }).result ?? "";
          return cell;
        }),
      ));

      const summaryWorksheet = workbook.worksheets.find((worksheet) => normalizeLabel(worksheet.name).includes("vehiclesummary"));
      const summaryRows = summaryWorksheet?.getSheetValues().slice(1).map((row) =>
        (Array.isArray(row) ? row.slice(1) : []).map((cell) => {
          if (typeof cell === "object" && cell !== null && "text" in cell) return (cell as { text?: unknown }).text ?? "";
          if (typeof cell === "object" && cell !== null && "result" in cell) return (cell as { result?: unknown }).result ?? "";
          return cell;
        }),
      ) || [];
      const summaryHeaders = summaryRows[0] || [];
      const summaryData = summaryRows[1] || [];
      const summaryValue = (aliases: string[]) => {
        const wanted = aliases.map(normalizeLabel);
        const columnIndex = summaryHeaders.findIndex((header) => {
          const label = normalizeLabel(header);
          if (!label) return false;
          return wanted.some((alias) => label.includes(alias) || alias.includes(label));
        });
        return columnIndex >= 0 ? excelCellText(summaryData[columnIndex]) : "";
      };
      const numberOnly = (value: string) => value.match(/-?\d+(?:\.\d+)?/)?.[0] || "";
      const summaryVehicle = summaryValue(["Reg. No.", "Reg No", "Vehicle number", "Registration"]);
      const summaryStart = summaryValue(["Start Location"]);
      const summaryEnd = summaryValue(["End Location"]);
      const summaryStartTime = summaryValue(["Start Time"]);
      const summaryEndTime = summaryValue(["End Time"]);
      const summaryTotalKm = summaryValue(["Total Kilometers"]);
      const summaryRunning = summaryValue(["Total Running Hours"]);
      const summaryFuel = summaryValue(["Total Fuel Consumed"]);
      const summaryStoppage = summaryValue(["Total Stoppage"]);
      const summaryIdling = summaryValue(["Total Idling"]);
      const summarySpeed = summaryValue(["Average Speed"]);
      const summaryChassisNo = summaryValue(["VIN No. / Chassis No.", "Chassis No.", "Chassis Number", "VIN No."]);

      const findValue = (aliases: string[]) => {
        const wanted = aliases.map(normalizeLabel);
        for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
          const row = rows[rowIndex];
          for (let columnIndex = 0; columnIndex < row.length; columnIndex += 1) {
            const label = normalizeLabel(row[columnIndex]);
            if (!label || !wanted.some((alias) => (
              label === alias ||
              (alias.length >= 4 && label.includes(alias)) ||
              (label.length >= 4 && alias.includes(label))
            ))) continue;
            for (let nextColumn = columnIndex + 1; nextColumn < row.length; nextColumn += 1) {
              if (excelCellText(row[nextColumn])) return row[nextColumn];
            }
            for (let nextRow = rowIndex + 1; nextRow < rows.length; nextRow += 1) {
              if (excelCellText(rows[nextRow]?.[columnIndex])) return rows[nextRow]?.[columnIndex];
            }
          }
        }
        return "";
      };
      const chassisNo = summaryChassisNo || findValue([
        "VIN No. / Chassis No.",
        "Chassis No.",
        "Chassis Number",
        "VIN No.",
        "VIN Number",
      ]);

      const tripValueUpdates: Record<string, string> = {};
      tripFields.forEach((field) => {
        const value = findValue([field.en, field.ta, field.id]);
        if (value !== "") tripValueUpdates[field.id] = field.type === "date" ? excelDateText(value) : excelCellText(value);
      });
      tripDateFields.forEach((field) => {
        const value = findValue([field.en, field.ta, field.id]);
        if (value !== "") tripValueUpdates[field.id] = displayDate(value);
      });
      const routeFrom = findValue(["Starting place", "From", "புறப்படும் இடம்"]);
      const routeTo = findValue(["Destination", "To", "சேரும் இடம்"]);
      const routeDistance = findValue(["Route distance", "Distance", "KM", "கி.மீ."]);
      const advanceUpdates: Record<string, string> = {};
      advanceFields.forEach((field) => {
        const value = findValue([field.en, field.ta]);
        if (value !== "") advanceUpdates[field.id] = excelCellText(value);
      });
      const expenseUpdates: Record<string, string> = {};
      expenses.forEach((expense) => {
        const value = findValue([expense.en, expense.ta]);
        if (value !== "") expenseUpdates[expense.id] = excelCellText(value);
      });
      if (summaryFuel) expenseUpdates.fuel = numberOnly(summaryFuel);

      const extractCategoryLines = (aliases: string[], prefix: "rto" | "pc" | "bill") => {
        const wanted = aliases.map(normalizeLabel);
        const extracted: BillLine[] = [];
        rows.forEach((row, rowIndex) => {
          const categoryColumn = row.findIndex((cell) => {
            const label = normalizeLabel(cell);
            return wanted.some((alias) => label === alias);
          });
          if (categoryColumn < 0) return;
          const following = row.slice(categoryColumn + 1).map(excelCellText).filter(Boolean);
          if (following.length === 0) {
            for (let nextRow = rowIndex + 1; nextRow < rows.length; nextRow += 1) {
              const next = rows[nextRow];
              if (!next?.some((cell) => wanted.some((alias) => normalizeLabel(cell) === alias))) continue;
              break;
            }
            return;
          }
          const amountIndex = following.findIndex((value) => /^-?\d[\d,.]*$/.test(value.replace(/,/g, "")));
          if (amountIndex < 0) return;
          extracted.push({
            id: `${prefix}-${Date.now()}-${extracted.length}`,
            description: following.slice(0, amountIndex).join(" ").trim(),
            amount: following[amountIndex].replace(/,/g, ""),
          });
        });
        return extracted;
      };

      const rtoImportLines = extractCategoryLines(["RTO"], "rto");
      const pcImportLines = extractCategoryLines(["PC"], "pc");
      const billImportLines = extractCategoryLines(["Other expense", "Bill details", "இதர செலவு", "பில்"], "bill");
      setPendingImport({
        source: "excel",
        values: {
          ...tripValueUpdates,
          ...advanceUpdates,
          ...(routeFrom !== "" ? { routeFrom: excelCellText(routeFrom) } : {}),
          ...(routeTo !== "" ? { routeTo: excelCellText(routeTo) } : {}),
          ...(routeDistance !== "" ? { routeDistance: excelCellText(routeDistance) } : {}),
          ...(chassisNo !== "" ? { chassisNo: excelCellText(chassisNo) } : {}),
          ...(summaryVehicle ? { vehicle: summaryVehicle } : {}),
          ...(summaryStart ? { routeFrom: summaryStart } : {}),
          ...(summaryEnd ? { routeTo: summaryEnd } : {}),
          ...(summaryStartTime ? { startTime: excelDateTimeValue(summaryStartTime) } : {}),
          ...(summaryEndTime ? { endTime: excelDateTimeValue(summaryEndTime) } : {}),
          ...(summaryTotalKm ? { totalKm: numberOnly(summaryTotalKm), routeDistance: numberOnly(summaryTotalKm) } : {}),
          ...(summaryRunning ? { totalRunning: summaryRunning } : {}),
          ...(summaryStoppage ? { totalStoppage: summaryStoppage } : {}),
          ...(summaryIdling ? { totalIdling: summaryIdling } : {}),
          ...(summarySpeed ? { averageSpeed: summarySpeed } : {}),
        },
        expenseValues: expenseUpdates,
        rtoLines: rtoImportLines,
        pcLines: pcImportLines,
        billLines: billImportLines,
      });
    } catch (error) {
      console.error("Excel import failed", error);
      setImportStatus(t.excelImportFailed);
    } finally {
      setIsImporting(false);
      if (documentInputRef.current) documentInputRef.current.value = "";
    }
  }

  async function importPdf(file: File) {
    setIsImporting(true);
    setImportStatus("");
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const pageTexts: string[] = [];
      for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
        const page = await document.getPage(pageNumber);
        const content = await page.getTextContent();
        const positioned = content.items
          .filter((item) => "str" in item)
          .map((item) => {
            const textItem = item as { str: string; transform: number[] };
            return { text: textItem.str, y: textItem.transform[5] || 0 };
          })
          .sort((a, b) => b.y - a.y);
        const lines: { y: number; text: string }[] = [];
        positioned.forEach((item) => {
          const line = lines.find((candidate) => Math.abs(candidate.y - item.y) < 3);
          if (line) line.text += ` ${item.text}`;
          else lines.push({ y: item.y, text: item.text });
        });
        pageTexts.push(lines.map((line) => line.text).join("\n"));
      }
      const text = pageTexts.join("\n");
      const findAfter = (labels: string[]) => {
        for (const label of labels) {
          const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const match = text.match(new RegExp(`${escaped}\\s*[:：]?\\s*([^\\n]{1,80})`, "i"));
          if (match?.[1]) {
            const cleaned = match[1]
              .replace(/(?:RTO|PC|DETAILS|விபரம்).*$/i, "")
              .replace(/\s{2,}/g, " ")
              .trim();
            if (cleaned) return cleaned;
          }
        }
        return "";
      };

      const updates: Record<string, string> = {};
      tripFields.forEach((field) => {
        const value = findAfter([field.en, field.ta]);
        if (value) updates[field.id] = field.type === "date" ? excelDateText(value) : value;
      });
      tripDateFields.forEach((field) => {
        const value = findAfter([field.en, field.ta]);
        if (value) updates[field.id] = displayDate(value);
      });
      const chassisNo = findAfter(["VIN No. / Chassis No.", "Chassis No.", "VIN No."]);
      if (chassisNo) updates.chassisNo = chassisNo;
      const routeMatch = text.match(/([A-Za-z\u0B80-\u0BFF ]+)\s+to\s+([A-Za-z\u0B80-\u0BFF ]+)\s*[-–]\s*(\d+(?:\.\d+)?)\s*kms/i);
      if (routeMatch) {
        updates.routeFrom = routeMatch[1].trim();
        updates.routeTo = routeMatch[2].trim();
        updates.routeDistance = routeMatch[3];
      }
      setPendingImport({
        source: "pdf",
        values: updates,
        expenseValues: {},
        rtoLines: [],
        pcLines: [],
        billLines: [],
      });
    } catch (error) {
      console.error("PDF import failed", error);
      setImportStatus(t.pdfImportFailed);
    } finally {
      setIsImporting(false);
      if (documentInputRef.current) documentInputRef.current.value = "";
    }
  }

  async function importDocument(file: File) {
    const name = file.name.toLowerCase();
    if (name.endsWith(".pdf") || file.type === "application/pdf") {
      await importPdf(file);
      return;
    }
    if (name.endsWith(".xlsx") || name.endsWith(".xls") || file.type.includes("sheet")) {
      await importExcel(file);
      return;
    }
    setImportStatus(t.excelImportFailed);
  }

  function updateChargeLine(category: "rto" | "pc", id: string, key: "description" | "amount", value: string) {
    const updateLines = category === "rto" ? setRtoLines : setPcLines;
    updateLines((current) => current.map((line) => (
      line.id === id ? { ...line, [key]: value } : line
    )));
  }

  function addChargeLine(category: "rto" | "pc") {
    const line: BillLine = {
      id: `${category}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      description: "",
      amount: "",
    };
    const addLine = category === "rto" ? setRtoLines : setPcLines;
    addLine((current) => [...current, line]);
  }

  function removeChargeLine(category: "rto" | "pc", id: string) {
    const removeLine = category === "rto" ? setRtoLines : setPcLines;
    removeLine((current) => current.filter((line) => line.id !== id));
  }

  function addBillLine(billType: "withBill" | "withoutBill") {
    const id = `bill-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setBillLines((current) => [...current, { id, description: "", amount: "", billType }]);
  }

  function removeBillLine(id: string) {
    setBillLines((current) => current.filter((line) => line.id !== id));
  }

  const printTripRows: { label: string; value: string; heading?: boolean; summary?: boolean }[] = [
    { label: tripFields[0][language], value: values.vehicle || "" },
    { label: tripFields[1][language], value: values.driver1 || "" },
    { label: tripFields[2][language], value: values.driver2 || "" },
    { label: tripFields[3][language], value: values.cleaner || "" },
    { label: t.from, value: values.routeFrom || "" },
    { label: t.startLocation, value: `${values.routeFrom || ""}${values.routeFromKm ? ` (${values.routeFromKm} km)` : ""}` },
    { label: text[language].to, value: values.routeTo || "" },
    { label: t.endLocation, value: `${values.routeTo || ""}${values.routeToKm ? ` (${values.routeToKm} km)` : ""}` },
    { label: t.startTime, value: values.startTime || "" },
    { label: t.endTime, value: values.endTime || "" },
    { label: tripFields[4][language], value: values.totalKm || "" },
    { label: tripFields[5][language], value: values.dimensions || "" },
    { label: tripFields[6][language], value: values.loadingDetails || "" },
    { label: tripFields[7][language], value: values.loadWeight || "" },
    { label: tripFields[8][language], value: values.totalRent || "" },
    { label: trackingFields[0][language], value: values.totalRunning || "" },
    { label: trackingFields[1][language], value: values.totalStoppage || "" },
    { label: trackingFields[2][language], value: values.totalIdling || "" },
    { label: trackingFields[3][language], value: values.averageSpeed || "" },
    { label: language === "ta" ? "அட்வான்ஸ்" : "ADVANCE", value: "", heading: true },
    { label: advanceFields[0][language], value: values.transportAdvance || "" },
    { label: advanceFields[1][language], value: values.atmAdvance || "" },
    { label: advanceFields[2][language], value: values.fuelCard || "" },
    { label: advanceFields[3][language], value: values.fastagAmount || "" },
    { label: advanceFields[4][language], value: values.legalAmount || "" },
    { label: t.totalAmount, value: String(totalAdvance), summary: true },
    { label: tripDateFields[0][language], value: printDate(values.loadingDate) },
    { label: tripDateFields[1][language], value: printDate(values.unloadingDate) },
    { label: tripDateFields[2][language], value: printDate(values.loadingPointDate) },
    { label: tripDateFields[3][language], value: printDate(values.unloadingPointDate) },
  ];

  const printExpenseRows = [
    ...expenses.map((expense) => ({
      id: expense.id,
      label: expense[language],
      amount: expenseValues[expense.id] || "",
      summary: false,
    })),
    { id: "total-expense", label: t.totalExpense, amount: String(totalExpense), summary: true },
    { id: "balance", label: t.balance, amount: String(balanceAmount), summary: true },
  ];
  const billDateText = (line: BillLine) => {
    if (line.dateMode === "range" && line.dateStart) {
      return `${line.dateStart}${line.dateEnd ? ` – ${line.dateEnd}` : ""}`;
    }
    return line.dateStart || "";
  };

  const printDateText = (line: BillLine) => {
    const dateText = billDateText(line);
    return dateText ? `[${dateText}]` : "";
  };

  const printRtoRows = [
    ...rtoLines.map((line) => ({
      label: line.description,
      amount: line.amount,
      summary: false,
    })),
    { label: t.rtoTotal, amount: rtoTotal.toFixed(2), summary: true },
    ...pcLines.map((line) => ({
      label: line.description,
      amount: line.amount,
      summary: false,
    })),
    { label: t.pcTotal, amount: pcTotal.toFixed(2), summary: true },
  ];

  const printBillRows = [
    ...billLines.map((line) => {
      const dateText = printDateText(line);
      const billTypeText = line.billType === "withoutBill" ? t.withoutBill : t.withBill;
      return {
        description: [billTypeText, line.description, dateText].filter(Boolean).join(" "),
        amount: line.amount,
        summary: false,
      };
    }),
    { description: t.otherExpenseTotal, amount: otherExpenseTotal.toFixed(2), summary: true },
  ];
  const printRowCount = Math.max(printTripRows.length, printExpenseRows.length, printBillRows.length, printRtoRows.length);
  const importPreviewFields = [...tripFields, ...tripDateFields, ...trackingFields, ...advanceFields, chassisNumberField];
  const importPreviewExtraLabels: Record<string, string> = {
    routeFrom: t.from,
    routeTo: t.to,
    routeDistance: t.routeDistance,
    startTime: t.startTime,
    endTime: t.endTime,
  };
  const importPreviewHasDetails = Boolean(pendingImport && (
    Object.values(pendingImport.values).some(Boolean)
    || Object.values(pendingImport.expenseValues).some(Boolean)
    || pendingImport.rtoLines.length
    || pendingImport.pcLines.length
    || pendingImport.billLines.length
  ));

  function printTripSheet(chassisNo = values.chassisNo) {
    const originalTitle = document.title;
    const safeChassisNo = String(chassisNo || "").trim().replace(/[\\/:*?"<>|]+/g, "-");
    document.title = safeChassisNo
      ? `VIN No. - Chassis No. ${safeChassisNo}-Trip sheet`
      : "Trip sheet";
    window.addEventListener("afterprint", () => {
      document.title = originalTitle;
    }, { once: true });
    window.print();
  }

  return (
    <>
      <main className={`app-shell screen-only locale-${language}`} lang={language} style={{ display: activePage === 0 ? undefined : "none" }}>
        <header className="topbar">
          <a className="brand" href="#" aria-label={t.brand}>
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path d="M4 20.5h24l-2.2-8H6.2L4 20.5Z" />
                <path d="M8 12.5 10 8h12l2 4.5M7 20.5v3h3v-3m12 0v3h3v-3M11 16h.01M21 16h.01" />
              </svg>
            </span>
            <span className="brand-copy">
              <strong>{t.brand}</strong>
              <small>{t.brandSub}</small>
            </span>
          </a>
          <div className="topbar-right">
            <input
              ref={documentInputRef}
              className="visually-hidden"
              type="file"
              accept=".xlsx,.xls,.pdf"
              hidden
              aria-hidden="true"
              tabIndex={-1}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void importDocument(file);
              }}
            />
            <button className={`button button-outline ${selectedDraftId ? "new-sheet-draft-active" : "new-sheet-active"}`} type="button" onClick={() => requestNavigation(resetTripSheet)}>{t.newSheetButton}</button>
            <button className="button button-outline danger-action-button header-cancel-button" type="button" onClick={() => setShowCancelConfirm(true)}>{t.headerCancel}</button>
            <button className="button button-outline" type="button" onClick={() => documentInputRef.current?.click()} disabled={isImporting}>
              {isImporting ? t.importingDocument : t.importDocument}
            </button>
            <button className="button button-outline" type="button" onClick={() => saveHistory()} disabled={!historyReady || historyLoadFailed || isSaving}>{selectedDraftId ? t.update : t.save}</button>
            <button className={`button button-outline ${showHistory || selectedDraftId ? "header-draft-active" : ""}`} type="button" onClick={() => setShowHistory(true)}>{t.draft}</button>
            <button className="button button-outline" type="button" onClick={() => printTripSheet()}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6 6V3h8v3M5 14H3V8h14v6h-2M6 11h8v6H6z" />
                <path d="M14 9h1" />
              </svg>
              {t.print}
            </button>
            <button className="button button-outline" type="button" onClick={() => navigateToPage(activePage === 0 ? 1 : 0)}>{activePage === 0 ? t.nextPage : t.previousPage}</button>
            <button className="button button-outline" type="button" onClick={() => requestNavigation(() => setShowDaybookConfirm(true))}>{t.daybook}</button>
            <div className="language-toggle" role="group" aria-label={t.language}>
              <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</button>
              <button type="button" aria-pressed={language === "ta"} onClick={() => setLanguage("ta")}>தமிழ்</button>
            </div>
            <button className="button button-outline danger-action-button" type="button" onClick={() => requestNavigation(() => setShowTripLogoutConfirm(true))}>{t.logout}</button>
          </div>
        </header>
        {activePage === 0 && importStatus && <div className="excel-import-status" role="status">{importStatus}</div>}
        <div className="trip-action-status-slot">
          {activePage === 0 && actionStatus && <div className="trip-action-status" data-kind={actionStatusKind} role={actionStatusKind === "error" ? "alert" : "status"}>{actionStatus}</div>}
        </div>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <div className="eyebrow"><span /> {t.tripManagement}</div>
              <h1>{t.title}</h1>
              <p>{t.intro}</p>
            </div>
          </section>

          <section className="sheet-card">
            <div className="sheet-toolbar">
              <div>
                <span className="section-kicker">{t.tripRecord}</span>
                <h2>{t.tripInformation}</h2>
              </div>
              {values.chassisNo && (
                <span className="trip-record-chassis">
                  <strong>{chassisNumberField[language]}</strong> {values.chassisNo}
                </span>
              )}
              <span className="sheet-number">{t.title} <b>·</b> {t.newSheet}</span>
            </div>

            <div className="sheet-grid">
              <section className="panel trip-panel">
                <div className="panel-heading">
                  <span className="panel-icon vehicle-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M3 15V8.5c0-.8.7-1.5 1.5-1.5h10c.5 0 1 .3 1.3.8l2.4 4.2H20c.6 0 1 .4 1 1v3h-2m-13 0H3v-3m3 3h10m-10 0a2 2 0 1 0 4 0m6 0a2 2 0 1 0 4 0M15.5 7v5h2.7M7 10h4" />
                    </svg>
                  </span>
                  <div>
                    <h3>{t.tripDetails}</h3>
                    <p>{t.tripDetailsSub}</p>
                  </div>
                </div>

                <div className="field-grid">
                  {tripFields.slice(0, 4).map((field) => (
                    <label className={`field ${field.id === "vehicle" ? "field-highlight" : ""}`} key={field.id}>
                      <span className="field-label">{field[language]}</span>
                      <input
                        type={field.type || "text"}
                        inputMode={field.type === "number" ? "decimal" : undefined}
                        min={field.type === "number" ? "0" : undefined}
                        step={field.type === "number" ? "any" : undefined}
                        placeholder={field.placeholder?.[language] || (language === "ta" ? "விவரத்தை உள்ளிடவும்" : "Enter details")}
                        value={values[field.id] || ""}
                        onChange={(event) => updateValue(field.id, event.target.value)}
                      />
                    </label>
                  ))}
                  <div className="trip-location-grid">
                    <label className="field trip-location-field">
                      <span className="field-label">{t.startLocation}</span>
                      <span className="trip-location-input">
                        <input value={values.routeFrom || ""} onChange={(event) => updateValue("routeFrom", event.target.value)} placeholder={t.placePlaceholder} />
                        <input className="trip-location-km" type="number" min="0" step="any" value={values.routeFromKm || ""} onChange={(event) => updateValue("routeFromKm", event.target.value)} placeholder={language === "ta" ? "கி.மீ." : "KM"} aria-label={`${t.startLocation} KM`} />
                      </span>
                    </label>
                    <label className="field trip-location-field">
                      <span className="field-label">{t.endLocation}</span>
                      <span className="trip-location-input">
                        <input value={values.routeTo || ""} onChange={(event) => updateValue("routeTo", event.target.value)} placeholder={t.placePlaceholder} />
                        <input className="trip-location-km" type="number" min="0" step="any" value={values.routeToKm || ""} onChange={(event) => updateValue("routeToKm", event.target.value)} placeholder={language === "ta" ? "கி.மீ." : "KM"} aria-label={`${t.endLocation} KM`} />
                      </span>
                    </label>
                  </div>
                  <div className="trip-time-grid">
                    <label className="field">
                      <span className="field-label">{t.startTime}</span>
                      <input type="datetime-local" value={values.startTime || ""} onChange={(event) => updateValue("startTime", event.target.value)} />
                    </label>
                    <label className="field">
                      <span className="field-label">{t.endTime}</span>
                      <input type="datetime-local" value={values.endTime || ""} onChange={(event) => updateValue("endTime", event.target.value)} />
                    </label>
                  </div>
                  {tripFields.slice(4).map((field) => {
                    if (field.id === "dimensions") {
                      const dimensions = splitDimensions(values.dimensions);
                      const dimensionNames = language === "ta"
                        ? ["நீளம்", "அகலம்", "உயரம்"]
                        : ["Length", "Width", "Height"];
                      return (
                        <div className="field dimensions-field" key={field.id}>
                          <span className="field-label">{field[language]}</span>
                          <div className="dimensions-input-grid" role="group" aria-label={field[language]}>
                            {dimensionNames.map((name, index) => (
                              <label key={name}>
                                <span>{name}</span>
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={dimensions[index]}
                                  onChange={(event) => updateDimension(index, event.target.value)}
                                  aria-label={name}
                                />
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    return (
                      <label className="field" key={field.id}>
                        <span className="field-label">{field[language]}</span>
                        <input
                          type={field.type || "text"}
                          inputMode={field.type === "number" ? "decimal" : undefined}
                          min={field.type === "number" ? "0" : undefined}
                          step={field.type === "number" ? "any" : undefined}
                          placeholder={field.placeholder?.[language] || (language === "ta" ? "விவரத்தை உள்ளிடவும்" : "Enter details")}
                          value={values[field.id] || ""}
                          onChange={(event) => updateValue(field.id, event.target.value)}
                        />
                      </label>
                    );
                  })}
                </div>

                <div className="tracking-grid">
                  {trackingFields.map((field) => (
                    <label className="field" key={field.id}>
                      <span className="field-label">{field[language]}</span>
                      <input
                        value={values[field.id] || ""}
                        onChange={(event) => updateValue(field.id, event.target.value)}
                        placeholder={language === "ta" ? "விவரத்தை உள்ளிடவும்" : "Enter details"}
                      />
                    </label>
                  ))}
                </div>

                <div className="section-subheading advance-subheading">
                  <div>
                    <span className="section-kicker">{t.advanceDetails}</span>
                    <h3>{t.advances}</h3>
                    <p>{t.advancesSub}</p>
                  </div>
                </div>
                <div className="advance-list">
                  {advanceFields.map((field) => (
                    <label className="advance-row" key={field.id}>
                      <span>{field[language]}</span>
                      <span className="money-input">
                        <i>₹</i>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="any"
                          placeholder="0.00"
                          value={values[field.id] || ""}
                          onChange={(event) => updateValue(field.id, event.target.value)}
                          aria-label={field[language]}
                        />
                      </span>
                    </label>
                  ))}
                </div>
                <div className="advance-total" aria-live="polite">
                  <span>{t.totalAmount}</span>
                  <strong>{formatCurrency(totalAdvance)}</strong>
                </div>
                <div className="trip-date-grid">
                  {tripDateFields.map((field) => {
                    const validationError = dateValidationErrors[field.id] || "";
                    const minDate = field.id === "unloadingDate"
                      ? loadingDateValue
                      : field.id === "unloadingPointDate"
                        ? loadingPointOutDateValue
                        : "";
                    const errorId = `${field.id}-validation-error`;
                    return (
                      <label className="field trip-date-field" key={field.id}>
                        <span className="field-label">{field[language]}</span>
                        <input
                          type="date"
                          min={minDate || undefined}
                          value={dateInputValue(values[field.id])}
                          onChange={(event) => updateValue(field.id, event.target.value)}
                          aria-invalid={Boolean(validationError)}
                          aria-describedby={validationError ? errorId : undefined}
                        />
                        {validationError && (
                          <small className="field-error" id={errorId} role="alert">{validationError}</small>
                        )}
                      </label>
                    );
                  })}
                </div>
              </section>

              <section className="panel expense-panel">
                <div className="panel-heading">
                  <span className="panel-icon expense-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M4 5h16v14H4zM8 9h8M8 12h8M8 15h4" />
                    </svg>
                  </span>
                  <div>
                    <h3>{t.expenses}</h3>
                    <p>{t.expensesSub}</p>
                  </div>
                </div>

                <div className="rto-expenses">
                  <div className="expense-table-head rto-expenses-heading">
                    <span>{t.rtoPc}</span>
                    <span>{t.amount}<small className="expense-header-total">{formatCurrency(rtoTotal + pcTotal)}</small></span>
                  </div>
                  {([
                    { id: "rto", label: t.rto, addLabel: t.addRto, lines: rtoLines, total: rtoTotal },
                    { id: "pc", label: t.pc, addLabel: t.addPc, lines: pcLines, total: pcTotal },
                  ] as const).map((group) => (
                    <section className="rto-category-section" key={group.id}>
                      <div className="rto-category-heading">
                        <strong>{group.label}</strong>
                        <div className="charge-heading-actions">
                          <strong className="charge-subtotal">{formatCurrency(group.total)}</strong>
                          <button className="add-line-button" type="button" onClick={() => addChargeLine(group.id)}>
                            + {group.addLabel}
                          </button>
                        </div>
                      </div>
                      {group.lines.map((line) => (
                        <div className="bill-line rto-charge-line" key={line.id}>
                          <div className="bill-description">
                            <span className="visually-hidden">{group.label} {t.billDescription}</span>
                            <div className="expense-description-input">
                              <input
                                value={line.description}
                                onChange={(event) => updateChargeLine(group.id, line.id, "description", event.target.value)}
                                placeholder={t.chargeDescriptionPlaceholder}
                              />
                            </div>
                          </div>
                          <span className="money-input">
                            <i>₹</i>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              inputMode="decimal"
                              placeholder="0.00"
                              value={line.amount}
                              onChange={(event) => updateChargeLine(group.id, line.id, "amount", event.target.value)}
                              aria-label={`${group.label} ${t.amount}`}
                            />
                          </span>
                          {group.lines.length > 1 && (
                            <button
                              className="remove-line-button"
                              type="button"
                              onClick={() => removeChargeLine(group.id, line.id)}
                              aria-label={t.remove}
                              title={t.remove}
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </section>
                  ))}
                </div>

                <div className="bill-lines">
                  <div className="expense-table-head rto-expenses-heading">
                    <span>{t.otherExpenseBill}</span>
                    <span>{t.amount}<small className="expense-header-total">{formatCurrency(otherExpenseTotal)}</small></span>
                  </div>
                  {([
                    {
                      id: "withBill",
                      label: t.withBill,
                      addLabel: t.addBillWithBill,
                      lines: billLines.filter((line) => line.billType !== "withoutBill"),
                      total: billExpenseTotal,
                    },
                    {
                      id: "withoutBill",
                      label: t.withoutBill,
                      addLabel: t.addBillWithoutBill,
                      lines: billLines.filter((line) => line.billType === "withoutBill"),
                      total: noBillExpenseTotal,
                    },
                  ] as const).map((group) => (
                    <section className="rto-category-section" key={group.id}>
                      <div className="rto-category-heading">
                        <strong>{group.label}</strong>
                        <div className="charge-heading-actions">
                          <strong className="charge-subtotal">{formatCurrency(group.total)}</strong>
                          <button className="add-line-button" type="button" onClick={() => addBillLine(group.id)}>+ {group.addLabel}</button>
                        </div>
                      </div>
                      {group.lines.map((line) => (
                        <div className="bill-line" key={line.id}>
                          <div className="bill-description">
                            <span className="visually-hidden">{t.billDescription}</span>
                            <div className="expense-description-input">
                              <button
                                className="bill-date-trigger"
                                type="button"
                                onClick={() => openDateEditor("bill", line)}
                                aria-label={t.openDateSelector}
                                title={t.openDateSelector}
                              >
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                  <rect x="3" y="5" width="18" height="16" rx="2" />
                                  <path d="M8 3v4M16 3v4M3 10h18M8 14h3M8 17h3M14 14h3" />
                                </svg>
                              </button>
                              {line.dateStart && <span className="selected-expense-date">{billDateText(line)}</span>}
                              <input
                                value={line.description}
                                onChange={(event) => updateBillLine(line.id, "description", event.target.value)}
                                placeholder={t.descriptionPlaceholder}
                              />
                            </div>
                            {openDateId === `bill:${line.id}` && (
                              <div className="bill-date-picker">
                                <div className="bill-date-mode" role="group">
                                  <button
                                    type="button"
                                    className={(line.dateDraftMode || "single") !== "range" ? "active" : ""}
                                    onClick={() => updateDateDraft("bill", line.id, "dateDraftMode", "single")}
                                  >
                                    {t.oneDay}
                                  </button>
                                  <button
                                    type="button"
                                    className={line.dateDraftMode === "range" ? "active" : ""}
                                    onClick={() => updateDateDraft("bill", line.id, "dateDraftMode", "range")}
                                  >
                                    {t.dateRange}
                                  </button>
                                </div>
                                <label>
                                  <span>{line.dateDraftMode === "range" ? t.startDate : t.selectDate}</span>
                                  <input
                                    type="date"
                                    value={line.dateDraftStart || ""}
                                    onChange={(event) => updateDateDraft("bill", line.id, "dateDraftStart", event.target.value)}
                                  />
                                </label>
                                {line.dateDraftMode === "range" && (
                                  <label>
                                    <span>{t.endDate}</span>
                                    <input
                                      type="date"
                                      min={line.dateDraftStart || undefined}
                                      value={line.dateDraftEnd || ""}
                                      onChange={(event) => updateDateDraft("bill", line.id, "dateDraftEnd", event.target.value)}
                                    />
                                  </label>
                                )}
                                <div className="bill-date-actions">
                                  <button type="button" className="date-close danger-action-button" onClick={() => setOpenDateId(null)} aria-label={t.close} title={t.close}>×</button>
                                  <button type="button" className="date-save" onClick={() => saveDate("bill", line.id)} aria-label={t.save} title={t.save}>✓</button>
                                </div>
                              </div>
                            )}
                          </div>
                          <span className="money-input">
                            <i>₹</i>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              inputMode="decimal"
                              placeholder="0.00"
                              value={line.amount}
                              onChange={(event) => updateBillLine(line.id, "amount", event.target.value)}
                              aria-label={`${t.billDescription} ${t.amount}`}
                            />
                          </span>
                          {group.lines.length > 1 && (
                            <button className="remove-line-button" type="button" onClick={() => removeBillLine(line.id)} aria-label={t.remove} title={t.remove}>×</button>
                          )}
                        </div>
                      ))}
                    </section>
                  ))}
                </div>

                <div className="expense-table">
                  <div className="expense-table-head">
                    <span>{t.expenseCategory}</span>
                    <span>{t.amount}</span>
                  </div>
                  {expenses.map((expense) => (
                    <label className="expense-row" key={expense.id}>
                      <span className="expense-name">{expense[language]}</span>
                      <span className="money-input">
                        <i>₹</i>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="any"
                          placeholder="0.00"
                          value={expenseValues[expense.id] || ""}
                          onChange={(event) => updateExpense(expense.id, event.target.value)}
                          aria-label={`${expense[language]} ${t.amount}`}
                        />
                      </span>
                    </label>
                  ))}
                </div>

                <div className="expense-total">
                  <div>
                    <span className="section-kicker">{t.totalExpense}</span>
                    <strong>{t.totalExpense}</strong>
                  </div>
                  <strong className="total-amount">{formatCurrency(totalExpense)}</strong>
                </div>
                <label className="balance-row">
                  <span>{t.balance}</span>
                  <span className="money-input">
                    <i>₹</i>
                    <input
                      type="number"
                      step="any"
                      placeholder="0.00"
                      value={balanceAmount}
                      readOnly
                      aria-label={t.balance}
                    />
                  </span>
                </label>
              </section>
            </div>

            <footer className="sheet-footer">
              <span><i className="footer-dot" /> {t.currencyNotice}</span>
              <span>{t.footerCompany}</span>
            </footer>
          </section>

          <p className="page-footnote">{t.notSaved}</p>
        </div>
      </main>

      <main className={`app-shell screen-only locale-${language} back-page-screen`} lang={language} style={{ display: activePage === 1 ? undefined : "none" }}>
        <header className="topbar">
          <a className="brand" href="#" aria-label={t.brand}>
            <span className="brand-mark" aria-hidden="true">GM</span>
            <span className="brand-copy"><strong>{t.brand}</strong><small>{t.brandSub}</small></span>
          </a>
          <div className="topbar-right">
            <button className={`button button-outline ${selectedDraftId ? "new-sheet-draft-active" : "new-sheet-active"}`} type="button" onClick={() => requestNavigation(resetTripSheet)}>{t.newSheetButton}</button>
            <button className="button button-outline danger-action-button header-cancel-button" type="button" onClick={() => setShowCancelConfirm(true)}>{t.headerCancel}</button>
            <button className="button button-outline" type="button" onClick={() => documentInputRef.current?.click()} disabled={isImporting}>
              {isImporting ? t.importingDocument : t.importDocument}
            </button>
            <button className="button button-outline" type="button" onClick={() => saveHistory()} disabled={!historyReady || historyLoadFailed || isSaving}>{selectedDraftId ? t.update : t.save}</button>
            <button className={`button button-outline ${showHistory || selectedDraftId ? "header-draft-active" : ""}`} type="button" onClick={() => setShowHistory(true)}>{t.draft}</button>
            <button className="button button-outline" type="button" onClick={() => printTripSheet()}>{t.print}</button>
            <button className="button button-outline" type="button" onClick={() => navigateToPage(activePage === 0 ? 1 : 0)}>{activePage === 0 ? t.nextPage : t.previousPage}</button>
            <button className="button button-outline" type="button" onClick={() => requestNavigation(() => setShowDaybookConfirm(true))}>{t.daybook}</button>
            <div className="language-toggle" role="group" aria-label={t.language}>
              <button type="button" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</button>
              <button type="button" aria-pressed={language === "ta"} onClick={() => setLanguage("ta")}>தமிழ்</button>
            </div>
            <button className="button button-outline danger-action-button" type="button" onClick={() => requestNavigation(() => setShowTripLogoutConfirm(true))}>{t.logout}</button>
          </div>
        </header>
        {activePage === 1 && importStatus && <div className="excel-import-status" role="status">{importStatus}</div>}
        <div className="trip-action-status-slot">
          {activePage === 1 && actionStatus && <div className="trip-action-status" data-kind={actionStatusKind} role={actionStatusKind === "error" ? "alert" : "status"}>{actionStatus}</div>}
        </div>
        <div className="page-content back-page-content">
          <TripSheetBackPage
            language={language}
            variant="screen"
            advanceRows={backAdvanceRows}
            setAdvanceRows={setBackAdvanceRows}
            dieselRows={backDieselRows}
            setDieselRows={setBackDieselRows}
            totalRent={amountValue(values.totalRent)}
            baseTotalExpense={totalExpense}
            officeValues={backOfficeValues}
            setOfficeValues={setBackOfficeValues}
          />
          <div className="back-page-navigation">
            <button type="button" onClick={() => navigateToPage(0)}>{t.previousPage}</button>
          </div>
        </div>
      </main>

      {pendingImport && (
        <div className="import-review-overlay" role="dialog" aria-modal="true" aria-labelledby="import-review-title">
          <div className="import-review-panel">
            <h2 id="import-review-title">{t.importReview}</h2>
            <p>{t.importReviewPrompt}</p>
            <div className="import-review-details">
              {importPreviewHasDetails ? (
                <>
                  {Object.entries(pendingImport.values).filter(([, value]) => Boolean(value)).map(([id, value]) => {
                    const field = importPreviewFields.find((item) => item.id === id);
                    return (
                      <div className="import-review-row" key={`value-${id}`}>
                        <strong>{field?.[language] || importPreviewExtraLabels[id] || id}</strong>
                        <span>{value}</span>
                      </div>
                    );
                  })}
                  {Object.entries(pendingImport.expenseValues).filter(([, value]) => Boolean(value)).map(([id, value]) => {
                    const field = expenses.find((item) => item.id === id);
                    return (
                      <div className="import-review-row" key={`expense-${id}`}>
                        <strong>{field?.[language] || id}</strong>
                        <span>{value}</span>
                      </div>
                    );
                  })}
                  {([
                    { id: "rto", label: t.rto, lines: pendingImport.rtoLines },
                    { id: "pc", label: t.pc, lines: pendingImport.pcLines },
                    { id: "bill", label: t.otherExpenseBill, lines: pendingImport.billLines },
                  ]).flatMap((category) => category.lines.map((line) => (
                    <div className="import-review-row" key={`${category.id}-${line.id}`}>
                      <strong>{category.label}{line.description ? ` · ${line.description}` : ""}</strong>
                      <span>{line.amount}</span>
                    </div>
                  )))}
                </>
              ) : (
                <p>{t.noImportDetails}</p>
              )}
            </div>
            <div className="import-review-actions">
              <button type="button" className="danger-action-button" onClick={() => setPendingImport(null)}>{t.decline}</button>
              <button type="button" onClick={applyPendingImport}>{t.confirm}</button>
            </div>
          </div>
        </div>
      )}

      {showUnsavedConfirm && (
        <div className="cancel-confirm-overlay" role="alertdialog" aria-modal="true" aria-labelledby="unsaved-confirm-title">
          <div className="cancel-confirm-panel">
            <h2 id="unsaved-confirm-title">{t.unsavedChanges}</h2>
            {actionStatus && actionStatusKind === "error" && (
              <p className="unsaved-update-error" role="alert">{actionStatus}</p>
            )}
            <div className="import-review-actions">
              <button type="button" onClick={stayOnForm}>{t.stay}</button>
              <button
                type="button"
                className="unsaved-update-action"
                onClick={saveFromUnsavedDialog}
                disabled={!historyReady || historyLoadFailed || isSaving}
              >
                {selectedDraftId ? t.update : t.save}
              </button>
              <button type="button" className="danger-action-button" onClick={leaveForm}>{t.leave}</button>
            </div>
          </div>
        </div>
      )}

      {showCancelConfirm && (
        <div className="cancel-confirm-overlay" role="alertdialog" aria-modal="true" aria-labelledby="cancel-confirm-title">
          <div className="cancel-confirm-panel">
            <button type="button" className="cancel-confirm-close" onClick={() => setShowCancelConfirm(false)} aria-label={t.close}>×</button>
            <h2 id="cancel-confirm-title">{t.cancelConfirmPrompt}</h2>
            <p className="cancel-confirm-hint">{t.cancelConfirmHint}</p>
            <div className="import-review-actions">
              <button type="button" className="cancel-confirm-go-back" onClick={() => setShowCancelConfirm(false)}>{t.goBack}</button>
              <button type="button" className="cancel-confirm-stay" onClick={confirmCancelToNewSheet}>{t.headerCancel}</button>
            </div>
          </div>
        </div>
      )}

      {showDaybookConfirm && (
        <div className="cancel-confirm-overlay" role="alertdialog" aria-modal="true" aria-labelledby="daybook-confirm-title">
          <div className="cancel-confirm-panel">
            <button type="button" className="cancel-confirm-close" onClick={() => setShowDaybookConfirm(false)} aria-label={t.close}>×</button>
            <h2 id="daybook-confirm-title">{t.daybookConfirmPrompt}</h2>
            <p className="cancel-confirm-hint">{t.daybookConfirmHint}</p>
            <div className="import-review-actions">
              <button type="button" onClick={() => setShowDaybookConfirm(false)}>{t.stay}</button>
              <button type="button" className="cancel-confirm-go-back" onClick={openDaybookSignIn}>{t.daybookConfirmGo}</button>
            </div>
          </div>
        </div>
      )}

      {showTripLogoutConfirm && (
        <div className="cancel-confirm-overlay" role="alertdialog" aria-modal="true" aria-labelledby="trip-logout-confirm-title">
          <div className="cancel-confirm-panel">
            <button type="button" className="cancel-confirm-close" onClick={() => setShowTripLogoutConfirm(false)} aria-label={t.close}>×</button>
            <h2 id="trip-logout-confirm-title">{t.logoutConfirmPrompt}</h2>
            <div className="import-review-actions">
              <button type="button" onClick={() => setShowTripLogoutConfirm(false)}>{t.stay}</button>
              <button type="button" className="danger-action-button" onClick={confirmTripSheetLogout}>{t.logout}</button>
            </div>
          </div>
        </div>
      )}

      {showHistory && (
        <div className="history-overlay" role="dialog" aria-modal="true">
          <div className="history-panel">
            <div className="history-heading">
              <h2>{t.draft}</h2>
              <button type="button" className="danger-action-button" onClick={() => setShowHistory(false)} aria-label={t.close}>×</button>
            </div>
            <div className="draft-filters">
              <input
                className="draft-search"
                value={draftSearch}
                onChange={(event) => {
                  setDraftSearch(event.target.value);
                  setDraftPage(1);
                }}
                placeholder="Search vehicle number"
              />
              <input
                className="draft-date-filter"
                type="date"
                value={draftDateFilter}
                onChange={(event) => {
                  setDraftDateFilter(event.target.value);
                  setDraftPage(1);
                }}
                aria-label="Filter drafts by date"
              />
              <button
                className="draft-filter-reset"
                type="button"
                onClick={() => {
                  setDraftSearch("");
                  setDraftDateFilter("");
                  setDraftPage(1);
                }}
                aria-label="Clear draft filters"
                title="Clear filters"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 11a8 8 0 1 1-2.34-5.66M20 4v7h-7" />
                </svg>
              </button>
            </div>
            {historyItems.length === 0 ? (
              <p>No saved drafts yet.</p>
            ) : filteredHistoryItems.length === 0 ? (
              <p>No matching drafts.</p>
            ) : (
              <div className="history-list">
                {pagedHistoryItems.map((item) => (
                  <div
                    className={`history-item ${selectedDraftId === item.id ? "history-item-selected" : ""}`}
                    key={item.id}
                  >
                    <div>
                      <strong>{item.values.vehicle || "Trip sheet"}</strong>
                      <small>{item.savedAt}</small>
                    </div>
                    <div className="history-actions">
                      <button type="button" onClick={() => requestNavigation(() => { restoreHistory(item); setShowHistory(false); })}>View</button>
                      <button type="button" onClick={() => requestNavigation(() => { restoreHistory(item); setShowHistory(false); })}>Edit</button>
                      <button type="button" onClick={() => requestNavigation(() => { restoreHistory(item); setShowHistory(false); setTimeout(() => printTripSheet(item.values.chassisNo), 100); })}>Print</button>
                    </div>
                  </div>
                ))}
                <div className="draft-pagination">
                  <button type="button" disabled={draftPage === 1} onClick={() => setDraftPage((page) => Math.max(1, page - 1))}>Previous</button>
                  <span>{draftPage} / {draftPageCount}</span>
                  <button type="button" disabled={draftPage === draftPageCount} onClick={() => setDraftPage((page) => Math.min(draftPageCount, page + 1))}>Next</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <section className={`print-sheet locale-${language}`} lang={language}>
        <header className="print-heading">
          {values.chassisNo && <span className="print-chassis-no">{chassisNumberField[language]}: {values.chassisNo}</span>}
          <h1>{t.title}</h1>
          <p>
            {values.routeFrom || "________________"}
            {" "}{t.printRoute}{" "}
            {values.routeTo || "________________"}
            {" - "}{values.routeDistance || "_____"} {t.kms}
          </p>
        </header>
        <div className="print-company">{t.company} <span>{language === "ta" ? "சக்தி" : "Sakthi"} - {t.phone} : 73388 95377 / {language === "ta" ? "சரவணன்" : "Saravanan"} - {t.phone} : 90428 04377</span></div>
        <table className="print-table">
          <colgroup>
            <col className="print-col-detail" />
            <col className="print-col-value" />
            <col className="print-col-rto" />
            <col className="print-col-rto-amount" />
            <col className="print-col-bill" />
            <col className="print-col-bill-amount" />
            <col className="print-col-expense" />
            <col className="print-col-rupees" />
            <col className="print-col-paise" />
          </colgroup>
          <thead>
            <tr>
              <th colSpan={2}>{t.details}</th>
              <th colSpan={2}>{t.rtoPc}</th>
              <th colSpan={2}>{t.otherExpenseBill}</th>
              <th colSpan={3}>{t.totalExpense}</th>
            </tr>
            <tr>
              <th>{language === "ta" ? "விவரம்" : "DESCRIPTION"}</th>
              <th>{language === "ta" ? "தொகை / விவரம்" : "VALUE"}</th>
              <th>{language === "ta" ? "செலவு" : "EXPENSE"}</th>
              <th>{t.rupees}</th>
              <th>{t.billDescription}</th>
              <th>{t.rupees}</th>
              <th>{t.expenseDetails}</th>
              <th>{t.rupees}</th>
              <th>{t.paise}</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: printRowCount }, (_, index) => {
              const tripRow = printTripRows[index];
              const expenseRow = index % 2 === 0 ? printExpenseRows[index / 2] : undefined;
              const billRow = printBillRows[index];
              const amount = splitAmount(expenseRow?.amount);
              return (
                <tr
                  key={`print-row-${index}`}
                  className={`${expenseRow?.summary || printRtoRows[index]?.summary || billRow?.summary || tripRow?.summary ? "print-summary-row" : ""}${tripRow?.heading ? " print-section-heading-row" : ""}`}
                >
                  <td>{tripRow?.label}</td>
                  <td>{tripRow?.value}</td>
                  <td>{printRtoRows[index]?.label}</td>
                  <td>{printRtoRows[index]?.amount}</td>
                  <td>{billRow?.description}</td>
                  <td>{billRow?.amount}</td>
                  {index % 2 === 0 && (
                    <>
                      <td rowSpan={2} className={expenseRow?.summary ? "print-summary-row" : ""}>{expenseRow?.label}</td>
                      <td rowSpan={2} className={expenseRow?.summary ? "print-summary-row" : ""}>{amount.rupees}</td>
                      <td rowSpan={2} className={expenseRow?.summary ? "print-summary-row" : ""}>{amount.paise}</td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <section className={`print-back-sheet locale-${language}`} lang={language}>
        <header className="print-heading">
          {values.chassisNo && <span className="print-chassis-no">{chassisNumberField[language]}: {values.chassisNo}</span>}
          <h1>{t.title}</h1>
          <p>{values.routeFrom || "________________"} {t.printRoute} {values.routeTo || "________________"} {" - "}{values.routeDistance || "_____"} {t.kms}</p>
        </header>
        <div className="print-company">{t.company} <span>{language === "ta" ? "சக்தி" : "Sakthi"} - {t.phone} : 73388 95377 / {language === "ta" ? "சரவணன்" : "Saravanan"} - {t.phone} : 90428 04377</span></div>
        <TripSheetBackPage
          language={language}
          variant="print"
          advanceRows={backAdvanceRows}
          setAdvanceRows={setBackAdvanceRows}
          dieselRows={backDieselRows}
          setDieselRows={setBackDieselRows}
          totalRent={amountValue(values.totalRent)}
          baseTotalExpense={totalExpense}
          officeValues={backOfficeValues}
          setOfficeValues={setBackOfficeValues}
        />
      </section>
    </>
  );
}

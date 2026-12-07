// The shared tracking page: reads a generated shipment from the store's backend named in the link

const ID_PATTERN = /^[a-f0-9]{24}$/;
// A host with an optional port; nothing else may reach the request address
const API_PATTERN = /^[a-z0-9.-]+(:\d+)?$/i;
const LOCAL_PATTERN = /^(localhost|127\.0\.0\.1)(:\d+)?$/;

const SLATE = "bg-slate-100 text-slate-700 ring-slate-200";
const STATUSES = {
  PRE_TRANSIT: { text: "Hazırlanıyor", color: "bg-amber-50 text-amber-700 ring-amber-200" },
  TRANSIT: { text: "Yolda", color: "bg-blue-50 text-blue-700 ring-blue-200" },
  DELIVERED: { text: "Teslim Edildi", color: "bg-green-50 text-green-700 ring-green-200" },
  FAILURE: { text: "Teslim Edilemedi", color: "bg-red-50 text-red-700 ring-red-200" },
  RETURNED: { text: "İade Ediliyor", color: SLATE },
  CANCELED: { text: "İptal Edildi", color: SLATE },
};
const UNKNOWN_STATUS = { text: "Bilinmiyor", color: SLATE };

// The steps the admin sets: their description and the progress step they reach (null: none)
const SUB_STATUSES = {
  information_received: { text: "Gönderi bilgileri alındı", step: 0 },
  package_accepted: { text: "Paket kargo firması tarafından kabul edildi", step: 1 },
  package_departed: { text: "Paket tesisten ayrıldı", step: 2 },
  out_for_delivery: { text: "Dağıtıma çıktı", step: 3 },
  delivered: { text: "Paket alıcıya teslim edildi", step: 4 },
  package_undeliverable: { text: "Paket teslim edilemedi", step: null },
  return_to_sender: { text: "Göndericiye iade ediliyor", step: null },
  package_canceled: { text: "Gönderi iptal edildi", step: null },
};
// The bar runs halfway to the next step, the whole track once delivered
const BAR_WIDTHS = ["10%", "30%", "50%", "70%", "80%"];

// Shown when the page opens without a link
const PREVIEW_ORDER = {
  shippingAddress: {
    name: "D******",
    surname: "B****** G***",
    country: "Türkiye",
    city: "Antalya",
    district: "Muratpaşa",
    address: "K****** M********** S****** 3** N* 1* D****** *",
    zipCode: "07000",
  },
  shipment: {
    offerProviderCode: "SURAT_STANDART",
    trackingStatusCode: "PRE_TRANSIT",
    trackingSubStatusCode: "information_received",
    trackingStatusUpdate: "2026-06-14T16:16:00+03:00",
  },
};

const setText = (id, text) => {
  document.getElementById(id).textContent = text;
};

const formatDate = (value, options) => {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("tr-TR", options).format(date);
};

const showProgress = (step) => {
  document.getElementById("progress-bar").style.width = step === null ? "0" : BAR_WIDTHS[step];

  document.querySelectorAll("#progress-steps li").forEach((item, index) => {
    const reached = step !== null && index <= step;
    const [circle, label] = item.children;
    circle.classList.toggle("bg-amber-500", reached);
    circle.classList.toggle("bg-slate-200", !reached);
    label.classList.toggle("text-amber-700", reached);
    label.classList.toggle("text-slate-600", !reached);
  });
};

const showOrder = (order) => {
  const { shippingAddress: address, shipment } = order;
  const status = STATUSES[shipment.trackingStatusCode] ?? UNKNOWN_STATUS;
  const subStatus = SUB_STATUSES[shipment.trackingSubStatusCode];
  const carrier = shipment.offerProviderCode || "-";
  const place = [address.address, address.district, address.city, address.country, address.zipCode];

  setText("provider-code", carrier);
  document.getElementById("provider-logo").alt = `${carrier} logosu`;

  const badge = document.getElementById("status-badge");
  badge.textContent = status.text;
  badge.classList.add(...status.color.split(" "));

  setText("recipient-name", `${address.name} ${address.surname}`);
  setText("recipient-address", place.filter(Boolean).join(", "));
  setText("carrier", carrier);
  setText("last-updated", formatDate(shipment.trackingStatusUpdate, { dateStyle: "long", timeStyle: "short" }));

  showProgress(subStatus ? subStatus.step : null);

  setText("row-date", formatDate(shipment.trackingStatusUpdate, { dateStyle: "full", timeStyle: "short" }));
  setText("row-status", status.text);
  setText("row-description", subStatus ? subStatus.text : "-");

  document.getElementById("loading").hidden = true;
  document.getElementById("content").hidden = false;
};

const showError = () => {
  document.getElementById("tracking").hidden = true;
  document.getElementById("error").hidden = false;
};

const getOrder = async (api, id) => {
  const protocol = LOCAL_PATTERN.test(api) ? "http" : "https";
  const response = await fetch(`${protocol}://${api}/api/public/order/${id}`, { cache: "no-store" });
  if (!response.ok) throw new Error("Order is not found");

  const result = await response.json();
  if (!result.success?.data) throw new Error("Order is not found");

  return result.success.data;
};

const start = async () => {
  const params = new URLSearchParams(window.location.search);
  const api = params.get("api");
  const id = params.get("id");

  if (!api && !id) return showOrder(PREVIEW_ORDER);
  if (!API_PATTERN.test(api ?? "") || !ID_PATTERN.test(id ?? "")) return showError();

  try {
    showOrder(await getOrder(api, id));
  } catch {
    showError();
  }
};

start();

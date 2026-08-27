"use strict";

/* =========================================================
   ORANGE STORE POS
   نظام كاشير وإدارة محل
   ========================================================= */

const KEY = "orange_store_pos_v2";

const defaults = {
  settings: {
    storeName: "ORANGE STORE",
    phone: "01005859161",
    address: "المحل الرئيسي",
    currency: "ج.م",
    logo: "",
    accent: "#ff7a00",
    invoiceFooter: "شكراً لتعاملكم معنا",
    adminPassword: "1234",
    tax: 0
  },

  products: [
    {
      id: 1,
      name: "iPhone 13",
      category: "هواتف",
      price: 18500,
      stock: 5
    },
    {
      id: 2,
      name: "Samsung A55",
      category: "هواتف",
      price: 14500,
      stock: 8
    },
    {
      id: 3,
      name: "شاحن سريع 25W",
      category: "إكسسوارات",
      price: 550,
      stock: 20
    },
    {
      id: 4,
      name: "كابل Type-C",
      category: "إكسسوارات",
      price: 180,
      stock: 30
    },
    {
      id: 5,
      name: "سماعة Bluetooth",
      category: "إكسسوارات",
      price: 850,
      stock: 12
    }
  ],

  customers: [],
  invoices: [],
  expenses: [],
  cart: []
};

/* =========================================================
   أدوات عامة
   ========================================================= */

const $ = selector => document.querySelector(selector);

const $$ = selector =>
  [...document.querySelectorAll(selector)];

let currentPage = "dashboard";

/* =========================================================
   نسخ البيانات الافتراضية
   ========================================================= */

function cloneDefaults() {
  return JSON.parse(JSON.stringify(defaults));
}

/* =========================================================
   دمج البيانات القديمة مع البيانات الجديدة
   ========================================================= */

function normalizeDB(data) {
  const base = cloneDefaults();

  if (!data || typeof data !== "object") {
    return base;
  }

  const result = {
    ...base,
    ...data,

    settings: {
      ...base.settings,
      ...(data.settings || {})
    },

    products: Array.isArray(data.products)
      ? data.products
      : [],

    customers: Array.isArray(data.customers)
      ? data.customers
      : [],

    invoices: Array.isArray(data.invoices)
      ? data.invoices
      : [],

    expenses: Array.isArray(data.expenses)
      ? data.expenses
      : [],

    cart: Array.isArray(data.cart)
      ? data.cart
      : []
  };

  /* إصلاح الفواتير القديمة التي تحتوي على undefined */
  result.invoices = result.invoices.map((invoice, index) => {

    const id =
      invoice.id ||
      Date.now() + index;

    const no =
      invoice.no &&
      invoice.no !== "undefined" &&
      invoice.no !== "null"
        ? String(invoice.no)
        : String(id).slice(-6);

    return {
      ...invoice,
      id,
      no,
      customer: invoice.customer || "عميل نقدي",
      phone: invoice.phone || "",
      items: Array.isArray(invoice.items)
        ? invoice.items
        : [],
      total: Number(invoice.total || 0),
      date: invoice.date || new Date().toISOString()
    };
  });

  return result;
}

/* =========================================================
   تحميل قاعدة البيانات
   ========================================================= */

function load() {

  try {

    const raw =
      localStorage.getItem(KEY);

    if (!raw) {
      return cloneDefaults();
    }

    return normalizeDB(
      JSON.parse(raw)
    );

  } catch (error) {

    console.error(
      "Database load error:",
      error
    );

    return cloneDefaults();
  }
}

/* =========================================================
   حفظ قاعدة البيانات
   ========================================================= */

function save() {

  try {

    localStorage.setItem(
      KEY,
      JSON.stringify(db)
    );

    return true;

  } catch (error) {

    console.error(
      "Database save error:",
      error
    );

    toast(
      "تعذر حفظ البيانات"
    );

    return false;
  }
}

/* =========================================================
   قاعدة البيانات الحالية
   ========================================================= */

let db = load();

/* =========================================================
   العملة
   ========================================================= */

function money(value) {

  const number =
    Number(value || 0);

  return `${number.toLocaleString("ar-EG")} ${db.settings.currency || "ج.م"}`;
}

/* =========================================================
   حماية HTML
   ========================================================= */

function esc(value = "") {

  return String(value).replace(
    /[&<>"']/g,
    char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char])
  );
}

/* =========================================================
   Toast
   ========================================================= */

function toast(message) {

  const element = $("#toast");

  if (!element) return;

  element.textContent =
    message;

  element.className =
    "show";

  setTimeout(() => {
    element.className = "";
  }, 2300);
}

/* =========================================================
   Modal
   ========================================================= */

function modal(title, body) {

  $("#modalTitle").textContent =
    title;

  $("#modalBody").innerHTML =
    body;

  $("#modal").classList.remove(
    "hidden"
  );
}

function closeModal() {

  $("#modal").classList.add(
    "hidden"
  );
}

$("#modalClose").onclick =
  closeModal;

$("#modal").onclick = event => {

  if (
    event.target.id === "modal"
  ) {
    closeModal();
  }
};

/* =========================================================
   التنقل
   ========================================================= */

function nav() {

  $$("#nav .nav-btn")
    .forEach(button => {

      button.onclick = () => {

        currentPage =
          button.dataset.page;

        render();
      };

    });
}

/* =========================================================
   التطبيق الرئيسي
   ========================================================= */

function render() {

  const titles = {

    dashboard: "الرئيسية",
    sales: "المبيعات والكاشير",
    products: "المنتجات والمخزون",
    customers: "العملاء",
    invoices: "الفواتير",
    expenses: "المصروفات",
    reports: "التقارير",
    settings: "الإعدادات"

  };

  $("#pageTitle").textContent =
    titles[currentPage] ||
    "الرئيسية";

  $$("#nav .nav-btn")
    .forEach(button => {

      button.classList.toggle(
        "active",
        button.dataset.page === currentPage
      );

    });

  const storeName =
    db.settings.storeName ||
    "ORANGE STORE";

  $("#brandName").textContent =
    storeName;

  $("#brandLogo").textContent =
    storeName
      .slice(0, 2)
      .toUpperCase();

  document.documentElement.style
    .setProperty(
      "--accent",
      db.settings.accent ||
      "#ff7a00"
    );

  document.documentElement.style
    .setProperty(
      "--accent2",
      db.settings.accent ||
      "#ffb000"
    );

  const pages = {

    dashboard,
    sales,
    products,
    customers,
    invoices,
    expenses,
    reports,
    settings

  };

  const page =
    pages[currentPage] ||
    dashboard;

  $("#content").innerHTML =
    page();

  bindPage();
}

/* =========================================================
   الرئيسية
   ========================================================= */

function dashboard() {

  const total =
    db.invoices.reduce(
      (sum, invoice) =>
        sum + Number(invoice.total || 0),
      0
    );

  const today =
    db.invoices
      .filter(invoice => {

        return new Date(
          invoice.date
        ).toDateString() ===
        new Date().toDateString();

      })
      .reduce(
        (sum, invoice) =>
          sum + Number(invoice.total || 0),
        0
      );

  const stock =
    db.products.reduce(
      (sum, product) =>
        sum + Number(product.stock || 0),
      0
    );

  return `

    <div class="grid cards">

      <div class="card stat">

        <div class="label">
          مبيعات اليوم
        </div>

        <div class="value accent">
          ${money(today)}
        </div>

      </div>

      <div class="card stat">

        <div class="label">
          إجمالي المبيعات
        </div>

        <div class="value">
          ${money(total)}
        </div>

      </div>

      <div class="card stat">

        <div class="label">
          الفواتير
        </div>

        <div class="value">
          ${db.invoices.length}
        </div>

      </div>

      <div class="card stat">

        <div class="label">
          كمية المخزون
        </div>

        <div class="value">
          ${stock}
        </div>

      </div>

    </div>

    <div
      class="panel"
      style="margin-top:16px"
    >

      <div class="section-head">

        <h2>
          اختصارات سريعة
        </h2>

      </div>

      <div class="quick">

        <button
          class="btn primary"
          data-go="sales"
        >
          ＋ فاتورة جديدة
        </button>

        <button
          class="btn"
          data-go="products"
        >
          📦 إضافة منتج
        </button>

        <button
          class="btn"
          data-go="customers"
        >
          👤 إضافة عميل
        </button>

        <button
          class="btn"
          data-go="invoices"
        >
          🧾 الفواتير
        </button>

      </div>

    </div>

    <div
      class="panel"
      style="margin-top:16px"
    >

      <div class="section-head">

        <h2>
          آخر الفواتير
        </h2>

        <button
          class="btn"
          data-go="invoices"
        >
          عرض الكل
        </button>

      </div>

      ${invoiceTable(
        db.invoices
          .slice()
          .reverse()
          .slice(0, 6)
      )}

    </div>
  `;
}

/* =========================================================
   المبيعات
   ========================================================= */

function sales() {

  return `

    <div class="split">

      <div class="panel">

        <div class="section-head">

          <h2>
            اختيار المنتجات
          </h2>

          <input
            id="productSearch"
            class="input search"
            placeholder="بحث عن منتج"
          >

        </div>

        <div
          id="saleProducts"
          class="product-grid"
        >
          ${productCards(db.products)}
        </div>

      </div>

      <div class="panel">

        <div class="section-head">

          <h2>
            الفاتورة الحالية
          </h2>

          <button
            class="btn danger"
            id="clearCart"
          >
            مسح
          </button>

        </div>

        <div class="form-grid">

          <div class="field">

            <label>
              اسم العميل
            </label>

            <input
              id="saleCustomer"
              class="input"
              placeholder="عميل نقدي"
            >

          </div>

          <div class="field">

            <label>
              رقم الهاتف
            </label>

            <input
              id="salePhone"
              class="input"
            >

          </div>

        </div>

        <div
          id="cart"
          style="margin-top:14px"
        >
          ${cartHtml()}
        </div>

        <div
          class="section-head"
          style="margin-top:15px"
        >

          <b>
            الإجمالي
          </b>

          <span
            id="saleTotal"
            class="total accent"
          >
            ${money(cartTotal())}
          </span>

        </div>

        <button
          class="btn primary"
          id="saveInvoice"
          style="width:100%"
        >
          حفظ الفاتورة وإصدارها
        </button>

      </div>

    </div>
  `;
}

/* =========================================================
   بطاقات المنتجات
   ========================================================= */

function productCards(products) {

  return products.map(product => `

    <div class="product">

      <b>
        ${esc(product.name)}
      </b>

      <small class="muted">
        ${esc(product.category)}
        • مخزون ${Number(product.stock || 0)}
      </small>

      <div
        style="
          display:flex;
          justify-content:space-between;
          align-items:center;
          margin-top:12px
        "
      >

        <span class="price">
          ${money(product.price)}
        </span>

        <button
          class="btn primary add"
          data-id="${product.id}"
        >
          إضافة
        </button>

      </div>

    </div>

  `).join("") ||

  `<div class="empty">
    لا توجد منتجات
  </div>`;
}

/* =========================================================
   إجمالي السلة
   ========================================================= */

function cartTotal() {

  return db.cart.reduce(
    (sum, item) =>
      sum +
      Number(item.price || 0) *
      Number(item.qty || 0),
    0
  );
}

/* =========================================================
   HTML السلة
   ========================================================= */

function cartHtml() {

  if (!db.cart.length) {

    return `
      <div class="empty">
        السلة فارغة — اختر منتجاً
      </div>
    `;
  }

  return db.cart.map(
    (item, index) => `

      <div class="cart-row">

        <div>

          <b>
            ${esc(item.name)}
          </b>

          <small class="muted">
            ${money(item.price)}
          </small>

        </div>

        <div class="actions">

          <button
            class="btn qty"
            data-i="${index}"
            data-d="-1"
          >
            −
          </button>

          <span>
            ${item.qty}
          </span>

          <button
            class="btn qty"
            data-i="${index}"
            data-d="1"
          >
            ＋
          </button>

          <button
            class="btn danger delcart"
            data-i="${index}"
          >
            ×
          </button>

        </div>

      </div>

    `
  ).join("");
}

/* =========================================================
   المنتجات
   ========================================================= */

function products() {

  return `

    <div class="panel">

      <div class="section-head">

        <h2>
          المنتجات والمخزون
        </h2>

        <div class="toolbar">

          <input
            id="prodSearch"
            class="input search"
            placeholder="بحث"
          >

          <button
            class="btn danger"
            id="resetProducts"
          >
            تصفير المنتجات
          </button>

          <button
            class="btn primary"
            id="addProduct"
          >
            ＋ منتج جديد
          </button>

        </div>

      </div>

      ${productTable(db.products)}

    </div>
  `;
}

/* =========================================================
   جدول المنتجات
   ========================================================= */

function productTable(list) {

  return `

    <div class="table-wrap">

      <table>

        <thead>

          <tr>

            <th>
              المنتج
            </th>

            <th>
              القسم
            </th>

            <th>
              السعر
            </th>

            <th>
              المخزون
            </th>

            <th>
              إجراءات
            </th>

          </tr>

        </thead>

        <tbody>

          ${
            list.map(product => `

              <tr>

                <td>
                  ${esc(product.name)}
                </td>

                <td>
                  ${esc(product.category)}
                </td>

                <td>
                  ${money(product.price)}
                </td>

                <td>

                  <span
                    class="badge ${
                      Number(product.stock) <= 2
                        ? "warn"
                        : "ok"
                    }"
                  >
                    ${Number(product.stock || 0)}
                  </span>

                </td>

                <td class="actions">

                  <button
                    class="btn editProduct"
                    data-id="${product.id}"
                  >
                    تعديل
                  </button>

                  <button
                    class="btn danger delProduct"
                    data-id="${product.id}"
                  >
                    حذف
                  </button>

                </td>

              </tr>

            `).join("")
          }

        </tbody>

      </table>

    </div>
  `;
}

/* =========================================================
   العملاء
   ========================================================= */

function customers() {

  return `

    <div class="panel">

      <div class="section-head">

        <h2>
          العملاء
        </h2>

        <div class="actions">

          <button
            class="btn danger"
            id="resetCustomers"
          >
            تصفير العملاء
          </button>

          <button
            class="btn primary"
            id="addCustomer"
          >
            ＋ عميل جديد
          </button>

        </div>

      </div>

      <div class="table-wrap">

        <table>

          <thead>

            <tr>

              <th>
                الاسم
              </th>

              <th>
                الهاتف
              </th>

              <th>
                عدد الفواتير
              </th>

              <th>
                إجراءات
              </th>

            </tr>

          </thead>

          <tbody>

            ${
              db.customers.map(customer => `

                <tr>

                  <td>
                    ${esc(customer.name)}
                  </td>

                  <td>
                    ${esc(customer.phone)}
                  </td>

                  <td>
                    ${
                      db.invoices.filter(
                        invoice =>
                          invoice.customer ===
                          customer.name
                      ).length
                    }
                  </td>

                  <td>

                    <button
                      class="btn editCustomer"
                      data-id="${customer.id}"
                    >
                      تعديل
                    </button>

                  </td>

                </tr>

              `).join("") ||

              `
                <tr>
                  <td
                    colspan="4"
                    class="empty"
                  >
                    لا يوجد عملاء
                  </td>
                </tr>
              `
            }

          </tbody>

        </table>

      </div>

    </div>
  `;
}

/* =========================================================
   الفواتير
   ========================================================= */

function invoices() {

  return `

    <div class="panel">

      <div class="section-head">

        <h2>
          الفواتير المحفوظة
        </h2>

        <div class="actions">

          <button
            class="btn danger"
            id="resetInvoices"
          >
            تصفير الفواتير
          </button>

          <input
            id="invSearch"
            class="input search"
            placeholder="ابحث باسم العميل أو رقم الفاتورة"
          >

        </div>

      </div>

      ${invoiceTable(
        db.invoices
          .slice()
          .reverse()
      )}

    </div>
  `;
}

/* =========================================================
   جدول الفواتير
   ========================================================= */

function invoiceTable(list) {

  return `

    <div class="table-wrap">

      <table>

        <thead>

          <tr>

            <th>
              رقم الفاتورة
            </th>

            <th>
              العميل
            </th>

            <th>
              التاريخ
            </th>

            <th>
              الإجمالي
            </th>

            <th>
              إجراءات
            </th>

          </tr>

        </thead>

        <tbody>

          ${
            list.map(invoice => {

              const invoiceNo =
                invoice.no &&
                invoice.no !== "undefined"
                  ? invoice.no
                  : String(
                      invoice.id ||
                      Date.now()
                    ).slice(-6);

              if (
                invoice.no !==
                invoiceNo
              ) {
                invoice.no =
                  invoiceNo;
              }

              return `

                <tr>

                  <td>
                    #${esc(invoiceNo)}
                  </td>

                  <td>
                    ${esc(
                      invoice.customer ||
                      "عميل نقدي"
                    )}
                  </td>

                  <td>
                    ${
                      invoice.date
                        ? new Date(
                            invoice.date
                          ).toLocaleString(
                            "ar-EG"
                          )
                        : "-"
                    }
                  </td>

                  <td>
                    ${money(invoice.total)}
                  </td>

                  <td class="actions">

                    <button
                      class="btn viewInvoice"
                      data-id="${invoice.id}"
                    >
                      عرض
                    </button>

                    <button
                      class="btn primary printInvoice"
                      data-id="${invoice.id}"
                    >
                      طباعة
                    </button>

                    <button
                      class="btn pdfInvoice"
                      data-id="${invoice.id}"
                    >
                      PDF
                    </button>

                    <button
                      class="btn imageInvoice"
                      data-id="${invoice.id}"
                    >
                      صورة
                    </button>

                  </td>

                </tr>

              `;
            }).join("")
          }

          ${
            list.length
              ? ""
              : `
                <tr>
                  <td
                    colspan="5"
                    class="empty"
                  >
                    لا توجد فواتير
                  </td>
                </tr>
              `
          }

        </tbody>

      </table>

    </div>
  `;
}

/* =========================================================
   المصروفات
   ========================================================= */

function expenses() {

  return `

    <div class="panel">

      <div class="section-head">

        <h2>
          المصروفات
        </h2>

        <div class="actions">

          <button
            class="btn danger"
            id="resetExpenses"
          >
            تصفير المصروفات
          </button>

          <button
            class="btn primary"
            id="addExpense"
          >
            ＋ مصروف
          </button>

        </div>

      </div>

      ${
        db.expenses.length

          ? `

            <div class="table-wrap">

              <table>

                <thead>

                  <tr>

                    <th>
                      البيان
                    </th>

                    <th>
                      المبلغ
                    </th>

                    <th>
                      التاريخ
                    </th>

                  </tr>

                </thead>

                <tbody>

                  ${
                    db.expenses
                      .slice()
                      .reverse()
                      .map(expense => `

                        <tr>

                          <td>
                            ${esc(expense.note)}
                          </td>

                          <td>
                            ${money(expense.amount)}
                          </td>

                          <td>
                            ${new Date(
                              expense.date
                            ).toLocaleString(
                              "ar-EG"
                            )}
                          </td>

                        </tr>

                      `).join("")
                  }

                </tbody>

              </table>

            </div>

          `

          : `
            <div class="empty">
              لا توجد مصروفات
            </div>
          `
      }

    </div>
  `;
}

/* =========================================================
   التقارير
   ========================================================= */

function reports() {

  const sales =
    db.invoices.reduce(
      (sum, invoice) =>
        sum +
        Number(invoice.total || 0),
      0
    );

  const expensesTotal =
    db.expenses.reduce(
      (sum, expense) =>
        sum +
        Number(expense.amount || 0),
      0
    );

  return `

    <div class="grid cards">

      <div class="card stat">

        <div class="label">
          إجمالي المبيعات
        </div>

        <div class="value accent">
          ${money(sales)}
        </div>

      </div>

      <div class="card stat">

        <div class="label">
          المصروفات
        </div>

        <div class="value danger">
          ${money(expensesTotal)}
        </div>

      </div>

      <div class="card stat">

        <div class="label">
          صافي تقريبي
        </div>

        <div class="value ok">
          ${money(
            sales -
            expensesTotal
          )}
        </div>

      </div>

      <div class="card stat">

        <div class="label">
          عدد العملاء
        </div>

        <div class="value">
          ${db.customers.length}
        </div>

      </div>

    </div>

    <div
      class="panel"
      style="margin-top:16px"
    >

      <div class="section-head">

        <h2>
          ملخص الأقسام
        </h2>

      </div>

      ${categoryReport()}

    </div>
  `;
}

/* =========================================================
   تقرير الأقسام
   ========================================================= */

function categoryReport() {

  const categories = {};

  db.products.forEach(
    product => {

      const category =
        product.category ||
        "عام";

      categories[category] =
        (
          categories[category] ||
          0
        ) +
        Number(
          product.stock || 0
        );

    }
  );

  return `

    <div class="table-wrap">

      <table>

        <thead>

          <tr>

            <th>
              القسم
            </th>

            <th>
              الكمية بالمخزون
            </th>

          </tr>

        </thead>

        <tbody>

          ${
            Object.entries(
              categories
            ).map(
              ([category, stock]) => `

                <tr>

                  <td>
                    ${esc(category)}
                  </td>

                  <td>
                    ${stock}
                  </td>

                </tr>

              `
            ).join("")
          }

        </tbody>

      </table>

    </div>
  `;
}

/* =========================================================
   الإعدادات
   ========================================================= */

function settings() {

  return `

    <div class="grid settings-grid">

      <div class="panel setting-card">

        <h3>
          بيانات المحل
        </h3>

        <p class="muted">
          الاسم، الهاتف، العنوان وشعار الفاتورة.
        </p>

        <button
          class="btn primary"
          id="storeSettings"
        >
          فتح
        </button>

      </div>

      <div class="panel setting-card">

        <h3>
          الفاتورة والطباعة
        </h3>

        <p class="muted">
          العملة، تذييل الفاتورة والضريبة.
        </p>

        <button
          class="btn primary"
          id="invoiceSettings"
        >
          فتح
        </button>

      </div>

      <div class="panel setting-card">

        <h3>
          شكل التطبيق
        </h3>

        <p class="muted">
          اللون الرئيسي وواجهة النظام.
        </p>

        <button
          class="btn primary"
          id="themeSettings"
        >
          فتح
        </button>

      </div>

      <div class="panel setting-card danger-zone">

        <h3>
          الأمان
        </h3>

        <p class="muted">
          كلمة مرور المدير.
        </p>

        <button
          class="btn primary"
          id="securitySettings"
        >
          فتح
        </button>

      </div>

      <div class="panel setting-card">

        <h3>
          البيانات
        </h3>

        <p class="muted">
          نسخة احتياطية أو استرجاع البيانات.
        </p>

        <button
          class="btn"
          id="dataSettings"
        >
          فتح
        </button>

      </div>

    </div>
  `;
}

/* =========================================================
   حماية العمليات الحساسة
   ========================================================= */

function secure(callback) {

  const password =
    prompt(
      "هذه عملية محمية.\nأدخل كلمة مرور المدير:"
    );

  if (
    password ===
    String(
      db.settings.adminPassword ||
      "1234"
    )
  ) {

    callback();

  } else {

    toast(
      "كلمة المرور غير صحيحة"
    );
  }
}

/* =========================================================
   تصفير قسم
   ========================================================= */

function resetSection(
  key,
  label
) {

  secure(() => {

    const confirmed =
      confirm(
        `سيتم حذف كل بيانات قسم ${label} فقط.\n\nهل تريد المتابعة؟`
      );

    if (!confirmed) {
      return;
    }

    db[key] = [];

    save();

    render();

    toast(
      `تم تصفير قسم ${label}`
    );
  });
}

/* =========================================================
   ربط الصفحة
   ========================================================= */

function bindPage() {

  if ($("#resetProducts")) {

    $("#resetProducts").onclick =
      () =>
        resetSection(
          "products",
          "المنتجات"
        );

  }

  if ($("#resetCustomers")) {

    $("#resetCustomers").onclick =
      () =>
        resetSection(
          "customers",
          "العملاء"
        );

  }

  if ($("#resetInvoices")) {

    $("#resetInvoices").onclick =
      () =>
        resetSection(
          "invoices",
          "الفواتير"
        );

  }

  if ($("#resetExpenses")) {

    $("#resetExpenses").onclick =
      () =>
        resetSection(
          "expenses",
          "المصروفات"
        );

  }

  $$("[data-go]")
    .forEach(button => {

      button.onclick = () => {

        currentPage =
          button.dataset.go;

        render();

      };

    });

  if (
    currentPage === "sales"
  ) {
    bindSales();
  }

  if (
    currentPage === "products"
  ) {
    bindProducts();
  }

  if (
    currentPage === "customers"
  ) {
    bindCustomers();
  }

  if (
    currentPage === "invoices"
  ) {
    bindInvoices();
  }

  if (
    currentPage === "expenses"
  ) {
    bindExpenses();
  }

  if (
    currentPage === "settings"
  ) {
    bindSettings();
  }
}

/* =========================================================
   ربط المبيعات
   ========================================================= */

function bindSales() {

  $$("#saleProducts .add")
    .forEach(button => {

      button.onclick = () => {

        const product =
          db.products.find(
            item =>
              String(item.id) ===
              String(
                button.dataset.id
              )
          );

        if (!product) {
          return toast(
            "المنتج غير موجود"
          );
        }

        if (
          Number(product.stock) <= 0
        ) {

          return toast(
            "المنتج غير متوفر"
          );

        }

        const item =
          db.cart.find(
            cartItem =>
              cartItem.id ===
              product.id
          );

        if (item) {

          if (
            item.qty >=
            product.stock
          ) {

            return toast(
              "لا يوجد مخزون كافٍ"
            );

          }

          item.qty++;

        } else {

          db.cart.push({
            ...product,
            qty: 1
          });

        }

        save();

        render();

      };

    });

  if ($("#clearCart")) {

    $("#clearCart").onclick =
      () => {

        if (!db.cart.length) {
          return;
        }

        db.cart = [];

        save();

        render();

      };

  }

  if ($("#productSearch")) {

    $("#productSearch").oninput =
      event => {

        const query =
          event.target.value
            .trim()
            .toLowerCase();

        const filtered =
          db.products.filter(
            product =>
              (
                product.name +
                " " +
                product.category
              )
                .toLowerCase()
                .includes(query)
          );

        const container =
          $("#saleProducts");

        if (!container) {
          return;
        }

        container.innerHTML =
          productCards(
            filtered
          );

        bindSales();

      };

  }

  $$("#cart .qty")
    .forEach(button => {

      button.onclick = () => {

        const index =
          Number(
            button.dataset.i
          );

        const difference =
          Number(
            button.dataset.d
          );

        const item =
          db.cart[index];

        if (!item) {
          return;
        }

        const product =
          db.products.find(
            p =>
              p.id === item.id
          );

        item.qty +=
          difference;

        if (
          product &&
          item.qty >
          product.stock
        ) {

          item.qty =
            product.stock;

          toast(
            "لا يوجد مخزون كافٍ"
          );

        }

        if (
          item.qty <= 0
        ) {

          db.cart.splice(
            index,
            1
          );

        }

        save();

        render();

      };

    });

  $$("#cart .delcart")
    .forEach(button => {

      button.onclick = () => {

        const index =
          Number(
            button.dataset.i
          );

        db.cart.splice(
          index,
          1
        );

        save();

        render();

      };

    });

  if ($("#saveInvoice")) {

    $("#saveInvoice").onclick =
      saveInvoice;

  }
}

/* =========================================================
   حفظ فاتورة
   ========================================================= */

function saveInvoice() {

  if (!db.cart.length) {

    return toast(
      "أضف منتجات أولاً"
    );

  }

  const customer =
    $("#saleCustomer")
      .value
      .trim() ||
    "عميل نقدي";

  const phone =
    $("#salePhone")
      .value
      .trim();

  /* التأكد من المخزون */

  for (
    const cartItem of db.cart
  ) {

    const product =
      db.products.find(
        p =>
          p.id ===
          cartItem.id
      );

    if (!product) {

      return toast(
        `المنتج ${cartItem.name} غير موجود`
      );

    }

    if (
      Number(cartItem.qty) >
      Number(product.stock)
    ) {

      return toast(
        `المخزون غير كافٍ للمنتج: ${cartItem.name}`
      );

    }

  }

  const subtotal =
    cartTotal();

  const taxPercent =
    Number(
      db.settings.tax || 0
    );

  const taxAmount =
    subtotal *
    taxPercent /
    100;

  const total =
    subtotal +
    taxAmount;

  const now =
    Date.now();

  const invoice = {

    id: now,

    no:
      String(now)
        .slice(-6),

    date:
      new Date()
        .toISOString(),

    customer,

    phone,

    subtotal,

    tax:
      taxAmount,

    taxPercent,

    total,

    items:
      structuredClone(
        db.cart
      )

  };

  /* خصم المخزون */

  db.cart.forEach(
    cartItem => {

      const product =
        db.products.find(
          p =>
            p.id ===
            cartItem.id
        );

      if (product) {

        product.stock =
          Math.max(
            0,
            Number(
              product.stock
            ) -
            Number(
              cartItem.qty
            )
          );

      }

    }
  );

  db.invoices.push(
    invoice
  );

  /* إنشاء العميل تلقائيًا */

  if (
    customer !==
    "عميل نقدي"
  ) {

    const existing =
      db.customers.find(
        c =>
          c.name ===
          customer
      );

    if (!existing) {

      db.customers.push({
        id:
          Date.now() + 1,
        name:
          customer,
        phone
      });

    }

  }

  db.cart = [];

  save();

  render();

  showInvoice(
    invoice
  );
}

/* =========================================================
   ربط المنتجات
   ========================================================= */

function bindProducts() {

  if ($("#addProduct")) {

    $("#addProduct").onclick =
      () =>
        productForm();

  }

  if ($("#prodSearch")) {

    $("#prodSearch").oninput =
      event => {

        const query =
          event.target.value
            .trim()
            .toLowerCase();

        const filtered =
          db.products.filter(
            product =>
              (
                product.name +
                " " +
                product.category
              )
                .toLowerCase()
                .includes(query)
          );

        const wrapper =
          $(".table-wrap");

        if (!wrapper) {
          return;
        }

        wrapper.outerHTML =
          productTable(
            filtered
          );

        bindProducts();

      };

  }

  $$(".editProduct")
    .forEach(button => {

      button.onclick = () => {

        const product =
          db.products.find(
            p =>
              String(p.id) ===
              String(
                button.dataset.id
              )
          );

        if (product) {
          productForm(
            product
          );
        }

      };

    });

  $$(".delProduct")
    .forEach(button => {

      button.onclick = () => {

        secure(() => {

          const product =
            db.products.find(
              p =>
                String(p.id) ===
                String(
                  button.dataset.id
                )
            );

          if (!product) {
            return;
          }

          if (
            !confirm(
              `حذف المنتج "${product.name}"؟`
            )
          ) {
            return;
          }

          db.products =
            db.products.filter(
              p =>
                String(p.id) !==
                String(
                  button.dataset.id
                )
            );

          save();

          render();

          toast(
            "تم حذف المنتج"
          );

        });

      };

    });
}

/* =========================================================
   نموذج المنتج
   ========================================================= */

function productForm(
  product = {
    name: "",
    category: "",
    price: "",
    stock: ""
  }
) {

  modal(

    product.id
      ? "تعديل المنتج"
      : "منتج جديد",

    `

      <div class="form-grid">

        <div class="field">

          <label>
            اسم المنتج
          </label>

          <input
            id="fName"
            class="input"
            value="${esc(product.name)}"
          >

        </div>

        <div class="field">

          <label>
            القسم
          </label>

          <input
            id="fCat"
            class="input"
            value="${esc(product.category)}"
          >

        </div>

        <div class="field">

          <label>
            السعر
          </label>

          <input
            id="fPrice"
            type="number"
            min="0"
            class="input"
            value="${Number(
              product.price || 0
            )}"
          >

        </div>

        <div class="field">

          <label>
            المخزون
          </label>

          <input
            id="fStock"
            type="number"
            min="0"
            class="input"
            value="${Number(
              product.stock || 0
            )}"
          >

        </div>

      </div>

      <button
        class="btn primary"
        id="saveProduct"
        style="
          width:100%;
          margin-top:15px
        "
      >
        حفظ
      </button>

    `
  );

  $("#saveProduct").onclick =
    () => {

      const name =
        $("#fName")
          .value
          .trim();

      const category =
        $("#fCat")
          .value
          .trim() ||
        "عام";

      const price =
        Number(
          $("#fPrice")
            .value
        );

      const stock =
        Number(
          $("#fStock")
            .value
        );

      if (!name) {

        return toast(
          "اكتب اسم المنتج"
        );

      }

      if (
        price < 0 ||
        stock < 0
      ) {

        return toast(
          "القيم غير صحيحة"
        );

      }

      const object = {

        id:
          product.id ||
          Date.now(),

        name,

        category,

        price,

        stock

      };

      if (product.id) {

        db.products =
          db.products.map(
            item =>
              item.id ===
              product.id
                ? object
                : item
          );

      } else {

        db.products.push(
          object
        );

      }

      save();

      closeModal();

      render();

      toast(
        "تم حفظ المنتج"
      );

    };
}

/* =========================================================
   العملاء
   ========================================================= */

function bindCustomers() {

  if ($("#addCustomer")) {

    $("#addCustomer").onclick =
      () =>
        customerForm();

  }

  $$(".editCustomer")
    .forEach(button => {

      button.onclick = () => {

        const customer =
          db.customers.find(
            c =>
              String(c.id) ===
              String(
                button.dataset.id
              )
          );

        if (customer) {
          customerForm(
            customer
          );
        }

      };

    });
}

/* =========================================================
   نموذج العميل
   ========================================================= */

function customerForm(
  customer = {
    name: "",
    phone: ""
  }
) {

  modal(

    customer.id
      ? "تعديل العميل"
      : "عميل جديد",

    `

      <div class="form-grid">

        <div class="field">

          <label>
            اسم العميل
          </label>

          <input
            id="cName"
            class="input"
            value="${esc(
              customer.name
            )}"
          >

        </div>

        <div class="field">

          <label>
            الهاتف
          </label>

          <input
            id="cPhone"
            class="input"
            value="${esc(
              customer.phone
            )}"
          >

        </div>

      </div>

      <button
        class="btn primary"
        id="saveCustomer"
        style="
          width:100%;
          margin-top:15px
        "
      >
        حفظ
      </button>

    `
  );

  $("#saveCustomer").onclick =
    () => {

      const name =
        $("#cName")
          .value
          .trim();

      const phone =
        $("#cPhone")
          .value
          .trim();

      if (!name) {

        return toast(
          "اكتب اسم العميل"
        );

      }

      const object = {

        id:
          customer.id ||
          Date.now(),

        name,

        phone

      };

      if (customer.id) {

        db.customers =
          db.customers.map(
            item =>
              item.id ===
              customer.id
                ? object
                : item
          );

      } else {

        db.customers.push(
          object
        );

      }

      save();

      closeModal();

      render();

      toast(
        "تم حفظ العميل"
      );

    };
}

/* =========================================================
   ربط الفواتير
   ========================================================= */

function bindInvoices() {

  if ($("#invSearch")) {

    $("#invSearch").oninput =
      event => {

        const query =
          event.target.value
            .trim()
            .toLowerCase();

        const filtered =
          db.invoices
            .slice()
            .reverse()
            .filter(invoice => {

              return (

                String(
                  invoice.no || ""
                ) +

                " " +

                String(
                  invoice.customer || ""
                ) +

                " " +

                String(
                  invoice.phone || ""
                )

              )
                .toLowerCase()
                .includes(query);

            });

        const wrapper =
          $(".table-wrap");

        if (!wrapper) {
          return;
        }

        wrapper.outerHTML =
          invoiceTable(
            filtered
          );

        bindInvoices();

      };

  }

  $$(".viewInvoice")
    .forEach(button => {

      button.onclick = () => {

        const invoice =
          getInvoiceById(
            button.dataset.id
          );

        if (invoice) {
          showInvoice(
            invoice
          );
        }

      };

    });

  $$(".printInvoice")
    .forEach(button => {

      button.onclick = () => {

        const invoice =
          getInvoiceById(
            button.dataset.id
          );

        if (invoice) {
          printInvoice(
            invoice
          );
        }

      };

    });

  $$(".pdfInvoice")
    .forEach(button => {

      button.onclick = () => {

        const invoice =
          getInvoiceById(
            button.dataset.id
          );

        if (invoice) {
          saveInvoicePDF(
            invoice
          );
        }

      };

    });

  $$(".imageInvoice")
    .forEach(button => {

      button.onclick = () => {

        const invoice =
          getInvoiceById(
            button.dataset.id
          );

        if (invoice) {
          invoiceImage(
            invoice
          );
        }

      };

    });
}

/* =========================================================
   الحصول على فاتورة
   ========================================================= */

function getInvoiceById(id) {

  return db.invoices.find(
    invoice =>
      String(invoice.id) ===
      String(id)
  );
}

/* =========================================================
   HTML الفاتورة
   ========================================================= */

function invoiceMarkup(
  invoice
) {

  const number =
    invoice.no ||
    String(
      invoice.id
    ).slice(-6);

  const subtotal =
    Number(
      invoice.subtotal ??
      invoice.total ??
      0
    );

  const tax =
    Number(
      invoice.tax || 0
    );

  const total =
    Number(
      invoice.total || 0
    );

  return `

    <div
      class="invoice-paper"
      id="invoicePaper"
    >

      <div class="inv-head">

        ${
          db.settings.logo

            ? `
              <img
                src="${db.settings.logo}"
                style="
                  max-width:100px;
                  max-height:70px;
                  object-fit:contain
                "
              >
            `

            : ""
        }

        <h2>
          ${esc(
            db.settings.storeName
          )}
        </h2>

        <div>
          ${esc(
            db.settings.address
          )}
          •
          ${esc(
            db.settings.phone
          )}
        </div>

        <b>
          فاتورة بيع #${esc(
            number
          )}
        </b>

      </div>

      <p>

        <b>
          العميل:
        </b>

        ${esc(
          invoice.customer ||
          "عميل نقدي"
        )}

        ${
          invoice.phone
            ? ` • ${esc(
                invoice.phone
              )}`
            : ""
        }

        <br>

        <b>
          التاريخ:
        </b>

        ${
          invoice.date
            ? new Date(
                invoice.date
              ).toLocaleString(
                "ar-EG"
              )
            : "-"
        }

      </p>

      <table>

        <thead>

          <tr>

            <th>
              المنتج
            </th>

            <th>
              الكمية
            </th>

            <th>
              السعر
            </th>

            <th>
              الإجمالي
            </th>

          </tr>

        </thead>

        <tbody>

          ${
            (
              invoice.items ||
              []
            )
              .map(item => `

                <tr>

                  <td>
                    ${esc(
                      item.name
                    )}
                  </td>

                  <td>
                    ${Number(
                      item.qty || 0
                    )}
                  </td>

                  <td>
                    ${money(
                      item.price
                    )}
                  </td>

                  <td>
                    ${money(
                      Number(
                        item.price || 0
                      ) *
                      Number(
                        item.qty || 0
                      )
                    )}
                  </td>

                </tr>

              `)
              .join("")
          }

        </tbody>

      </table>

      ${
        tax > 0

          ? `

            <div
              style="
                margin-top:12px;
                text-align:left
              "
            >

              المجموع:
              ${money(subtotal)}

              <br>

              الضريبة:
              ${money(tax)}

            </div>

          `

          : ""
      }

      <div class="inv-total">

        الإجمالي:
        ${money(total)}

      </div>

      <p
        style="
          text-align:center;
          margin-top:30px
        "
      >
        ${esc(
          db.settings.invoiceFooter
        )}
      </p>

    </div>

  `;
}

/* =========================================================
   عرض الفاتورة
   ========================================================= */

function showInvoice(
  invoice
) {

  modal(

    "معاينة الفاتورة",

    `

      ${invoiceMarkup(
        invoice
      )}

      <div
        class="actions"
        style="
          margin-top:12px;
          justify-content:center
        "
      >

        <button
          class="btn primary"
          id="modalPrint"
        >
          طباعة
        </button>

        <button
          class="btn"
          id="modalImage"
        >
          حفظ كصورة
        </button>

        <button
          class="btn"
          id="modalPdf"
        >
          PDF
        </button>

      </div>

    `
  );

  $("#modalPrint").onclick =
    () =>
      printInvoice(
        invoice
      );

  $("#modalImage").onclick =
    () =>
      invoiceImage(
        invoice
      );

  $("#modalPdf").onclick =
    () =>
      saveInvoicePDF(
        invoice
      );
}

/* =========================================================
   طباعة الفاتورة
   ========================================================= */

async function printInvoice(
  invoice
) {

  if (!invoice) {

    return toast(
      "الفاتورة غير موجودة"
    );

  }

  const html =
    invoiceMarkup(
      invoice
    );

  /* Electron */

  if (
    window.electronAPI &&
    typeof
      window.electronAPI.printInvoice ===
      "function"
  ) {

    try {

      const result =
        await window.electronAPI
          .printInvoice(
            html
          );

      if (result === false) {

        toast(
          "تعذر فتح الطباعة"
        );

      } else {

        toast(
          "تم إرسال الفاتورة للطباعة"
        );

      }

      return;

    } catch (error) {

      console.error(
        error
      );

      toast(
        "حدث خطأ أثناء الطباعة"
      );

      return;
    }
  }

  /* المتصفح */

  const printWindow =
    window.open(
      "",
      "_blank",
      "width=800,height=900"
    );

  if (!printWindow) {

    return toast(
      "اسمح بالنوافذ المنبثقة"
    );

  }

  printWindow.document.write(`

    <!doctype html>

    <html
      lang="ar"
      dir="rtl"
    >

    <head>

      <meta charset="UTF-8">

      <title>
        فاتورة #${esc(
          invoice.no
        )}
      </title>

      <style>

        body{
          font-family:
            Tahoma,
            Arial,
            sans-serif;

          padding:20px;

          background:#fff;

          color:#111;
        }

        *{
          box-sizing:border-box;
        }

        table{
          width:100%;
          border-collapse:collapse;
        }

        th,
        td{
          padding:10px;
          border-bottom:
            1px solid #ddd;
          text-align:right;
        }

        .invoice-paper{
          max-width:760px;
          margin:auto;
        }

        .inv-head{
          text-align:center;
          border-bottom:
            2px solid #111;
          padding-bottom:12px;
        }

      </style>

    </head>

    <body>

      ${html}

    </body>

    </html>

  `);

  printWindow.document.close();

  printWindow.focus();

  setTimeout(
    () => {
      printWindow.print();
    },
    300
  );
}

/* =========================================================
   PDF
   ========================================================= */

async function saveInvoicePDF(
  invoice
) {

  if (!invoice) {

    return toast(
      "الفاتورة غير موجودة"
    );

  }

  const html =
    invoiceMarkup(
      invoice
    );

  if (
    window.electronAPI &&
    typeof
      window.electronAPI.savePDF ===
      "function"
  ) {

    try {

      const result =
        await window.electronAPI
          .savePDF(
            html,
            `invoice-${invoice.no}.pdf`
          );

      if (
        result &&
        result.success
      ) {

        toast(
          "تم حفظ PDF بنجاح"
        );

      } else if (
        !result?.canceled
      ) {

        toast(
          "تعذر إنشاء PDF"
        );

      }

      return;

    } catch (error) {

      console.error(
        error
      );

      toast(
        "حدث خطأ أثناء إنشاء PDF"
      );

      return;
    }
  }

  toast(
    "PDF الحقيقي متاح في نسخة EXE"
  );
}

/* =========================================================
   حفظ الفاتورة كصورة
   ========================================================= */

async function invoiceImage(
  invoice
) {

  if (!invoice) {

    return toast(
      "الفاتورة غير موجودة"
    );

  }

  /*
    نحاول استخدام html2canvas
    إن كانت موجودة.
  */

  if (
    !window.html2canvas
  ) {

    const script =
      document.createElement(
        "script"
      );

    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";

    document.head.appendChild(
      script
    );

    try {

      await new Promise(
        (
          resolve,
          reject
        ) => {

          script.onload =
            resolve;

          script.onerror =
            reject;

        }
      );

    } catch {

      toast(
        "تعذر تحميل أداة حفظ الصورة"
      );

      return;
    }
  }

  if (
    !window.html2canvas
  ) {

    return toast(
      "أداة حفظ الصورة غير متوفرة"
    );

  }

  const container =
    document.createElement(
      "div"
    );

  container.innerHTML =
    invoiceMarkup(
      invoice
    );

  container.style.position =
    "fixed";

  container.style.left =
    "-10000px";

  container.style.top =
    "0";

  container.style.width =
    "760px";

  container.style.background =
    "#fff";

  document.body.appendChild(
    container
  );

  try {

    const paper =
      container.firstElementChild;

    const canvas =
      await window.html2canvas(
        paper,
        {
          scale: 2,
          backgroundColor:
            "#ffffff"
        }
      );

    const link =
      document.createElement(
        "a"
      );

    link.download =
      `invoice-${invoice.no}.png`;

    link.href =
      canvas.toDataURL(
        "image/png"
      );

    link.click();

    toast(
      "تم حفظ الفاتورة كصورة"
    );

  } catch (error) {

    console.error(
      error
    );

    toast(
      "تعذر حفظ الصورة"
    );

  } finally {

    container.remove();

  }
}

/* =========================================================
   المصروفات
   ========================================================= */

function bindExpenses() {

  if ($("#addExpense")) {

    $("#addExpense").onclick =
      () => {

        modal(

          "إضافة مصروف",

          `

            <div class="form-grid">

              <div class="field">

                <label>
                  البيان
                </label>

                <input
                  id="eNote"
                  class="input"
                >

              </div>

              <div class="field">

                <label>
                  المبلغ
                </label>

                <input
                  id="eAmount"
                  type="number"
                  min="0"
                  class="input"
                >

              </div>

            </div>

            <button
              class="btn primary"
              id="saveExpense"
              style="
                width:100%;
                margin-top:15px
              "
            >
              حفظ
            </button>

          `
        );

        $("#saveExpense").onclick =
          () => {

            const note =
              $("#eNote")
                .value
                .trim();

            const amount =
              Number(
                $("#eAmount")
                  .value
              );

            if (
              !note ||
              amount <= 0
            ) {

              return toast(
                "أدخل البيانات"
              );

            }

            db.expenses.push({

              id:
                Date.now(),

              note,

              amount,

              date:
                new Date()
                  .toISOString()

            });

            save();

            closeModal();

            render();

            toast(
              "تم حفظ المصروف"
            );

          };

      };

  }
}

/* =========================================================
   الإعدادات
   ========================================================= */

function bindSettings() {

  if ($("#storeSettings")) {

    $("#storeSettings").onclick =
      () =>
        secure(
          () =>
            storeForm()
        );

  }

  if ($("#invoiceSettings")) {

    $("#invoiceSettings").onclick =
      () =>
        secure(
          () =>
            invoiceForm()
        );

  }

  if ($("#themeSettings")) {

    $("#themeSettings").onclick =
      () =>
        secure(
          () =>
            themeForm()
        );

  }

  if ($("#securitySettings")) {

    $("#securitySettings").onclick =
      () =>
        secure(
          () =>
            securityForm()
        );

  }

  if ($("#dataSettings")) {

    $("#dataSettings").onclick =
      dataForm;

  }
}

/* =========================================================
   بيانات المحل
   ========================================================= */

function storeForm() {

  modal(

    "بيانات المحل",

    `

      <div class="form-grid">

        <div class="field">

          <label>
            اسم المحل
          </label>

          <input
            id="sName"
            class="input"
            value="${esc(
              db.settings.storeName
            )}"
          >

        </div>

        <div class="field">

          <label>
            رقم الهاتف
          </label>

          <input
            id="sPhone"
            class="input"
            value="${esc(
              db.settings.phone
            )}"
          >

        </div>

        <div class="field full">

          <label>
            العنوان
          </label>

          <input
            id="sAddress"
            class="input"
            value="${esc(
              db.settings.address
            )}"
          >

        </div>

        <div class="field full">

          <label>
            شعار المحل
          </label>

          <input
            id="sLogo"
            type="file"
            class="input"
            accept="image/*"
          >

          <small class="muted">
            الشعار سيظهر في الفاتورة.
          </small>

        </div>

      </div>

      <button
        class="btn primary"
        id="saveStore"
        style="
          width:100%;
          margin-top:15px
        "
      >
        حفظ
      </button>

    `
  );

  $("#saveStore").onclick =
    () => {

      db.settings.storeName =
        $("#sName")
          .value
          .trim() ||
        "ORANGE STORE";

      db.settings.phone =
        $("#sPhone")
          .value;

      db.settings.address =
        $("#sAddress")
          .value;

      const file =
        $("#sLogo")
          .files[0];

      if (file) {

        const reader =
          new FileReader();

        reader.onload =
          () => {

            db.settings.logo =
              reader.result;

            save();

            closeModal();

            render();

            toast(
              "تم حفظ بيانات المحل"
            );

          };

        reader.readAsDataURL(
          file
        );

      } else {

        save();

        closeModal();

        render();

        toast(
          "تم حفظ بيانات المحل"
        );

      }

    };
}

/* =========================================================
   إعدادات الفاتورة
   ========================================================= */

function invoiceForm() {

  modal(

    "إعدادات الفاتورة",

    `

      <div class="form-grid">

        <div class="field">

          <label>
            العملة
          </label>

          <input
            id="iCurrency"
            class="input"
            value="${esc(
              db.settings.currency
            )}"
          >

        </div>

        <div class="field">

          <label>
            الضريبة %
          </label>

          <input
            id="iTax"
            type="number"
            min="0"
            class="input"
            value="${Number(
              db.settings.tax ||
              0
            )}"
          >

        </div>

        <div class="field full">

          <label>
            رسالة أسفل الفاتورة
          </label>

          <input
            id="iFooter"
            class="input"
            value="${esc(
              db.settings.invoiceFooter
            )}"
          >

        </div>

      </div>

      <button
        class="btn primary"
        id="saveInvSet"
        style="
          width:100%;
          margin-top:15px
        "
      >
        حفظ
      </button>

    `
  );

  $("#saveInvSet").onclick =
    () => {

      db.settings.currency =
        $("#iCurrency")
          .value
          .trim() ||
        "ج.م";

      db.settings.tax =
        Number(
          $("#iTax")
            .value
        ) || 0;

      db.settings.invoiceFooter =
        $("#iFooter")
          .value;

      save();

      closeModal();

      render();

      toast(
        "تم حفظ إعدادات الفاتورة"
      );

    };
}

/* =========================================================
   إعدادات الشكل
   ========================================================= */

function themeForm() {

  modal(

    "شكل التطبيق",

    `

      <div class="field">

        <label>
          اللون الرئيسي
        </label>

        <input
          id="themeColor"
          type="color"
          class="input"
          value="${db.settings.accent}"
        >

      </div>

      <div
        class="note"
        style="margin-top:12px"
      >
        اللون يتم حفظه ويظهر في النظام.
      </div>

      <button
        class="btn primary"
        id="saveTheme"
        style="
          width:100%;
          margin-top:15px
        "
      >
        حفظ
      </button>

    `
  );

  $("#saveTheme").onclick =
    () => {

      db.settings.accent =
        $("#themeColor")
          .value;

      save();

      closeModal();

      render();

      toast(
        "تم تغيير لون النظام"
      );

    };
}

/* =========================================================
   الأمان
   ========================================================= */

function securityForm() {

  modal(

    "الأمان",

    `

      <div class="field">

        <label>
          كلمة مرور المدير الجديدة
        </label>

        <input
          id="newPass"
          type="password"
          class="input"
          placeholder="4 أحرف أو أكثر"
        >

      </div>

      <button
        class="btn primary"
        id="savePass"
        style="
          width:100%;
          margin-top:15px
        "
      >
        تغيير كلمة المرور
      </button>

    `
  );

  $("#savePass").onclick =
    () => {

      const password =
        $("#newPass")
          .value;

      if (
        password.length < 4
      ) {

        return toast(
          "كلمة المرور قصيرة"
        );

      }

      db.settings.adminPassword =
        password;

      save();

      closeModal();

      toast(
        "تم تغيير كلمة المرور"
      );

    };
}

/* =========================================================
   إدارة البيانات
   ========================================================= */

function dataForm() {

  modal(

    "إدارة البيانات",

    `

      <div class="note">

        يمكنك أخذ نسخة كاملة من
        المنتجات والعملاء والفواتير
        والمصروفات والإعدادات.

      </div>

      <div
        class="actions"
        style="margin-top:15px"
      >

        <button
          class="btn primary"
          id="exportNow"
        >
          تصدير نسخة احتياطية
        </button>

        <button
          class="btn"
          id="importNow"
        >
          استرجاع نسخة
        </button>

        <button
          class="btn danger"
          id="factory"
        >
          ضبط المصنع
        </button>

      </div>

    `
  );

  $("#exportNow").onclick =
    backup;

  $("#importNow").onclick =
    () => {

      $("#restoreInput")
        .click();

      closeModal();

    };

  $("#factory").onclick =
    () => {

      secure(() => {

        if (
          !confirm(
            "سيتم حذف بيانات البرنامج الحالية.\nهل أنت متأكد؟"
          )
        ) {
          return;
        }

        localStorage.removeItem(
          KEY
        );

        db =
          cloneDefaults();

        save();

        closeModal();

        render();

        toast(
          "تمت إعادة ضبط البرنامج"
        );

      });

    };
}

/* =========================================================
   النسخة الاحتياطية
   ========================================================= */

function backup() {

  try {

    const content =
      JSON.stringify(
        db,
        null,
        2
      );

    const blob =
      new Blob(
        [content],
        {
          type:
            "application/json"
        }
      );

    const url =
      URL.createObjectURL(
        blob
      );

    const link =
      document.createElement(
        "a"
      );

    link.href =
      url;

    link.download =
      `orange-store-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

    document.body.appendChild(
      link
    );

    link.click();

    link.remove();

    URL.revokeObjectURL(
      url
    );

    toast(
      "تم إنشاء النسخة الاحتياطية"
    );

  } catch (error) {

    console.error(
      error
    );

    toast(
      "تعذر إنشاء النسخة"
    );

  }
}

/* =========================================================
   الاسترجاع
   ========================================================= */

$("#backupBtn").onclick =
  backup;

$("#restoreBtn").onclick =
  () =>
    $("#restoreInput").click();

$("#restoreInput").onchange =
  event => {

    const file =
      event.target.files[0];

    if (!file) {
      return;
    }

    const reader =
      new FileReader();

    reader.onload =
      () => {

        try {

          const imported =
            JSON.parse(
              reader.result
            );

          db =
            normalizeDB(
              imported
            );

          save();

          render();

          toast(
            "تم استرجاع النسخة بنجاح"
          );

        } catch (error) {

          console.error(
            error
          );

          toast(
            "ملف النسخة غير صالح"
          );

        }

        event.target.value =
          "";

      };

    reader.readAsText(
      file
    );
  };

/* =========================================================
   قفل البرنامج
   ========================================================= */

$("#lockBtn").onclick =
  () => {

    secure(() => {

      document.body.innerHTML = `

        <div
          style="
            min-height:100vh;
            display:grid;
            place-items:center;
            background:#071018;
            color:#fff;
            font-family:Arial;
          "
        >

          <div
            class="panel"
            style="
              text-align:center;
              width:320px;
            "
          >

            <div
              class="brand-logo"
              style="
                margin:auto;
                margin-bottom:15px;
              "
            >
              ${
                esc(
                  (
                    db.settings.storeName ||
                    "OR"
                  )
                    .slice(0, 2)
                    .toUpperCase()
                )
              }
            </div>

            <h2>
              ${esc(
                db.settings.storeName
              )}
            </h2>

            <p class="muted">
              النظام مقفول
            </p>

            <button
              class="btn primary"
              id="unlock"
            >
              فتح النظام
            </button>

          </div>

        </div>

      `;

      $("#unlock").onclick =
        () => {

          location.reload();

        };

    });

  };

/* =========================================================
   الساعة
   ========================================================= */

function updateClock() {

  const clock =
    $("#clock");

  if (!clock) {
    return;
  }

  clock.textContent =
    new Date()
      .toLocaleString(
        "ar-EG"
      );
}

setInterval(
  updateClock,
  1000
);

updateClock();

/* =========================================================
   تشغيل البرنامج
   ========================================================= */

nav();

render();

/* =========================================================
   حفظ تلقائي عند إغلاق الصفحة
   ========================================================= */

window.addEventListener(
  "beforeunload",
  () => {

    try {
      save();
    } catch {}

  }
);
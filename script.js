"use strict";

/* =========================================================
   ORANGE STORE POS
   ========================================================= */

const DB_KEY = "ORANGE_STORE_POS_DATA";
const PASS_KEY = "ORANGE_STORE_ADMIN_PASSWORD";

const DEFAULT_PASSWORD = "1234";

let currentPage = "dashboard";
let cart = [];
let editingProductId = null;


/* =========================================================
   DATA
   ========================================================= */

const defaultData = {
    products: [
        {
            id: 1,
            name: "iPhone 15",
            category: "هواتف",
            price: 35000,
            stock: 5
        },
        {
            id: 2,
            name: "Samsung Galaxy A55",
            category: "هواتف",
            price: 18000,
            stock: 8
        },
        {
            id: 3,
            name: "شاحن سريع 33W",
            category: "شحن",
            price: 450,
            stock: 20
        },
        {
            id: 4,
            name: "سماعة Bluetooth",
            category: "سماعات",
            price: 850,
            stock: 12
        }
    ],

    customers: [],

    invoices: [],

    expenses: [],

    settings: {
        storeName: "ORANGE STORE",
        phone: "",
        address: "",
        currency: "ج.م",
        accent: "#ff7a00"
    }
};


function loadData() {

    try {

        const saved = localStorage.getItem(DB_KEY);

        if (saved) {
            return {
                ...defaultData,
                ...JSON.parse(saved)
            };
        }

    } catch (error) {

        console.error(error);

    }

    return structuredClone(defaultData);
}


let db = loadData();


function saveData() {

    localStorage.setItem(
        DB_KEY,
        JSON.stringify(db)
    );

}


/* =========================================================
   PASSWORD
   ========================================================= */

function getPassword() {

    return localStorage.getItem(PASS_KEY)
        || DEFAULT_PASSWORD;

}


function setPassword(password) {

    localStorage.setItem(
        PASS_KEY,
        password
    );

}


/* =========================================================
   LOGIN
   ========================================================= */

const loginScreen =
    document.getElementById("loginScreen");

const app =
    document.getElementById("app");

const lockScreen =
    document.getElementById("lockScreen");


function login() {

    const input =
        document.getElementById("loginPassword");

    const error =
        document.getElementById("loginError");

    if (input.value === getPassword()) {

        loginScreen.classList.add("hidden");

        app.classList.remove("hidden");

        input.value = "";

        renderPage();

    } else {

        error.textContent =
            "❌ كلمة المرور غير صحيحة";

        input.value = "";

    }

}


document
    .getElementById("loginBtn")
    .addEventListener("click", login);


document
    .getElementById("loginPassword")
    .addEventListener("keydown", e => {

        if (e.key === "Enter") {
            login();
        }

    });


/* =========================================================
   LOCK
   ========================================================= */

document
    .getElementById("lockBtn")
    .addEventListener("click", () => {

        lockScreen.classList.remove("hidden");

        document
            .getElementById("unlockPassword")
            .focus();

    });


document
    .getElementById("unlockBtn")
    .addEventListener("click", () => {

        const input =
            document.getElementById("unlockPassword");

        const error =
            document.getElementById("unlockError");

        if (input.value === getPassword()) {

            lockScreen.classList.add("hidden");

            input.value = "";

            error.textContent = "";

        } else {

            error.textContent =
                "❌ كلمة المرور غير صحيحة";

            input.value = "";

        }

    });


/* =========================================================
   NAVIGATION
   ========================================================= */

const titles = {

    dashboard: "الرئيسية",

    sales: "الكاشير",

    products: "المنتجات والمخزون",

    customers: "العملاء",

    invoices: "الفواتير",

    expenses: "المصروفات",

    reports: "التقارير",

    settings: "الإعدادات"

};


document
    .querySelectorAll(".nav-btn")
    .forEach(button => {

        button.addEventListener("click", () => {

            currentPage =
                button.dataset.page;

            document
                .querySelectorAll(".nav-btn")
                .forEach(x =>
                    x.classList.remove("active")
                );

            button.classList.add("active");

            renderPage();

        });

    });


/* =========================================================
   PAGE RENDER
   ========================================================= */

function renderPage() {

    document
        .getElementById("pageTitle")
        .textContent =
        titles[currentPage];

    const content =
        document.getElementById("content");

    switch (currentPage) {

        case "dashboard":
            renderDashboard(content);
            break;

        case "sales":
            renderSales(content);
            break;

        case "products":
            renderProducts(content);
            break;

        case "customers":
            renderCustomers(content);
            break;

        case "invoices":
            renderInvoices(content);
            break;

        case "expenses":
            renderExpenses(content);
            break;

        case "reports":
            renderReports(content);
            break;

        case "settings":
            renderSettings(content);
            break;

    }

}


/* =========================================================
   DASHBOARD
   ========================================================= */

function renderDashboard(content) {

    const sales =
        db.invoices.reduce(
            (sum, invoice) =>
                sum + Number(invoice.total || 0),
            0
        );

    const expenses =
        db.expenses.reduce(
            (sum, item) =>
                sum + Number(item.amount || 0),
            0
        );

    const stock =
        db.products.reduce(
            (sum, item) =>
                sum + Number(item.stock || 0),
            0
        );

    content.innerHTML = `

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
                    عدد الفواتير
                </div>
                <div class="value">
                    ${db.invoices.length}
                </div>
            </div>

            <div class="card stat">
                <div class="label">
                    المنتجات
                </div>
                <div class="value">
                    ${db.products.length}
                </div>
            </div>

            <div class="card stat">
                <div class="label">
                    المصروفات
                </div>
                <div class="value danger">
                    ${money(expenses)}
                </div>
            </div>

        </div>

        <br>

        <div class="split">

            <div class="panel">

                <div class="section-head">
                    <h2>⚡ اختصارات</h2>
                </div>

                <div class="quick">

                    <button class="btn primary"
                        onclick="goTo('sales')">
                        🛒 فتح الكاشير
                    </button>

                    <button class="btn"
                        onclick="openProductModal()">
                        ➕ إضافة منتج
                    </button>

                    <button class="btn"
                        onclick="goTo('customers')">
                        👥 العملاء
                    </button>

                    <button class="btn"
                        onclick="goTo('reports')">
                        📊 التقارير
                    </button>

                </div>

            </div>


            <div class="panel">

                <h2>📦 المخزون</h2>

                <div class="total">
                    ${stock}
                </div>

                <div class="muted">
                    إجمالي الوحدات الموجودة
                </div>

            </div>

        </div>

    `;

}


/* =========================================================
   SALES
   ========================================================= */

function renderSales(content) {

    content.innerHTML = `

        <div class="split">

            <div class="panel">

                <div class="section-head">

                    <h2>المنتجات</h2>

                    <input
                        id="salesSearch"
                        class="input search"
                        placeholder="بحث عن منتج..."
                    >

                </div>

                <div
                    id="salesProducts"
                    class="product-grid">
                </div>

            </div>


            <div class="panel">

                <div class="section-head">

                    <h2>🛒 الفاتورة الحالية</h2>

                    <button
                        class="btn danger"
                        onclick="clearCart()">
                        تفريغ
                    </button>

                </div>

                <div id="cart"></div>

                <hr>

                <div class="total">
                    الإجمالي:
                    <span id="cartTotal">
                        ${money(0)}
                    </span>
                </div>

                <br>

                <button
                    class="btn primary"
                    style="width:100%"
                    onclick="checkout()">

                    💳 إتمام البيع

                </button>

            </div>

        </div>

    `;

    renderSalesProducts();

    document
        .getElementById("salesSearch")
        .addEventListener("input",
            renderSalesProducts
        );

}


function renderSalesProducts() {

    const container =
        document.getElementById("salesProducts");

    if (!container) return;

    const search =
        document
            .getElementById("salesSearch")
            ?.value
            .toLowerCase()
            || "";

    const products =
        db.products.filter(product =>
            product.name
                .toLowerCase()
                .includes(search)
        );

    container.innerHTML =
        products.map(product => `

            <div class="product">

                <b>${escapeHtml(product.name)}</b>

                <div class="muted">
                    ${escapeHtml(product.category)}
                </div>

                <div class="price">
                    ${money(product.price)}
                </div>

                <div class="muted">
                    المخزون: ${product.stock}
                </div>

                <br>

                <button
                    class="btn primary"
                    onclick="addToCart(${product.id})">

                    ➕ إضافة

                </button>

            </div>

        `).join("");

}


function addToCart(id) {

    const product =
        db.products.find(
            p => p.id === id
        );

    if (!product) return;

    if (product.stock <= 0) {

        toast("❌ المنتج غير متوفر");

        return;

    }

    const existing =
        cart.find(
            item => item.id === id
        );

    if (existing) {

        if (existing.qty >= product.stock) {

            toast("❌ لا يوجد مخزون كافٍ");

            return;

        }

        existing.qty++;

    } else {

        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            qty: 1
        });

    }

    renderCart();

}


function renderCart() {

    const container =
        document.getElementById("cart");

    const totalElement =
        document.getElementById("cartTotal");

    if (!container) return;

    if (!cart.length) {

        container.innerHTML =
            `<div class="empty">
                السلة فارغة
            </div>`;

        if (totalElement)
            totalElement.textContent =
                money(0);

        return;

    }

    container.innerHTML =
        cart.map((item, index) => `

            <div class="cart-row">

                <div>

                    <b>
                        ${escapeHtml(item.name)}
                    </b>

                    <div class="muted">
                        ${money(item.price)}
                    </div>

                </div>

                <div>

                    <button
                        class="btn"
                        onclick="changeQty(${index},-1)">
                        −
                    </button>

                    <b>${item.qty}</b>

                    <button
                        class="btn"
                        onclick="changeQty(${index},1)">
                        +
                    </button>

                    <button
                        class="btn danger"
                        onclick="removeCart(${index})">
                        ×
                    </button>

                </div>

            </div>

        `).join("");

    const total =
        getCartTotal();

    totalElement.textContent =
        money(total);

}


function changeQty(index, change) {

    const item = cart[index];

    if (!item) return;

    const product =
        db.products.find(
            p => p.id === item.id
        );

    item.qty += change;

    if (item.qty <= 0) {

        cart.splice(index, 1);

    }

    if (product && item.qty > product.stock) {

        item.qty = product.stock;

    }

    renderCart();

}


function removeCart(index) {

    cart.splice(index, 1);

    renderCart();

}


function clearCart() {

    cart = [];

    renderCart();

}


function getCartTotal() {

    return cart.reduce(
        (sum, item) =>
            sum +
            Number(item.price) *
            Number(item.qty),
        0
    );

}


function checkout() {

    if (!cart.length) {

        toast("❌ الفاتورة فارغة");

        return;

    }

    const total =
        getCartTotal();

    const customer =
        prompt(
            "اسم العميل:",
            "عميل نقدي"
        );

    if (customer === null)
        return;

    cart.forEach(item => {

        const product =
            db.products.find(
                p => p.id === item.id
            );

        if (product) {

            product.stock -= item.qty;

        }

    });

    const invoice = {

        id:
            Date.now(),

        number:
            "INV-" +
            Date.now(),

        date:
            new Date()
                .toLocaleString("ar-EG"),

        customer:
            customer.trim() ||
            "عميل نقدي",

        items:
            structuredClone(cart),

        total

    };

    db.invoices.push(invoice);

    saveData();

    cart = [];

    toast("✅ تم حفظ الفاتورة");

    renderPage();

}


/* =========================================================
   PRODUCTS
   ========================================================= */

function renderProducts(content) {

    content.innerHTML = `

        <div class="panel">

            <div class="section-head">

                <h2>📦 المنتجات والمخزون</h2>

                <div class="toolbar">

                    <input
                        id="productSearch"
                        class="input search"
                        placeholder="بحث..."
                    >

                    <button
                        class="btn primary"
                        onclick="openProductModal()">

                        ➕ إضافة منتج

                    </button>

                </div>

            </div>


            <div class="table-wrap">

                <table>

                    <thead>

                        <tr>

                            <th>المنتج</th>
                            <th>القسم</th>
                            <th>السعر</th>
                            <th>المخزون</th>
                            <th>الإجراءات</th>

                        </tr>

                    </thead>

                    <tbody id="productsTable"></tbody>

                </table>

            </div>

        </div>

    `;

    renderProductTable();

    document
        .getElementById("productSearch")
        .addEventListener(
            "input",
            renderProductTable
        );

}


function renderProductTable() {

    const tbody =
        document.getElementById(
            "productsTable"
        );

    if (!tbody) return;

    const search =
        document
            .getElementById(
                "productSearch"
            )
            ?.value
            .toLowerCase()
            || "";

    const products =
        db.products.filter(product =>
            product.name
                .toLowerCase()
                .includes(search)
        );

    tbody.innerHTML =
        products.map(product => `

            <tr>

                <td>
                    <b>
                        ${escapeHtml(product.name)}
                    </b>
                </td>

                <td>
                    ${escapeHtml(product.category)}
                </td>

                <td>
                    ${money(product.price)}
                </td>

                <td>

                    <span class="badge ${
                        product.stock > 0
                            ? "ok"
                            : "warn"
                    }">

                        ${product.stock}

                    </span>

                </td>

                <td>

                    <div class="actions">

                        <button
                            class="btn"
                            onclick="openProductModal(${product.id})">
                            ✏️ تعديل
                        </button>

                        <button
                            class="btn danger"
                            onclick="deleteProduct(${product.id})">
                            🗑 حذف
                        </button>

                    </div>

                </td>

            </tr>

        `).join("");

}


function openProductModal(id = null) {

    editingProductId = id;

    document
        .getElementById("modalTitle")
        .textContent =
        id
            ? "✏️ تعديل المنتج"
            : "➕ إضافة منتج";

    const product =
        id
            ? db.products.find(
                p => p.id === id
            )
            : null;

    document
        .getElementById("modalBody")
        .innerHTML = `

        <div class="form-grid">

            <div class="field">

                <label>اسم المنتج</label>

                <input
                    id="pName"
                    class="input"
                    value="${product
                        ? escapeAttr(product.name)
                        : ""}"
                >

            </div>

            <div class="field">

                <label>القسم</label>

                <input
                    id="pCategory"
                    class="input"
                    value="${product
                        ? escapeAttr(product.category)
                        : "هواتف"}"
                >

            </div>

            <div class="field">

                <label>السعر</label>

                <input
                    id="pPrice"
                    class="input"
                    type="number"
                    value="${product
                        ? product.price
                        : ""}"
                >

            </div>

            <div class="field">

                <label>المخزون</label>

                <input
                    id="pStock"
                    class="input"
                    type="number"
                    value="${product
                        ? product.stock
                        : "0"}"
                >

            </div>

        </div>

        <br>

        <button
            class="btn primary"
            onclick="saveProduct()">

            💾 حفظ المنتج

        </button>

    `;

    openModal();

}


function saveProduct() {

    const name =
        document
            .getElementById("pName")
            .value
            .trim();

    const category =
        document
            .getElementById("pCategory")
            .value
            .trim();

    const price =
        Number(
            document
                .getElementById("pPrice")
                .value
        );

    const stock =
        Number(
            document
                .getElementById("pStock")
                .value
        );

    if (!name) {

        toast("❌ اكتب اسم المنتج");

        return;

    }

    if (editingProductId) {

        const product =
            db.products.find(
                p => p.id === editingProductId
            );

        if (product) {

            product.name = name;
            product.category = category;
            product.price = price;
            product.stock = stock;

        }

    } else {

        db.products.push({

            id: Date.now(),

            name,

            category,

            price,

            stock

        });

    }

    saveData();

    closeModal();

    renderPage();

    toast("✅ تم حفظ المنتج");

}


function deleteProduct(id) {

    const product =
        db.products.find(
            p => p.id === id
        );

    if (!product) return;

    if (
        !confirm(
            `هل تريد حذف ${product.name}؟`
        )
    )
        return;

    db.products =
        db.products.filter(
            p => p.id !== id
        );

    saveData();

    renderPage();

    toast("🗑 تم حذف المنتج");

}


/* =========================================================
   CUSTOMERS
   ========================================================= */

function renderCustomers(content) {

    content.innerHTML = `

        <div class="panel">

            <div class="section-head">

                <h2>👥 العملاء</h2>

                <button
                    class="btn primary"
                    onclick="addCustomer()">

                    ➕ إضافة عميل

                </button>

            </div>

            <div class="table-wrap">

                <table>

                    <thead>

                        <tr>
                            <th>الاسم</th>
                            <th>الهاتف</th>
                            <th>ملاحظات</th>
                            <th>إجراء</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${
                            db.customers.length
                            ?
                            db.customers.map(
                                (customer,index) => `

                                <tr>

                                    <td>
                                        ${escapeHtml(customer.name)}
                                    </td>

                                    <td>
                                        ${escapeHtml(customer.phone)}
                                    </td>

                                    <td>
                                        ${escapeHtml(customer.note)}
                                    </td>

                                    <td>

                                        <button
                                            class="btn danger"
                                            onclick="deleteCustomer(${index})">
                                            حذف
                                        </button>

                                    </td>

                                </tr>

                            `
                            ).join("")
                            :
                            `
                            <tr>
                                <td colspan="4">
                                    <div class="empty">
                                        لا يوجد عملاء
                                    </div>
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


function addCustomer() {

    const name =
        prompt("اسم العميل:");

    if (!name) return;

    const phone =
        prompt("رقم الهاتف:", "");

    const note =
        prompt("ملاحظات:", "");

    db.customers.push({

        id: Date.now(),

        name,

        phone: phone || "",

        note: note || ""

    });

    saveData();

    renderPage();

}


function deleteCustomer(index) {

    if (!confirm("حذف العميل؟"))
        return;

    db.customers.splice(index,1);

    saveData();

    renderPage();

}


/* =========================================================
   INVOICES
   ========================================================= */

function renderInvoices(content) {

    content.innerHTML = `

        <div class="panel">

            <div class="section-head">

                <h2>🧾 الفواتير</h2>

                <button
                    class="btn"
                    onclick="printInvoices()">

                    🖨 طباعة

                </button>

            </div>

            <div class="table-wrap">

                <table>

                    <thead>

                        <tr>

                            <th>رقم الفاتورة</th>
                            <th>التاريخ</th>
                            <th>العميل</th>
                            <th>الإجمالي</th>
                            <th>الإجراء</th>

                        </tr>

                    </thead>

                    <tbody>

                        ${
                            db.invoices.length
                            ?
                            db.invoices
                            .slice()
                            .reverse()
                            .map(
                                invoice => `

                                <tr>

                                    <td>
                                        ${invoice.number}
                                    </td>

                                    <td>
                                        ${invoice.date}
                                    </td>

                                    <td>
                                        ${escapeHtml(invoice.customer)}
                                    </td>

                                    <td>
                                        ${money(invoice.total)}
                                    </td>

                                    <td>

                                        <button
                                            class="btn"
                                            onclick="showInvoice(${invoice.id})">

                                            عرض

                                        </button>

                                    </td>

                                </tr>

                            `
                            ).join("")
                            :
                            `
                            <tr>
                                <td colspan="5">
                                    <div class="empty">
                                        لا توجد فواتير
                                    </div>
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


function showInvoice(id) {

    const invoice =
        db.invoices.find(
            x => x.id === id
        );

    if (!invoice) return;

    document
        .getElementById("modalTitle")
        .textContent =
        invoice.number;

    document
        .getElementById("modalBody")
        .innerHTML = `

        <div class="invoice-paper">

            <div class="inv-head">

                <h2>
                    ${escapeHtml(
                        db.settings.storeName
                    )}
                </h2>

                <p>
                    ${invoice.number}
                </p>

                <p>
                    ${invoice.date}
                </p>

            </div>

            <p>
                العميل:
                ${escapeHtml(invoice.customer)}
            </p>

            <table>

                <thead>

                    <tr>
                        <th>المنتج</th>
                        <th>الكمية</th>
                        <th>السعر</th>
                        <th>الإجمالي</th>
                    </tr>

                </thead>

                <tbody>

                    ${
                        invoice.items.map(
                            item => `

                            <tr>

                                <td>
                                    ${escapeHtml(item.name)}
                                </td>

                                <td>
                                    ${item.qty}
                                </td>

                                <td>
                                    ${money(item.price)}
                                </td>

                                <td>
                                    ${money(
                                        item.price *
                                        item.qty
                                    )}
                                </td>

                            </tr>

                        `
                        ).join("")
                    }

                </tbody>

            </table>

            <div class="inv-total">

                الإجمالي:
                ${money(invoice.total)}

            </div>

        </div>

        <br>

        <button
            class="btn primary"
            onclick="window.print()">

            🖨 طباعة الفاتورة

        </button>

    `;

    openModal();

}


function printInvoices() {

    window.print();

}


/* =========================================================
   EXPENSES
   ========================================================= */

function renderExpenses(content) {

    const total =
        db.expenses.reduce(
            (sum, item) =>
                sum + Number(item.amount),
            0
        );

    content.innerHTML = `

        <div class="panel">

            <div class="section-head">

                <h2>💰 المصروفات</h2>

                <button
                    class="btn primary"
                    onclick="addExpense()">

                    ➕ إضافة مصروف

                </button>

            </div>

            <div class="total danger">
                ${money(total)}
            </div>

            <br>

            <div class="table-wrap">

                <table>

                    <thead>

                        <tr>
                            <th>البيان</th>
                            <th>المبلغ</th>
                            <th>التاريخ</th>
                            <th>حذف</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${
                            db.expenses.map(
                                (expense,index) => `

                                <tr>

                                    <td>
                                        ${escapeHtml(expense.name)}
                                    </td>

                                    <td>
                                        ${money(expense.amount)}
                                    </td>

                                    <td>
                                        ${expense.date}
                                    </td>

                                    <td>

                                        <button
                                            class="btn danger"
                                            onclick="deleteExpense(${index})">

                                            حذف

                                        </button>

                                    </td>

                                </tr>

                            `
                            ).join("")
                        }

                    </tbody>

                </table>

            </div>

        </div>

    `;

}


function addExpense() {

    const name =
        prompt("بيان المصروف:");

    if (!name) return;

    const amount =
        Number(
            prompt("المبلغ:", "0")
        );

    if (!amount || amount <= 0)
        return;

    db.expenses.push({

        id: Date.now(),

        name,

        amount,

        date:
            new Date()
                .toLocaleString("ar-EG")

    });

    saveData();

    renderPage();

}


function deleteExpense(index) {

    if (!confirm("حذف المصروف؟"))
        return;

    db.expenses.splice(index,1);

    saveData();

    renderPage();

}


/* =========================================================
   REPORTS
   ========================================================= */

function renderReports(content) {

    const sales =
        db.invoices.reduce(
            (sum,x) =>
                sum + Number(x.total),
            0
        );

    const expenses =
        db.expenses.reduce(
            (sum,x) =>
                sum + Number(x.amount),
            0
        );

    const profit =
        sales - expenses;

    content.innerHTML = `

        <div class="grid cards">

            <div class="card stat">

                <div class="label">
                    المبيعات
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
                    ${money(expenses)}
                </div>

            </div>

            <div class="card stat">

                <div class="label">
                    صافي النتيجة
                </div>

                <div class="value ${
                    profit >= 0
                        ? "ok"
                        : "danger"
                }">

                    ${money(profit)}

                </div>

            </div>

            <div class="card stat">

                <div class="label">
                    عدد الفواتير
                </div>

                <div class="value">
                    ${db.invoices.length}
                </div>

            </div>

        </div>

        <br>

        <div class="panel">

            <div class="section-head">

                <h2>📊 تقرير المبيعات</h2>

                <button
                    class="btn"
                    onclick="window.print()">

                    🖨 طباعة التقرير

                </button>

            </div>

            <p>
                إجمالي المبيعات:
                <b>${money(sales)}</b>
            </p>

            <p>
                إجمالي المصروفات:
                <b>${money(expenses)}</b>
            </p>

            <p>
                الصافي:
                <b>${money(profit)}</b>
            </p>

        </div>

    `;

}


/* =========================================================
   SETTINGS
   ========================================================= */

function renderSettings(content) {

    content.innerHTML = `

        <div class="settings-grid grid">

            <div class="card setting-card">

                <h3>🏪 بيانات المحل</h3>

                <br>

                <input
                    id="storeName"
                    class="input"
                    placeholder="اسم المحل"
                    value="${escapeAttr(
                        db.settings.storeName
                    )}"
                >

                <br><br>

                <input
                    id="storePhone"
                    class="input"
                    placeholder="رقم الهاتف"
                    value="${escapeAttr(
                        db.settings.phone
                    )}"
                >

                <br><br>

                <input
                    id="storeAddress"
                    class="input"
                    placeholder="العنوان"
                    value="${escapeAttr(
                        db.settings.address
                    )}"
                >

                <br><br>

                <button
                    class="btn primary"
                    onclick="saveStoreSettings()">

                    💾 حفظ

                </button>

            </div>


            <div class="card setting-card">

                <h3>🔐 كلمة المرور</h3>

                <br>

                <input
                    id="oldPassword"
                    class="input"
                    type="password"
                    placeholder="كلمة المرور الحالية"
                >

                <br><br>

                <input
                    id="newPassword"
                    class="input"
                    type="password"
                    placeholder="كلمة المرور الجديدة"
                >

                <br><br>

                <button
                    class="btn primary"
                    onclick="changePassword()">

                    🔑 تغيير كلمة المرور

                </button>

            </div>


            <div class="card setting-card danger-zone">

                <h3>⚠️ منطقة الخطر</h3>

                <br>

                <button
                    class="btn danger"
                    onclick="resetSystem()">

                    🗑 تصفير النظام بالكامل

                </button>

                <p class="muted">
                    سيتم حذف المنتجات والعملاء
                    والفواتير والمصروفات.
                </p>

            </div>

        </div>

    `;

}


function saveStoreSettings() {

    db.settings.storeName =
        document
            .getElementById("storeName")
            .value
            .trim()
            || "ORANGE STORE";

    db.settings.phone =
        document
            .getElementById("storePhone")
            .value
            .trim();

    db.settings.address =
        document
            .getElementById("storeAddress")
            .value
            .trim();

    saveData();

    toast("✅ تم حفظ بيانات المحل");

}


function changePassword() {

    const oldPassword =
        document
            .getElementById("oldPassword")
            .value;

    const newPassword =
        document
            .getElementById("newPassword")
            .value;

    if (oldPassword !== getPassword()) {

        toast("❌ كلمة المرور الحالية غير صحيحة");

        return;

    }

    if (newPassword.length < 4) {

        toast(
            "❌ كلمة المرور يجب أن تكون 4 أحرف على الأقل"
        );

        return;

    }

    setPassword(newPassword);

    document
        .getElementById("oldPassword")
        .value = "";

    document
        .getElementById("newPassword")
        .value = "";

    toast("✅ تم تغيير كلمة المرور");

}


function resetSystem() {

    if (
        !confirm(
            "⚠️ سيتم حذف كل البيانات. هل أنت متأكد؟"
        )
    )
        return;

    db = structuredClone(defaultData);

    saveData();

    cart = [];

    renderPage();

    toast("🗑 تم تصفير النظام");

}


/* =========================================================
   BACKUP
   ========================================================= */

document
    .getElementById("backupBtn")
    .addEventListener("click", () => {

        const backup = {

            data: db,

            exportedAt:
                new Date()
                    .toISOString()

        };

        const blob =
            new Blob(
                [
                    JSON.stringify(
                        backup,
                        null,
                        2
                    )
                ],
                {
                    type:
                        "application/json"
                }
            );

        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;

        a.download =
            "orange-store-backup.json";

        a.click();

        URL.revokeObjectURL(url);

        toast("✅ تم إنشاء النسخة الاحتياطية");

    });


/* =========================================================
   RESTORE
   ========================================================= */

document
    .getElementById("restoreBtn")
    .addEventListener("click", () => {

        document
            .getElementById("restoreInput")
            .click();

    });


document
    .getElementById("restoreInput")
    .addEventListener("change", event => {

        const file =
            event.target.files[0];

        if (!file) return;

        const reader =
            new FileReader();

        reader.onload = () => {

            try {

                const backup =
                    JSON.parse(
                        reader.result
                    );

                if (!backup.data) {

                    throw new Error(
                        "ملف غير صالح"
                    );

                }

                if (
                    !confirm(
                        "استبدال البيانات الحالية؟"
                    )
                )
                    return;

                db = backup.data;

                saveData();

                renderPage();

                toast(
                    "✅ تم استرجاع النسخة"
                );

            } catch (error) {

                toast(
                    "❌ ملف النسخة الاحتياطية غير صالح"
                );

            }

        };

        reader.readAsText(file);

    });


/* =========================================================
   MODAL
   ========================================================= */

function openModal() {

    document
        .getElementById("modal")
        .classList.remove("hidden");

}


function closeModal() {

    document
        .getElementById("modal")
        .classList.add("hidden");

}


document
    .getElementById("modalClose")
    .addEventListener(
        "click",
        closeModal
    );


document
    .getElementById("modal")
    .addEventListener(
        "click",
        e => {

            if (
                e.target.id === "modal"
            ) {
                closeModal();
            }

        }
    );


/* =========================================================
   HELPERS
   ========================================================= */

function money(value) {

    return (
        Number(value || 0)
            .toLocaleString("ar-EG")
        + " "
        + (db.settings.currency || "ج.م")
    );

}


function escapeHtml(value) {

    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


function escapeAttr(value) {

    return escapeHtml(value);

}


function toast(message) {

    const element =
        document.getElementById("toast");

    element.textContent = message;

    element.classList.add("show");

    setTimeout(() => {

        element.classList.remove("show");

    }, 2500);

}


function goTo(page) {

    currentPage = page;

    document
        .querySelectorAll(".nav-btn")
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.page === page
            );

        });

    renderPage();

}


/* =========================================================
   CLOCK
   ========================================================= */

function updateClock() {

    const clock =
        document.getElementById("clock");

    if (!clock) return;

    clock.textContent =
        new Date()
            .toLocaleString(
                "ar-EG",
                {
                    dateStyle: "full",
                    timeStyle: "short"
                }
            );

}


setInterval(updateClock, 1000);

updateClock();


/* =========================================================
   START
   ========================================================= */

console.log(
    "ORANGE STORE POS started"
);

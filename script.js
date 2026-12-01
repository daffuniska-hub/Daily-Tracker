// ==================================
// DAILY TRACKER
// ==================================

// Nama penyimpanan
const STORAGE_KEY = "dailyTrackerData";

// Mengambil elemen HTML
const $ = id => document.getElementById(id);

// Mendapatkan tanggal lokal
function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

const today = getToday();

// Format tanggal Indonesia
function formatDate(value) {
    const [year, month, day] = value.split("-").map(Number);

    return new Date(year, month - 1, day)
        .toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

// Menghitung hari ke berapa
function getDayNumber(date) {
    const start = new Date(data.startDate + "T00:00:00");
    const current = new Date(date + "T00:00:00");

    return Math.floor(
        (current - start) / 86400000
    ) + 1;
}

// Membuat ID unik
function createID() {
    return Date.now() + Math.random();
}

// ==================================
// PENYIMPANAN DATA
// ==================================

function loadData() {

    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            return JSON.parse(saved);
        }

    } catch (error) {
        console.error(error);
    }

    return {
        startDate: today,
        categories: []
    };
}

let data = loadData();

function saveData() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
    );
}

// ==================================
// TAMBAH KATEGORI
// ==================================

$("categoryForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const name = $("categoryInput").value.trim();

    if (!name) return;

    data.categories.push({

        id: createID(),

        name: name,

        activities: []

    });

    saveData();

    $("categoryInput").value = "";

    render();
});

// ==================================
// TAMBAH AKTIVITAS
// ==================================

$("activityForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const categoryID = $("categorySelect").value;

    const name = $("activityInput").value.trim();

    const category = data.categories.find(
        item => item.id == categoryID
    );

    if (!category || !name) return;

    category.activities.push({

        id: createID(),

        name: name,

        createdAt: today,

        checks: {}

    });

    saveData();

    $("activityInput").value = "";

    render();
});

// ==================================
// TAMPILKAN KATEGORI
// ==================================

function renderCategories() {

    const container = $("categoryList");

    container.innerHTML = "";

    if (data.categories.length === 0) {

        container.innerHTML = `
            <div class="empty">
                Belum ada kategori.<br>
                Silakan tambahkan kategori terlebih dahulu.
            </div>
        `;

        return;
    }

    data.categories.forEach(category => {

        const card = document.createElement("div");

        card.className = "category-card";

        card.innerHTML = `
            <div class="category-header">

                <h3>${escapeHTML(category.name)}</h3>

                <div class="category-actions">

                    <button
                        data-action="rename-category"
                        data-id="${category.id}">
                        Ubah
                    </button>

                    <button
                        class="delete"
                        data-action="delete-category"
                        data-id="${category.id}">
                        Hapus
                    </button>

                </div>

            </div>
        `;

        if (category.activities.length === 0) {

            const empty = document.createElement("div");

            empty.className = "activity";

            empty.textContent = "Belum ada aktivitas.";

            card.appendChild(empty);
        }

        category.activities.forEach(activity => {

            const activityBox = document.createElement("div");

            activityBox.className = "activity";

            const activityTop = document.createElement("div");

            activityTop.className = "activity-top";

            activityTop.innerHTML = `
                <span class="activity-name">
                    ${escapeHTML(activity.name)}
                </span>

                <button
                    class="activity-delete"
                    data-action="delete-activity"
                    data-category="${category.id}"
                    data-id="${activity.id}">
                    Hapus
                </button>
            `;

            activityBox.appendChild(activityTop);

            const dayList = document.createElement("div");

            // Riwayat dimulai dari tanggal aktivitas dibuat.
            const cursor = new Date(
                activity.createdAt + "T00:00:00"
            );

            const end = new Date(today + "T00:00:00");

            // Tampilkan tanggal terbaru di bagian atas.
            const dates = [];

            while (cursor <= end) {

                dates.push(getLocalDate(cursor));

                cursor.setDate(cursor.getDate() + 1);
            }

            dates.reverse();

            dates.forEach(date => {

                const checked = Boolean(
                    activity.checks[date]
                );

                const row = document.createElement("label");

                row.className = "day-row";

                if (date === today) {
                    row.classList.add("today-row");
                }

                row.innerHTML = `

                    <input
                        type="checkbox"
                        data-action="toggle"
                        data-category="${category.id}"
                        data-id="${activity.id}"
                        data-date="${date}"
                        ${checked ? "checked" : ""}
                    >

                    <span class="day-label ${checked ? "done" : ""}">
                        Hari ke-${getDayNumber(date)}
                        - ${formatDate(date)}
                    </span>

                `;

                dayList.appendChild(row);
            });

            activityBox.appendChild(dayList);

            card.appendChild(activityBox);

        });

        container.appendChild(card);

    });
}

// Format tanggal lokal untuk perulangan riwayat
function getLocalDate(date) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// ==================================
// CHECKLIST
// ==================================

$("categoryList").addEventListener("change", function(event) {

    const input = event.target;

    if (input.dataset.action !== "toggle") return;

    const category = data.categories.find(
        item => item.id == input.dataset.category
    );

    if (!category) return;

    const activity = category.activities.find(
        item => item.id == input.dataset.id
    );

    if (!activity) return;

    // Simpan status berdasarkan tanggal.
    activity.checks[input.dataset.date] = input.checked;

    saveData();

    render();
});

// ==================================
// UBAH DAN HAPUS
// ==================================

$("categoryList").addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const category = data.categories.find(
        item => item.id == button.dataset.id
    );

    if (action === "rename-category" && category) {

        const name = prompt(
            "Masukkan nama kategori baru:",
            category.name
        );

        if (name && name.trim()) {
            category.name = name.trim();
        }

    }

    if (action === "delete-category" && category) {

        const confirmDelete = confirm(
            "Hapus kategori beserta seluruh aktivitas dan riwayatnya?"
        );

        if (!confirmDelete) return;

        data.categories = data.categories.filter(
            item => item.id != category.id
        );

    }

    if (action === "delete-activity") {

        const targetCategory = data.categories.find(
            item => item.id == button.dataset.category
        );

        if (!targetCategory) return;

        const activity = targetCategory.activities.find(
            item => item.id == button.dataset.id
        );

        if (!activity) return;

        const confirmDelete = confirm(
            "Hapus aktivitas beserta seluruh riwayat checklist?"
        );

        if (!confirmDelete) return;

        targetCategory.activities =
            targetCategory.activities.filter(
                item => item.id != activity.id
            );

    }

    saveData();

    render();
});

// ==================================
// DROPDOWN KATEGORI
// ==================================

function renderCategorySelect() {

    const select = $("categorySelect");

    const previous = select.value;

    select.innerHTML = `
        <option value="">Pilih kategori</option>
    `;

    data.categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category.id;

        option.textContent = category.name;

        select.appendChild(option);

    });

    if (data.categories.some(c => c.id == previous)) {
        select.value = previous;
    }
}

// ==================================
// PROGRESS HARIAN
// ==================================

function renderProgress() {

    let total = 0;

    let completed = 0;

    data.categories.forEach(category => {

        category.activities.forEach(activity => {

            if (activity.createdAt <= today) {

                total++;

                if (activity.checks[today]) {
                    completed++;
                }

            }

        });

    });

    const percent = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    $("progressText").textContent = percent + "%";

    $("progressCount").textContent =
        `${completed} / ${total} selesai`;

    $("progressBar").style.width = percent + "%";
}

// ==================================
// KEAMANAN TAMPILAN TEKS
// ==================================

function escapeHTML(text) {

    return String(text).replace(/[&<>"']/g, char => {

        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];

    });
}

// ==================================
// TAMPILKAN TANGGAL
// ==================================

function render() {

    $("todayLabel").textContent =
        formatDate(today);

    renderCategorySelect();

    renderCategories();

    renderProgress();

}

// Jalankan aplikasi
render();
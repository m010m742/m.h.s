// ==========================================
// M.H.S MOTOR - COMPLETE ADMIN PANEL
// ==========================================

// 1. SUPABASE CONNECTION

const SUPABASE_URL = "https://znwnwxljpndbigzkuksd.supabase.co";
const SUPABASE_KEY = "sb_publishable_iKT_b4retuk29moX8ripQw_QGgrudcf";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// 2. PAGE ELEMENTS

const sidebar = document.querySelector(".sidebar");
const main = document.querySelector(".main");

const loginScreen = document.createElement("div");
loginScreen.id = "adminLoginScreen";

loginScreen.innerHTML = `
    <div class="login-card">
        <h1>M.H.S <span>MOTOR</span></h1>
        <h2>تسجيل دخول المدير</h2>
        <p>يرجى تسجيل الدخول للمتابعة</p>

        <form id="adminLoginForm">
            <input type="email" id="adminEmail"
                placeholder="البريد الإلكتروني" required>

            <input type="password" id="adminPassword"
                placeholder="كلمة المرور" required>

            <button type="submit" id="loginButton">
                تسجيل الدخول
            </button>

            <p id="loginMessage"></p>
        </form>
    </div>
`;

document.body.appendChild(loginScreen);


// 3. LOGIN DESIGN

const loginStyle = document.createElement("style");

loginStyle.textContent = `
    #adminLoginScreen {
        min-height: 100vh;
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 20px;
        background: #101010;
        font-family: 'Tajawal', sans-serif;
    }

    .login-card {
        width: 100%;
        max-width: 420px;
        padding: 35px;
        background: #191919;
        border: 1px solid #554326;
        border-radius: 15px;
        text-align: center;
    }

    .login-card h1 {
        color: #d6b56d;
        margin-bottom: 30px;
        font-family: 'Montserrat', sans-serif;
    }

    .login-card h1 span {
        color: white;
    }

    .login-card h2 {
        margin-bottom: 10px;
    }

    .login-card p {
        color: #999;
        margin-bottom: 20px;
    }

    .login-card input {
        width: 100%;
        padding: 14px;
        margin-bottom: 15px;
        border: 1px solid #403522;
        border-radius: 8px;
        background: #101010;
        color: white;
        font-family: inherit;
        font-size: 15px;
    }

    .login-card button {
        width: 100%;
        padding: 14px;
        border: none;
        border-radius: 8px;
        background: #d6b56d;
        color: #101010;
        font-size: 16px;
        font-weight: bold;
        font-family: inherit;
        cursor: pointer;
    }

    #logoutButton {
        padding: 10px 18px;
        background: #302719;
        color: #d6b56d;
        border: 1px solid #554326;
        border-radius: 8px;
        cursor: pointer;
        font-family: inherit;
    }

    #imagePreview img {
        max-width: 220px;
        max-height: 160px;
        object-fit: contain;
        border-radius: 8px;
        margin-top: 12px;
    }

    #imagePreview p {
        color: #aaa;
        margin-top: 10px;
    }
`;

document.head.appendChild(loginStyle);


// 4. HIDE DASHBOARD BEFORE LOGIN

sidebar.style.display = "none";
main.style.display = "none";


// 5. ADMIN DATA

let adminCars = [];
let adminCompanies = [];


// 6. VERIFY ADMIN

async function verifyAdmin(user) {

    const { data, error } = await supabaseClient
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) {
        return {
            success: false,
            message: "تعذر التحقق من الصلاحيات: " + error.message
        };
    }

    if (!data) {
        return {
            success: false,
            message: "هذا الحساب ليس لديه صلاحية الإدارة."
        };
    }

    return { success: true };
}


// 7. SHOW DASHBOARD

async function showDashboard() {

    loginScreen.style.display = "none";

    sidebar.style.display = "";
    main.style.display = "";

    const topbar = document.querySelector(".topbar");

    if (!document.getElementById("logoutButton")) {

        const logoutButton = document.createElement("button");

        logoutButton.id = "logoutButton";
        logoutButton.textContent = "تسجيل الخروج";

        logoutButton.addEventListener("click", async () => {

            const { error } = await supabaseClient.auth.signOut();

            if (error) {
                alert("تعذر تسجيل الخروج: " + error.message);
                return;
            }

            location.reload();
        });

        topbar.appendChild(logoutButton);
    }

    await loadAdminData();
}


// 8. LOGIN

document.getElementById("adminLoginForm")
    .addEventListener("submit", async (event) => {

        event.preventDefault();

        const email =
            document.getElementById("adminEmail").value.trim();

        const password =
            document.getElementById("adminPassword").value;

        const button =
            document.getElementById("loginButton");

        const message =
            document.getElementById("loginMessage");

        button.disabled = true;
        button.textContent = "جاري تسجيل الدخول...";
        message.textContent = "";

        const { data, error } = await supabaseClient.auth
            .signInWithPassword({ email, password });

        if (error) {

            message.textContent =
                "تعذر تسجيل الدخول. راجع البيانات.";

            button.disabled = false;
            button.textContent = "تسجيل الدخول";

            return;
        }

        const result = await verifyAdmin(data.user);

        if (!result.success) {

            await supabaseClient.auth.signOut();

            message.textContent = result.message;

            button.disabled = false;
            button.textContent = "تسجيل الدخول";

            return;
        }

        await showDashboard();
    });


// 9. CHECK EXISTING SESSION

async function checkAdminSession() {

    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {

        document.getElementById("loginMessage").textContent =
            "تعذر التحقق من جلسة الدخول.";

        return;
    }

    const user = data.session?.user;

    if (!user) {
        loginScreen.style.display = "flex";
        return;
    }

    const result = await verifyAdmin(user);

    if (result.success) {

        await showDashboard();

    } else {

        await supabaseClient.auth.signOut();

        loginScreen.style.display = "flex";

        document.getElementById("loginMessage").textContent =
            result.message;
    }
}


// 10. NAVIGATION

document.querySelectorAll(".menu-item[data-page]")
    .forEach(item => {

        item.addEventListener("click", event => {

            event.preventDefault();

            const pageId = item.dataset.page;

            document.querySelectorAll(".menu-item")
                .forEach(menu =>
                    menu.classList.remove("active")
                );

            item.classList.add("active");

            document.querySelectorAll(".page-section")
                .forEach(section =>
                    section.classList.remove("active")
                );

            const selectedPage =
                document.getElementById(pageId);

            if (selectedPage) {
                selectedPage.classList.add("active");
            }

            if (
                pageId === "cars" ||
                pageId === "companies"
            ) {
                loadAdminData();
            }
        });
    });


// 11. LOAD ALL ADMIN DATA

async function loadAdminData() {

    await loadCompanies();

    await loadCars();

    await updateStatistics();
}


// 12. LOAD COMPANIES

async function loadCompanies() {

    const { data, error } = await supabaseClient
        .from("companies")
        .select("id, name, logo_url, description, country, founded_year")
        .order("id", { ascending: true });

    if (error) {
        console.error("Companies error:", error.message);
        alert("حدث خطأ أثناء تحميل الشركات: " + error.message);
        return;
    }

    adminCompanies = data || [];
    // تحديث قائمة الشركات في نموذج السيارات
    const carCompany = document.getElementById("carCompany");

    if (carCompany) {
        carCompany.replaceChildren();

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "اختر الشركة";
        carCompany.appendChild(defaultOption);

        adminCompanies.forEach(company => {
            const option = document.createElement("option");
            option.value = company.id;
            option.textContent = company.name || "";
            carCompany.appendChild(option);
        });
    }

    if (companiesList) {
        companiesList.replaceChildren();

        adminCompanies.forEach(company => {
            const div = document.createElement("div");
            div.textContent = company.name || "";
            companiesList.appendChild(div);
        });
    }

    // عرض الشركات في الجدول
    renderCompanies();
}



// 13. LOAD CARS

async function loadCars() {

    const tableBody =
        document.getElementById("carsTableBody");

    tableBody.replaceChildren();

    const loadingRow =
        document.createElement("tr");

    const loadingCell =
        document.createElement("td");

    loadingCell.colSpan = 5;
    loadingCell.textContent = "جاري تحميل السيارات...";

    loadingRow.appendChild(loadingCell);
    tableBody.appendChild(loadingRow);

    const { data, error } = await supabaseClient
        .from("cars")
        .select(
            "id, name, company_id, model_year, image_url, specifications"
        )
        .order("model_year", { ascending: true });

    if (error) {

        console.error("Cars error:", error.message);

        tableBody.replaceChildren();

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent =
            "حدث خطأ أثناء تحميل السيارات.";

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    adminCars = data || [];

    renderCars(adminCars);
}


// 14. DISPLAY CARS

function renderCars(cars) {

    const tableBody =
        document.getElementById("carsTableBody");

    tableBody.replaceChildren();

    if (cars.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "لا توجد سيارات مسجلة.";

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    cars.forEach(car => {

        const row = document.createElement("tr");

        const imageCell = document.createElement("td");

        if (car.image_url) {

            const image = document.createElement("img");

            image.src = car.image_url;
            image.alt = car.name;
            image.className = "table-image";

            imageCell.appendChild(image);

        } else {

            imageCell.textContent = "لا توجد صورة";
        }

        const nameCell = document.createElement("td");
        nameCell.textContent = car.name;

        const companyCell = document.createElement("td");

        const company = adminCompanies.find(
            item => Number(item.id) === Number(car.company_id)
        );

        companyCell.textContent =
            company ? company.name : "غير محدد";

        const yearCell = document.createElement("td");
        yearCell.textContent = car.model_year;

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-button";
        editButton.textContent = "تعديل";
        editButton.dataset.action = "edit";
        editButton.dataset.id = car.id;

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "حذف";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = car.id;

        actionsCell.append(editButton, deleteButton);

        row.append(
            imageCell,
            nameCell,
            companyCell,
            yearCell,
            actionsCell
        );

        tableBody.appendChild(row);
    });
}


// 15. SEARCH CARS

document.getElementById("carSearch")
    .addEventListener("input", event => {

        const searchText =
            event.target.value.trim().toLowerCase();

        const filteredCars = adminCars.filter(car =>
            car.name.toLowerCase().includes(searchText)
        );

        renderCars(filteredCars);
    });


// 16. IMAGE UPLOAD ELEMENTS

const carImageInput =
    document.getElementById("carImageFile");

const carImageFile = carImageInput;

const imagePreview =
    document.getElementById("imagePreview");

let previewObjectUrl = null;


// 17. IMAGE PREVIEW

function showImagePreview(imageUrl, description = "") {

    imagePreview.replaceChildren();

    if (!imageUrl) {
        const text = document.createElement("p");
        text.textContent = "لم يتم اختيار صورة بعد.";
        imagePreview.appendChild(text);
        return;
    }

    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = "معاينة صورة السيارة";

    imagePreview.appendChild(image);

    if (description) {
        const text = document.createElement("p");
        text.textContent = description;
        imagePreview.appendChild(text);
    }
}


carImageFile.addEventListener("change", () => {

    const file = carImageFile.files[0];

    if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = null;
    }

    if (!file) {
        showImagePreview(null);
        return;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("صيغة الصورة غير مدعومة.");
        carImageFile.value = "";
        showImagePreview(null);
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("حجم الصورة أكبر من 5 ميجابايت.");
        carImageFile.value = "";
        showImagePreview(null);
        return;
    }

    previewObjectUrl = URL.createObjectURL(file);

    showImagePreview(
        previewObjectUrl,
        "معاينة الصورة المختارة"
    );
});


// 18. UPLOAD IMAGE TO SUPABASE

async function uploadCarImage(file, companyId) {
    if (!file || !(file instanceof File)) {
        throw new Error("الملف غير صالح.");
    }

    if (file.size > 5 * 1024 * 1024) {
        throw new Error("حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");
    }

    const extensionMap = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
        "image/gif": "gif"
    };

    const extension = extensionMap[file.type];

    if (!extension) {
        throw new Error("صيغة الصورة غير مدعومة.");
    }

    const randomName =
        Date.now() + "-" +
        Math.random().toString(36).slice(2) +
        "." + extension;

    const filePath =
        `${companyId}/${randomName}`;

    const { data, error } = await supabaseClient
        .storage
        .from("car-images")
        .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type
        });

    if (error) {

        throw new Error(
            "فشل رفع الصورة: " + error.message
        );
    }

    const { data: publicData } = supabaseClient
        .storage
        .from("car-images")
        .getPublicUrl(data.path);

    if (!publicData?.publicUrl) {

        throw new Error(
            "تعذر الحصول على رابط الصورة."
        );
    }

    return publicData.publicUrl;
}


// 19. FORM ELEMENTS

const carFormSection =
    document.getElementById("carFormSection");

const carForm =
    document.getElementById("carForm");


// 20. RESET FORM

function resetCarForm() {

    carForm.reset();

    document.getElementById("carId").value = "";

    document.getElementById("carFormTitle").textContent =
        "إضافة سيارة جديدة";

    document.getElementById("saveCar").textContent =
        "حفظ السيارة";
    document.getElementById("saveCar").disabled = false;
    document.getElementById("carFormMessage").textContent =
        "";

    if (previewObjectUrl) {

        URL.revokeObjectURL(previewObjectUrl);

        previewObjectUrl = null;
    }

    showImagePreview(null);
}


// 21. SHOW ADD CAR FORM

document.getElementById("showAddCar")
    .addEventListener("click", () => {

        resetCarForm();

        carFormSection.hidden = false;

        carFormSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });


// 22. CANCEL FORM

document.getElementById("cancelCar")
    .addEventListener("click", () => {

        resetCarForm();

        carFormSection.hidden = true;
    });


// 23. SAVE OR UPDATE CAR

carForm.addEventListener("submit", async event => {

    event.preventDefault();

    const saveButton =
        document.getElementById("saveCar");

    const message =
        document.getElementById("carFormMessage");

    const carId =
        document.getElementById("carId").value;

    const name =
        document.getElementById("carName").value.trim();

    const companyId =
        Number(document.getElementById("carCompany").value);

    const modelYear =
        Number(document.getElementById("carYear").value);

    const imageUrlInput =
        carImageInput.value.trim();

    const selectedFile =
        carImageFile.files[0];

    const specifications =
        document.getElementById("carSpecifications").value.trim();

    if (!name || !companyId || !modelYear) {

        message.textContent =
            "يرجى إكمال البيانات المطلوبة.";

        return;
    }

    const selectedCompany = adminCompanies.find(
        company => Number(company.id) === companyId
    );

    if (!selectedCompany) {

        message.textContent =
            "الشركة المختارة غير موجودة.";

        return;
    }

    if (selectedFile && selectedFile.size > 5 * 1024 * 1024) {

        message.textContent =
            "حجم الصورة يجب ألا يتجاوز 5 ميجابايت.";

        return;
    }

    const existingCar = carId
        ? adminCars.find(
            car => Number(car.id) === Number(carId)
        )
        : null;

    let imageUrl =
        imageUrlInput || existingCar?.image_url || null;

    saveButton.disabled = true;
    saveButton.textContent = "جاري الحفظ...";

    message.textContent = "";

    try {

        if (selectedFile) {

            message.textContent =
                "جاري رفع الصورة...";

            imageUrl = await uploadCarImage(
                selectedFile,
                companyId
            );
        }

        const carData = {
            name: name,
            company_id: companyId,
            model_year: modelYear,
            image_url: imageUrl,
            specifications: specifications || null
        };

        message.textContent =
            "جاري حفظ بيانات السيارة...";

        let result;

        if (carId) {

            result = await supabaseClient
                .from("cars")
                .update(carData)
                .eq("id", Number(carId));

        } else {

            result = await supabaseClient
                .from("cars")
                .insert([carData]);
        }
        if (result.error) throw result.error;

        message.textContent = carId
            ? "تم تحديث بيانات السيارة بنجاح"
            : "تمت إضافة السيارة بنجاح";

        await loadCars();
        resetCarForm();
    } catch (error) {
        console.error(error);
        saveButton.disabled = false;
        saveButton.textContent = "حفظ السيارة";
        message.textContent = "حدث خطأ أثناء حفظ السيارة";
    }
});
// ==========================================
// 24. EDIT AND DELETE CAR BUTTONS
// ==========================================

document.getElementById("carsTableBody").addEventListener("click", async event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const carId = Number(button.dataset.id);

    const car = adminCars.find(
        item => Number(item.id) === carId
    );

    if (!car) {
        alert("السيارة غير موجودة.");
        return;
    }

    // EDIT CAR
    if (action === "edit") {

        resetCarForm();

        document.getElementById("carId").value = car.id;
        document.getElementById("carName").value = car.name;
        document.getElementById("carCompany").value = car.company_id;
        document.getElementById("carYear").value = car.model_year;
        document.getElementById("carSpecifications").value =
            car.specifications || "";

        document.getElementById("carFormTitle").textContent =
            "تعديل بيانات السيارة";

        document.getElementById("saveCar").textContent =
            "حفظ التعديلات";

        if (car.image_url) {
            showImagePreview(car.image_url, "الصورة الحالية");
        }

        carFormSection.hidden = false;

        carFormSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        return;
    }

    // DELETE CAR
    if (action === "delete") {

        const confirmed = confirm(
            "هل أنت متأكد من حذف السيارة " + car.name + "؟"
        );

        if (!confirmed) return;

        button.disabled = true;

        try {

            const { error } = await supabaseClient
                .from("cars")
                .delete()
                .eq("id", carId);

            if (error) throw error;

            alert("تم حذف السيارة بنجاح.");

            await loadCars();

        } catch (error) {

            console.error(error);

            alert("حدث خطأ أثناء حذف السيارة: " + error.message);

            button.disabled = false;
        }
    }
});
// ==========================================
// 25. RENDER COMPANIES
// ==========================================

function renderCompanies(companiesToRender = adminCompanies) {

    const tableBody = document.getElementById("companiesTableBody");

    if (!tableBody) return;

    tableBody.replaceChildren();

    companiesToRender.forEach(company => {

        const row = document.createElement("tr");

        // Company logo
        const logoCell = document.createElement("td");

        if (company.logo_url) {
            try {
                const logoUrl = new URL(company.logo_url);

                if (logoUrl.protocol === "https:") {
                    const img = document.createElement("img");

                    img.src = logoUrl.href;
                    img.className = "company-logo";
                    img.alt = company.name || "لوجو الشركة";

                    logoCell.appendChild(img);
                } else {
                    logoCell.textContent = "رابط غير صالح";
                }
            } catch {
                logoCell.textContent = "رابط غير صالح";
            }
        } else {
            logoCell.textContent = "لا يوجد لوجو";
        }

        // Company name
        const nameCell = document.createElement("td");
        nameCell.textContent = company.name || "-";

        // Country
        const countryCell = document.createElement("td");
        countryCell.textContent = company.country || "-";

        // Founded year
        const yearCell = document.createElement("td");
        yearCell.textContent = company.founded_year || "-";

        // Action buttons
        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "edit-company";
        editButton.dataset.id = company.id;
        editButton.textContent = "تعديل";

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-company";
        deleteButton.dataset.id = company.id;
        deleteButton.textContent = "حذف";

        actionsCell.append(editButton, deleteButton);

        row.append(
            logoCell,
            nameCell,
            countryCell,
            yearCell,
            actionsCell
        );

        tableBody.appendChild(row);
    });
}
// ==========================================
// 26. SEARCH COMPANIES
// ==========================================

const companySearch = document.getElementById("companySearch");

if (companySearch) {

    companySearch.addEventListener("input", () => {

        const searchValue = companySearch.value.trim().toLowerCase();

        const filteredCompanies = adminCompanies.filter(company => {

            return (
                (company.name || "").toLowerCase().includes(searchValue) ||
                (company.country || "").toLowerCase().includes(searchValue)
            );

        });

        renderCompanies(filteredCompanies);

    });

}
// ==========================================
// COMPANY EDIT AND DELETE BUTTONS
// ==========================================

const companiesTableBody = document.getElementById("companiesTableBody");

if (companiesTableBody) {

    companiesTableBody.addEventListener("click", async (event) => {

        const editButton = event.target.closest(".edit-company");
        const deleteButton = event.target.closest(".delete-company");

        // EDIT COMPANY
        if (editButton) {

            const companyId = editButton.dataset.id;

            const company = adminCompanies.find(
                item => String(item.id) === String(companyId)
            );

            if (!company) return;

            document.getElementById("companyId").value = company.id;
            document.getElementById("companyName").value = company.name || "";
            document.getElementById("companyCountry").value = company.country || "";
            document.getElementById("companyFoundedYear").value = company.founded_year || "";
            document.getElementById("companyDescription").value = company.description || "";

            companyLogoFile.value = "";

            companyLogoPreview.replaceChildren();

            if (company.logo_url) {
                try {
                    const logoUrl = new URL(company.logo_url);

                    if (logoUrl.protocol === "https:") {
                        const img = document.createElement("img");

                        img.src = logoUrl.href;
                        img.alt = "لوجو الشركة";
                        img.style.width = "100px";
                        img.style.height = "100px";
                        img.style.objectFit = "contain";

                        companyLogoPreview.appendChild(img);
                    } else {
                        companyLogoPreview.textContent = "رابط الشعار غير صالح.";
                    }
                } catch {
                    companyLogoPreview.textContent = "رابط الشعار غير صالح.";
                }
            } else {
                companyLogoPreview.textContent = "لم يتم اختيار شعار جديد.";
            }

            document.getElementById("companyFormTitle").textContent = "تعديل بيانات الشركة";
            document.getElementById("saveCompany").textContent = "حفظ التعديلات";

            companyFormSection.hidden = false;

            companyFormSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            return;
        }

        // DELETE COMPANY
        if (deleteButton) {

            const companyId = deleteButton.dataset.id;

            const company = adminCompanies.find(
                item => String(item.id) === String(companyId)
            );

            if (!company) return;

            const confirmed = confirm(
                `هل أنت متأكد من حذف شركة ${company.name}؟`
            );

            if (!confirmed) return;

            try {

                const { error } = await supabaseClient
                    .from("companies")
                    .delete()
                    .eq("id", companyId);

                if (error) throw error;

                alert("تم حذف الشركة بنجاح.");

                await loadCompanies();
                await updateStatistics();

            } catch (error) {

                console.error("Delete company error:", error);

                alert("تعذر حذف الشركة: " + error.message);

            }
        }

    });

}
// ==========================================
// 27. SHOW ADD COMPANY FORM
// ==========================================

const showAddCompany = document.getElementById("showAddCompany");
const companyFormSection = document.getElementById("companyFormSection");
const companyForm = document.getElementById("companyForm");

if (showAddCompany) {

    showAddCompany.addEventListener("click", () => {

        companyForm.reset();

        document.getElementById("companyId").value = "";

        document.getElementById("companyLogoPreview").innerHTML = "";

        document.getElementById("companyFormMessage").textContent = "";

        companyFormSection.hidden = false;

        document.getElementById("companyName").focus();

        companyFormSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

}
// ==========================================
// 28. CANCEL COMPANY FORM
// ==========================================

const cancelCompany = document.getElementById("cancelCompany");

if (cancelCompany) {

    cancelCompany.addEventListener("click", () => {

        companyForm.reset();

        document.getElementById("companyId").value = "";

        document.getElementById("companyLogoPreview").innerHTML = "";

        document.getElementById("companyFormMessage").textContent = "";

        companyFormSection.hidden = true;

    });

}
// ==========================================
// 29. COMPANY LOGO PREVIEW
// ==========================================

const companyLogoFile = document.getElementById("companyLogoFile");
const companyLogoPreview = document.getElementById("companyLogoPreview");

if (companyLogoFile && companyLogoPreview) {

    companyLogoFile.addEventListener("change", () => {

        const file = companyLogoFile.files[0];

        companyLogoPreview.innerHTML = "";

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("من فضلك اختر ملف صورة صحيح.");
            companyLogoFile.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");
            companyLogoFile.value = "";
            return;
        }

        const image = document.createElement("img");

        image.src = URL.createObjectURL(file);
        image.alt = "معاينة لوجو الشركة";
        image.style.width = "100px";
        image.style.height = "100px";
        image.style.objectFit = "contain";

        companyLogoPreview.appendChild(image);

    });

}
// ==========================================
// 30. UPLOAD COMPANY LOGO
// ==========================================

async function uploadCompanyLogo(file) {

    if (!file) return null;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (!allowedTypes.includes(file.type)) {
        throw new Error("نوع الصورة غير مدعوم.");
    }

    if (file.size > 5 * 1024 * 1024) {
        throw new Error("حجم اللوجو يجب ألا يتجاوز 5 ميجابايت.");
    }

    const extension = file.name.split(".").pop().toLowerCase();

    const fileName =
        `companies/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

    const { error } = await supabaseClient.storage
        .from("car-images")
        .upload(fileName, file);

    if (error) throw error;

    const { data } = supabaseClient.storage
        .from("car-images")
        .getPublicUrl(fileName);

    return data.publicUrl;
}
// ==========================================
// 31. SAVE COMPANY
// ==========================================

if (companyForm) {

    companyForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const saveButton = document.getElementById("saveCompany");
        const message = document.getElementById("companyFormMessage");

        const companyId = document.getElementById("companyId").value;
        const name = document.getElementById("companyName").value.trim();
        const country = document.getElementById("companyCountry").value.trim();
        const foundedYear = document.getElementById("companyFoundedYear").value;
        const description = document.getElementById("companyDescription").value.trim();
        const logoFile = companyLogoFile.files[0];

        if (!name) {
            message.textContent = "من فضلك اكتب اسم الشركة.";
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "جاري الحفظ...";
        message.textContent = "";

        try {

            let logoUrl = null;

            if (logoFile) {
                logoUrl = await uploadCompanyLogo(logoFile);
            }

            const companyData = {
                name,
                country: country || null,
                founded_year: foundedYear ? Number(foundedYear) : null,
                description: description || null
            };

            if (logoUrl) {
                companyData.logo_url = logoUrl;
            }

            let result;

            if (companyId) {

                result = await supabaseClient
                    .from("companies")
                    .update(companyData)
                    .eq("id", companyId);

            } else {

                result = await supabaseClient
                    .from("companies")
                    .insert([companyData]);

            }

            if (result.error) {
                throw result.error;
            }

            message.textContent = "تم حفظ الشركة بنجاح.";

            companyForm.reset();
            companyLogoPreview.innerHTML = "";
            companyFormSection.hidden = true;

            await loadCompanies();
            await updateStatistics();

        } catch (error) {

            console.error("Save company error:", error);

            message.textContent = "حدث خطأ أثناء الحفظ: " + error.message;

        } finally {

            saveButton.disabled = false;
            saveButton.textContent = "حفظ الشركة";

        }

    });

}
// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

async function updateStatistics() {

    const companiesCount = document.getElementById("companiesCount");
    const carsCount = document.getElementById("carsCount");

    const { count: companies, error: companiesError } = await supabaseClient
        .from("companies")
        .select("*", { count: "exact", head: true });

    const { count: cars, error: carsError } = await supabaseClient
        .from("cars")
        .select("*", { count: "exact", head: true });

    if (companiesError) {
        console.error("Companies count error:", companiesError.message);
    } else if (companiesCount) {
        companiesCount.textContent = companies ?? 0;
    }

    if (carsError) {
        console.error("Cars count error:", carsError.message);
    } else if (carsCount) {
        carsCount.textContent = cars ?? 0;
    }
}
// ==========================================
// 32. WEBSITE SETTINGS
// ==========================================

const settingsForm = document.getElementById("settingsForm");

async function loadSiteSettings() {

    if (!settingsForm) return;

    const message = document.getElementById("settingsMessage");

    try {

        const { data, error } = await supabaseClient
            .from("site_settings")
            .select("*")
            .eq("id", 1)
            .single();

        if (error) throw error;

        document.getElementById("siteName").value = data.site_name || "";
        document.getElementById("siteDescription").value = data.site_description || "";
        document.getElementById("siteLogo").value = data.site_logo || "";
        document.getElementById("contactPhone").value = data.contact_phone || "";
        document.getElementById("facebookUrl").value = data.facebook_url || "";
        document.getElementById("instagramUrl").value = data.instagram_url || "";
        document.getElementById("youtubeUrl").value = data.youtube_url || "";
        document.getElementById("maintenanceMode").checked =
            data.maintenance_mode || false;

    } catch (error) {

        console.error("Load settings error:", error);

        if (message) {
            message.textContent = "حدث خطأ أثناء تحميل الإعدادات.";
        }

    }
}


// SAVE SETTINGS

if (settingsForm) {

    settingsForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const saveButton = settingsForm.querySelector('button[type="submit"]');
        const message = document.getElementById("settingsMessage");

        saveButton.disabled = true;
        saveButton.textContent = "جاري الحفظ...";
        message.textContent = "";

        const settingsData = {
            id: 1,
            site_name: document.getElementById("siteName").value.trim(),
            site_description: document.getElementById("siteDescription").value.trim(),
            site_logo: document.getElementById("siteLogo").value.trim(),
            contact_phone: document.getElementById("contactPhone").value.trim(),
            facebook_url: document.getElementById("facebookUrl").value.trim(),
            instagram_url: document.getElementById("instagramUrl").value.trim(),
            youtube_url: document.getElementById("youtubeUrl").value.trim(),
            maintenance_mode: document.getElementById("maintenanceMode").checked,
            updated_at: new Date().toISOString()
        };

        try {

            const { error } = await supabaseClient
                .from("site_settings")
                .upsert(settingsData, { onConflict: "id" });

            if (error) throw error;

            message.textContent = "تم حفظ إعدادات الموقع بنجاح.";

        } catch (error) {

            console.error("Save settings error:", error);

            message.textContent = "حدث خطأ أثناء الحفظ: " + error.message;

        } finally {

            saveButton.disabled = false;
            saveButton.textContent = "حفظ الإعدادات";

        }

    });

}


// LOAD SETTINGS WHEN OPENING SETTINGS SECTION

const settingsNav = document.querySelector('[data-section="settings"]');

if (settingsNav) {

    settingsNav.addEventListener("click", loadSiteSettings);

}
// CHECK ADMIN SESSION ON PAGE LOAD
checkAdminSession();
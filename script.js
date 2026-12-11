const SUPABASE_URL = "https://znwnwxljpndbigzkuksd.supabase.co";
const SUPABASE_KEY = "sb_publishable_iKT_b4retuk29moX8ripQw_QGgrudcf";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// التحقق من روابط الصور
function getSafeImageUrl(url) {
    if (!url || typeof url !== "string") return "";

    try {
        const parsedUrl = new URL(url, window.location.href);

        if (
            parsedUrl.protocol === "https:" ||
            parsedUrl.origin === window.location.origin
        ) {
            return parsedUrl.href;
        }

        return "";
    } catch {
        return "";
    }
}

/* =========================
   MAINTENANCE MODE
========================= */

async function checkMaintenanceMode() {
    try {
        const { data, error } = await supabaseClient
            .from("site_settings")
            .select("maintenance_mode")
            .eq("id", 1)
            .maybeSingle();

        if (error) {
            console.error("Maintenance check error:", error.message);
            return false;
        }

        if (!data || data.maintenance_mode !== true) {
            return false;
        }

        showMaintenanceScreen();
        return true;

    } catch (error) {
        console.error("Maintenance connection error:", error);
        return false;
    }
}

function showMaintenanceScreen() {

    if (document.getElementById("maintenanceScreen")) return;

    document.body.classList.add("maintenance-active");

    const maintenanceScreen = document.createElement("div");
    maintenanceScreen.id = "maintenanceScreen";

    maintenanceScreen.innerHTML = `
        <style>
            body.maintenance-active {
                margin: 0 !important;
                background: #080808 !important;
                overflow: hidden !important;
            }

            body.maintenance-active > *:not(#maintenanceScreen) {
                display: none !important;
            }

            #maintenanceScreen {
                position: fixed;
                inset: 0;
                z-index: 999999;
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                padding: 25px;
                box-sizing: border-box;
                background:
                    radial-gradient(
                        circle at center,
                        #242016 0%,
                        #11100d 45%,
                        #050505 100%
                    );
                color: #fff;
                font-family: 'Tajawal', sans-serif;
                text-align: center;
            }

            #maintenanceScreen .maintenance-content {
                width: 100%;
                max-width: 550px;
                padding: 40px 25px;
                border: 1px solid rgba(214,181,109,.35);
                border-radius: 18px;
                background: rgba(15,15,15,.85);
                box-shadow: 0 0 50px rgba(214,181,109,.08);
            }

            #maintenanceScreen .maintenance-logo {
                color: #d6b56d;
                font-family: 'Montserrat', sans-serif;
                font-size: clamp(27px, 6vw, 42px);
                font-weight: 700;
                letter-spacing: 3px;
                margin-bottom: 30px;
            }

            #maintenanceScreen .maintenance-line {
                width: 75px;
                height: 3px;
                margin: 0 auto 25px;
                background: #d6b56d;
                border-radius: 5px;
            }

            #maintenanceScreen h1 {
                color: #d6b56d;
                font-size: clamp(25px, 5vw, 34px);
                margin: 0 0 18px;
            }

            #maintenanceScreen p {
                color: #c5c5c5;
                font-size: 17px;
                line-height: 2;
                margin: 0;
            }

            #maintenanceScreen .maintenance-footer {
                display: block;
                margin-top: 35px;
                color: #777;
                font-family: 'Montserrat', sans-serif;
                font-size: 12px;
                letter-spacing: 1px;
            }
        </style>

        <div class="maintenance-content">
            <div class="maintenance-logo">M.H.S MOTOR</div>
            <div class="maintenance-line"></div>
            <h1>الموقع تحت الصيانة</h1>
            <p>
                نعمل حاليًا على تطوير وتحسين الموقع
                لتقديم تجربة أفضل لكم.
            </p>
            <p>نعود إليكم قريبًا.</p>
            <span class="maintenance-footer">
                M.H.S MOTOR © 2026
            </span>
        </div>
    `;

    document.body.appendChild(maintenanceScreen);
}

/* =========================
   CHECK MAINTENANCE FIRST
========================= */

const maintenanceReady = checkMaintenanceMode();

/* =========================
   MAIN WEBSITE FUNCTIONS
========================= */

document.addEventListener("DOMContentLoaded", async () => {

    const isMaintenance = await maintenanceReady;

    if (isMaintenance) return;

    /* INTRO VIDEO */

    const introScreen = document.getElementById("introScreen");
    const introTitle = document.getElementById("introTitle");
    const introVideo = document.getElementById("introVideo");
    const skipButton = document.getElementById("skipIntro");
    const mainWebsite = document.getElementById("mainWebsite");

    function showWebsite() {
        if (introVideo) introVideo.pause();
        if (introScreen) introScreen.style.display = "none";
        if (mainWebsite) mainWebsite.style.display = "block";
    }

    if (skipButton) {
        skipButton.addEventListener("click", showWebsite);
    }

    if (window.location.hash === "#companies") {
        showWebsite();
    } else if (introTitle && introVideo && introScreen) {

        introTitle.addEventListener("animationend", () => {
            introTitle.style.display = "none";
            introVideo.style.display = "block";

            if (skipButton) {
                skipButton.style.display = "block";
            }

            introVideo.play().catch((error) => {
                console.error("Video playback error:", error);
                showWebsite();
            });

        }, { once: true });

        introVideo.addEventListener("ended", showWebsite);
        introVideo.addEventListener("error", showWebsite);
    }

    /* COMPANY SEARCH */

    const openSearch = document.getElementById("openSearch");
    const searchPanel = document.getElementById("searchPanel");
    const companySearch = document.getElementById("companySearch");
    const searchMessage = document.getElementById("searchMessage");
    const companiesSection = document.getElementById("companies");

    if (openSearch && searchPanel && companySearch && searchMessage) {

        let resultsBox = document.getElementById("searchResults");

        if (!resultsBox) {
            resultsBox = document.createElement("div");
            resultsBox.id = "searchResults";
            resultsBox.className = "mhs-search-results";
            searchMessage.after(resultsBox);
        }

        function normalizeText(text) {
            return text
                .toLowerCase()
                .replace(/[-_]/g, " ")
                .replace(/\s+/g, " ")
                .trim();
        }

        function searchCompanies() {

            const searchText = normalizeText(companySearch.value);

            const cards = document.querySelectorAll(
                "#companiesGrid .company-card"
            );

            resultsBox.innerHTML = "";

            if (!searchText) {
                searchMessage.textContent = "اكتب اسم الشركة للبحث عنها";
                return;
            }

            let found = 0;

            cards.forEach((card) => {

                const nameElement = card.querySelector("h3");
                if (!nameElement) return;

                const companyName = nameElement.textContent.trim();

                const matches = normalizeText(companyName)
                    .includes(searchText);

                if (matches) {
                    found++;

                    const originalLink = card.closest("a");

                    const result = document.createElement(
                        originalLink ? "a" : "div"
                    );

                    result.className = "mhs-search-result";
                    result.textContent = companyName;

                    if (originalLink) {
                        result.href = originalLink.href;
                    }

                    resultsBox.appendChild(result);
                }
            });

            if (found > 0) {
                searchMessage.textContent =
                    "تم العثور على " + found + " نتيجة";
            } else {
                searchMessage.textContent =
                    "لم يتم العثور على شركة بهذا الاسم";
            }
        }

        openSearch.addEventListener("click", () => {

            searchPanel.classList.toggle("active");

            if (searchPanel.classList.contains("active")) {
                companySearch.focus();
            } else {
                companySearch.value = "";
                searchCompanies();
            }
        });

        companySearch.addEventListener("input", searchCompanies);

        companySearch.addEventListener("keydown", (event) => {

            if (event.key === "Enter") {
                event.preventDefault();

                if (companiesSection) {
                    companiesSection.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                }
            }
        });
    }

    /* FOUNDER MODAL */

    const openFounder = document.getElementById("openFounder");
    const closeFounder = document.getElementById("closeFounder");
    const founderOverlay = document.getElementById("founderOverlay");

    const founderCard = founderOverlay
        ? founderOverlay.querySelector(".mhs-founder-card")
        : null;

    let savedScrollPosition = 0;

    if (founderCard) {
        founderCard.setAttribute("tabindex", "0");
    }

    function showFounder() {

        if (!founderOverlay || !founderCard) return;

        savedScrollPosition = window.scrollY;

        document.body.style.position = "fixed";
        document.body.style.top = `-${savedScrollPosition}px`;
        document.body.style.width = "100%";

        document.body.classList.add("founder-open");
        founderOverlay.classList.add("active");

        founderCard.scrollTop = 0;
        founderCard.focus();
    }

    function hideFounder() {

        if (
            !founderOverlay ||
            !founderOverlay.classList.contains("active")
        ) {
            return;
        }

        founderOverlay.classList.remove("active");
        document.body.classList.remove("founder-open");

        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.width = "";

        window.scrollTo(0, savedScrollPosition);

        if (openFounder) {
            openFounder.focus();
        }
    }

    if (openFounder && closeFounder && founderOverlay) {

        openFounder.addEventListener("click", showFounder);
        closeFounder.addEventListener("click", hideFounder);

        founderOverlay.addEventListener("click", (event) => {
            if (event.target === founderOverlay) {
                hideFounder();
            }
        });

        document.addEventListener("keydown", (event) => {

            if (!founderOverlay.classList.contains("active")) return;

            if (event.key === "Escape") {
                hideFounder();
                return;
            }

            if (
                event.key === "ArrowDown" ||
                event.key === "ArrowUp" ||
                event.key === "PageDown" ||
                event.key === "PageUp" ||
                event.key === "Home" ||
                event.key === "End"
            ) {

                event.preventDefault();

                if (event.key === "ArrowDown") {
                    founderCard.scrollBy({
                        top: 70,
                        behavior: "smooth"
                    });
                }

                if (event.key === "ArrowUp") {
                    founderCard.scrollBy({
                        top: -70,
                        behavior: "smooth"
                    });
                }

                if (event.key === "PageDown") {
                    founderCard.scrollBy({
                        top: founderCard.clientHeight * 0.8,
                        behavior: "smooth"
                    });
                }

                if (event.key === "PageUp") {
                    founderCard.scrollBy({
                        top: -founderCard.clientHeight * 0.8,
                        behavior: "smooth"
                    });
                }

                if (event.key === "Home") {
                    founderCard.scrollTo({
                        top: 0,
                        behavior: "smooth"
                    });
                }

                if (event.key === "End") {
                    founderCard.scrollTo({
                        top: founderCard.scrollHeight,
                        behavior: "smooth"
                    });
                }
            }
        });
    }

    /* BACK BUTTON */

    const backButton = document.querySelector(".back-button");

    if (backButton) {
        window.addEventListener("scroll", function () {

            if (window.scrollY > 100) {
                backButton.classList.add("show-back-button");
            } else {
                backButton.classList.remove("show-back-button");
            }

        });
    }

});

/* =========================
   LOAD COMPANIES
========================= */

// الشركات الأساسية: بياناتها من الكود المحلي
const defaultCompanies = [
    {
        name: "MERCEDES-BENZ",
        key: "mercedesbenz",
        image: "images/mercedes.png.jpeg",
        page: "mercedes.html"
    },
    {
        name: "BMW",
        key: "bmw",
        image: "images/bmw.png.jpeg",
        page: "bmw.html"
    },
    {
        name: "TOYOTA",
        key: "toyota",
        image: "images/toyota.png.jpeg",
        page: "toyota.html"
    },
    {
        name: "HONDA",
        key: "honda",
        image: "images/honda.png.jpeg",
        page: "honda.html"
    }
];

// توحيد أسماء الشركات لمنع التكرار
function normalizeCompanyName(name) {
    return String(name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .trim();
}

async function loadCompanies() {

    const isMaintenance = await maintenanceReady;
    if (isMaintenance) return;

    const companiesGrid = document.getElementById("companiesGrid");
    if (!companiesGrid) return;

    // عرض الشركات الأربعة من الكود المحلي
    companiesGrid.innerHTML = "";

    defaultCompanies.forEach((company) => {

        const link = document.createElement("a");
        link.href = company.page;
        link.style.textDecoration = "none";
        link.style.color = "inherit";

        const card = document.createElement("div");
        card.className = "car-card";

        const image = document.createElement("img");
        image.src = new URL(company.image, document.baseURI).href;
        image.alt = company.name;
        image.loading = "lazy";

        const title = document.createElement("h3");
        title.textContent = company.name;

        card.appendChild(image);
        card.appendChild(title);
        link.appendChild(card);
        companiesGrid.appendChild(link);
    });

    // جلب الشركات من Supabase
    const { data, error } = await supabaseClient
        .from("companies")
        .select("id, name, logo_url")
        .order("id", { ascending: true });

    if (error) {
        console.error("Error loading additional companies:", error.message);
        return;
    }

    // استبعاد الشركات الأساسية بناءً على الاسم بعد توحيده
    const defaultKeys = new Set(
        defaultCompanies.map(company =>
            normalizeCompanyName(company.name)
        )
    );

    const additionalCompanies = (data || []).filter(company => {
        const companyKey = normalizeCompanyName(company.name);
        return companyKey && !defaultKeys.has(companyKey);
    });

    // عرض الشركات الإضافية فقط
    additionalCompanies.forEach((company) => {

        const link = document.createElement("a");
        link.href = "#companies";
        link.style.textDecoration = "none";
        link.style.color = "inherit";

        const card = document.createElement("div");
        card.className = "company-card";

        const image = document.createElement("img");
        const safeImage = getSafeImageUrl(company.logo_url);

        if (safeImage) {
            image.src = safeImage;
        }

        image.alt = company.name || "Company";
        image.loading = "lazy";

        const title = document.createElement("h3");
        title.textContent = company.name || "شركة جديدة";

        card.appendChild(image);
        card.appendChild(title);
        link.appendChild(card);
        companiesGrid.appendChild(link);
    });

    console.log("Default companies loaded:", defaultCompanies);
    console.log("Additional companies loaded:", additionalCompanies);
}

loadCompanies();

/* =========================
   LOAD CARS
========================= */

async function loadCars() {

    const isMaintenance = await maintenanceReady;
    if (isMaintenance) return;

    const carsGrid = document.getElementById("carsGrid");

    if (!carsGrid) return;

    const companyId = Number(carsGrid.dataset.companyId);

    carsGrid.textContent = "جاري تحميل السيارات...";

    const { data, error } = await supabaseClient
        .from("cars")
        .select("*")
        .eq("company_id", companyId)
        .order("model_year", { ascending: true });

    if (error) {
        console.error("Error loading cars:", error.message);
        carsGrid.textContent = "حدث خطأ أثناء تحميل السيارات.";
        return;
    }

    if (!data || data.length === 0) {
        carsGrid.textContent = "لا توجد سيارات مسجلة حاليًا.";
        return;
    }

    const defaultImages = {

        "Benz Patent-Motorwagen":
            "images/benz-patent-motorwagen.jpg.jpeg",

        "Benz Motor-Velocipede":
            "images/benz-velo-1894.jpg.jpeg",

        "Mercedes 35 PS":
            "images/mercedes-35hp-1901.jpg.jpeg",

        "Mercedes-Benz 300 SL Gullwing":
            "images/mercedes-300sl-1954.jpg.jpeg",

        "Mercedes-Benz GLA 350 4MATIC Electric":
            "images/mercedes-gla-2028-jpg.jpeg",

        "BMW 3/15": "images/bmw-3-15-1929.jpg",
        "BMW 328": "images/bmw-328-1936.jpg",
        "BMW 507": "images/bmw-507-1956.jpg",
        "BMW M3 Competition": "images/bmw-m3-2025.jpg",
        "BMW i3 50 xDrive": "images/bmw-i3-2027.jpg"
    };

    carsGrid.innerHTML = "";

    data.forEach((car) => {

        const card = document.createElement("div");
        card.className = "company-card";

        const image = document.createElement("img");

        image.src = getSafeImageUrl(
            car.image_url || defaultImages[car.name] || ""
        );

        image.alt = car.name;
        image.loading = "lazy";

        const title = document.createElement("h3");
        title.textContent = car.name;

        const year = document.createElement("p");
        year.textContent = "سنة الصنع: " + car.model_year;

        card.appendChild(image);
        card.appendChild(title);
        card.appendChild(year);

        if (car.specifications) {

            const info = document.createElement("div");
            info.className = "car-info";

            const lines = car.specifications.split("\n");

            lines.forEach((line) => {
                const paragraph = document.createElement("p");
                paragraph.textContent = line;
                info.appendChild(paragraph);
            });

            card.appendChild(info);
        }

        carsGrid.appendChild(card);

    });

    console.log("Cars loaded successfully:", data);
}

loadCars();
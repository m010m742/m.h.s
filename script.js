document.addEventListener("DOMContentLoaded", () => {

    /* =========================
       INTRO VIDEO
    ========================= */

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


    /* =========================
       COMPANY SEARCH
    ========================= */

    const openSearch = document.getElementById("openSearch");
    const searchPanel = document.getElementById("searchPanel");
    const companySearch = document.getElementById("companySearch");
    const searchMessage = document.getElementById("searchMessage");
    const companiesSection = document.getElementById("companies");

    if (openSearch && searchPanel && companySearch && searchMessage) {

        // إنشاء مكان لعرض نتائج البحث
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
                const matches = normalizeText(companyName).includes(searchText);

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

        // الضغط على Enter ينزل لنتائج البحث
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


    /* =========================
       FOUNDER MODAL
    ========================= */

    const openFounder = document.getElementById("openFounder");
    const closeFounder = document.getElementById("closeFounder");
    const founderOverlay = document.getElementById("founderOverlay");
    const founderCard = founderOverlay
        ? founderOverlay.querySelector(".mhs-founder-card")
        : null;

    let savedScrollPosition = 0;

    if (founderCard) {
        // جعل النافذة قابلة للتحكم بالكيبورد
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

        if (!founderOverlay ||
            !founderOverlay.classList.contains("active")) {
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

            // تحريك محتوى نافذة المؤسس بأسهم الكيبورد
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
    // إظهار زر الرجوع عند النزول لأسفل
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
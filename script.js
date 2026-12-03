document.addEventListener("DOMContentLoaded", () => {

    const introScreen = document.getElementById("introScreen");
    const introTitle = document.getElementById("introTitle");
    const introVideo = document.getElementById("introVideo");
    const skipButton = document.getElementById("skipIntro");
    skipButton.addEventListener("click", () => {
        introVideo.pause();
        introScreen.style.display = "none";
        mainWebsite.style.display = "block";
    });
    const mainWebsite = document.getElementById("mainWebsite");
    if (window.location.hash === "#companies") {
        introScreen.style.display = "none";
        mainWebsite.style.display = "block";
        return;
    }

    // Wait until the title animation finishes
    introTitle.addEventListener("animationend", () => {

        // Hide the title
        introTitle.style.display = "none";

        // Show the video
        introVideo.style.display = "block";
        skipButton.style.display = "block";

        // Play the video
        introVideo.play().catch((error) => {

            console.error("Video playback error:", error);

            // Show the website if video cannot play
            introScreen.style.display = "none";
            mainWebsite.style.display = "block";

        });

    }, { once: true });

    // Show the website after the video ends
    introVideo.addEventListener("ended", () => {

        introScreen.style.display = "none";
        mainWebsite.style.display = "block";

    });

    // Handle video loading errors
    introVideo.addEventListener("error", () => {

        console.error("Video file could not be loaded.");

        introScreen.style.display = "none";
        mainWebsite.style.display = "block";

    });

});

// ======================================
// SANJAI PT - PORTFOLIO JAVASCRIPT
// ======================================

document.addEventListener("DOMContentLoaded", () => {

    // 1. AUTOMATIC FOOTER YEAR

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    // 2. SMOOTH NAVIGATION

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", function(event) {

            const target = document.querySelector(
                this.getAttribute("href")
            );

            if (target) {
                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        });

    });


    // 3. TYPING ANIMATION

    const typingElement = document.getElementById("typing-text");

    if (typingElement) {

        const words = [
            "AI Developer",
            "Python Programmer",
            "Data Science Enthusiast",
            "Software Developer"
        ];

        let wordIndex = 0;
        let charIndex = 0;
        let deleting = false;

        function typeEffect() {

            const currentWord = words[wordIndex];

            if (!deleting) {

                typingElement.textContent =
                    currentWord.substring(0, charIndex + 1);

                charIndex++;

                if (charIndex === currentWord.length) {
                    deleting = true;
                    setTimeout(typeEffect, 1300);
                    return;
                }

            } else {

                typingElement.textContent =
                    currentWord.substring(0, charIndex - 1);

                charIndex--;

                if (charIndex === 0) {
                    deleting = false;
                    wordIndex = (wordIndex + 1) % words.length;
                }

            }

            setTimeout(typeEffect, deleting ? 45 : 100);
        }

        typeEffect();
    }


    // 4. BACK TO TOP BUTTON

    const topButton = document.getElementById("back-to-top");

    if (topButton) {

        window.addEventListener("scroll", () => {

            if (window.scrollY > 300) {
                topButton.classList.add("visible");
            } else {
                topButton.classList.remove("visible");
            }

        });

        topButton.addEventListener("click", () => {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    }


    // 5. CONTACT FORM SUBMISSION

    const form = document.getElementById("contact-form");
    const status = document.getElementById("form-status");
    const sendButton = document.getElementById("send-btn");

    if (form && status && sendButton) {

        form.addEventListener("submit", async function(event) {

            event.preventDefault();

            status.textContent = "Sending your message...";

            sendButton.disabled = true;
            sendButton.textContent = "Sending...";

            const formData = new FormData(form);

            const data = {
                name: formData.get("name"),
                email: formData.get("email"),
                subject: formData.get("subject"),
                message: formData.get("message"),
                website: formData.get("website")
            };

            try {

                const response = await fetch("/contact", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(data)

                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Unable to send your message."
                    );
                }

                status.textContent = result.message;

                form.reset();

            } catch (error) {

                status.textContent =
                    error.message ||
                    "Something went wrong. Please try again.";

            } finally {

                sendButton.disabled = false;
                sendButton.textContent = "Send Message";

            }

        });

    }

});

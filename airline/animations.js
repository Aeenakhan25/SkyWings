document.addEventListener("DOMContentLoaded", () => {
    // Scroll Reveal Animation
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                scrollObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll(".scroll-reveal").forEach(el => {
        scrollObserver.observe(el);
    });

    // Button Loading Spinner on Form Submit
    const forms = document.querySelectorAll("form");
    forms.forEach(form => {
        form.addEventListener("submit", (e) => {
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.classList.add("btn-loading");
                setTimeout(() => {
                    if (submitBtn.classList.contains("btn-loading")) {

                    }
                }, 2000);
            }
        });
    });
});

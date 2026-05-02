document.addEventListener("DOMContentLoaded", () => {
    console.log("About page loaded.");

    const valueIcons = document.querySelectorAll(".value-item i");
    valueIcons.forEach(icon => {
        icon.style.color = "#007BFF";
    });
});

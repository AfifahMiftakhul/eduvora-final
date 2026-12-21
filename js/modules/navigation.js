
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-nav-toggle]").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelector("[data-sidebar]")
                ?.classList.toggle("active");
        });
    });

    document.querySelectorAll("[data-sidebar-close]").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelector("[data-sidebar]")
                ?.classList.remove("active");
        });
    });
});

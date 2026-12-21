
(() => {
    function show(message, type = "success") {
        const notification = document.createElement("div");

        notification.className = `eduvora-notification ${type}`;
        notification.textContent = message;

        Object.assign(notification.style, {
            position: "fixed",
            right: "20px",
            bottom: "20px",
            zIndex: "9999",
            padding: "14px 20px",
            borderRadius: "10px",
            background: type === "error" ? "#b42318" : "#16794b",
            color: "#fff",
            boxShadow: "0 4px 15px rgba(0,0,0,.15)"
        });

        document.body.appendChild(notification);

        setTimeout(() => notification.remove(), 3500);
    }

    window.EduvoraNotify = { show };
})();

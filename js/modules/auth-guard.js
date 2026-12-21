
(() => {
    "use strict";

    async function protect(roles) {
        const user = window.EduvoraAuth?.currentUser();

        if (!user) {
            location.href = "../auth/login.html";
            return null;
        }

        if (!roles.includes(user.role)) {
            const routes = {
                admin: "../admin/dashboard.html",
                parent: "../parent/dashboard.html",
                teacher: "../teacher/dashboard.html"
            };

            location.href = routes[user.role] || "../auth/login.html";
            return null;
        }

        return user;
    }

    window.EduvoraAuthGuard = { protect };
})();

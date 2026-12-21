
// ==========================================
// EDUVORA - DATA DEMO BERSAMA
// Sumber data guru untuk Admin dan Orang Tua
// ==========================================

(() => {
    const STORAGE_KEY = "eduvora_teachers_v1";

    const INITIAL_TEACHERS = [
        {
            id: "guru-001",
            name: "Annisa Safitri",
            initial: "AS",
            subject: "Bahasa Inggris",
            education: "S1 Pendidikan",
            gender: "Perempuan",
            district: "Depok",
            grades: "SD kelas 1–6",
            days: "Senin, Rabu, Jumat",
            times: "Sore",
            experience: "2 tahun",
            price: 60000,
            rating: 4.9,
            verified: true,
            description: "Pendekatan sabar, materi disesuaikan dengan kebutuhan murid."
        },
        {
            id: "guru-002",
            name: "Rizki Nurfadilah",
            initial: "RN",
            subject: "Matematika",
            education: "S1 Pendidikan",
            gender: "Perempuan",
            district: "Gamping",
            grades: "SD kelas 1–6",
            days: "Selasa, Kamis, Sabtu",
            times: "Pagi, Siang",
            experience: "3 tahun",
            price: 55000,
            rating: 4.8,
            verified: false,
            description: "Pembelajaran matematika dengan latihan bertahap."
        }
    ];

    // Membaca data guru dari localStorage
    function readTeachers() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);

            if (raw) {
                const parsed = JSON.parse(raw);

                if (Array.isArray(parsed)) {
                    return parsed;
                }
            }
        } catch (error) {
            console.error("Gagal membaca data guru:", error);
        }

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(INITIAL_TEACHERS)
        );

        return [...INITIAL_TEACHERS];
    }

    // Menyimpan perubahan data guru
    function saveTeachers(teachers) {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(teachers)
        );

        window.dispatchEvent(
            new CustomEvent("eduvora:teachers-updated")
        );
    }

    // Mengamankan teks sebelum dimasukkan ke HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    // API data bersama untuk seluruh halaman Eduvora
    window.EduvoraTeachers = {
        storageKey: STORAGE_KEY,

        getAll: readTeachers,

        getVerified: () =>
            readTeachers().filter(
                teacher => teacher.verified === true
            ),

        save: saveTeachers,

        escapeHTML
    };

    // Kompatibilitas dengan kode lama
    window.EDUVORA_DEMO_TEACHERS = readTeachers();

})();

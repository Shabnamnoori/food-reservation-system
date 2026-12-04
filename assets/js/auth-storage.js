const AuthStorage = {

    USERS_KEY: "frs_users",
    CURRENT_USER_KEY: "frs_current_user",

    // دریافت فهرست کاربران
    getUsers: function () {

        try {
            const users = localStorage.getItem(this.USERS_KEY);
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error("خطا در خواندن کاربران:", error);
            return [];
        }

    },

    // ذخیره فهرست کاربران
    saveUsers: function (users) {

        localStorage.setItem(
            this.USERS_KEY,
            JSON.stringify(users)
        );

    },

    // رمزنگاری آزمایشی رمز عبور با SHA-256
    hashPassword: async function (password) {

        if (!window.crypto || !window.crypto.subtle) {
            throw new Error("مرورگر از Web Crypto پشتیبانی نمی‌کند.");
        }

        const data = new TextEncoder().encode(password);

        const hashBuffer = await crypto.subtle.digest("SHA-256", data);

        const hashArray = Array.from(new Uint8Array(hashBuffer));

        return hashArray
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");

    },

    // ثبت نام کاربر
    register: async function (userData) {

        const users = this.getUsers();

        const email = userData.email.trim().toLowerCase();

        // بررسی ایمیل تکراری
        const existingUser = users.find(function (user) {
            return user.email === email;
        });

        if (existingUser) {
            return {
                success: false,
                message: "این ایمیل قبلاً ثبت‌نام کرده است."
            };
        }

        const passwordHash = await this.hashPassword(userData.password);

        const newUser = {
            id: Date.now().toString(),
            name: userData.name.trim(),
            email: email,
            passwordHash: passwordHash,
            role: "customer",
            createdAt: new Date().toISOString()
        };

        users.push(newUser);

        this.saveUsers(users);

        return {
            success: true,
            message: "ثبت‌نام با موفقیت انجام شد.",
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        };

    },

    // ورود کاربر
    login: async function (email, password) {

        const users = this.getUsers();

        const normalizedEmail = email.trim().toLowerCase();

        const user = users.find(function (item) {
            return item.email === normalizedEmail;
        });

        if (!user) {
            return {
                success: false,
                message: "کاربری با این ایمیل پیدا نشد."
            };
        }

        const passwordHash = await this.hashPassword(password);

        if (user.passwordHash !== passwordHash) {
            return {
                success: false,
                message: "رمز عبور اشتباه است."
            };
        }

        const currentUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        localStorage.setItem(
            this.CURRENT_USER_KEY,
            JSON.stringify(currentUser)
        );

        return {
            success: true,
            message: "ورود موفقیت‌آمیز بود.",
            user: currentUser
        };

    },

    // دریافت کاربر واردشده
    getCurrentUser: function () {

        try {
            const user = localStorage.getItem(this.CURRENT_USER_KEY);
            return user ? JSON.parse(user) : null;
        } catch (error) {
            return null;
        }

    },

    // بررسی وضعیت ورود
    isLoggedIn: function () {
        return this.getCurrentUser() !== null;
    },

    // خروج از حساب
    logout: function () {

        localStorage.removeItem(this.CURRENT_USER_KEY);

    }

};
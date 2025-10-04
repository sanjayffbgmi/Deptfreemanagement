// LocalStorage service for data persistence
class StorageService {
    constructor() {
        this.prefix = 'debtfree_';
        this.currentUser = null;
    }

    // User data methods
    setCurrentUser(userId) {
        this.currentUser = userId;
        localStorage.setItem(this.prefix + 'current_user', userId);
    }

    getCurrentUser() {
        if (!this.currentUser) {
            this.currentUser = localStorage.getItem(this.prefix + 'current_user');
        }
        return this.currentUser;
    }

    clearCurrentUser() {
        this.currentUser = null;
        localStorage.removeItem(this.prefix + 'current_user');
    }

    // Generic storage methods
    save(key, data) {
        try {
            const fullKey = this.prefix + key;
            const jsonData = JSON.stringify(data);
            localStorage.setItem(fullKey, jsonData);
            return true;
        } catch (error) {
            console.error('Storage save error:', error);
            return false;
        }
    }

    load(key, defaultValue = null) {
        try {
            const fullKey = this.prefix + key;
            const data = localStorage.getItem(fullKey);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error('Storage load error:', error);
            return defaultValue;
        }
    }

    remove(key) {
        try {
            const fullKey = this.prefix + key;
            localStorage.removeItem(fullKey);
            return true;
        } catch (error) {
            console.error('Storage remove error:', error);
            return false;
        }
    }

    // User-specific data methods
    getUserKey(key) {
        const userId = this.getCurrentUser();
        if (!userId) {
            throw new Error('No current user set');
        }
        return `user_${userId}_${key}`;
    }

    saveUserData(key, data) {
        return this.save(this.getUserKey(key), data);
    }

    loadUserData(key, defaultValue = null) {
        return this.load(this.getUserKey(key), defaultValue);
    }

    removeUserData(key) {
        return this.remove(this.getUserKey(key));
    }

    // Specific data type methods
    saveDebts(debts) {
        return this.saveUserData('debts', debts);
    }

    loadDebts() {
        return this.loadUserData('debts', []);
    }

    saveIncome(income) {
        return this.saveUserData('income', income);
    }

    loadIncome() {
        return this.loadUserData('income', []);
    }

    saveExpenses(expenses) {
        return this.saveUserData('expenses', expenses);
    }

    loadExpenses() {
        return this.loadUserData('expenses', []);
    }

    saveActivity(activity) {
        const existingActivity = this.loadUserData('activity', []);
        existingActivity.unshift(activity);
        
        // Keep only last 50 activities
        if (existingActivity.length > 50) {
            existingActivity.splice(50);
        }
        
        return this.saveUserData('activity', existingActivity);
    }

    loadActivity() {
        return this.loadUserData('activity', []);
    }

    // Clear all user data
    clearAllUserData() {
        const userId = this.getCurrentUser();
        if (!userId) return;

        const keysToRemove = [];
        const prefix = this.prefix + `user_${userId}_`;

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(prefix)) {
                keysToRemove.push(key);
            }
        }

        keysToRemove.forEach(key => {
            localStorage.removeItem(key);
        });
    }

    // Storage space management
    getStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key) && key.startsWith(this.prefix)) {
                total += localStorage[key].length;
            }
        }
        return total;
    }

    getStorageInfo() {
        return {
            used: this.getStorageSize(),
            available: 5 * 1024 * 1024 - this.getStorageSize(), // Assuming 5MB limit
            percentage: (this.getStorageSize() / (5 * 1024 * 1024)) * 100
        };
    }
}

window.StorageService = new StorageService();
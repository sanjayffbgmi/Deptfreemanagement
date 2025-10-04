// Input validation utilities
class Validator {
    static isEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    static isStrongPassword(password) {
        // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
        const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
        return strongPasswordRegex.test(password);
    }

    static getPasswordStrength(password) {
        let strength = 0;
        
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength++;
        
        if (strength <= 2) return 'weak';
        if (strength <= 4) return 'medium';
        return 'strong';
    }

    static sanitizeInput(input) {
        if (typeof input !== 'string') return input;
        
        return input
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;')
            .trim();
    }

    static isValidNumber(value, min = null, max = null) {
        const num = parseFloat(value);
        if (isNaN(num)) return false;
        
        if (min !== null && num < min) return false;
        if (max !== null && num > max) return false;
        
        return true;
    }

    static isValidDate(dateString) {
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date);
    }

    static validateDebtData(debtData) {
        const errors = {};

        if (!debtData.name || debtData.name.trim().length === 0) {
            errors.name = 'Debt name is required';
        }

        if (!this.isValidNumber(debtData.balance, 0)) {
            errors.balance = 'Balance must be a positive number';
        }

        if (!this.isValidNumber(debtData.interestRate, 0, 100)) {
            errors.interestRate = 'Interest rate must be between 0 and 100';
        }

        if (!this.isValidNumber(debtData.minimumPayment, 0)) {
            errors.minimumPayment = 'Minimum payment must be a positive number';
        }

        if (!this.isValidDate(debtData.dueDate)) {
            errors.dueDate = 'Please provide a valid due date';
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }

    static validateIncomeData(incomeData) {
        const errors = {};

        if (!incomeData.source || incomeData.source.trim().length === 0) {
            errors.source = 'Income source is required';
        }

        if (!this.isValidNumber(incomeData.amount, 0)) {
            errors.amount = 'Amount must be a positive number';
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }

    static validateExpenseData(expenseData) {
        const errors = {};

        if (!expenseData.category || expenseData.category.trim().length === 0) {
            errors.category = 'Category is required';
        }

        if (!expenseData.description || expenseData.description.trim().length === 0) {
            errors.description = 'Description is required';
        }

        if (!this.isValidNumber(expenseData.amount, 0)) {
            errors.amount = 'Amount must be a positive number';
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }
}

window.Validator = Validator;
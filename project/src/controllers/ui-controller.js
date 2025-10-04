// UI Controller for managing interface interactions
class UIController {
    constructor() {
        this.auth = window.AuthService;
        this.storage = window.StorageService;
        this.calculator = window.DebtCalculator;
        this.currentStrategy = 'avalanche';
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Authentication events
        document.getElementById('login-form').addEventListener('submit', (e) => {
            this.handleLogin(e);
        });

        document.getElementById('register-form').addEventListener('submit', (e) => {
            this.handleRegister(e);
        });

        document.getElementById('show-register').addEventListener('click', (e) => {
            e.preventDefault();
            this.showRegisterForm();
        });

        document.getElementById('show-login').addEventListener('click', (e) => {
            e.preventDefault();
            this.showLoginForm();
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Password strength checking
        document.getElementById('register-password').addEventListener('input', (e) => {
            this.updatePasswordStrength(e.target.value);
        });

        // Navigation events
        document.querySelectorAll('[data-tab]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Modal events
        document.getElementById('add-debt-btn').addEventListener('click', () => {
            this.showModal('add-debt-modal');
        });

        document.getElementById('add-income-btn').addEventListener('click', () => {
            this.showModal('add-income-modal');
        });

        document.getElementById('add-expense-btn').addEventListener('click', () => {
            this.showModal('add-expense-modal');
        });

        // Form submissions
        document.getElementById('add-debt-form').addEventListener('submit', (e) => {
            this.handleAddDebt(e);
        });

        document.getElementById('add-income-form').addEventListener('submit', (e) => {
            this.handleAddIncome(e);
        });

        document.getElementById('add-expense-form').addEventListener('submit', (e) => {
            this.handleAddExpense(e);
        });

        // Modal close events
        document.querySelectorAll('.modal-close').forEach(button => {
            button.addEventListener('click', () => {
                this.closeModal();
            });
        });

        document.getElementById('modal-overlay').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.closeModal();
            }
        });

        // Strategy selection
        document.querySelectorAll('.strategy-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                this.switchStrategy(e.target.dataset.strategy);
            });
        });
    }

    // Authentication methods
    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        this.clearFormErrors('login-form');
        
        const result = await this.auth.login(email, password);
        
        if (result.success) {
            this.showApp(result.user);
        } else {
            this.showFormErrors('login-form', result.errors);
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('register-name').value.trim(),
            email: document.getElementById('register-email').value.trim(),
            password: document.getElementById('register-password').value,
            confirmPassword: document.getElementById('register-confirm-password').value
        };

        this.clearFormErrors('register-form');
        
        const result = await this.auth.register(formData);
        
        if (result.success) {
            this.storage.setCurrentUser(result.user.id);
            this.showApp(result.user);
        } else {
            this.showFormErrors('register-form', result.errors);
        }
    }

    handleLogout() {
        this.auth.logout();
        this.showAuth();
    }

    showApp(user) {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('app-section').classList.remove('hidden');
        document.getElementById('user-name').textContent = user.name;
        
        this.loadDashboard();
        this.updateAllDisplays();
    }

    showAuth() {
        document.getElementById('app-section').classList.add('hidden');
        document.getElementById('auth-section').classList.remove('hidden');
        this.clearForms();
    }

    showLoginForm() {
        document.getElementById('register-form').classList.add('hidden');
        document.getElementById('login-form').classList.remove('hidden');
        this.clearFormErrors('register-form');
    }

    showRegisterForm() {
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('register-form').classList.remove('hidden');
        this.clearFormErrors('login-form');
    }

    // UI Helper methods
    updatePasswordStrength(password) {
        const strength = Validator.getPasswordStrength(password);
        const strengthIndicator = document.getElementById('password-strength');
        
        strengthIndicator.className = `password-strength ${strength}`;
    }

    clearFormErrors(formId) {
        const form = document.getElementById(formId);
        form.querySelectorAll('.error-message').forEach(error => {
            error.textContent = '';
        });
    }

    showFormErrors(formId, errors) {
        Object.keys(errors).forEach(field => {
            const errorElement = document.getElementById(`${formId.replace('-form', '')}-${field}-error`) ||
                                document.querySelector(`#${formId} .error-message`);
            if (errorElement) {
                errorElement.textContent = errors[field];
            }
        });
    }

    clearForms() {
        document.querySelectorAll('form').forEach(form => {
            form.reset();
            this.clearFormErrors(form.id);
        });
    }

    // Tab navigation
    switchTab(tabName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // Load tab-specific content
        switch(tabName) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'debts':
                this.loadDebts();
                break;
            case 'income':
                this.loadIncomeExpenses();
                break;
            case 'recommendations':
                this.loadRecommendations();
                break;
        }
    }

    // Modal management
    showModal(modalId) {
        document.getElementById('modal-overlay').classList.remove('hidden');
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
        document.getElementById(modalId).classList.remove('hidden');
    }

    closeModal() {
        document.getElementById('modal-overlay').classList.add('hidden');
        this.clearForms();
    }

    // Data management methods
    async handleAddDebt(e) {
        e.preventDefault();

        const debtData = {
            name: document.getElementById('debt-name').value.trim(),
            balance: document.getElementById('debt-balance').value,
            interestRate: document.getElementById('debt-interest').value,
            minimumPayment: document.getElementById('debt-minimum').value,
            dueDate: document.getElementById('debt-due').value
        };

        const validation = Validator.validateDebtData(debtData);
        
        if (!validation.isValid) {
            this.showFormErrors('add-debt-form', validation.errors);
            return;
        }

        const debts = this.storage.loadDebts();
        const newDebt = {
            id: this.generateId(),
            ...debtData,
            balance: parseFloat(debtData.balance),
            interestRate: parseFloat(debtData.interestRate),
            minimumPayment: parseFloat(debtData.minimumPayment),
            createdAt: new Date().toISOString()
        };

        debts.push(newDebt);
        this.storage.saveDebts(debts);
        
        this.storage.saveActivity({
            type: 'debt_added',
            description: `Added debt: ${newDebt.name}`,
            amount: newDebt.balance,
            timestamp: new Date().toISOString()
        });

        this.closeModal();
        this.updateAllDisplays();
        this.showSuccessMessage('Debt added successfully!');
    }

    async handleAddIncome(e) {
        e.preventDefault();

        const incomeData = {
            source: document.getElementById('income-source').value.trim(),
            amount: document.getElementById('income-amount').value
        };

        const validation = Validator.validateIncomeData(incomeData);
        
        if (!validation.isValid) {
            this.showFormErrors('add-income-form', validation.errors);
            return;
        }

        const income = this.storage.loadIncome();
        const newIncome = {
            id: this.generateId(),
            ...incomeData,
            amount: parseFloat(incomeData.amount),
            createdAt: new Date().toISOString()
        };

        income.push(newIncome);
        this.storage.saveIncome(income);
        
        this.storage.saveActivity({
            type: 'income_added',
            description: `Added income source: ${newIncome.source}`,
            amount: newIncome.amount,
            timestamp: new Date().toISOString()
        });

        this.closeModal();
        this.updateAllDisplays();
        this.showSuccessMessage('Income source added successfully!');
    }

    async handleAddExpense(e) {
        e.preventDefault();

        const expenseData = {
            category: document.getElementById('expense-category').value,
            description: document.getElementById('expense-description').value.trim(),
            amount: document.getElementById('expense-amount').value
        };

        const validation = Validator.validateExpenseData(expenseData);
        
        if (!validation.isValid) {
            this.showFormErrors('add-expense-form', validation.errors);
            return;
        }

        const expenses = this.storage.loadExpenses();
        const newExpense = {
            id: this.generateId(),
            ...expenseData,
            amount: parseFloat(expenseData.amount),
            createdAt: new Date().toISOString()
        };

        expenses.push(newExpense);
        this.storage.saveExpenses(expenses);
        
        this.storage.saveActivity({
            type: 'expense_added',
            description: `Added expense: ${newExpense.description}`,
            amount: newExpense.amount,
            timestamp: new Date().toISOString()
        });

        this.closeModal();
        this.updateAllDisplays();
        this.showSuccessMessage('Expense added successfully!');
    }

    // Display update methods
    updateAllDisplays() {
        this.updateSummaryCards();
        this.updateHealthScore();
        this.updateActivity();
        this.loadDebts();
        this.loadIncomeExpenses();
        this.loadRecommendations();
    }

    updateSummaryCards() {
        const debts = this.storage.loadDebts();
        const income = this.storage.loadIncome();
        const expenses = this.storage.loadExpenses();

        const totalDebt = this.calculator.calculateTotalDebt(debts);
        const totalIncome = this.calculator.calculateTotalIncome(income);
        const totalExpenses = this.calculator.calculateTotalExpenses(expenses);
        const minimumPayments = this.calculator.calculateMinimumPayments(debts);
        const availableForDebt = this.calculator.calculateAvailableForDebt(income, expenses, minimumPayments);

        document.getElementById('total-debt').textContent = this.formatCurrency(totalDebt);
        document.getElementById('monthly-income').textContent = this.formatCurrency(totalIncome);
        document.getElementById('monthly-expenses').textContent = this.formatCurrency(totalExpenses);
        document.getElementById('available-for-debt').textContent = this.formatCurrency(availableForDebt);
    }

    updateHealthScore() {
        const debts = this.storage.loadDebts();
        const income = this.storage.loadIncome();
        const expenses = this.storage.loadExpenses();

        const score = this.calculator.calculateHealthScore(debts, income, expenses);
        const totalIncome = this.calculator.calculateTotalIncome(income);
        const minimumPayments = this.calculator.calculateMinimumPayments(debts);

        // Update score display
        document.getElementById('health-score-value').textContent = score;
        
        // Update circle progress
        const circle = document.getElementById('health-score-circle');
        const circumference = 314; // 2 * π * 50
        const offset = circumference - (score / 100) * circumference;
        circle.style.strokeDashoffset = offset;

        // Update color based on score
        if (score >= 80) {
            circle.style.stroke = 'var(--success-color)';
        } else if (score >= 60) {
            circle.style.stroke = 'var(--warning-color)';
        } else {
            circle.style.stroke = 'var(--error-color)';
        }

        // Update factors
        const debtRatio = totalIncome > 0 ? (minimumPayments * 12) / (totalIncome * 12) * 100 : 0;
        document.getElementById('debt-ratio').textContent = `${debtRatio.toFixed(1)}%`;
        
        const paymentCoverage = totalIncome > 0 ? (minimumPayments / totalIncome) * 100 : 0;
        document.getElementById('payment-coverage').textContent = `${paymentCoverage.toFixed(1)}%`;
        
        const debtTypes = new Set(debts.map(debt => debt.name.toLowerCase().includes('credit') ? 'credit' : 'loan'));
        document.getElementById('debt-diversity').textContent = debtTypes.size > 2 ? 'High' : debtTypes.size > 1 ? 'Medium' : 'Low';
    }

    updateActivity() {
        const activities = this.storage.loadActivity();
        const activityList = document.getElementById('activity-list');

        if (activities.length === 0) {
            activityList.innerHTML = `
                <div class="empty-state">
                    <p>No recent activity. Start by adding your debts and income information.</p>
                </div>
            `;
            return;
        }

        activityList.innerHTML = activities.slice(0, 10).map(activity => {
            const icon = this.getActivityIcon(activity.type);
            const timeAgo = this.getTimeAgo(new Date(activity.timestamp));
            
            return `
                <div class="activity-item">
                    <div class="activity-icon ${activity.type}">${icon}</div>
                    <div class="activity-content">
                        <div class="activity-title">${activity.description}</div>
                        <div class="activity-description">${timeAgo}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    loadDashboard() {
        this.updateSummaryCards();
        this.updateHealthScore();
        this.updateActivity();
    }

    loadDebts() {
        const debts = this.storage.loadDebts();
        const debtsList = document.getElementById('debts-list');

        if (debts.length === 0) {
            debtsList.innerHTML = `
                <div class="empty-state">
                    <h3>No debts added yet</h3>
                    <p>Start by adding your first debt to begin tracking your financial journey.</p>
                    <button class="btn btn-primary" onclick="document.getElementById('add-debt-btn').click()">Add Your First Debt</button>
                </div>
            `;
            return;
        }

        debtsList.innerHTML = debts.map(debt => `
            <div class="debt-item">
                <div class="debt-info">
                    <div class="debt-name">${debt.name}</div>
                    <div class="debt-details">
                        <span>Balance: ${this.formatCurrency(debt.balance)}</span>
                        <span>Rate: ${debt.interestRate}%</span>
                        <span>Payment: ${this.formatCurrency(debt.minimumPayment)}</span>
                        <span>Due: ${new Date(debt.dueDate).toLocaleDateString()}</span>
                    </div>
                </div>
                <div class="debt-actions">
                    <button class="btn btn-small btn-secondary" onclick="uiController.editDebt('${debt.id}')">Edit</button>
                    <button class="btn btn-small btn-danger" onclick="uiController.deleteDebt('${debt.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    }

    loadIncomeExpenses() {
        const income = this.storage.loadIncome();
        const expenses = this.storage.loadExpenses();

        // Load income
        const incomeList = document.getElementById('income-list');
        if (income.length === 0) {
            incomeList.innerHTML = '<div class="empty-state"><p>No income sources added yet.</p></div>';
        } else {
            incomeList.innerHTML = income.map(item => `
                <div class="income-item">
                    <div class="item-info">
                        <div class="item-name">${item.source}</div>
                    </div>
                    <div class="item-amount">${this.formatCurrency(item.amount)}</div>
                    <div class="item-actions">
                        <button class="btn btn-small btn-secondary" onclick="uiController.editIncome('${item.id}')">Edit</button>
                        <button class="btn btn-small btn-danger" onclick="uiController.deleteIncome('${item.id}')">Delete</button>
                    </div>
                </div>
            `).join('');
        }

        // Load expenses
        const expensesList = document.getElementById('expenses-list');
        if (expenses.length === 0) {
            expensesList.innerHTML = '<div class="empty-state"><p>No expenses added yet.</p></div>';
        } else {
            expensesList.innerHTML = expenses.map(item => `
                <div class="expense-item">
                    <div class="item-info">
                        <div class="item-name">${item.description}</div>
                        <div class="item-category">${item.category}</div>
                    </div>
                    <div class="item-amount">${this.formatCurrency(item.amount)}</div>
                    <div class="item-actions">
                        <button class="btn btn-small btn-secondary" onclick="uiController.editExpense('${item.id}')">Edit</button>
                        <button class="btn btn-small btn-danger" onclick="uiController.deleteExpense('${item.id}')">Delete</button>
                    </div>
                </div>
            `).join('');
        }
    }

    switchStrategy(strategy) {
        this.currentStrategy = strategy;
        
        document.querySelectorAll('.strategy-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-strategy="${strategy}"]`).classList.add('active');
        
        this.loadRecommendations();
    }

    loadRecommendations() {
        const content = document.getElementById('recommendations-content');
        const recommendations = this.calculator.generateRecommendations(this.currentStrategy);

        if (!recommendations.strategy) {
            content.innerHTML = `
                <div class="empty-state">
                    <h3>Add your debts and income to get personalized recommendations</h3>
                    <p>We'll analyze your financial situation and provide the best strategy for your debt freedom journey.</p>
                </div>
            `;
            return;
        }

        let html = `
            <div class="strategy-explanation">
                <h4>${recommendations.strategy.title}</h4>
                <p>${recommendations.strategy.description}</p>
            </div>
        `;

        if (recommendations.summary) {
            html += `
                <div class="strategy-summary">
                    <div class="summary-cards">
                        <div class="summary-card">
                            <div class="card-content">
                                <h3>Total Debt</h3>
                                <p class="card-value">${this.formatCurrency(recommendations.summary.totalDebt)}</p>
                            </div>
                        </div>
                        <div class="summary-card">
                            <div class="card-content">
                                <h3>Available Extra</h3>
                                <p class="card-value">${this.formatCurrency(recommendations.summary.availableExtra)}</p>
                            </div>
                        </div>
                        <div class="summary-card">
                            <div class="card-content">
                                <h3>Estimated Payoff</h3>
                                <p class="card-value">${recommendations.summary.estimatedPayoffTime} months</p>
                            </div>
                        </div>
                        <div class="summary-card">
                            <div class="card-content">
                                <h3>Total Interest</h3>
                                <p class="card-value">${this.formatCurrency(recommendations.summary.totalInterestCost)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        html += recommendations.recommendations.map(rec => `
            <div class="recommendation-item priority-${rec.priority}">
                <div class="debt-info">
                    <div class="debt-name">${rec.debt.name}</div>
                    <div class="debt-details">
                        <span>Balance: ${this.formatCurrency(rec.debt.balance)}</span>
                        <span>Rate: ${rec.debt.interestRate}%</span>
                        <span>Payoff: ${rec.monthsToPayoff} months</span>
                        <span>Interest: ${this.formatCurrency(rec.totalInterest)}</span>
                    </div>
                    <p>${rec.description}</p>
                </div>
                <div class="recommendation-priority priority-${rec.priority}">
                    ${rec.priority} priority
                </div>
            </div>
        `).join('');

        content.innerHTML = html;
    }

    // Delete methods
    deleteDebt(id) {
        if (!confirm('Are you sure you want to delete this debt?')) return;

        const debts = this.storage.loadDebts();
        const updatedDebts = debts.filter(debt => debt.id !== id);
        this.storage.saveDebts(updatedDebts);
        
        this.storage.saveActivity({
            type: 'debt_deleted',
            description: 'Deleted a debt entry',
            timestamp: new Date().toISOString()
        });

        this.updateAllDisplays();
        this.showSuccessMessage('Debt deleted successfully!');
    }

    deleteIncome(id) {
        if (!confirm('Are you sure you want to delete this income source?')) return;

        const income = this.storage.loadIncome();
        const updatedIncome = income.filter(item => item.id !== id);
        this.storage.saveIncome(updatedIncome);
        
        this.storage.saveActivity({
            type: 'income_deleted',
            description: 'Deleted an income source',
            timestamp: new Date().toISOString()
        });

        this.updateAllDisplays();
        this.showSuccessMessage('Income source deleted successfully!');
    }

    deleteExpense(id) {
        if (!confirm('Are you sure you want to delete this expense?')) return;

        const expenses = this.storage.loadExpenses();
        const updatedExpenses = expenses.filter(item => item.id !== id);
        this.storage.saveExpenses(updatedExpenses);
        
        this.storage.saveActivity({
            type: 'expense_deleted',
            description: 'Deleted an expense entry',
            timestamp: new Date().toISOString()
        });

        this.updateAllDisplays();
        this.showSuccessMessage('Expense deleted successfully!');
    }

    // Utility methods
    generateId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    getActivityIcon(type) {
        const icons = {
            debt_added: '💰',
            debt_deleted: '🗑️',
            income_added: '📈',
            income_deleted: '📉',
            expense_added: '📊',
            expense_deleted: '❌'
        };
        return icons[type] || '📝';
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} minutes ago`;
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
    }

    showSuccessMessage(message) {
        // Create and show a temporary success message
        const messageDiv = document.createElement('div');
        messageDiv.className = 'success-message';
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--success-color);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--border-radius);
            box-shadow: var(--shadow-lg);
            z-index: 10000;
            animation: slideIn 0.3s ease-in-out;
        `;

        document.body.appendChild(messageDiv);

        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
}

// Make closeModal available globally for modal close buttons
window.closeModal = () => {
    document.getElementById('modal-overlay').classList.add('hidden');
};

// Initialize UI Controller
window.uiController = new UIController();
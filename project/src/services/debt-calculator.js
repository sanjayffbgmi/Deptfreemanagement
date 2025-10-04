// Debt calculation and recommendation service
class DebtCalculator {
    constructor() {
        this.storage = window.StorageService;
    }

    // Financial calculations
    calculateTotalDebt(debts) {
        return debts.reduce((total, debt) => total + parseFloat(debt.balance), 0);
    }

    calculateTotalIncome(income) {
        return income.reduce((total, item) => total + parseFloat(item.amount), 0);
    }

    calculateTotalExpenses(expenses) {
        return expenses.reduce((total, expense) => total + parseFloat(expense.amount), 0);
    }

    calculateMinimumPayments(debts) {
        return debts.reduce((total, debt) => total + parseFloat(debt.minimumPayment), 0);
    }

    calculateAvailableForDebt(income, expenses, minimumPayments) {
        const totalIncome = this.calculateTotalIncome(income);
        const totalExpenses = this.calculateTotalExpenses(expenses);
        return Math.max(0, totalIncome - totalExpenses - minimumPayments);
    }

    // Financial health scoring
    calculateHealthScore(debts, income, expenses) {
        let score = 100;
        
        const totalDebt = this.calculateTotalDebt(debts);
        const totalIncome = this.calculateTotalIncome(income);
        const totalExpenses = this.calculateTotalExpenses(expenses);
        const minimumPayments = this.calculateMinimumPayments(debts);

        if (totalIncome === 0) return 0;

        // Debt-to-income ratio (30% of score)
        const debtRatio = (minimumPayments * 12) / (totalIncome * 12);
        if (debtRatio > 0.4) score -= 30;
        else if (debtRatio > 0.28) score -= 20;
        else if (debtRatio > 0.2) score -= 10;

        // Expense ratio (25% of score)
        const expenseRatio = totalExpenses / totalIncome;
        if (expenseRatio > 0.8) score -= 25;
        else if (expenseRatio > 0.6) score -= 15;
        else if (expenseRatio > 0.5) score -= 10;

        // Available funds for extra payments (20% of score)
        const availableFunds = this.calculateAvailableForDebt(income, expenses, minimumPayments);
        const availableRatio = availableFunds / totalIncome;
        if (availableRatio < 0.05) score -= 20;
        else if (availableRatio < 0.1) score -= 10;

        // High interest debt presence (15% of score)
        const highInterestDebts = debts.filter(debt => parseFloat(debt.interestRate) > 15);
        if (highInterestDebts.length > 0) {
            const highInterestTotal = this.calculateTotalDebt(highInterestDebts);
            const highInterestRatio = highInterestTotal / totalDebt;
            if (highInterestRatio > 0.5) score -= 15;
            else if (highInterestRatio > 0.25) score -= 8;
        }

        // Number of debts (10% of score)
        if (debts.length > 5) score -= 10;
        else if (debts.length > 3) score -= 5;

        return Math.max(0, Math.min(100, Math.round(score)));
    }

    // Debt repayment strategies
    calculateAvalancheStrategy(debts, availableExtra) {
        // Sort by interest rate (highest first)
        const sortedDebts = [...debts].sort((a, b) => 
            parseFloat(b.interestRate) - parseFloat(a.interestRate)
        );

        const strategy = [];
        let remainingExtra = availableExtra;

        sortedDebts.forEach((debt, index) => {
            const monthlyInterest = (parseFloat(debt.balance) * parseFloat(debt.interestRate)) / 100 / 12;
            const minimumPayment = parseFloat(debt.minimumPayment);
            
            let recommendedPayment = minimumPayment;
            let priority = 'low';
            let description = `Make minimum payment of $${minimumPayment.toFixed(2)}`;

            if (index === 0 && remainingExtra > 0) {
                // First debt gets all extra payment
                recommendedPayment += remainingExtra;
                priority = 'high';
                description = `Pay $${recommendedPayment.toFixed(2)} (minimum + $${remainingExtra.toFixed(2)} extra)`;
                remainingExtra = 0;
            } else if (index === 1) {
                priority = 'medium';
            }

            // Calculate payoff time
            const monthsToPayoff = this.calculatePayoffTime(
                parseFloat(debt.balance),
                parseFloat(debt.interestRate),
                recommendedPayment
            );

            strategy.push({
                debt,
                recommendedPayment,
                monthsToPayoff,
                priority,
                description,
                totalInterest: this.calculateTotalInterest(
                    parseFloat(debt.balance),
                    parseFloat(debt.interestRate),
                    recommendedPayment
                )
            });
        });

        return strategy;
    }

    calculateSnowballStrategy(debts, availableExtra) {
        // Sort by balance (lowest first)
        const sortedDebts = [...debts].sort((a, b) => 
            parseFloat(a.balance) - parseFloat(b.balance)
        );

        const strategy = [];
        let remainingExtra = availableExtra;

        sortedDebts.forEach((debt, index) => {
            const minimumPayment = parseFloat(debt.minimumPayment);
            
            let recommendedPayment = minimumPayment;
            let priority = 'low';
            let description = `Make minimum payment of $${minimumPayment.toFixed(2)}`;

            if (index === 0 && remainingExtra > 0) {
                // First debt gets all extra payment
                recommendedPayment += remainingExtra;
                priority = 'high';
                description = `Pay $${recommendedPayment.toFixed(2)} (minimum + $${remainingExtra.toFixed(2)} extra) to eliminate quickly`;
                remainingExtra = 0;
            } else if (index === 1) {
                priority = 'medium';
            }

            // Calculate payoff time
            const monthsToPayoff = this.calculatePayoffTime(
                parseFloat(debt.balance),
                parseFloat(debt.interestRate),
                recommendedPayment
            );

            strategy.push({
                debt,
                recommendedPayment,
                monthsToPayoff,
                priority,
                description,
                totalInterest: this.calculateTotalInterest(
                    parseFloat(debt.balance),
                    parseFloat(debt.interestRate),
                    recommendedPayment
                )
            });
        });

        return strategy;
    }

    calculatePayoffTime(balance, interestRate, payment) {
        if (interestRate === 0) {
            return Math.ceil(balance / payment);
        }

        const monthlyRate = interestRate / 100 / 12;
        const months = Math.log(1 + (balance * monthlyRate) / payment) / Math.log(1 + monthlyRate);
        
        return Math.ceil(months);
    }

    calculateTotalInterest(balance, interestRate, payment) {
        const months = this.calculatePayoffTime(balance, interestRate, payment);
        const totalPaid = payment * months;
        return Math.max(0, totalPaid - balance);
    }

    // Generate recommendations
    generateRecommendations(strategy = 'avalanche') {
        const debts = this.storage.loadDebts();
        const income = this.storage.loadIncome();
        const expenses = this.storage.loadExpenses();

        if (debts.length === 0) {
            return {
                strategy: null,
                recommendations: [],
                summary: null
            };
        }

        const minimumPayments = this.calculateMinimumPayments(debts);
        const availableExtra = this.calculateAvailableForDebt(income, expenses, minimumPayments);

        let recommendations;
        let strategyDescription;

        if (strategy === 'avalanche') {
            recommendations = this.calculateAvalancheStrategy(debts, availableExtra);
            strategyDescription = {
                title: 'Debt Avalanche Method',
                description: 'Focus on paying off debts with the highest interest rates first while making minimum payments on others. This method saves the most money on interest over time.'
            };
        } else {
            recommendations = this.calculateSnowballStrategy(debts, availableExtra);
            strategyDescription = {
                title: 'Debt Snowball Method',
                description: 'Focus on paying off the smallest debts first while making minimum payments on others. This method provides psychological wins and momentum.'
            };
        }

        // Calculate summary statistics
        const totalInterestAvalanche = this.calculateAvalancheStrategy(debts, availableExtra)
            .reduce((total, item) => total + item.totalInterest, 0);
        const totalInterestSnowball = this.calculateSnowballStrategy(debts, availableExtra)
            .reduce((total, item) => total + item.totalInterest, 0);

        const summary = {
            totalDebt: this.calculateTotalDebt(debts),
            availableExtra,
            estimatedPayoffTime: Math.max(...recommendations.map(r => r.monthsToPayoff)),
            totalInterestCost: recommendations.reduce((total, item) => total + item.totalInterest, 0),
            interestSaved: strategy === 'avalanche' 
                ? Math.max(0, totalInterestSnowball - totalInterestAvalanche)
                : Math.max(0, totalInterestAvalanche - totalInterestSnowball)
        };

        return {
            strategy: strategyDescription,
            recommendations,
            summary
        };
    }

    // Progress tracking
    trackProgress() {
        const currentData = {
            debts: this.storage.loadDebts(),
            income: this.storage.loadIncome(),
            expenses: this.storage.loadExpenses(),
            timestamp: new Date().toISOString()
        };

        // Save monthly snapshot
        const snapshots = this.storage.loadUserData('progress_snapshots', []);
        snapshots.push(currentData);

        // Keep only last 24 months
        if (snapshots.length > 24) {
            snapshots.splice(0, snapshots.length - 24);
        }

        this.storage.saveUserData('progress_snapshots', snapshots);

        return currentData;
    }

    getProgressHistory() {
        return this.storage.loadUserData('progress_snapshots', []);
    }
}

window.DebtCalculator = new DebtCalculator();
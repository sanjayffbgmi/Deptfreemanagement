// Main application initialization
class DebtFreeApp {
    constructor() {
        this.auth = window.AuthService;
        this.ui = window.uiController;
        this.initialize();
    }

    initialize() {
        // Show loading screen initially
        this.showLoading();

        // Initialize app after a short delay to show loading
        setTimeout(() => {
            this.initializeApp();
        }, 1000);
    }

    showLoading() {
        document.getElementById('loading-screen').classList.remove('hidden');
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('app-section').classList.add('hidden');
    }

    hideLoading() {
        document.getElementById('loading-screen').classList.add('hidden');
    }

    initializeApp() {
        this.hideLoading();

        // Check if user is already authenticated
        const currentUser = this.auth.getCurrentUser();
        
        if (currentUser) {
            this.ui.showApp(currentUser);
        } else {
            this.ui.showAuth();
        }

        // Add global error handler
        window.addEventListener('error', (event) => {
            console.error('Application error:', event.error);
            this.handleGlobalError(event.error);
        });

        // Add storage quota warning
        this.checkStorageQuota();

        // Initialize periodic data backup (optional enhancement)
        this.initializeDataBackup();

        console.log('DebtFree application initialized successfully');
    }

    handleGlobalError(error) {
        // Simple error handling - in production, this could send errors to a logging service
        const errorMessage = document.createElement('div');
        errorMessage.className = 'error-toast';
        errorMessage.textContent = 'An error occurred. Please refresh the page if problems persist.';
        errorMessage.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--error-color);
            color: white;
            padding: 1rem 2rem;
            border-radius: var(--border-radius);
            box-shadow: var(--shadow-lg);
            z-index: 10001;
            animation: fadeIn 0.3s ease-in-out;
        `;

        document.body.appendChild(errorMessage);

        setTimeout(() => {
            errorMessage.remove();
        }, 5000);
    }

    checkStorageQuota() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            navigator.storage.estimate().then(estimate => {
                const usedMB = (estimate.usage / 1024 / 1024).toFixed(2);
                const quotaMB = (estimate.quota / 1024 / 1024).toFixed(2);
                const percentUsed = (estimate.usage / estimate.quota * 100).toFixed(1);

                console.log(`Storage used: ${usedMB}MB / ${quotaMB}MB (${percentUsed}%)`);

                // Warn if storage is getting full
                if (percentUsed > 80) {
                    this.showStorageWarning(percentUsed);
                }
            });
        }
    }

    showStorageWarning(percentUsed) {
        const warningDiv = document.createElement('div');
        warningDiv.className = 'storage-warning';
        warningDiv.innerHTML = `
            <div style="
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: var(--warning-color);
                color: white;
                padding: 1rem 1.5rem;
                border-radius: var(--border-radius);
                box-shadow: var(--shadow-lg);
                z-index: 10000;
                max-width: 300px;
            ">
                <h4 style="margin: 0 0 0.5rem 0; font-size: 1rem;">Storage Warning</h4>
                <p style="margin: 0; font-size: 0.875rem;">
                    You're using ${percentUsed}% of your browser storage. 
                    Consider cleaning up old data if you experience issues.
                </p>
                <button onclick="this.parentElement.remove()" style="
                    margin-top: 0.5rem;
                    background: transparent;
                    border: 1px solid white;
                    color: white;
                    padding: 0.25rem 0.5rem;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 0.75rem;
                ">Dismiss</button>
            </div>
        `;

        document.body.appendChild(warningDiv);

        // Auto dismiss after 10 seconds
        setTimeout(() => {
            if (warningDiv.parentElement) {
                warningDiv.remove();
            }
        }, 10000);
    }

    initializeDataBackup() {
        // Create a simple backup mechanism that exports data to JSON
        // This could be enhanced to sync with cloud services
        
        const createBackup = () => {
            const currentUser = this.auth.getCurrentUser();
            if (!currentUser) return null;

            return {
                version: '1.0',
                timestamp: new Date().toISOString(),
                user: currentUser,
                data: {
                    debts: window.StorageService.loadDebts(),
                    income: window.StorageService.loadIncome(),
                    expenses: window.StorageService.loadExpenses(),
                    activity: window.StorageService.loadActivity()
                }
            };
        };

        // Add backup/restore functionality to window for manual use
        window.DebtFreeBackup = {
            export: () => {
                const backup = createBackup();
                if (!backup) {
                    alert('Please log in to export your data');
                    return;
                }

                const dataStr = JSON.stringify(backup, null, 2);
                const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
                
                const exportFileDefaultName = `debtfree-backup-${new Date().toISOString().split('T')[0]}.json`;
                
                const linkElement = document.createElement('a');
                linkElement.setAttribute('href', dataUri);
                linkElement.setAttribute('download', exportFileDefaultName);
                linkElement.click();
            },

            import: (file) => {
                // This would be implemented for importing backup files
                // For now, just log that the feature exists
                console.log('Backup import feature available for future enhancement');
            }
        };
    }

    // Utility method to check for updates (future enhancement)
    checkForUpdates() {
        // In a real application, this would check for new versions
        console.log('Update checking available for future enhancement');
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.debtFreeApp = new DebtFreeApp();
});

// Service Worker registration (for future PWA enhancement)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Service worker registration would go here
        console.log('Service worker support detected - ready for PWA enhancement');
    });
}
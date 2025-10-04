// Authentication service
class AuthService {
    constructor() {
        this.storage = window.StorageService;
        this.users = this.storage.load('users', {});
    }

    async register(userData) {
       
          const validation = this.validateRegistrationData(userData);
            if (!validation.isValid) {
                return {
                    success: false,
                    errors: validation.errors
                };
            }
            const User = {
                name:userData?.name,
                email:userData?.email,
                password:userData?.password,
            }
             console.log(User);
             fetch("http://localhost:8080/saveUser", {
             method: "POST",
             headers: {
               "Content-Type": "application/json"
             },
              body: JSON.stringify(User)
            })
           .then(res => res.text())
          .then(data => console.log("Success:", data))
           .catch((e)=>{
            console.log(e);
              return{
                  success: false,
                  errors: { general: 'Registration failed. Please try again.' }
              }
           })
            // Validate input
            // const validation = this.validateRegistrationData(userData);
            // if (!validation.isValid) {
            //     return {
            //         success: false,
            //         errors: validation.errors
            //     };
            // }

            // // Check if user already exists
            // if (this.users[userData.email]) {
            //     return {
            //         success: false,
            //         errors: { email: 'An account with this email already exists' }
            //     };
            // }

            // // Generate salt and hash password
            // const salt = SimpleCrypto.generateSalt();
            // const hashedPassword = await SimpleCrypto.hashWithSalt(userData.password, salt);

            // // Create user
            // const user = {
            //     id: this.generateUserId(),
            //     name: Validator.sanitizeInput(userData.name),
            //     email: userData.email.toLowerCase(),
            //     passwordHash: hashedPassword,
            //     salt: salt,
            //     createdAt: new Date().toISOString(),
            //     lastLogin: null
            // };

            // // Save user
            this.users[User.email] = User;
            this.storage.save('users', this.users);

          
                    
            return {
                success: true,
                user: {
                    id:User.id,
                    name: User.name,
                    email: User.email
                }
            };

        } 

    async login(email, password) {
        
        
        try {
            // Basic validation
            if (!email || !password) {
                return {
                    success: false,
                    errors: { general: 'Email and password are required' }
                };
            }

            fetch(`http://localhost:8080/getUser?email=${email}&password=${password}`).then((res)=> res.text()).then((data)=>console.log(data)).catch((error)=>{
              console.error('Login error:', error);
               return {
                success: false,
                errors: { general: 'Login failed. Please try again.' }
            };
            });
            
            const user = this.users[email.toLowerCase()];

            if (!user) {
                return {
                    success: false,
                    errors: { general: 'Invalid email or password' }
                };
            }

            
            // Update last login
            user.lastLogin = new Date().toISOString();
            this.users[user.email] = user;
            this.storage.save('users', this.users);

            // Set current user
            this.storage.setCurrentUser(user.id);

            return {
                success: true,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            };

        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                errors: { general: 'Login failed. Please try again.' }
            };
        }
    }

    logout() {
        this.storage.clearCurrentUser();
        return { success: true };
    }

    getCurrentUser() {
        const userId = this.storage.getCurrentUser();
        if (!userId) return null;

        // Find user by ID
        for (let email in this.users) {
            if (this.users[email].id === userId) {
                const user = this.users[email];
                return {
                    id: user.id,
                    name: user.name,
                    email: user.email
                };
            }
        }

        return null;
    }

    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    validateRegistrationData(userData) {
        const errors = {};

        // Name validation
        if (!userData.name || userData.name.trim().length === 0) {
            errors.name = 'Name is required';
        } else if (userData.name.trim().length < 2) {
            errors.name = 'Name must be at least 2 characters long';
        }

        // Email validation
        if (!userData.email || userData.email.trim().length === 0) {
            errors.email = 'Email is required';
        } else if (!Validator.isEmail(userData.email)) {
            errors.email = 'Please enter a valid email address';
        }

        // Password validation
        if (!userData.password || userData.password.length === 0) {
            errors.password = 'Password is required';
        } else if (!Validator.isStrongPassword(userData.password)) {
            errors.password = 'Password must be at least 8 characters long and contain uppercase, lowercase, and numeric characters';
        }

        // Confirm password validation
        if (!userData.confirmPassword || userData.confirmPassword.length === 0) {
            errors.confirmPassword = 'Please confirm your password';
        } else if (userData.password !== userData.confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }

    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
    }

    // Change password
    async changePassword(currentPassword, newPassword) {
        try {
            const user = this.getCurrentUser();
            if (!user) {
                return {
                    success: false,
                    errors: { general: 'Not authenticated' }
                };
            }

            const userData = this.users[user.email];
            
            // Verify current password
            const currentHash = await SimpleCrypto.hashWithSalt(currentPassword, userData.salt);
            if (currentHash !== userData.passwordHash) {
                return {
                    success: false,
                    errors: { currentPassword: 'Current password is incorrect' }
                };
            }

            // Validate new password
            if (!Validator.isStrongPassword(newPassword)) {
                return {
                    success: false,
                    errors: { newPassword: 'Password must be at least 8 characters long and contain uppercase, lowercase, and numeric characters' }
                };
            }

            // Update password
            const newSalt = SimpleCrypto.generateSalt();
            const newHash = await SimpleCrypto.hashWithSalt(newPassword, newSalt);

            userData.passwordHash = newHash;
            userData.salt = newSalt;

            this.users[user.email] = userData;
            this.storage.save('users', this.users);

            return { success: true };

        } catch (error) {
            console.error('Change password error:', error);
            return {
                success: false,
                errors: { general: 'Failed to change password. Please try again.' }
            };
        }
    }
}

window.AuthService = new AuthService();
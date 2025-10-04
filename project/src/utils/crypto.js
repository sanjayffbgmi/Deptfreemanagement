// Simple hash function for password hashing
class SimpleCrypto {
    static async hash(text) {
        const encoder = new TextEncoder();
        const data = encoder.encode(text);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
    }

    static generateSalt() {
        return Math.random().toString(36).substring(2, 15) + 
               Math.random().toString(36).substring(2, 15);
    }

    static async hashWithSalt(password, salt) {
        const saltedPassword = password + salt;
        return await this.hash(saltedPassword);
    }
}

window.SimpleCrypto = SimpleCrypto;
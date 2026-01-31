const http = require('http');

// Configuration
const BASE_URL = 'http://localhost:8080';
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'AdminPassword123!';

// Helper to make HTTP requests
function request(method, path, body = null, token = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 8080,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                try {
                    resolve({
                        statusCode: res.statusCode,
                        body: data ? JSON.parse(data) : {},
                    });
                } catch (e) {
                    resolve({
                        statusCode: res.statusCode,
                        body: { raw: data },
                    });
                }
            });
        });

        req.on('error', (e) => {
            reject(e);
        });

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

async function runVerification() {
    console.log('Starting verification...');

    try {
        // 1. Health Check
        console.log('\n1. Checking Health Endpoint (/health)...');
        try {
            const health = await request('GET', '/health');
            if (health.statusCode === 200 && health.body.status === 'ok') {
                console.log('✅ Health check passed');
            } else {
                console.error('❌ Health check failed', health);
            }
        } catch (e) {
            console.error('❌ Health check failed: Server might be down or not responding.', e.message);
            console.log('Hint: Make sure to run `docker-compose up` first.');
            return; // Stop if server is down
        }

        // 2. Login as Admin
        console.log('\n2. Testing Admin Login (/api/auth/login)...');
        const login = await request('POST', '/api/auth/login', {
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
        });

        if (login.statusCode === 200 && login.body.accessToken) {
            console.log('✅ Login successful');
            const token = login.body.accessToken;

            // 3. Get User Profile
            console.log('\n3. Testing Protected Route (/api/users/me)...');
            const me = await request('GET', '/api/users/me', null, token);

            if (me.statusCode === 200 && me.body.email === ADMIN_EMAIL) {
                console.log('✅ Protected route verification successful');
                console.log('\nSUCCESS: The Auth Service is working correctly!');
            } else {
                console.error('❌ Protected route verification failed', me);
            }

        } else {
            console.error('❌ Login failed', login);
        }

    } catch (error) {
        console.error('Unexpected error:', error);
    }
}

runVerification();

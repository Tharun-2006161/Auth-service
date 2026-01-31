const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { generateTokens } = require('../utils/tokens');

// Register
exports.register = async (req, res) => {
    const { name, email, password } = req.body;

    if (!email || !password || password.length < 8) {
        return res.status(400).json({ error: 'Invalid input' });
    }

    try {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(409).json({ error: 'User already exists' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { name, email, password_hash: passwordHash }
        });

        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Login
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.password_hash) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const tokens = generateTokens(user);
        res.json(tokens);
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

// Refresh Token
exports.refreshToken = async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        return res.status(401).json({ error: 'Refresh Token required' });
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        // Check if user exists
        const user = await prisma.user.findUnique({ where: { id: decoded.id } });
        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        // Ideally we should check if refresh token is in allowlist/denylist in Redis
        // But prompt just says verify it. Storing state is suggested but stateless is also fine for basic implementation.
        // Prompt guidance: "Stateless vs Stateful... Using Redis... is a common pattern".
        // Requirement 9 says valid/expired check. 
        // I'll stick to JWT verification for simplicity unless "User" requires specifically Redis state for tokens.
        // The requirements don't mandate Redis for token storage, just "Cache (Redis)" service availability.

        const newTokens = generateTokens(user);
        res.json({ accessToken: newTokens.accessToken });
    } catch (err) {
        return res.status(401).json({ error: 'Invalid Refresh Token' });
    }
};

// OAuth Callback Handler
exports.handleOAuthCallback = async (req, res) => {
    // req.user contains the profile from Passport
    const { provider, id: providerId, emails, displayName, photos } = req.user;
    const email = emails && emails[0] ? emails[0].value : null;

    if (!email) {
        return res.status(400).json({ error: 'No email provided by provider' });
    }

    try {
        // Check if provider link exists
        let authProvider = await prisma.authProvider.findUnique({
            where: {
                provider_provider_user_id: {
                    provider: provider,
                    provider_user_id: providerId
                }
            },
            include: { user: true }
        });

        let user;

        if (authProvider) {
            user = authProvider.user;
        } else {
            // Check if user with email exists
            user = await prisma.user.findUnique({ where: { email } });

            if (!user) {
                // Create new user
                user = await prisma.user.create({
                    data: {
                        email,
                        name: displayName || 'User',
                        password_hash: null, // No password for OAuth
                    }
                });
            }

            // Link provider
            await prisma.authProvider.create({
                data: {
                    user_id: user.id,
                    provider,
                    provider_user_id: providerId
                }
            });
        }

        const tokens = generateTokens(user);

        // Redirect with tokens
        // For testing purposes, we might just query params.
        res.redirect(`/?accessToken=${tokens.accessToken}&refreshToken=${tokens.refreshToken}`);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

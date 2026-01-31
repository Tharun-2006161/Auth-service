const prisma = require('../config/prisma');

exports.getMe = (req, res) => {
    const { id, name, email, role } = req.user;
    res.json({ id, name, email, role });
};

exports.updateMe = async (req, res) => {
    const { name } = req.body;
    const userId = req.user.id;

    try {
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { name },
            select: { id: true, name: true, email: true, role: true }
        });
        res.json(updatedUser);
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

exports.listUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, email: true, role: true }
        });
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

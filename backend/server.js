require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// --- 1. MongoDB (Users) ---
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/heart_db')
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.log('❌ Mongo Error:', err));

const UserSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    mobile: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
});
const User = mongoose.model('User', UserSchema);

// --- 2. MongoDB (Patient History) ---
const PatientRecordSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    age: Number,
    sex: String,
    restingBP: Number,
    cholesterol: Number,
    prediction: Number,
    date: { type: Date, default: Date.now }
});
const PatientRecord = mongoose.model('PatientRecord', PatientRecordSchema);

// --- Middleware ---
const auth = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).send('Access Denied');
    try {
        const verified = jwt.verify(token, 'secret_key');
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).send('Invalid Token');
    }
};

// --- Routes ---

app.post('/api/register', async (req, res) => {
    const { firstName, lastName, mobile, email, password, confirmPassword } = req.body;

    // Server-side validation
    if (password !== confirmPassword) {
        return res.status(400).send("Passwords do not match");
    }

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = new User({ firstName, lastName, mobile, email, password: hashedPassword });
        await user.save();
        res.send({ message: "User Registered Successfully" });
    } catch (err) {
        res.status(400).send(err.message);
    }
});

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).send('Email not found');

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).send('Invalid Password');

    const token = jwt.sign({ _id: user._id }, 'secret_key');
    res.header('auth-token', token).send({ token, name: user.firstName });
});

app.post('/api/predict', auth, async (req, res) => {
    const { features } = req.body; // 'features' is now a JSON object

    try {
        // Send JSON to Python
        const mlResponse = await axios.post('http://localhost:5001/predict', { features });

        // Save to MongoDB
        const newRecord = new PatientRecord({
            userId: req.user._id,
            age: features.Age,
            sex: features.Sex,
            restingBP: features.RestingBP,
            cholesterol: features.Cholesterol,
            prediction: mlResponse.data.prediction
        });
        await newRecord.save();

        res.send(mlResponse.data);
    } catch (err) {
        console.error(err);
        res.status(500).send(err.response ? err.response.data : "ML Service Error");
    }
});

app.get('/api/history', auth, async (req, res) => {
    try {
        const history = await PatientRecord.find({ userId: req.user._id }).sort({ date: 1 });
        res.send(history);
    } catch (err) {
        res.status(500).send("Error fetching history");
    }
});

app.listen(5000, () => console.log('🚀 Node Server running on 5000'));
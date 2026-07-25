// Kasahomes Backend - Node.js/Express Server
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const axios = require('axios');

dotenv.config();

const app = express();

// ============= MIDDLEWARE =============
app.use(cors());
app.use(express.json());

// ============= MONGODB CONNECTION =============
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kasahomes', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB connected');
});

// ============= DATABASE SCHEMAS =============

// User Schema
const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    userType: { type: String, enum: ['tenant', 'landlord'], required: true },
    profile: {
        name: String,
        phone: String,
        idNumber: String,
        profileImage: String,
    },
    createdAt: { type: Date, default: Date.now },
});

// Encrypt password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

const User = mongoose.model('User', userSchema);

// Property Schema
const propertySchema = new mongoose.Schema({
    landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    location: { type: String, required: true },
    description: String,
    bedrooms: Number,
    bathrooms: Number,
    monthlyRent: { type: Number, required: true },
    amenities: [String],
    images: [String],
    status: { type: String, enum: ['available', 'rented', 'maintenance'], default: 'available' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const Property = mongoose.model('Property', propertySchema);

// Tenant Rental Schema
const rentalSchema = new mongoose.Schema({
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    monthlyRent: Number,
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ['active', 'ended', 'terminated'], default: 'active' },
    createdAt: { type: Date, default: Date.now },
});

const Rental = mongoose.model('Rental', rentalSchema);

// Payment Schema
const paymentSchema = new mongoose.Schema({
    rentalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Rental', required: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['mpesa', 'card', 'bank'], required: true },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
    transactionId: String,
    mpesaPhone: String,
    cardLast4: String,
    month: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
});

const Payment = mongoose.model('Payment', paymentSchema);

// ============= MIDDLEWARE FUNCTIONS =============

// JWT Token Generation
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET || 'kasahomes_secret_key', {
        expiresIn: '30d',
    });
};

// Auth Middleware
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kasahomes_secret_key');
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// ============= AUTHENTICATION ROUTES =============

// Register User
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, userType, name, phone, idNumber } = req.body;

        if (!email || !password || !userType) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Create user
        const user = new User({
            email,
            password,
            userType,
            profile: { name, phone, idNumber },
        });

        await user.save();

        const token = generateToken(user._id);
        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: user._id,
                email: user.email,
                userType: user.userType,
                profile: user.profile,
            },
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Login User
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ error: 'User not found' });

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) return res.status(400).json({ error: 'Invalid password' });

        const token = generateToken(user._id);
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                email: user.email,
                userType: user.userType,
                profile: user.profile,
            },
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============= PROPERTY ROUTES =============

// Get All Properties
app.get('/api/properties', async (req, res) => {
    try {
        const properties = await Property.find({ status: 'available' }).populate('landlordId', 'profile.name');
        res.json(properties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Property by ID
app.get('/api/properties/:id', async (req, res) => {
    try {
        const property = await Property.findById(req.params.id).populate('landlordId');
        if (!property) return res.status(404).json({ error: 'Property not found' });
        res.json(property);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create Property (Landlord Only)
app.post('/api/properties', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (user.userType !== 'landlord') {
            return res.status(403).json({ error: 'Only landlords can create properties' });
        }

        const { name, location, description, bedrooms, bathrooms, monthlyRent, amenities } = req.body;

        const property = new Property({
            landlordId: req.userId,
            name,
            location,
            description,
            bedrooms,
            bathrooms,
            monthlyRent,
            amenities,
        });

        await property.save();
        res.status(201).json({ message: 'Property created', property });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update Property
app.put('/api/properties/:id', verifyToken, async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);
        if (!property) return res.status(404).json({ error: 'Property not found' });

        if (property.landlordId.toString() !== req.userId) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        Object.assign(property, req.body);
        property.updatedAt = new Date();
        await property.save();

        res.json({ message: 'Property updated', property });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete Property
app.delete('/api/properties/:id', verifyToken, async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);
        if (!property) return res.status(404).json({ error: 'Property not found' });

        if (property.landlordId.toString() !== req.userId) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        await Property.deleteOne({ _id: req.params.id });
        res.json({ message: 'Property deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============= RENTAL ROUTES =============

// Create Rental
app.post('/api/rentals', verifyToken, async (req, res) => {
    try {
        const { propertyId, startDate, endDate } = req.body;

        const property = await Property.findById(propertyId);
        if (!property) return res.status(404).json({ error: 'Property not found' });

        // Check if property is available
        const existingRental = await Rental.findOne({
            propertyId,
            status: 'active',
        });
        if (existingRental) {
            return res.status(400).json({ error: 'Property already rented' });
        }

        const rental = new Rental({
            tenantId: req.userId,
            propertyId,
            landlordId: property.landlordId,
            monthlyRent: property.monthlyRent,
            startDate,
            endDate,
        });

        await rental.save();

        // Update property status
        property.status = 'rented';
        await property.save();

        res.status(201).json({ message: 'Rental created', rental });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Tenant's Rentals
app.get('/api/rentals/tenant/:tenantId', verifyToken, async (req, res) => {
    try {
        if (req.userId !== req.params.tenantId && req.userId !== req.params.tenantId) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        const rentals = await Rental.find({ tenantId: req.params.tenantId })
            .populate('propertyId')
            .populate('landlordId', 'profile');

        res.json(rentals);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============= PAYMENT ROUTES =============

// M-Pesa Payment Simulation
app.post('/api/payments/mpesa', verifyToken, async (req, res) => {
    try {
        const { rentalId, amount, mpesaPhone } = req.body;

        const rental = await Rental.findById(rentalId);
        if (!rental) return res.status(404).json({ error: 'Rental not found' });

        // Simulate M-Pesa API call
        const mpesaResponse = await simulateMpesaPayment(mpesaPhone, amount);

        if (mpesaResponse.success) {
            const payment = new Payment({
                rentalId,
                tenantId: req.userId,
                landlordId: rental.landlordId,
                amount,
                paymentMethod: 'mpesa',
                status: 'completed',
                transactionId: mpesaResponse.transactionId,
                mpesaPhone,
                month: new Date(),
            });

            await payment.save();

            res.json({
                message: 'Payment processed successfully',
                payment,
                transactionId: mpesaResponse.transactionId,
            });
        } else {
            res.status(400).json({ error: 'M-Pesa payment failed' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Card Payment Simulation
app.post('/api/payments/card', verifyToken, async (req, res) => {
    try {
        const { rentalId, amount, cardNumber, expiryDate, cvv } = req.body;

        const rental = await Rental.findById(rentalId);
        if (!rental) return res.status(404).json({ error: 'Rental not found' });

        // Simulate Card Payment API call
        const cardResponse = await simulateCardPayment(cardNumber, expiryDate, cvv, amount);

        if (cardResponse.success) {
            const payment = new Payment({
                rentalId,
                tenantId: req.userId,
                landlordId: rental.landlordId,
                amount,
                paymentMethod: 'card',
                status: 'completed',
                transactionId: cardResponse.transactionId,
                cardLast4: cardNumber.slice(-4),
                month: new Date(),
            });

            await payment.save();

            res.json({
                message: 'Card payment processed successfully',
                payment,
                transactionId: cardResponse.transactionId,
            });
        } else {
            res.status(400).json({ error: 'Card payment failed' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Payment History
app.get('/api/payments/:rentalId', verifyToken, async (req, res) => {
    try {
        const payments = await Payment.find({ rentalId: req.params.rentalId });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============= LANDLORD DASHBOARD =============

// Get Landlord Dashboard Stats
app.get('/api/dashboard/landlord', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (user.userType !== 'landlord') {
            return res.status(403).json({ error: 'Access denied' });
        }

        const properties = await Property.countDocuments({ landlordId: req.userId });
        const activeRentals = await Rental.countDocuments({
            landlordId: req.userId,
            status: 'active',
        });

        const payments = await Payment.find({ landlordId: req.userId });
        const totalRevenue = payments
            .filter((p) => p.status === 'completed')
            .reduce((sum, p) => sum + p.amount, 0);

        res.json({
            properties,
            activeRentals,
            totalRevenue,
            recentPayments: payments.slice(-5),
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============= HELPER FUNCTIONS =============

// Simulate M-Pesa Payment
async function simulateMpesaPayment(phone, amount) {
    try {
        // In production, call real M-Pesa API
        // For now, simulate successful payment
        if (phone.match(/^\+254\d{9}$/) && amount > 0) {
            return {
                success: true,
                transactionId: `MPESA-${Date.now()}`,
                amount,
                phone,
            };
        }
        return { success: false };
    } catch (error) {
        console.error('M-Pesa Error:', error);
        return { success: false };
    }
}

// Simulate Card Payment
async function simulateCardPayment(cardNumber, expiryDate, cvv, amount) {
    try {
        // In production, call Stripe or payment gateway
        // For now, simulate successful payment
        if (cardNumber.replace(/\s/g, '').length === 16 && amount > 0) {
            return {
                success: true,
                transactionId: `CARD-${Date.now()}`,
                amount,
                last4: cardNumber.slice(-4),
            };
        }
        return { success: false };
    } catch (error) {
        console.error('Card Payment Error:', error);
        return { success: false };
    }
}

// ============= ERROR HANDLING =============
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal server error' });
});

// ============= START SERVER =============
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Kasahomes Backend running on port ${PORT}`);
});
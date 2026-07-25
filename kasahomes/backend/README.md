# Kasahomes Backend

A complete Node.js/Express backend server for the Kasahomes property rental platform in Kasarani, Kenya.

## 🚀 Features

- **User Authentication**: Register and login for tenants and landlords
- **Property Management**: Create, read, update, delete properties
- **Rental Management**: Handle property rentals and agreements
- **Payment Processing**: M-Pesa and card payment simulations
- **Landlord Dashboard**: Statistics and analytics
- **JWT Authentication**: Secure API endpoints
- **MongoDB Database**: Persistent data storage

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/tmingusa21-crypto/HUB.git
   cd HUB/kasahomes/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

5. **Run the server**
   ```bash
   # Development with auto-reload
   npm run dev

   # Production
   npm start
   ```

The server will start on `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Properties
- `GET /api/properties` - Get all available properties
- `GET /api/properties/:id` - Get property details
- `POST /api/properties` - Create new property (Landlord only)
- `PUT /api/properties/:id` - Update property (Landlord only)
- `DELETE /api/properties/:id` - Delete property (Landlord only)

### Rentals
- `POST /api/rentals` - Create rental agreement
- `GET /api/rentals/tenant/:tenantId` - Get tenant's rentals

### Payments
- `POST /api/payments/mpesa` - Process M-Pesa payment
- `POST /api/payments/card` - Process card payment
- `GET /api/payments/:rentalId` - Get payment history

### Dashboard
- `GET /api/dashboard/landlord` - Get landlord statistics

## 🔐 Authentication

All protected endpoints require a JWT token in the Authorization header:

```bash
Authorization: Bearer YOUR_JWT_TOKEN
```

## 📊 Database Schema

### User
```javascript
{
  email: String (unique),
  password: String (hashed),
  userType: 'tenant' | 'landlord',
  profile: {
    name: String,
    phone: String,
    idNumber: String,
    profileImage: String
  }
}
```

### Property
```javascript
{
  landlordId: ObjectId,
  name: String,
  location: String,
  description: String,
  bedrooms: Number,
  bathrooms: Number,
  monthlyRent: Number,
  amenities: [String],
  images: [String],
  status: 'available' | 'rented' | 'maintenance'
}
```

### Rental
```javascript
{
  tenantId: ObjectId,
  propertyId: ObjectId,
  landlordId: ObjectId,
  monthlyRent: Number,
  startDate: Date,
  endDate: Date,
  status: 'active' | 'ended' | 'terminated'
}
```

### Payment
```javascript
{
  rentalId: ObjectId,
  tenantId: ObjectId,
  landlordId: ObjectId,
  amount: Number,
  paymentMethod: 'mpesa' | 'card' | 'bank',
  status: 'pending' | 'completed' | 'failed',
  transactionId: String,
  month: Date
}
```

## 🧪 Testing

Run tests with:
```bash
npm test
```

## 🚀 Deployment

### Heroku
```bash
heroku login
heroku create kasahomes-backend
git push heroku main
```

### Railway
```bash
railway login
railway init
railway up
```

### DigitalOcean
1. Create a droplet
2. SSH into the droplet
3. Clone the repository
4. Install Node.js and MongoDB
5. Configure environment variables
6. Start the server with PM2

## 🔌 Integration with M-Pesa

To use real M-Pesa payments:

1. Get credentials from Safaricom
2. Update `.env` with M-Pesa credentials
3. Replace the `simulateMpesaPayment` function with actual M-Pesa API calls

```javascript
// Example with real M-Pesa STK Push
const mpesaResponse = await axios.post('https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest', {
  BusinessShortCode: process.env.MPESA_SHORTCODE,
  Password: generatePassword(),
  Timestamp: timestamp,
  TransactionType: 'CustomerPayBillOnline',
  Amount: amount,
  PartyA: mpesaPhone,
  PartyB: process.env.MPESA_SHORTCODE,
  PhoneNumber: mpesaPhone,
  CallBackURL: 'https://yourdomain.com/api/mpesa/callback',
  AccountReference: 'Kasahomes',
  TransactionDesc: 'Rent Payment'
});
```

## 🔌 Integration with Stripe

To use real card payments:

1. Get Stripe API keys
2. Update `.env` with Stripe keys
3. Replace the `simulateCardPayment` function with Stripe API calls

```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const paymentIntent = await stripe.paymentIntents.create({
  amount: Math.round(amount * 100),
  currency: 'kes',
  payment_method_types: ['card'],
  receipt_email: tenant.email
});
```

## 📝 Environment Variables

See `.env.example` for all available configuration options.

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit pull requests.

## 📄 License

MIT License - See LICENSE file for details

## 🎓 Support

For support, email support@kasahomes.com or create an issue on GitHub.

## 📞 Contact

- **Website**: https://kasahomes.com
- **Email**: info@kasahomes.com
- **Phone**: +254 (0)XX XXX XXXX
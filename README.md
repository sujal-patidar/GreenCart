<div align="center">
  <img src="./client/src/assets/logo.svg" width="250" alt="GreenCart Logo" />
  
  # 🌿 GreenCart
  
  **Premium Grocery E-Commerce Ecosystem**

  [![MERN Stack](https://img.shields.io/badge/Stack-MERN-emerald.svg?style=for-the-badge)](https://mongodb.com)
  [![Vite](https://img.shields.io/badge/Vite-6.x-purple.svg?style=for-the-badge)](https://vitejs.dev)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind-4.x-blue.svg?style=for-the-badge)](https://tailwindcss.com)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
</div>

<br />

GreenCart is a high-performance, production-grade MERN ecosystem designed to redefine the local grocery shopping experience. It utilizes a sophisticated **Dealer-Area Service Logic**, ensuring hyper-local product availability and optimized delivery routes.

## 🚀 Key Features

### 👤 User Experience
- **Secure Authentication**: JWT-based login with 2FA (OTP via Email) for sensitive actions like placing orders.
- **Service Area Intelligence**: Automatic product filtering based on the user's saved addresses and local dealer availability.
- **Smart Cart**: Persistent shopping cart with real-time database synchronization and "Unavailable Item" detection for out-of-area products.
- **Express Reorder**: One-click reordering of previous purchases with robust quantity and availability validation.
- **Order Tracking**: Detailed order history with downloadable PDF invoices and real-time status updates.

### 🛡️ Admin & Dealer Management
- **Centralized Dashboard**: Admin control over products, user management, and dealer assignments.
- **Inventory Control**: Dealers can manage their specific inventory and service areas.
- **Complaint Management**: Integrated system for handling user queries and complaints with email notifications.
- **Newsletter System**: Automated newsletter subscriptions for customer engagement.

### 💳 Payments & Security
- **Payment Flexibility**: Multi-gateway support for **Razorpay** and **Cashfree Payments**, along with Cash on Delivery (COD).
- **Rate Limiting**: Protection against brute-force attacks on sensitive API endpoints.
- **Security Headers**: Implemented Helmet.js for protection against common web vulnerabilities.
- **Data Integrity**: Precise state management ensuring synchronization between local storage and server data.

---

## 🔄 GreenCart Workflow

### 1. Registration & Area Detection
When a user joins GreenCart, they undergo a secure registration process. The system uses their primary delivery address to identify their **Service Area**. This area determines which **Dealer** will serve them.

### 2. Tailored Shopping Experience
The product feed is dynamically filtered. Users only see products that their local dealer has in stock. If a user moves to a different area, their cart is intelligently analyzed, and items not available in the new area are moved to an "Unavailable" section for transparency.

### 3. Secure Checkout & 2FA
GreenCart prioritizes security. For high-value actions or first-time orders, a 2FA OTP is sent to the user's verified email. Users can choose between COD or secure online payment via **Razorpay** or **Cashfree** through a custom gateway selection modal.

### 4. Order Lifecycle
Once placed, orders are routed to the assigned dealer. The Admin maintains bird's-eye visibility over all transactions. Users receive automated email notifications (with PDF bills) at every stage of the order lifecycle.

### 5. Support & Feedback
Users can raise complaints or queries directly through their profile. Admins can resolve these issues, with the system automatically notifying the user of the resolution via email.

---

## 🏗️ System Architecture

```mermaid
graph TD
    User((User)) -->|React + Vite| Frontend[Frontend UI]
    Frontend -->|Axios + JWT| API[Express API Gateway]
    API -->|Mongoose| DB[(MongoDB)]
    API -->|Auth| 2FA[Email OTP Service]
    API -->|Payments| PG{Payment Gateways}
    PG -->|Gateway Choice| RZP[Razorpay]
    PG -->|Gateway Choice| CF[Cashfree]
    API -->|Storage| CD[Cloudinary]
    API -->|Notification| Mail[Nodemailer]
    Dealer((Dealer)) -->|Management| API
    Admin((Admin)) -->|Control Panel| API
```

## 📂 Project Structure

```text
greencart/
├── client/                # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # State management (Context API)
│   │   ├── pages/         # Page-level components (Admin, Dealer, User)
│   │   └── assets/        # Visual assets & icons
│   └── tailwind.config.js # Styling configuration
├── server/                # Backend Node/Express API
│   ├── controllers/       # Business logic
│   ├── models/            # MongoDB Schemas
│   ├── routes/            # API Endpoints
│   ├── configs/           # Service initializations
│   └── utils/             # Helper functions & Templates
└── requirements.txt       # High-level requirement summary
```

---

## 🔄 Lifecycle & Workflow

## 🛠️ Technology Stack

- **Frontend**: React.js, Vite, TailwindCSS (Vanilla CSS for custom components), Lucide Icons.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose ODM).
- **Security**: JWT, Bcrypt, Helmet, Express-Rate-Limit.
- **Communication**: Nodemailer (with CID-embedded images and dynamic HTML templates).
- **Payments**: Razorpay & Cashfree API.
- **Cloud Media**: Cloudinary for product image hosting.

---

### 🔑 Environment Configuration

#### Backend (`server/.env`)
| Variable | Description |
| :--- | :--- |
| `MONGO_URI` | MongoDB Connection String |
| `JWT_SECRET` | Secret key for token signing |
| `STRIPE_SECRET_KEY` | Stripe API Key (Legacy) |
| `RAZORPAY_KEY_ID` | Razorpay Public Key |
| `RAZORPAY_KEY_SECRET` | Razorpay Secret Key |
| `CASHFREE_APP_ID` | Cashfree Application ID |
| `CASHFREE_SECRET_KEY`| Cashfree Secret Key |
| `CLOUDINARY_NAME` | Cloudinary Account Name |
| `EMAIL_USER` | SMTP Email address |
| `EMAIL_PASS` | SMTP App Password |

#### Frontend (`client/.env`)
| Variable | Description |
| :--- | :--- |
| `VITE_BACKEND_URL` | Base URL for the Express API |

---

## 📦 Installation & Quick Start

0. **Check Prerequisites**
   Review the [requirements.txt](./requirements.txt) file to ensure your system meets the necessary Node.js version and that you have the required service accounts (Cloudinary, Razorpay, etc.).

1. **Clone the ecosystem**
   ```bash
   git clone https://github.com/yourusername/greencart.git
   ```

2. **Server-Side Setup**
   ```bash
   cd server
   npm install
   # Configure your .env based on the table above
   npm start
   ```

3. **Client-Side Setup**
   ```bash
   cd client
   npm install
   npm run dev
   ```

---

## 🎨 Design Philosophy
GreenCart uses a **Modern Glassmorphic UI**. The interface is designed to feel premium and "alive" with:
- Vibrant HSL-tailored color palettes.
- Subtle micro-animations and transitions.
- Responsive design for mobile, tablet, and desktop.
- Clean typography (Outfit/Inter).

Developed with ❤️ by the GreenCart Team.

# ✈️ SkyWings Airlines

## 📋 OVERVIEW

SkyWings Airlines is a full-stack flight booking web application that allows users to search, book, and manage flight reservations. Built as a database systems course project, it demonstrates relational database design integrated with a dynamic frontend and SQL Server backend.

The system simulates a real-world airline platform with features like flight search, seat selection, booking management, admin control panel, carbon footprint tracking, and PDF boarding passes.

---

## 🔑 KEY HIGHLIGHTS

- User authentication (register/login with JWT)
- Flight search with filters (date, route, class, passengers)
- Dynamic pricing (Economy → First Class)
- Interactive seat selection system
- Multi-passenger booking support
- Admin dashboard for flight management
- SQL Server backend with normalized schema
- Carbon footprint calculator per flight
- Printable boarding pass system
- Responsive UI for all devices

---

## ⚙️ CORE FEATURES

### Authentication
- Secure registration & login system
- Password hashing using bcrypt
- Role-based access (User / Admin)

### Flight Search
- Origin & destination selection
- One-way / round-trip options
- Filters for price, airline, time, class
- Real-time results display

### Seat Selection
- Visual seat map (available / booked / selected)
- Seat types: window, aisle, middle, exit row
- Dynamic pricing based on seat location

### Booking System
- Passenger details form
- Meal preference selection
- Promo code discounts
- Unique booking reference generation

### User Dashboard
- View upcoming & past trips
- Cancel bookings
- Rebook previous flights
- Profile management

### Admin Panel
- Add, edit, delete flights
- Manage aircraft and crew
- View bookings and system analytics

### Reviews
- Rate completed flights (1–5 stars)
- Leave feedback after travel
- Average flight rating display

### Carbon Calculator
- CO₂ estimation using flight distance
- Per-passenger emission display
- Eco comparison insights

### Baggage System
- Class-based baggage allowances
- Extra baggage cost calculation

### Boarding Pass
- Printable ticket format
- Booking reference + flight details
- QR-style mock representation

---

## 🎯 OBJECTIVES

- Design normalized relational database (3NF)
- Implement full CRUD operations
- Secure authentication using JWT
- Connect frontend with REST API
- Simulate real-world airline booking system
- Build responsive cross-device UI

---

## 🏗️ ARCHITECTURE

Frontend (HTML / CSS / JavaScript)  
→ Fetch API  
→ Node.js + Express Backend   
→ SQL Server Database  

---

## 📚 CONCEPTS USED

- Relational Database Design (3NF normalization)
- CRUD Operations
- RESTful API architecture
- bcrypt password hashing
- Async JavaScript (fetch, promises)
- DOM manipulation
- Responsive design (Flexbox, Grid)
- SQL joins and aggregations

---

## 🛠️ TECHNOLOGIES

- Frontend: HTML5, CSS3, JavaScript (ES6)
- Backend: Node.js, Express.js
- Database: SQL Server
- API: RESTful services
- Styling: Flexbox, Grid
- Version Control: Git

---

## 🔄 SYSTEM FLOW

1. User registers / logs in
2. JWT token stored in browser
3. User searches flights
4. Backend returns results from SQL Server
5. User selects flight & seat
6. Passenger details entered
7. Booking confirmed & stored in database
8. Payment simulated (mock)
9. Boarding pass generated
10. User views bookings in dashboard
11. Admin manages flights & users

---

## 🚀 FUTURE IMPROVEMENTS

- Stripe/PayPal integration
- Email notifications (SMTP)
- Real-time flight tracking
- Loyalty rewards system
- Dark mode UI
- SMS alerts for delays
- Analytics dashboard (charts)
- Social login (Google/Facebook)

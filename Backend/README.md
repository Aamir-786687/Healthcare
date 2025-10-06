Setup

1. Create `.env` in `Backend/` with:

PORT=5000
MONGO_URI=mongodb://localhost:27017/healthcare
JWT_SECRET=replace_me

2. Install deps and run API:

npm install
npm run dev

Key endpoints

- POST /api/auth/signup
- POST /api/auth/login
- POST /api/doctor/availability
- POST /api/doctor/slots/generate
- POST /api/doctor/slots/cancel
- GET  /api/doctor/appointments
- GET  /api/user/doctors
- GET  /api/user/slots/:doctorId
- POST /api/user/book
- POST /api/user/cancel


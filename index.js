import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import dotenv from 'dotenv';
dotenv.config();
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js'
import { requireAuth } from './middleware/requireAuth.js';
import doctorRoute from './routes/doctors.js'
import patientRoute from './routes/patients.js'
import dashboardRoute from './routes/dashboard.js'

const app = express();

//security headers
app.use(helmet());

//cors
app.use(cors({origin: process.env.CLIENT_ORIGIN || '*', credentials: true}));

//Body prser  and cookie parser
app.use(express.json({limit: '100kb'}));
app.use(cookieParser());

// trust proxy (cruical for Rate Limiting behid Vercel/Render)
app.set('trust proxy', 1);

app.get('/api/health', (req, res)=>{
    res.json({ok: true, message:"Hello from express", time: new Date().toISOString()});
});

app.use('/api/auth', authRoutes);
app.use('/api/doctors', requireAuth, doctorRoute);
app.use('/api/patients', requireAuth, patientRoute)
app.use('/api/dashboard', requireAuth, dashboardRoute)

const PORT = process.env.PORT || 5000;


connectDB().then(()=>{
    app.listen(PORT, ()=>{
        console.log(`API running on ${PORT}`);
    })
})


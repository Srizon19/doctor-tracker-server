import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
dotenv.config();
import connectDB from './config/db.js';

const app = express();
app.use(cors({origin: process.env.CLIENT_ORIGIN || '*', credentials: true}));
app.use(express.json());
app.use(cookieParser());



app.get('/api/health', (req, res)=>{
    res.json({ok: true, message:"Hello from express", time: new Date().toISOString()});
});

app.get('/api/test-cookie', (req, res) => {
  // Secure: true requires HTTPS. Locally it fails, so we check environment.
  const isProd = process.env.NODE_ENV === 'production';
  
  res.cookie('testCookie', 'hello-from-render', {
    httpOnly: true,
    secure: isProd, 
    sameSite: 'lax',
    path: '/'
  });
  
  res.json({ message: 'Cookie has been set! Check your browser.' });
});


const PORT = process.env.PORT || 5000;


connectDB().then(()=>{
    app.listen(PORT, ()=>{
        console.log(`API running on ${PORT}`);
    })
})


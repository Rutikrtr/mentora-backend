const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
app.use(express.json());

// Routes
app.use('/auth',     require('./routes/auth.routes'));
app.use('/students', require('./routes/student.routes'));
app.use('/lessons',  require('./routes/lesson.routes'));
app.use('/bookings', require('./routes/booking.routes'));
app.use('/sessions', require('./routes/session.routes'));
app.use('/llm',      require('./routes/llm.routes'));

app.get('/', (req, res) => res.json({ message: 'Mentora API running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
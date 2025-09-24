require('dotenv').config();
const express = require("express");

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes'); 
const courseRoutes = require('./routes/course.routes');
const enrollmentRoutes = require('./routes/enrollment.routes');
const postRoutes = require('./routes/post.routes');
const testimonialRoutes = require('./routes/testimonial.routes');
const contactRoutes = require('./routes/contact.routes');
const webhookRoutes = require('./routes/webhook.routes');

const app = express();
app.use('/api/webhooks/openpay', express.raw({ type: 'application/json' }));
app.use(express.json())
app.use('/uploads', express.static('uploads'));

const PORT = process.env.PORT || 3000

app.get('/', (req, res) => {
    res.send('EL servidor de la plataforma educativa esta funcionando')
});


app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/contact', contactRoutes); 
app.use('/api/webhooks', webhookRoutes);


app.listen(PORT, () => {
    console.log(`SERVIDOR corriendo en el puerto ${PORT}`);
});
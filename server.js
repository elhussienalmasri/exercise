import express from 'express';
import bookRoutes from './routes/bookRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/books', bookRoutes);
app.use('/reports', reportRoutes);

app.listen(PORT, () => {
  console.log('Server is running on port: ', PORT);
});

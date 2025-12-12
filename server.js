require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authController = require('./controllers/AuthController');
const taskController = require('./controllers/TaskController');
const authMiddleware = require('./middleware/jwtAuth');  

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.set('view engine', 'pug');
app.set('views', './views');

mongoose.connect(process.env.DB_URI)
  .then(() => console.log('MongoDB підключено'))
  .catch(err => console.log('MongoDB помилка:', err));

app.post('/api/auth/register', async (req, res) => {
  try {
    const result = await authController.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const result = await authController.login(req.body);
    res.json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.post('/api/tasks', authMiddleware, async (req, res) => {
  try {
    const task = await taskController.createTask(req.body, req.userId);
    res.status(201).json({ message: 'Задача створена', task });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/tasks', authMiddleware, async (req, res) => {
  const tasks = await taskController.getAllTasks(req.userId);
  res.json(tasks);
});



app.get('/', (req, res) => res.send('API працює!'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Сервер на http://localhost:${PORT}`));
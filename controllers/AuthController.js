const User = require('../models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

const register = async (data) => {
  const { username, email, password } = data;
  const exists = await User.findOne({ $or: [{ username }, { email }] });
  if (exists) throw new Error('Користувач з таким username або email вже існує');

  const user = new User({ username, email, password });
  await user.save();

  const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
  return { message: 'Реєстрація успішна', token, user: { username, email } };
};

const login = async (data) => {
  const { email, password } = data;
  const user = await User.findOne({ email });
  if (!user) throw new Error('Неправильний email або пароль');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new Error('Неправильний email або пароль');

  const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
  return { message: 'Успішний вхід', token, user: { username: user.username, email } };
};

module.exports = { register, login };
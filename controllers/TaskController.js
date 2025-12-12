const Task = require('../models/Task');

const createTask = async (data, userId) => {
  const task = new Task({ ...data, userId });
  await task.save();
  return task;
};

const getAllTasks = async (userId) => {
  return await Task.find({ userId }).sort({ createdAt: -1 });
};

const getTaskById = async (id, userId) => {
  const task = await Task.findOne({ _id: id, userId });
  if (!task) throw new Error('Задачу не знайдено або не ваша');
  return task;
};

const getTasksByStatus = async (status, userId) => {
  return await Task.find({ status, userId });
};

const updateTask = async (id, updateData, userId) => {
  const task = await Task.findOneAndUpdate({ _id: id, userId }, updateData, { new: true });
  if (!task) throw new Error('Задачу не знайдено або не ваша');
  return task;
};

const markAsCompleted = async (id, userId) => {
  return await updateTask(id, { status: 'completed' }, userId);
};

const deleteTask = async (id, userId) => {
  const task = await Task.findOneAndDelete({ _id: id, userId });
  if (!task) throw new Error('Задачу не знайдено або не ваша');
};

const getTasksSummary = async (userId) => {
  const summary = await Task.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  return summary.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, { pending: 0, completed: 0 });
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  getTasksByStatus,
  updateTask,
  markAsCompleted,
  deleteTask,
  getTasksSummary
};
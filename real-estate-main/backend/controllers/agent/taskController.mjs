// backend/controllers/agent/taskController.mjs
import asyncHandler from 'express-async-handler';
import AgentTask from '../../models/AgentTask.mjs';

// CREATE TASK
export const createTask = asyncHandler(async (req, res) => {
  const { title, type, dueDate, notes, clientId } = req.body; // YE ADD KIYA – clientId le rahe hain
  const agentId = req.user._id;

  if (!title || !dueDate) {
    return res.status(400).json({
      success: false,
      message: 'Title and due date are required',
    });
  }

  const task = await AgentTask.create({
    agentId,
    title,
    type: type || 'other',
    dueDate: new Date(dueDate),
    notes: notes || null,
    clientId: clientId || null, // optional
    status: 'pending',
  });

  // Populate client name
  const populatedTask = await AgentTask.findById(task._id).populate('clientId', 'name');

  res.status(201).json({
    success: true,
    data: populatedTask,
  });
});

// GET ALL TASKS
export const getAllTasks = asyncHandler(async (req, res) => {
  const agentId = req.user._id;
  const { status } = req.query;

  const filter = { agentId };
  if (status && ['pending', 'completed'].includes(status)) {
    filter.status = status;
  }

  const tasks = await AgentTask.find(filter)
    .sort({ createdAt: -1 })
    .populate('clientId', 'name');

  const formattedTasks = tasks.map(task => ({
    id: task._id,
    title: task.title,
    type: task.type,
    dueDate: task.dueDate,
    notes: task.notes || '',
    status: task.status,
    clientName: task.clientId?.name || 'No Client',
    createdAt: task.createdAt,
  }));

  res.json({
    success: true,
    data: formattedTasks,
  });
});

// UPDATE TASK - YE THEEK KIYA (clientId optional rakha)
export const updateTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { title, type, dueDate, notes, status, clientId } = req.body; // clientId optional

  const updateData = {};
  if (title !== undefined) updateData.title = title;
  if (type !== undefined) updateData.type = type;
  if (dueDate !== undefined) updateData.dueDate = new Date(dueDate);
  if (notes !== undefined) updateData.notes = notes;
  if (status !== undefined) updateData.status = status;
  if (clientId !== undefined) updateData.clientId = clientId || null;

  const task = await AgentTask.findOneAndUpdate(
    { _id: taskId, agentId: req.user._id },
    updateData,
    { new: true, runValidators: true }
  ).populate('clientId', 'name');

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  res.json({
    success: true,
    data: task,
  });
});

// DELETE TASK
export const deleteTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;

  const task = await AgentTask.findOneAndDelete({
    _id: taskId,
    agentId: req.user._id,
  });

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  res.json({
    success: true,
    message: 'Task deleted successfully',
  });
});
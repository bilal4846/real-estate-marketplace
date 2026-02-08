// backend/controllers/agent/clientController.mjs
import asyncHandler from 'express-async-handler';
import Client from '../../models/Client.mjs';

// ADD CLIENT (already hai, lekin yahan move kar rahe hain)
export const addClient = asyncHandler(async (req, res) => {
  const { name, phone, email, type } = req.body;
  const agentId = req.user._id;

  if (!name || !phone) {
    return res.status(400).json({
      success: false,
      message: 'Name and phone are required',
    });
  }

  const client = await Client.create({
    agentId,
    name,
    phone,
    email: email || null,
    type: type || 'buyer', // default buyer
    status: 'active', // optional: agar model mein status hai
    lastContact: new Date(), // new client, aaj contact kiya
  });

  res.status(201).json({
    success: true,
    data: client,
  });
});

// GET ALL CLIENTS (with optional filters)
export const getAllClients = asyncHandler(async (req, res) => {
  const agentId = req.user._id;
  const { type, status } = req.query; // ?type=buyer&status=active

  const filter = { agentId };
  if (type && ['buyer', 'seller'].includes(type)) filter.type = type;
  if (status) filter.status = status;

  const clients = await Client.find(filter)
    .sort({ lastContact: -1 }) // recent contact top pe
    .select('name phone email type status lastContact');

  const formatted = clients.map(c => ({
    id: c._id,
    name: c.name,
    phone: c.phone,
    email: c.email || 'N/A',
    type: c.type,
    status: c.status || 'active',
    lastContact: c.lastContact,
  }));

  res.json({ success: true, data: formatted });
});

// UPDATE CLIENT
export const updateClient = asyncHandler(async (req, res) => {
  const { clientId } = req.params;
  const { name, phone, email, type, status } = req.body;

  const client = await Client.findOneAndUpdate(
    { _id: clientId, agentId: req.user._id },
    { name, phone, email, type, status, lastContact: new Date() }, // update lastContact
    { new: true, runValidators: true }
  );

  if (!client) {
    return res.status(404).json({ success: false, message: 'Client not found' });
  }

  res.json({ success: true, data: client });
});

// DELETE CLIENT
export const deleteClient = asyncHandler(async (req, res) => {
  const { clientId } = req.params;

  const client = await Client.findOneAndDelete({
    _id: clientId,
    agentId: req.user._id,
  });

  if (!client) {
    return res.status(404).json({ success: false, message: 'Client not found' });
  }

  res.json({ success: true, message: 'Client deleted successfully' });
});
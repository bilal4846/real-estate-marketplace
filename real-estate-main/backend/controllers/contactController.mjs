// src/controllers/contactController.mjs
import ContactAction from '../models/ContactAction.mjs';
import Property from '../models/Property.mjs';
import { generateRedirectUrl } from '../utils/contactUtils.mjs';

export const trackContactAction = async (req, res, actionType) => {
  const { propertyId } = req.body;
  const buyerId = req.user._id;
  const origin = req.headers.origin || 'http://localhost:3000';

  try {
    // Find property with agent details
    const property = await Property.findById(propertyId)
      .select('agentId agentName agentPhone agentEmail title location price')
      .populate('agentId', '_id');

    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    if (!property.agentId) {
      return res.status(400).json({ success: false, message: 'Agent not assigned' });
    }

    // Create contact log
    const contact = await ContactAction.create({
      propertyId,
      buyerId,
      agentId: property.agentId._id,
      actionType,
    });

    // Generate redirect URL
    const redirectUrl = generateRedirectUrl(actionType, property, origin);

    res.json({
      success: true,
      data: {
        contactId: contact._id,
        redirectUrl,
      },
    });
  } catch (error) {
    console.error(`Contact ${actionType} error:`, error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Individual handlers
export const trackCall = (req, res) => trackContactAction(req, res, 'call');
export const trackWhatsApp = (req, res) => trackContactAction(req, res, 'whatsapp');
export const trackEmail = (req, res) => trackContactAction(req, res, 'email');
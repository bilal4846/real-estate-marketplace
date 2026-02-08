// src/utils/contactUtils.mjs

export const generateRedirectUrl = (actionType, property, origin) => {
  const phone = property.agentPhone?.replace(/\D/g, '') || '';
  const cleanPhone = phone.startsWith('92') ? phone : '92' + phone.replace(/^0/, '');

  const baseUrl = origin || 'http://localhost:3000';

  switch (actionType) {
    case 'call':
      return `tel:${property.agentPhone}`;

    case 'whatsapp':
      const waMsg = encodeURIComponent(
        `Hi ${property.agentName}, I'm interested in "${property.title}"\n🔗 ${baseUrl}/property/${property._id}`
      );
      return `https://wa.me/${cleanPhone}?text=${waMsg}`;

    case 'email':
      const subject = encodeURIComponent(`Inquiry: ${property.title}`);
      const body = encodeURIComponent(
        `Hi ${property.agentName},\n\nI am interested in your property:\n"${property.title}"\nLocation: ${property.location}\nPrice: Rs ${property.price.toLocaleString()}\n\nLink: ${baseUrl}/property/${property._id}\n\nCan we schedule a viewing?\n\nRegards`
      );
      return `mailto:${property.agentEmail}?subject=${subject}&body=${body}`;

    default:
      return '#';
  }
};
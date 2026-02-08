// src/utils/phoneUtils.ts

/**
 * Utility functions for handling phone numbers in Pakistani real estate apps
 * Supports formatting, cleaning, validation, WhatsApp links, and obfuscation
 * @author YourName (MERN Pro)
 * @version 1.0.0
 */

/**
 * Formats a Pakistani phone number for display
 * Examples:
 *   "03001234567" → "+92 300 1234567"
 *   "923001234567" → "+92 300 1234567"
 *   "+923001234567" → "+92 300 1234567"
 *
 * @param phone - Raw phone string
 * @returns Formatted phone or original if invalid
 */
export const formatPhone = (phone: string): string => {
  if (!phone) return 'N/A';

  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, '');

  // Case 1: 11 digits starting with 0 → 0300...
  if (/^0\d{10}$/.test(cleaned)) {
    return `+92 ${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
  }

  // Case 2: 12 digits starting with 92 → 92300...
  if (/^92\d{10}$/.test(cleaned)) {
    return `+92 ${cleaned.slice(2, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`;
  }

  // Case 3: Already has +92
  if (/^\+92\d{10}$/.test(phone)) {
    const num = phone.slice(3);
    return `+92 ${num.slice(0, 3)} ${num.slice(3, 6)} ${num.slice(6)}`;
  }

  // Fallback: return cleaned version
  return phone;
};

/**
 * Cleans phone number for WhatsApp API
 * Output: 923001234567 (no +, no spaces, no dashes)
 *
 * @param phone - Any phone format
 * @returns Clean WhatsApp-compatible number
 */
export const cleanPhoneForWhatsApp = (phone: string): string => {
  if (!phone) return '';

  const digits = phone.replace(/\D/g, '');

  // Convert 03... → 923...
  if (digits.startsWith('0') && digits.length === 11) {
    return '92' + digits.slice(1);
  }

  // Already 92...
  if (digits.startsWith('92') && digits.length === 12) {
    return digits;
  }

  // Fallback: assume it's local, prepend 92
  if (digits.length === 10) {
    return '92' + digits;
  }

  return digits;
};

/**
 * Validates if phone can be used for WhatsApp
 * Must be 11 (03...) or 12 (92...) digits after cleaning
 *
 * @param phone - Phone string
 * @returns boolean
 */
export const isWhatsAppReady = (phone: string): boolean => {
  if (!phone) return false;
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length === 11 && cleaned.startsWith('0') ||
         cleaned.length === 12 && cleaned.startsWith('92');
};

/**
 * Generates WhatsApp URL with pre-filled message
 *
 * @param phone - Raw phone
 * @param agentName - Agent's name
 * @param propertyTitle - Property title
 * @param propertyUrl - Property page URL
 * @returns WhatsApp URL
 */
export const getWhatsAppUrl = (
  phone: string,
  agentName: string,
  propertyTitle: string,
  propertyUrl: string
): string => {
  const cleanNumber = cleanPhoneForWhatsApp(phone);
  const message = `Hi ${agentName},%0A%0AI am interested in your property:%0A*${propertyTitle}*%0A%0A${propertyUrl}%0A%0ACan we discuss?`;

  return `https://wa.me/${cleanNumber}?text=${message}`;
};

/**
 * Obfuscates phone number in HTML to prevent bot scraping
 * Use in SSR or static pages
 *
 * @param phone - Phone to hide
 * @returns HTML with data-phone attribute (decode in JS)
 */
export const obfuscatePhone = (phone: string): string => {
  if (!phone) return '';
  return `<span class="hidden" data-phone="${btoa(phone)}"></span>`;
};

/**
 * Decodes obfuscated phone (client-side)
 * Use with obfuscatePhone()
 *
 * @param encoded - Base64 encoded phone
 * @returns Original phone
 */
export const decodeObfuscatedPhone = (encoded: string): string => {
  try {
    return atob(encoded);
  } catch {
    return 'Invalid';
  }
};

/**
 * Validates Pakistani phone number
 *
 * @param phone - Phone string
 * @returns boolean
 */
export const isValidPakPhone = (phone: string): boolean => {
  if (!phone) return false;
  const cleaned = phone.replace(/\D/g, '');
  return /^0\d{10}$/.test(cleaned) || /^92\d{10}$/.test(cleaned) || /^\+92\d{10}$/.test(phone);
};
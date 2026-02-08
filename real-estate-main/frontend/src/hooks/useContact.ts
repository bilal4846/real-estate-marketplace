// src/hooks/useContact.ts
import { useState } from 'react';
import api from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export const useContact = (propertyId: string) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const trackAndRedirect = async (action: 'call' | 'whatsapp' | 'email') => {
    if (!propertyId) return;

    setLoading(true);
    try {
      const res = await api.post(`/contact/${action}`, { propertyId });
      const { redirectUrl } = res.data.data;

      // Redirect
     // src/hooks/useContact.ts
if (action === 'call') {
  window.location.href = redirectUrl; // tel: → direct call
} else if (action === 'whatsapp') {
  window.open(redirectUrl, '_blank', 'noopener,noreferrer'); // wa.me
} else if (action === 'email') {
  window.location.href = redirectUrl; // mailto:
}

      toast({
        title: 'Success',
        description: `${
          action === 'call' ? 'Calling' : action === 'whatsapp' ? 'Opening WhatsApp' : 'Opening Email'
        }...`,
      });
      
    } catch (err: any) {
      const message = err.response?.data?.message || 'Try again later.';

      // 429 RATE LIMIT
      if (err.response?.status === 429) {
        toast({
          title: 'Too Fast!',
          description: 'Please wait a moment before trying again.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Failed',
          description: message,
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return { trackAndRedirect, loading };
};
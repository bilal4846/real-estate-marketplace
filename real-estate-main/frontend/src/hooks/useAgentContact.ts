// src/hooks/useAgentContact.ts
import { useState } from 'react';
import axios from 'axios';          // ya tumhara api instance
import { useToast } from '@/hooks/use-toast';

export const useAgentContact = (agentId: string) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const trackAndRedirect = async (action: 'call' | 'whatsapp') => {
    if (!agentId) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `http://localhost:5000/api/agent/agent-contact/${action}`,
        { agentId },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      const { redirectUrl } = res.data.data;

      if (action === 'call') {
        window.location.href = redirectUrl;
      } else if (action === 'whatsapp') {
        window.open(redirectUrl, '_blank', 'noopener,noreferrer');
      }

      toast({
        title: 'Success',
        description: action === 'call' ? 'Calling...' : 'WhatsApp khul raha hai...',
      });
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Kuch masla ho gaya';
      if (err.response?.status === 429) {
        toast({ title: 'Ziyada jaldi!', description: 'Thodi der wait karo', variant: 'destructive' });
      } else {
        toast({ title: 'Failed', description: msg, variant: 'destructive' });
      }
    } finally {
      setLoading(false);
    }
  };

  return { trackAndRedirect, loading };
};
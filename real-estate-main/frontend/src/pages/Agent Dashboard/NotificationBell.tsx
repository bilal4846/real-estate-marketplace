// src/components/agent/NotificationBell.tsx
import React, { useState, useEffect } from 'react';
import { Bell, BellRing } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import io from 'socket.io-client';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

const SOCKET_URL = 'http://localhost:5000';

// Helper function — time ko acha sa format karega
const formatNotificationTime = (timestamp: string) => {
  const date = new Date(timestamp);
  const now = new Date();

  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  // Purani date ke liye full date + time (12-hour format)
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export const NotificationBell = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user || user.role !== 'agent') return;

    // Load from localStorage
    const saved = localStorage.getItem(`notifications_${user.id}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      setNotifications(parsed);
      setUnreadCount(parsed.filter((n: any) => !n.isRead).length);
    }

    const socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socket.emit('register-agent', user.id);

    socket.on('new-inquiry', (data) => {
      const newNotif = {
        id: data.inquiryId || Date.now(),
        title: data.message || 'New inquiry received',
        body: data.fullMessage || data.message || 'No message',
        property: data.propertyTitle || 'Property',
        timestamp: new Date().toISOString(),
        isRead: false,
      };

      setNotifications(prev => {
        const updated = [newNotif, ...prev];
        localStorage.setItem(`notifications_${user.id}`, JSON.stringify(updated));
        return updated;
      });

      setUnreadCount(prev => prev + 1);

      toast({
        title: "New Inquiry!",
        description: `"${newNotif.body}" — ${data.buyerName || 'Buyer'}`,
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const markAllRead = () => {
    const updated = notifications.map(n => ({ ...n, isRead: true }));
    setNotifications(updated);
    localStorage.setItem(`notifications_${user.id}`, JSON.stringify(updated));
    setUnreadCount(0);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          {unreadCount > 0 ? (
            <BellRing className="h-5 w-5 text-blue-600 animate-pulse" />
          ) : (
            <Bell className="h-5 w-5" />
          )}
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <Button size="sm" variant="ghost" onClick={markAllRead}>
              Mark all read
            </Button>
          )}
        </div>

        {notifications.length === 0 ? (
          <p className="text-center text-muted-foreground py-6">No notifications</p>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {notifications.slice(0, 10).map((notif) => (
              <div key={notif.id} className="text-sm border-b pb-3 last:border-0">
                <p className="font-medium">{notif.title}</p>
                <p className="text-muted-foreground text-xs mt-1">"{notif.body}"</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {notif.property} •{' '}
                  <span className="font-medium text-blue-600">
                    {formatNotificationTime(notif.timestamp)}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};
// src/components/agent/Tasks/EditTaskModal.tsx
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import axios from 'axios';

interface ClientOption {
  id: string;
  name: string;
}

interface EditTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  task: any; // current task
}

export const EditTaskModal: React.FC<EditTaskModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
  task,
}) => {
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<Date | undefined>(task ? new Date(task.dueDate) : new Date());
  const [time, setTime] = useState(task ? format(new Date(task.dueDate), 'HH:mm') : '10:00');

  const [clients, setClients] = useState<ClientOption[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>(task?.clientId?._id || '');

  const [formData, setFormData] = useState({
    title: task?.title || '',
    type: task?.type || 'viewing' as any,
    notes: task?.notes || '',
  });

  useEffect(() => {
    if (open && task) {
      setFormData({
        title: task.title,
        type: task.type,
        notes: task.notes || '',
      });
      setDate(new Date(task.dueDate));
      setTime(format(new Date(task.dueDate), 'HH:mm'));
      setSelectedClientId(task.clientId?._id || '');
    }
  }, [open, task]);

  useEffect(() => {
    if (open) {
      const fetchClients = async () => {
        try {
          const token = localStorage.getItem('token');
          const res = await axios.get('http://localhost:5000/api/agent/clients', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.data.success) {
            setClients(res.data.data.map((c: any) => ({ id: c.id, name: c.name })));
          }
        } catch (err) {
          console.error('Failed to load clients');
        }
      };
      fetchClients();
    }
  }, [open]);

  const handleSubmit = async () => {
    if (!formData.title || !date) {
      toast({ title: 'Error', description: 'Title and date are required', variant: 'destructive' });
      return;
    }

    const dateTimeString = `${format(date, 'yyyy-MM-dd')} ${time}`;
    const dueDateTime = new Date(dateTimeString);

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const payload: any = {
        title: formData.title,
        type: formData.type,
        dueDate: dueDateTime,
        notes: formData.notes || null,
      };

      if (selectedClientId) {
        payload.clientId = selectedClientId;
      }

      await axios.put(
        `http://localhost:5000/api/agent/tasks/${task.id}`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast({ title: 'Success', description: 'Task updated!' });
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to update task', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>Update task details</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Title *</Label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Client (optional)</Label>
            <Select value={selectedClientId} onValueChange={setSelectedClientId}>
              <SelectTrigger>
                <SelectValue placeholder="No client selected" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Date *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : 'Pick a date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>Time *</Label>
            <Input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label>Task Type</Label>
            <Select
              value={formData.type}
              onValueChange={(v) => setFormData({ ...formData, type: v as any })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="viewing">Property Viewing</SelectItem>
                <SelectItem value="followup">Follow Up Call</SelectItem>
                <SelectItem value="valuation">Property Valuation</SelectItem>
                <SelectItem value="paperwork">Paperwork/Agreement</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
        </div>

        <DialogFooter className="sticky bottom-0 bg-background pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
// src/components/agent/Tasks/AddTaskModal.tsx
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

interface AddTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (newTask: any) => void;
  defaultType?: 'viewing' | 'followup' | 'valuation' | 'paperwork' | 'other';
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
  defaultType,
}) => {
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState('10:00'); // Default time 10 AM

  const [clients, setClients] = useState<ClientOption[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');

  const [formData, setFormData] = useState({
    title: '',
    type: defaultType || 'viewing' as 'viewing' | 'followup' | 'valuation' | 'paperwork' | 'other',
    notes: '',
  });

  // Fetch clients when modal opens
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
          console.error('Failed to load clients for task');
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

    // Combine date and time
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

      // Add clientId if selected
      if (selectedClientId) {
        payload.clientId = selectedClientId;
      }

      const res = await axios.post(
        'http://localhost:5000/api/agent/tasks',
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const newTask = res.data.data;

      toast({ title: 'Success', description: 'Task created successfully!' });
      onOpenChange(false);
      onSuccess?.(newTask);

      // Reset form
      setFormData({ title: '', type: defaultType || 'viewing', notes: '' });
      setDate(new Date());
      setTime('10:00');
      setSelectedClientId('');
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to create task', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
          <DialogDescription>
            Schedule a viewing, follow-up or any reminder
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Title *</Label>
            <Input
              placeholder="e.g. Property viewing with Ahmed"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

       {/* CLIENT SELECT - FIXED */}
<div className="space-y-2">
  <Label>Client (optional)</Label>
  <Select value={selectedClientId} onValueChange={setSelectedClientId}>
    <SelectTrigger>
      <SelectValue placeholder="No client selected" />
    </SelectTrigger>
    <SelectContent>
      {/* YE LINE HATA DI – empty value wali */}
      {/* <SelectItem value="">No client</SelectItem> */}

      {clients.map((client) => (
        <SelectItem key={client.id} value={client.id}>
          {client.name}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>

          {/* DATE PICKER */}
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

          {/* TIME PICKER - NEW */}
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
                <SelectValue placeholder="Select type" />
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
              placeholder="Any additional info..."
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
            {loading ? 'Creating...' : 'Create Task'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
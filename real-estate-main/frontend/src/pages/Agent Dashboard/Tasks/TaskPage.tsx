// src/pages/agent/TasksPage.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

import {
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Circle,
  MoreVertical,
  CalendarDays,
} from 'lucide-react';

import { AddTaskModal } from './AddTaskModal.tsx';
import { EditTaskModal } from './EditTask.tsx';


interface Task {
  id: string;
  title: string;
  type: string;
  dueDate: string;
  notes: string;
  status: 'pending' | 'completed';
  clientName: string;
}

const TasksPage: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'completed'>('pending');

  const [addOpen, setAddOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);

  const fetchTasks = async (status?: string) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = status ? { status } : {};
      const res = await axios.get('http://localhost:5000/api/agent/tasks', {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });

      if (res.data.success) {
        setTasks(res.data.data);
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to load tasks',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'agent') {
      const status = activeTab === 'all' ? undefined : activeTab;
      fetchTasks(status);
    }
  }, [user, activeTab]);

  const handleTaskCreated = () => {
    fetchTasks(activeTab === 'all' ? undefined : activeTab);
    toast({ title: 'Success', description: 'Task created!' });
  };

  const handleTaskUpdated = () => {
    fetchTasks(activeTab === 'all' ? undefined : activeTab);
    setEditTask(null);
    toast({ title: 'Updated', description: 'Task updated successfully' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task permanently?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/agent/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(prev => prev.filter(t => t.id !== id));
      toast({ title: 'Deleted', description: 'Task removed' });
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to delete', variant: 'destructive' });
    }
  };

  const toggleStatus = async (task: Task) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/agent/tasks/${task.id}`,
        { status: task.status === 'pending' ? 'completed' : 'pending' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTasks(activeTab === 'all' ? undefined : activeTab);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to update status', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold">My Tasks</h1>
            <p className="text-muted-foreground mt-2">Stay organized and never miss a follow-up</p>
          </div>

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
  <DialogTrigger asChild>
    <Button size="lg">
      <Plus className="w-5 h-5 mr-2" />
      Add New Task
    </Button>
  </DialogTrigger>
  <DialogContent className="sm:max-w-md">
    <AddTaskModal open={addOpen} onOpenChange={setAddOpen} onSuccess={handleTaskCreated} />
  </DialogContent>
</Dialog>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full max-w-md grid-cols-3 mb-8">
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="all">All Tasks</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            {loading ? (
              <div className="text-center py-16 text-muted-foreground">Loading tasks...</div>
            ) : tasks.length === 0 ? (
              <Card className="p-16 text-center border-dashed">
                <CalendarDays className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-xl text-muted-foreground">
                  {activeTab === 'pending' ? 'No pending tasks — great job!' : 'No tasks yet'}
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {tasks.map((task) => (
                  <Card key={task.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-6">
                        <div className="flex items-start gap-4 flex-1">
                          <button
                            onClick={() => toggleStatus(task)}
                            className="mt-1 hover:scale-110 transition"
                          >
                            {task.status === 'completed' ? (
                              <CheckCircle2 className="w-7 h-7 text-green-600" />
                            ) : (
                              <Circle className="w-7 h-7 text-gray-400 hover:text-primary" />
                            )}
                          </button>

                          <div className="flex-1">
                            <h3 className={`text-xl font-semibold ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                              {task.title}
                            </h3>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <CalendarDays className="w-4 h-4" />
                                {format(new Date(task.dueDate), 'PPP')}
                              </span>
                              <span>• {task.clientName}</span>
                              <Badge variant="secondary">{task.type}</Badge>
                            </div>
                            {task.notes && (
                              <p className="mt-4 text-muted-foreground italic">{task.notes}</p>
                            )}
                          </div>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-5 h-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditTask(task)}>
                              <Edit3 className="w-4 h-4 mr-2" />
                              Edit Task
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => handleDelete(task.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete Task
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Modal */}
      {/* Edit Modal - Ab DialogTrigger nahi, direct Dialog use kar rahe hain */}
<Dialog open={!!editTask} onOpenChange={(open) => !open && setEditTask(null)}>
  <EditTaskModal
    task={editTask}
    open={!!editTask}
    onOpenChange={(open) => !open && setEditTask(null)}
    onSuccess={handleTaskUpdated}
  />
</Dialog>
    </div>
  );
};

export default TasksPage;
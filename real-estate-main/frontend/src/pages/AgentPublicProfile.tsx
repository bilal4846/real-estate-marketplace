// src/pages/AgentPublicProfile.tsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Phone,
  MapPin,
  Briefcase,
  Calendar,
  Globe,
  Clock,
  Building,
  Image as ImageIcon,
  MessageCircle,
  MessageSquare,   // ← WhatsApp icon ke liye
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import { useAgentContact } from '@/hooks/useAgentContact';  // ← NEW IMPORT

const AgentPublicProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [agent, setAgent] = useState<any>(null);
  const [properties, setProperties] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'properties'>('profile');
  const [loading, setLoading] = useState(true);
  const [propertiesLoading, setPropertiesLoading] = useState(false);

  // NEW: Contact hook
  const { trackAndRedirect: contactAction, loading: contactLoading } = useAgentContact(id || '');

  useEffect(() => {
    const fetchAgent = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const token = user ? localStorage.getItem('token') : null;
        const res = await axios.get(`http://localhost:5000/api/agent/public/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.data.success) setAgent(res.data.data);
      } catch (err) {
        toast({ title: 'Error', description: 'Agent load nahi ho saka', variant: 'destructive' });
        setAgent(null);
      } finally {
        setLoading(false);
      }
    };
    fetchAgent();
  }, [id, user]);

  const fetchAgentProperties = async () => {
    if (properties.length > 0) return;
    try {
      setPropertiesLoading(true);
      const res = await axios.get(`http://localhost:5000/api/properties?agentId=${id}`);
      if (res.data.success) {
        const formatted = res.data.data
          .filter((p: any) => p.status !== 'sold')
          .map((p: any) => ({
            id: p._id || p.id,
            title: p.title || 'Untitled',
            price: p.price || 0,
            location: p.location || 'N/A',
            images: p.images || [],
            area: p.area || 0,
            bedrooms: p.bedrooms || 0,
            bathrooms: p.bathrooms || 0,
            type: p.type || 'house',
            status: p.status || 'available',
            featured: p.featured || false,
            agentName: p.agentName || 'Agent',
          }));
        setProperties(formatted);
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Properties load nahi hui', variant: 'destructive' });
      setProperties([]);
    } finally {
      setPropertiesLoading(false);
    }
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value as 'profile' | 'properties');
    if (value === 'properties') {
      fetchAgentProperties();
    }
  };

  useEffect(() => {
    fetchAgentProperties();
  }, [id]);

  const handleMessage = async () => {
    if (!user) return toast({ title: 'Login Required', description: 'Message ke liye login karo' });
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/inquiries',
        { agentId: id, message: `Hi ${agent.name}, interested!` },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast({ title: 'Success', description: 'Message sent!' });
    } catch (err) {
      toast({ title: 'Error', description: 'Failed', variant: 'destructive' });
    }
  };

// NEW: Add this function for better error handling
const handleContactClick = async (action: 'call' | 'whatsapp') => {
  if (!user) {
    toast({
      title: "Login Required",
      description: "Please log in to contact this agent.",
      variant: "default",
    });
    // Optional: navigate('/login') agar chahte ho direct login pe
    return;
  }

  try {
    await contactAction(action);
  } catch (err: any) {
    if (err.response?.status === 401 || err.response?.status === 403) {
      toast({
        title: "Login Required",
        description: "Please log in to contact this agent.",
        variant: "default",
      });
    } else {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  }
};

  if (loading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-16 h-16 animate-spin text-primary" /></div>;

  if (!agent) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <h2 className="text-4xl font-bold mb-8">Agent Not Found</h2>
      <Link to="/find-agent"><Button size="lg">← Back</Button></Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Colored Header Box */}
      <div className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto bg-primary text-primary-foreground rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-8 md:p-12">
              <div className="flex flex-col md:flex-row items-center gap-10">
                <Avatar className="w-40 h-40 ring-8 ring-primary-foreground/30">
                  <AvatarImage src={agent.profilePhoto} />
                  <AvatarFallback className="bg-primary-foreground text-primary text-5xl">
                    {agent.name?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center md:text-left">
                  <h1 className="text-5xl font-bold">{agent.name}</h1>
                  <Badge className="text-xl py-2 px-6 mt-4 bg-primary-foreground text-primary">
                    AGENT
                  </Badge>
                  {agent.agentInfo?.companyName && (
                    <p className="text-2xl mt-5 flex items-center justify-center md:justify-start gap-4">
                      <Building className="w-8 h-8" /> {agent.agentInfo.companyName}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-10">
            <TabsTrigger value="profile" className="text-lg">Profile Details</TabsTrigger>
            <TabsTrigger value="properties" className="text-lg">
              Listed Properties ({properties.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-8">
            {/* Contact Info Card — thoda better bana diya */}
            <Card className="shadow-card">
              <CardHeader><CardTitle>Contact Information</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {agent.phone && (
                  <div className="flex gap-5 items-start">
                    <Phone className="w-6 h-6 text-muted-foreground mt-1" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone / WhatsApp</p>
                      <p className="text-lg font-medium">+92 {agent.phone}</p>
                    </div>
                  </div>
                )}
                {/* Agar email add karna ho future mein to yahan add kar sakte ho */}
              </CardContent>
            </Card>

            {/* Professional Profile — bilkul same */}
            <Card className="shadow-card">
              <CardHeader><CardTitle>Professional Profile</CardTitle></CardHeader>
              <CardContent className="space-y-10">
                {agent.bio && <p className="text-xl italic text-muted-foreground leading-relaxed">“{agent.bio}”</p>}

                {(agent.city || agent.areas?.length > 0) && (
                  <div>
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-3">
                      <MapPin className="w-6 h-6" /> Service Areas
                    </h4>
                    {agent.city && <p className="font-medium text-lg mb-2">{agent.city}</p>}
                    <div className="flex flex-wrap gap-3">
                      {agent.areas?.map((a: string) => (
                        <Badge key={a} variant="secondary" className="py-2 px-4">{a}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {agent.agentInfo?.companyName && (
                    <div className="p-6 border rounded-xl text-center bg-muted/30">
                      <Building className="w-10 h-10 mx-auto mb-3 text-primary" />
                      <p className="text-xl font-semibold">{agent.agentInfo.companyName}</p>
                    </div>
                  )}
                  {agent.agentInfo?.totalDealsClosed > 0 && (
                    <div className="p-6 border rounded-xl text-center bg-muted/30">
                      <Briefcase className="w-10 h-10 mx-auto mb-3 text-primary" />
                      <p className="text-3xl font-bold">{agent.agentInfo.totalDealsClosed}</p>
                      <p className="text-muted-foreground">Deals Closed</p>
                    </div>
                  )}
                  {agent.agentInfo?.yearsExperience > 0 && (
                    <div className="p-6 border rounded-xl text-center bg-muted/30">
                      <Calendar className="w-10 h-10 mx-auto mb-3 text-primary" />
                      <p className="text-3xl font-bold">{agent.agentInfo.yearsExperience}+</p>
                      <p className="text-muted-foreground">Years Experience</p>
                    </div>
                  )}
                </div>

                {agent.agentInfo?.languages?.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-lg mb-3 flex items-center gap-3">
                      <Globe className="w-6 h-6" /> Languages
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {agent.agentInfo.languages.map((l: string) => (
                        <Badge key={l} className="py-2 px-4">{l}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {agent.agentInfo?.responseTime && (
                  <div className="flex items-center gap-4 text-lg">
                    <Clock className="w-6 h-6" />
                    <span>Response Time: <strong>{agent.agentInfo.responseTime}</strong></span>
                  </div>
                )}

                {agent.agentInfo?.officeAddress && (
                  <div>
                    <h4 className="font-semibold text-lg mb-2">Office Address</h4>
                    <p className="text-muted-foreground text-lg leading-relaxed">{agent.agentInfo.officeAddress}</p>
                  </div>
                )}

                {agent.agentInfo?.gallery?.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-lg mb-5 flex items-center gap-3">
                      <ImageIcon className="w-6 h-6" /> Gallery
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      {agent.agentInfo.gallery.map((img: string, i: number) => (
                        <img key={i} src={img} alt="Gallery" className="rounded-xl h-48 object-cover shadow-md" />
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="properties">
            {propertiesLoading ? (
              <div className="flex justify-center py-20"><Loader2 className="w-16 h-16 animate-spin text-primary" /></div>
            ) : properties.length === 0 ? (
              <Card className="p-20 text-center shadow-card">
                <p className="text-2xl text-muted-foreground">No properties listed yet</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {properties.map((property: any) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Updated Contact Buttons — Yeh sabse important change hai */}
        <div className="flex flex-col sm:flex-row justify-center gap-5 py-12 px-4">
          {/* <Button
            size="lg"
            className="text-xl px-10 py-7 bg-green-600 hover:bg-green-700 min-w-[220px]"
            onClick={handleMessage}
          >
            <MessageCircle className="w-7 h-7 mr-4" /> Message Agent
          </Button> */}

         {agent.phone && (
  <>
    <Button
      size="lg"
      variant="outline"
      className="text-xl px-10 py-7 border-2 min-w-[220px]"
      onClick={() => handleContactClick('call')}
      disabled={contactLoading}
    >
      <Phone className="w-7 h-7 mr-4" />
      {contactLoading ? 'Calling...' : 'Call Now'}
    </Button>

    <Button
      size="lg"
      className="text-xl px-10 py-7 bg-green-500 hover:bg-green-600 text-white min-w-[220px]"
      onClick={() => handleContactClick('whatsapp')}
      disabled={contactLoading}
    >
      <MessageSquare className="w-7 h-7 mr-4" />
      {contactLoading ? 'Opening...' : 'WhatsApp Chat'}
    </Button>
  </>
)}
        </div>

        <div className="text-center pb-12">
          <Link to="/find-agent">
            <Button variant="link" className="text-xl text-primary">← Back to Agents List</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AgentPublicProfile;
// src/pages/PropertyDetails.tsx
import React, { useState, useEffect, Suspense } from 'react';
import { useContact } from '@/hooks/useContact';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  Heart,
  Share2,
  MapPin,
  Bed,
  Bath,
  Square,
  Calendar,
  Phone,
  Mail,
  Loader2,
  MessageCircle,
  Image as ImageIcon,
  Video,
  Play
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProperty } from '@/context/PropertyContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import LazyImage from '@/components/Addings/LazyImage';



interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  type: 'house' | 'apartment' | 'commercial' | 'land';
  bedrooms?: number;
  bathrooms?: number;
  area: number;
  description: string;
  images: string[];
  videos: VideoItem[];
  featured: boolean;
  status: 'available' | 'pending' | 'sold';
  agentName: string;
  agentPhone: string;
  agentId: string;
  coordinates?: { lat: number; lng: number };
}

interface VideoItem {
  url: string;
  thumbnail?: string;
}

const PropertyDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getPropertyById, saveProperty, unsaveProperty, savedProperties } = useProperty();
  const { user } = useAuth();
  const { toast } = useToast();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState('images');
  const [submitting, setSubmitting] = useState(false);

  const [inquiryForm, setInquiryForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    message: '',
  });

  const { trackAndRedirect, loading: contactLoading } = useContact(property?.id || '');

// NEW: Better contact handler
const handleContact = (action: 'call' | 'whatsapp' | 'email') => {
  if (!user) {
    toast({
      title: "Login Required",
      description: "Please log in to contact the agent.",
      variant: "default",
    });
    return;
  }

  trackAndRedirect(action);
};

  // Add this function anywhere inside the component (top pe best)
const formatPricePKR = (price: number): string => {
  if (!price || price <= 0) return 'Price on Request';

  const absPrice = Math.abs(price);

  if (absPrice >= 10_000_000) {
    const crore = (absPrice / 10_000_000).toFixed(2);
    return `PKR ${crore} Crore`;
  }

  if (absPrice >= 100_000) {
    const lakh = (absPrice / 100_000).toFixed(2);
    return `PKR ${lakh} Lakh`;
  }

  if (absPrice >= 1_000) {
    const thousand = (absPrice / 1_000).toFixed(1);
    return `PKR ${thousand} K`;
  }

  return `PKR ${absPrice.toLocaleString('en-PK')}`;
};
  useEffect(() => {
    if (!id) return;

    const contextProperty = getPropertyById(id);
    if (contextProperty) {
      setProperty(contextProperty as Property);
      setLoading(false);
      return;
    }

    const fetchFromAPI = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/properties/${id}`);
        const data = response.data.data;

        const normalizedVideos = Array.isArray(data.videos)
          ? data.videos.map((v: any) => (typeof v === 'string' ? { url: v } : v))
          : [];

        const normalizedProperty: Property = {
          id: data._id,
          title: data.title,
          price: data.price,
          location: data.location,
          type: data.type,
          bedrooms: data.bedrooms,
          bathrooms: data.bathrooms,
          area: data.area,
          description: data.description,
          images: data.images || [],
          videos: normalizedVideos,
          featured: data.featured || false,
          status: data.status,
          agentName: data.agentName,
          agentPhone: data.agentPhone,
          agentId: data.agentId?._id?.toString() || data.agentId?.toString() || data.agentId,
          coordinates: data.coordinates || undefined,
        };

        setProperty(normalizedProperty);
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchFromAPI();
  }, [id, getPropertyById]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-lg font-medium">Loading property...</p>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 text-center">
        <div className="max-w-md">
          <h1 className="text-3xl font-bold mb-4">Property Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The property you're looking for doesn't exist or has been removed.
          </p>
          <Button onClick={() => navigate('/listings')} className="btn-primary">
            Browse Properties
          </Button>
        </div>
      </div>
    );
  }

  const isSaved = savedProperties.includes(property.id);
  const coverImage = property.images[0] || '/placeholder.jpg';

  const handleSaveToggle = () => {
    if (!user) {
      toast({ title: "Login Required", description: "Please log in to save.", variant: "destructive" });
      return;
    }
    if (isSaved) unsaveProperty(property.id);
    else saveProperty(property.id);
    toast({ title: isSaved ? "Removed" : "Saved", description: `Property ${isSaved ? "removed from" : "added to"} saved list.` });
  };

  const handleShare = async () => {
    try {
      await navigator.share({ title: property.title, url: window.location.href });
    } catch {
      navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link Copied", description: "URL copied to clipboard." });
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Login Required", description: "Please log in to send inquiry.", variant: "destructive" });
      return;
    }
    if (!inquiryForm.message.trim()) {
      toast({ title: "Error", description: "Message is required.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:5000/api/inquiries',
        {
          propertyId: property.id,
          buyerName: inquiryForm.name.trim(),
          buyerEmail: inquiryForm.email.trim(),
          buyerPhone: inquiryForm.phone.trim(),
          message: inquiryForm.message.trim(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast({ title: "Inquiry Sent!", description: "Agent will contact you soon." });
      setInquiryForm({ ...inquiryForm, phone: '', message: '' });
    } catch (err: any) {
      toast({
        title: "Failed",
        description: err.response?.data?.message || "Could not send inquiry. Try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(price);

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      house: 'bg-blue-100 text-blue-700',
      apartment: 'bg-green-100 text-green-700',
      commercial: 'bg-purple-100 text-purple-700',
      land: 'bg-amber-100 text-amber-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <Button variant="ghost" onClick={() => navigate(-1)} size="sm" className="flex items-center">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4" />
              </Button>
              {user?.role === 'buyer' && (
                <Button
                  variant={isSaved ? "default" : "outline"}
                  size="sm"
                  onClick={handleSaveToggle}
                  className={isSaved ? "bg-red-500 text-white hover:bg-red-600" : ""}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Cover Image */}
            <div className="relative rounded-xl overflow-hidden shadow-lg bg-gray-100">
              <Suspense fallback={<div className="h-64 md:h-96 bg-muted animate-pulse" />}>
                <LazyImage src={coverImage} alt={property.title} className="w-full h-64 md:h-96 object-cover" />
              </Suspense>
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                {property.featured && (
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium">
                    Featured
                  </Badge>
                )}
                <Badge className={getTypeColor(property.type)}>
                  {property.type.charAt(0).toUpperCase() + property.type.slice(1)}
                </Badge>
                <Badge
                  variant={property.status === 'available' ? 'default' : 'destructive'}
                  className={
                    property.status === 'available'
                      ? 'bg-green-500 text-white'
                      : property.status === 'pending'
                        ? 'bg-yellow-500 text-white'
                        : 'bg-red-500 text-white'
                  }
                >
                  {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
                </Badge>
              </div>
            </div>

            {/* Title & Price */}
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">{property.title}</h1>
              <div className="flex items-center text-muted-foreground">
                <MapPin className="w-5 h-5 mr-1 flex-shrink-0" />
                <span className="text-base sm:text-lg">{property.location}</span>
              </div>
             <p className="text-2xl sm:text-3xl font-bold text-primary">
  {formatPricePKR(property.price)}
</p>
            </div>

            {/* Features Card */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-xl">Property Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  {property.bedrooms !== undefined && (
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <Bed className="w-6 h-6 mx-auto mb-1 text-primary" />
                      <div className="font-semibold text-lg">{property.bedrooms}</div>
                      <div className="text-xs text-muted-foreground">Bedrooms</div>
                    </div>
                  )}
                  {property.bathrooms !== undefined && (
                    <div className="p-3 bg-muted/50 rounded-lg">
                      <Bath className="w-6 h-6 mx-auto mb-1 text-primary" />
                      <div className="font-semibold text-lg">{property.bathrooms}</div>
                      <div className="text-xs text-muted-foreground">Bathrooms</div>
                    </div>
                  )}
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <Square className="w-6 h-6 mx-auto mb-1 text-primary" />
                    <div className="font-semibold text-lg">{property.area.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Sq Ft</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <Calendar className="w-6 h-6 mx-auto mb-1 text-primary" />
                    <div className="font-semibold text-lg"></div>
                    <div className="text-xs text-muted-foreground">Year Built</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Description */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-xl">Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  {property.description}
                </p>
              </CardContent>
            </Card>

            {/* Gallery */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-xl">Media Gallery</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-4 h-11">
                    <TabsTrigger value="images" className="flex items-center gap-2 text-sm">
                      <ImageIcon className="w-4 h-4" />
                      Images ({property.images.length})
                    </TabsTrigger>
                    <TabsTrigger
                      value="videos"
                      className={`flex items-center gap-2 text-sm transition-all ${!property.videos?.length ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-80'}`}
                      onClick={(e) => !property.videos?.length && e.preventDefault()}
                    >
                      <Video className="w-4 h-4" />
                      Videos ({property.videos?.length || 0})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="images" className="mt-0">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {property.images.map((img, i) => (
                        <div key={i} className="group cursor-pointer">
                          <Suspense fallback={<div className="h-32 bg-muted animate-pulse rounded-lg" />}>
                            <LazyImage
                              src={img}
                              alt={`Property image ${i + 1}`}
                              className="w-full h-32 object-cover rounded-lg transition-transform group-hover:scale-105"
                              onClick={() => window.open(img, '_blank')}
                            />
                          </Suspense>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="videos" className="mt-0">
                    {property.videos?.length ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {property.videos.map((vid, i) => (
                          <div key={i} className="relative group rounded-lg overflow-hidden bg-black">
                            <img src={vid.thumbnail || '/video-placeholder.jpg'} alt="Video thumbnail" className="w-full h-64 object-cover" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/50 transition-opacity">
                              <Play className="w-16 h-16 text-white" />
                            </div>
                            <video src={vid.url} controls className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity" preload="metadata" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-muted-foreground">
                        <Video className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No videos available for this property.</p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* STATIC MAP SECTION - NO EDITING */}
           {/* STATIC MAP SECTION - PURE FRONTEND ONLY */}
<Card className="shadow-card">
  <CardHeader>
    <CardTitle className="text-xl">Property Location</CardTitle>
  </CardHeader>
  <CardContent className="p-0">
    <div className="h-96 rounded-b-lg overflow-hidden relative">
      {property.coordinates ? (
        <div className="w-full h-full">
          
        </div>
      ) : (
        <div className="h-full flex flex-col items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100">
          <MapPin className="w-20 h-20 text-gray-400 mb-4" />
          <p className="text-xl font-semibold text-gray-600">Location not set</p>
          <p className="text-sm text-gray-500 mt-2">{property.location}</p>
        </div>
      )}
    </div>
  </CardContent>
</Card>
          </div>

          {/* SIDEBAR */}
          <div className="space-y-6">
            <Card className="sticky top-20 shadow-card">
              <CardHeader>
                <CardTitle className="text-xl">Contact Agent</CardTitle>
                <CardDescription>Get in touch for a viewing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {property.agentName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-base">{property.agentName}</p>
                    <p className="text-sm text-muted-foreground">Licensed Agent</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Button 
  className="w-full btn-primary justify-center" 
  size="lg" 
  onClick={() => handleContact('call')} 
  disabled={contactLoading}
>
  {contactLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Phone className="w-4 h-4 mr-2" />}
  {contactLoading ? 'Connecting...' : 'Call Agent'}
</Button>

<Button 
  variant="secondary" 
  className="w-full justify-center bg-green-600 hover:bg-green-700 text-white" 
  size="lg" 
  onClick={() => handleContact('whatsapp')} 
  disabled={contactLoading}
>
  <MessageCircle className="w-4 h-4 mr-2" />
  Chat on WhatsApp
</Button>

<Button 
  variant="outline" 
  className="w-full justify-center" 
  size="lg" 
  onClick={() => handleContact('email')} 
  disabled={contactLoading}
>
  <Mail className="w-4 h-4 mr-2" />
  Send Email
</Button>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-xl">Send Inquiry</CardTitle>
                <CardDescription>Ask about this property</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleInquirySubmit} className="space-y-3">
                  <div><Label htmlFor="inq-name">Name</Label><Input id="inq-name" value={inquiryForm.name} onChange={e => setInquiryForm(prev => ({ ...prev, name: e.target.value }))} required disabled={submitting} /></div>
                  <div><Label htmlFor="inq-email">Email</Label><Input id="inq-email" type="email" value={inquiryForm.email} onChange={e => setInquiryForm(prev => ({ ...prev, email: e.target.value }))} required disabled={submitting} /></div>
                  <div><Label htmlFor="inq-phone">Phone (Optional)</Label><Input id="inq-phone" value={inquiryForm.phone} onChange={e => setInquiryForm(prev => ({ ...prev, phone: e.target.value }))} disabled={submitting} /></div>
                  <div><Label htmlFor="inq-msg">Message</Label><Textarea id="inq-msg" rows={3} placeholder="I'm interested in this property..." value={inquiryForm.message} onChange={e => setInquiryForm(prev => ({ ...prev, message: e.target.value }))} required disabled={submitting} /></div>
                  <Button type="submit" className="w-full btn-primary" disabled={submitting}>
                    {submitting ? 'Sending...' : <><MessageCircle className="w-4 h-4 mr-2" /> Send Message</>}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;
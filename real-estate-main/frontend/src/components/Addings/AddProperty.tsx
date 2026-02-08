// src/components/AddProperty.tsx
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { X, Upload, Loader2, Play } from 'lucide-react';
import { useProperty } from '@/context/PropertyContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';

interface VideoItem {
  url: string;
  thumbnail?: string;
}

const AddProperty: React.FC = () => {
  const { user } = useAuth();
  const { addProperty, fetchProperties } = useProperty();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    price: '',
    location: '',
    type: 'house' as 'house' | 'apartment' | 'commercial' | 'land',
    bedrooms: '',
    bathrooms: '',
    area: '',
    description: '',
    images: [] as string[],
    videos: [] as VideoItem[],
    featured: false,
    status: 'available' as 'available' | 'pending' | 'sold',
    agentName: user?.name || '',
    agentPhone: '',
    coordinates: { lat: '', lng: '' },
    // NEW: temp fields for easy input (sirf form ke liye, backend ko nahi jayenge)
    priceValue: '',
  priceUnit: 'full' as 'full' | 'thousand' | 'lakh' | 'crore',
  });

  const [previews, setPreviews] = useState<string[]>([]);
  const [videoPreviews, setVideoPreviews] = useState<VideoItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleMediaUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const totalMedia = formData.images.length + formData.videos.length + files.length;
    if (totalMedia > 13) {
      toast({ title: "Limit Exceeded", description: "Max 10 images + 3 videos", variant: "destructive" });
      return;
    }

    setUploading(true);
    const formDataUpload = new FormData();
    Array.from(files).forEach(file => formDataUpload.append('files', file));

    try {
      const res = await axios.post('http://localhost:5000/api/upload', formDataUpload);
      const { images = [], videos = [] } = res.data;

      const normalizedVideos: VideoItem[] = videos.map((v: any) => ({
        url: v.url,
        thumbnail: v.thumbnail || '/video-placeholder.jpg',
      }));

      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...images],
        videos: [...prev.videos, ...normalizedVideos],
      }));

      setPreviews(prev => [...prev, ...images]);
      setVideoPreviews(prev => [...prev, ...normalizedVideos]);

      toast({
        title: "Uploaded",
        description: `${images.length} image(s), ${videos.length} video(s)`,
      });
    } catch (err: any) {
      toast({
        title: "Upload Failed",
        description: err.response?.data?.error || 'Failed to upload',
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }, [formData.images, formData.videos, toast]);

  const removeImage = (index: number) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeVideo = (index: number) => {
    setFormData(prev => ({ ...prev, videos: prev.videos.filter((_, i) => i !== index) }));
    setVideoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { name: string; value: string }
  ) => {
    const { name, value } = 'target' in e ? e.target : e;
    if (name === 'lat' || name === 'lng') {
      setFormData(prev => ({
        ...prev,
        coordinates: { ...prev.coordinates, [name]: value },
      }));
    } else if (name === 'priceValue' || name === 'priceUnit') {
      setFormData(prev => ({ ...prev, [name]: value }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!user) {
    toast({ title: 'Error', description: 'Please log in', variant: 'destructive' });
    navigate('/login');
    return;
  }

  if (formData.images.length === 0) {
    toast({ title: 'Error', description: 'Upload at least one image', variant: 'destructive' });
    return;
  }

  // ← Yeh part tight kiya – exact calculation
  let finalPrice = 0;
  const inputValue = parseFloat(formData.priceValue || '0');

  if (isNaN(inputValue) || inputValue <= 0) {
    toast({ title: 'Error', description: 'Valid price required', variant: 'destructive' });
    return;
  }

  switch (formData.priceUnit) {
    case 'crore':
      finalPrice = inputValue * 10000000;      // 1 Crore = 10,000,000
      break;
    case 'lakh':
      finalPrice = inputValue * 100000;        // 1 Lakh = 100,000
      break;
    case 'thousand':             
      finalPrice = inputValue * 1000;
      break;
    default: // 'full'
      finalPrice = inputValue;
  }

  setLoading(true);
  try {
    const propertyData = {
      title: formData.title,
      price: finalPrice,  // ← yeh exact number jayega backend ko
      location: formData.location,
      type: formData.type,
      bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : undefined,
      bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : undefined,
      area: parseFloat(formData.area),
      description: formData.description,
      images: formData.images,
      videos: formData.videos.map(v => ({
        url: v.url,
        thumbnail: v.thumbnail || null,
      })),
      featured: formData.featured,
      status: formData.status,
      agentId: user.id,
      agentName: formData.agentName,
      agentPhone: formData.agentPhone,
      coordinates: {
        lat: parseFloat(formData.coordinates.lat) || 0,
        lng: parseFloat(formData.coordinates.lng) || 0,
      },
    };

    await addProperty(propertyData);
    await fetchProperties?.();
    toast({ title: 'Success', description: 'Property added!' });
    navigate('/dashboard');
  } catch (err: any) {
    toast({ title: 'Error', description: err.message || 'Failed to add', variant: 'destructive' });
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto shadow-card">
          <CardHeader>
            <CardTitle className="text-2xl">Add New Property</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* TITLE & PRICE - UPDATED */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" value={formData.title} onChange={handleChange} required className="input-field" />
                </div>
                <div>
                  <Label>Price (PKR)</Label>
                  <div className="flex gap-2 items-end">
                    <div className="flex-1">
                      <Input
                        name="priceValue"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="e.g. 12.5"
                        value={formData.priceValue}
                        onChange={handleChange}
                        required
                        className="input-field"
                      />
                    </div>
                    <Select
                      value={formData.priceUnit}
                      onValueChange={(v) => handleChange({ name: 'priceUnit', value: v })}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full">Full PKR</SelectItem>
                        <SelectItem value="lakh">Lakh</SelectItem>
                        <SelectItem value="crore">Crore</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formData.priceUnit === 'crore' && '1.25 = ₹12,500,000'}
                    {formData.priceUnit === 'lakh' && '85 = ₹8,500,000'}
                    {formData.priceUnit === 'full' && 'Enter full amount (e.g. 12500000)'}
                  </p>
                </div>
              </div>

              {/* LOCATION */}
              <div>
                <Label htmlFor="location">Location</Label>
                <Input id="location" name="location" value={formData.location} onChange={handleChange} required className="input-field" />
              </div>

              {/* TYPE, BEDROOMS, BATHROOMS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="type">Property Type</Label>
                  <Select value={formData.type} onValueChange={(v) => handleChange({ name: 'type', value: v })}>
                    <SelectTrigger className="input-field"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="house">House</SelectItem>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="commercial">Commercial</SelectItem>
                      <SelectItem value="land">Land</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="bedrooms">Bedrooms</Label>
                  <Input id="bedrooms" name="bedrooms" type="number" value={formData.bedrooms} onChange={handleChange} className="input-field" />
                </div>
                <div>
                  <Label htmlFor="bathrooms">Bathrooms</Label>
                  <Input id="bathrooms" name="bathrooms" type="number" value={formData.bathrooms} onChange={handleChange} className="input-field" />
                </div>
              </div>

              {/* AREA */}
              <div>
                <Label htmlFor="area">Area (sq ft)</Label>
                <Input id="area" name="area" type="number" value={formData.area} onChange={handleChange} required className="input-field" />
              </div>

              {/* DESCRIPTION */}
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" value={formData.description} onChange={handleChange} required className="input-field min-h-32" />
              </div>

              {/* MEDIA UPLOAD */}
              <div>
                <Label>Media <span className="text-sm text-muted-foreground">(Max 10 images + 3 videos)</span></Label>
                <div className="mt-2">
                  <label htmlFor="media-upload" className="cursor-pointer">
                    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
                      {uploading ? (
                        <div className="flex flex-col items-center gap-2">
                          <Loader2 className="w-8 h-8 animate-spin text-primary" />
                          <p className="text-sm">Uploading...</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <Upload className="w-10 h-10 text-muted-foreground" />
                          <p className="text-sm font-medium">Click to upload images & videos</p>
                          <p className="text-xs text-muted-foreground">JPG, PNG, MP4, WebM (Max 100MB)</p>
                        </div>
                      )}
                    </div>
                    <input
                      id="media-upload"
                      type="file"
                      multiple
                      accept="image/*,video/mp4,video/webm"
                      onChange={handleMediaUpload}
                      className="hidden"
                      disabled={uploading || (formData.images.length + formData.videos.length >= 13)}
                    />
                  </label>
                </div>

                {/* IMAGE PREVIEWS */}
                {previews.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Images</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {previews.map((url, i) => (
                        <div key={i} className="relative group rounded-lg overflow-hidden border">
                          <img src={url} alt={`Preview ${i + 1}`} className="w-full h-32 object-cover" />
                          <button
                            type="button"
                            onClick={() => removeImage(i)}
                            className="absolute top-2 right-2 p-1 bg-destructive text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* VIDEO PREVIEWS */}
                {videoPreviews.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Videos</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {videoPreviews.map((vid, i) => (
                        <div key={i} className="relative group rounded-lg overflow-hidden border bg-black">
                          <img
                            src={vid.thumbnail || '/video-placeholder.jpg'}
                            alt="Video thumbnail"
                            className="w-full h-40 object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50">
                            <Play className="w-12 h-12 text-white" />
                          </div>
                          <video
                            src={vid.url}
                            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity"
                            controls
                            preload="metadata"
                          />
                          <button
                            type="button"
                            onClick={() => removeVideo(i)}
                            className="absolute top-2 right-2 p-1 bg-destructive text-white rounded-full"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* FEATURED */}
              <div className="flex items-center gap-4">
                <Label htmlFor="featured" className="cursor-pointer">Featured Property</Label>
                <input
                  id="featured"
                  name="featured"
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
                  className="w-5 h-5"
                />
              </div>

              {/* STATUS */}
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(v) => handleChange({ name: 'status', value: v })}>
                  <SelectTrigger className="input-field"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="sold">Sold</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* AGENT PHONE */}
              <div>
                <Label htmlFor="agentPhone">Agent Phone(+92)</Label>
                <Input id="agentPhone" name="agentPhone" value={formData.agentPhone} onChange={handleChange} required className="input-field" />
              </div>

              {/* COORDINATES */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lat">Latitude (optional)</Label>
                  <Input id="lat" name="lat" type="number" step="any" value={formData.coordinates.lat} onChange={handleChange} className="input-field" />
                </div>
                <div>
                  <Label htmlFor="lng">Longitude (optional)</Label>
                  <Input id="lng" name="lng" type="number" step="any" value={formData.coordinates.lng} onChange={handleChange} className="input-field" />
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <Button type="submit" className="w-full btn-primary h-12 text-lg" disabled={loading || uploading}>
                {loading ? 'Adding Property...' : 'Add Property'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddProperty;
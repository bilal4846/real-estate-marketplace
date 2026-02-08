// src/pages/EditProperty.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { X, Upload, Loader2, ArrowLeft, Play } from 'lucide-react';
import { useProperty } from '@/context/PropertyContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';
import { Property } from '@/context/PropertyContext';

const EditProperty: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { properties, updateProperty } = useProperty();
  const { toast } = useToast();

  const property = properties.find(p => p.id === id);

  const [formData, setFormData] = useState({
    title: '',
    price: '',
  priceValue: '',           
  priceUnit: 'full' as 'full' | 'lakh' | 'crore',
    location: '',
    type: 'house' as 'house' | 'apartment' | 'commercial' | 'land',
    bedrooms: '',
    bathrooms: '',
    area: '',
    description: '',
    images: [] as string[],
    videos: [] as { url: string; thumbnail?: string }[],
    featured: false,
    status: 'available' as 'available' | 'pending' | 'sold',
    agentName: '',
    agentPhone: '',
    coordinates: { lat: '', lng: '' },
  });

  const [previews, setPreviews] = useState<string[]>([]);
  const [videoPreviews, setVideoPreviews] = useState<{ url: string; thumbnail?: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load property data safely
 useEffect(() => {
  if (!property) return;

  // Normalize videos same rahega
  const normalizedVideos = Array.isArray(property.videos)
    ? property.videos.map(v =>
        typeof v === 'string' ? { url: v, thumbnail: undefined } : v
      )
    : [];

  // ← NEW: Price ko reverse calculate karo taake edit form mein sahi unit dikhe
  let priceValue = property.price.toString();
  let priceUnit: 'full' | 'lakh' | 'crore' = 'full';

  const p = property.price;

  if (p >= 10000000) {
    priceValue = (p / 10000000).toFixed(2);
    priceUnit = 'crore';
  } else if (p >= 100000) {
    priceValue = (p / 100000).toFixed(2);
    priceUnit = 'lakh';
  }

  setFormData({
    title: property.title,
    price: p.toString(), // original rakho backup ke liye
    priceValue,
    priceUnit,
    location: property.location,
    type: property.type,
    bedrooms: property.bedrooms?.toString() || '',
    bathrooms: property.bathrooms?.toString() || '',
    area: property.area.toString(),
    description: property.description,
    images: property.images || [],
    videos: normalizedVideos,
    featured: property.featured,
    status: property.status,
    agentName: property.agentName,
    agentPhone: property.agentPhone,
    coordinates: {
      lat: property.coordinates?.lat?.toString() || '',
      lng: property.coordinates?.lng?.toString() || '',
    },
  });

  setPreviews(property.images || []);
  setVideoPreviews(normalizedVideos);
}, [property]);
  // Handle Media Upload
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

      // videos = [{ url, thumbnail }]
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...images],
        videos: [...prev.videos, ...videos], // ← Full objects
      }));

      setPreviews(prev => [...prev, ...images]);
      setVideoPreviews(prev => [...prev, ...videos]);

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

  // Remove Image
  const removeImage = (index: number) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Remove Video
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
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!id) return;

  // ← Yeh part sahi se calculate karega
  let finalPrice = 0;
  const val = parseFloat(formData.priceValue || '0');

  if (isNaN(val) || val <= 0) {
    toast({ title: 'Error', description: 'Valid price required', variant: 'destructive' });
    return;
  }

  switch (formData.priceUnit) {
    case 'crore':
      finalPrice = val * 10000000;
      break;
    case 'lakh':
      finalPrice = val * 100000;
      break;
    default: // 'full'
      finalPrice = val;
  }

  setSaving(true);
  try {
    const updatedData: Partial<Property> = {
      title: formData.title,
      price: finalPrice,  // ← yeh line ab sahi final price bhej rahi hai
      location: formData.location,
      type: formData.type,
      bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : undefined,
      bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : undefined,
      area: parseFloat(formData.area),
      description: formData.description,
      images: formData.images,
      videos: formData.videos,
      featured: formData.featured,
      status: formData.status,
      agentName: formData.agentName,
      agentPhone: formData.agentPhone,
      coordinates: {
        lat: parseFloat(formData.coordinates.lat) || undefined,
        lng: parseFloat(formData.coordinates.lng) || undefined,
      },
    };

    await updateProperty(id, updatedData);
    toast({ title: 'Success', description: 'Property updated!' });
    navigate('/my-properties');
  } catch (err: any) {
    toast({
      title: 'Error',
      description: err.message || 'Failed to update',
      variant: 'destructive',
    });
  } finally {
    setSaving(false);
  }
};

  if (!property) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-lg">Property not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Button variant="outline" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <Card className="max-w-4xl mx-auto shadow-card">
          <CardHeader>
            <CardTitle className="text-2xl">Edit Property</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" value={formData.title} onChange={handleChange} required />
                </div>
                <div>
  <Label>Price (PKR)</Label>
  <div className="flex gap-2 items-end">
    <Input
      name="priceValue"
      type="number"
      step="0.01"
      min="0"
      placeholder="e.g. 12.5"
      value={formData.priceValue}
      onChange={handleChange}
      required
      className="flex-1"
    />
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
    {formData.priceUnit === 'crore' && '1.25 = PKR 12,500,000'}
    {formData.priceUnit === 'lakh' && '85 = PKR 8,500,000'}
    {formData.priceUnit === 'full' && 'Full amount (e.g. 12500000)'}
  </p>
</div>
</div>


              <div>
                <Label htmlFor="location">Location</Label>
                <Input id="location" name="location" value={formData.location} onChange={handleChange} required />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="type">Property Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(v: 'house' | 'apartment' | 'commercial' | 'land') =>
                      handleChange({ name: 'type', value: v })
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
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
                  <Input id="bedrooms" name="bedrooms" type="number" value={formData.bedrooms} onChange={handleChange} />
                </div>
                <div>
                  <Label htmlFor="bathrooms">Bathrooms</Label>
                  <Input id="bathrooms" name="bathrooms" type="number" value={formData.bathrooms} onChange={handleChange} />
                </div>
              </div>

              <div>
                <Label htmlFor="area">Area (sq ft)</Label>
                <Input id="area" name="area" type="number" value={formData.area} onChange={handleChange} required />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" value={formData.description} onChange={handleChange} required className="min-h-32" />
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

                {/* Image Previews */}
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

                {/* Video Previews */}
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

              {/* Other Fields */}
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

              <div>
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v: 'available' | 'pending' | 'sold') =>
                    handleChange({ name: 'status', value: v })
                  }
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="sold">Sold</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="agentPhone">Agent Phone(+92)</Label>
                <Input id="agentPhone" name="agentPhone" value={formData.agentPhone} onChange={handleChange} required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lat">Latitude (optional)</Label>
                  <Input id="lat" name="lat" type="number" step="any" value={formData.coordinates.lat} onChange={handleChange} />
                </div>
                <div>
                  <Label htmlFor="lng">Longitude (optional)</Label>
                  <Input id="lng" name="lng" type="number" step="any" value={formData.coordinates.lng} onChange={handleChange} />
                </div>
              </div>

              <div className="flex justify-end gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(-1)}
                  disabled={saving || uploading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="btn-primary"
                  disabled={saving || uploading}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Update Property'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditProperty;
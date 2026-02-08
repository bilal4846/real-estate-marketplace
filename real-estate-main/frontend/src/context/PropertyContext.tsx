// src/context/PropertyContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import { toast } from '@/hooks/use-toast';

export interface Property {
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
  videos: { url: string; thumbnail?: string }[];
  featured: boolean;
  status: 'available' | 'pending' | 'sold';
  agentId: string;
  agentName: string;
  agentPhone: string;
  coordinates?: { lat: number; lng: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface PropertyContextType {
  properties: Property[];
  savedProperties: string[];
  loading: boolean;
  error: string | null;
  addProperty: (property: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProperty: (id: string, property: Partial<Property>) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
  saveProperty: (id: string) => Promise<void>;
  unsaveProperty: (id: string) => Promise<void>;
  getPropertyById: (id: string) => Property | undefined;
  fetchProperties: () => Promise<void>;
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

export const useProperty = () => {
  const context = useContext(PropertyContext);
  if (!context) throw new Error('useProperty must be used within a PropertyProvider');
  return context;
};

export const PropertyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, isLoading: authLoading } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [savedProperties, setSavedProperties] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all properties
  const fetchProperties = async () => {
    if (!user || authLoading) {
      setProperties([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token');

      const url = user.role === 'buyer'
        ? 'http://localhost:5000/api/properties'
        : `http://localhost:5000/api/properties?agentId=${user.id}`;

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const fetchedProperties = (response.data.data || []).map((prop: any) => ({
        id: prop._id,
        title: prop.title,
        price: prop.price,
        location: prop.location,
        type: prop.type,
        bedrooms: prop.bedrooms,
        bathrooms: prop.bathrooms,
        area: prop.area,
        description: prop.description,
        images: Array.isArray(prop.images) ? prop.images : [],
        videos: (prop.videos || []).map((v: any) => ({
          url: typeof v === 'string' ? v : v?.url || '',
          thumbnail: v?.thumbnail || '/video-placeholder.jpg',
        })).filter((v: any) => v.url),
        featured: prop.featured || false,
        status: prop.status || 'available',
        agentId: prop.agentId,
        agentName: prop.agentName,
        agentPhone: prop.agentPhone,
        coordinates: prop.coordinates,
        createdAt: prop.createdAt,
        updatedAt: prop.updatedAt,
      }));

      setProperties(fetchedProperties);
      setError(null);
    } catch (err: any) {
      console.error('Fetch properties error:', err);
      setError(err.response?.data?.message || 'Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  // Load saved properties on login / reload
  const loadSavedProperties = async () => {
    if (!user || user.role !== 'buyer') {
      setSavedProperties([]);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await axios.get('http://localhost:5000/api/buyer/saved-properties', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const ids = res.data.data.map((p: any) => p._id || p.id).filter(Boolean);
      setSavedProperties(ids);
    } catch (err) {
      console.log('Failed to load saved properties');
      setSavedProperties([]);
    }
  };

  // Save property
  const saveProperty = async (id: string) => {
    if (savedProperties.includes(id)) return;

    setSavedProperties(prev => [...prev, id]);

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        'http://localhost:5000/api/buyer/save-property',
        { propertyId: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast({ title: 'Saved!', description: 'Property added to favorites' });
    } catch (err: any) {
      setSavedProperties(prev => prev.filter(x => x !== id));
      toast({
        title: 'Error',
        description: err.response?.data?.message || 'Failed to save property',
        variant: 'destructive',
      });
    }
  };

  // Unsave property
  const unsaveProperty = async (id: string) => {
    setSavedProperties(prev => prev.filter(x => x !== id));

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/buyer/save-property/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      setSavedProperties(prev => [...prev, id]);
      toast({ title: 'Error', description: 'Failed to remove', variant: 'destructive' });
    }
  };

  // Other functions
  const addProperty = async (property: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => {
    const token = localStorage.getItem('token');
    await axios.post('http://localhost:5000/api/properties', property, {
      headers: { Authorization: `Bearer ${token}` },
    });
    await fetchProperties();
  };

  const updateProperty = async (id: string, data: Partial<Property>) => {
    const token = localStorage.getItem('token');
    await axios.put(`http://localhost:5000/api/properties/${id}`, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    await fetchProperties();
  };

  const deleteProperty = async (id: string) => {
    const token = localStorage.getItem('token');
    await axios.delete(`http://localhost:5000/api/properties/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setProperties(prev => prev.filter(p => p.id !== id));
  };

  const getPropertyById = (id: string) => properties.find(p => p.id === id);

  // Effects
  useEffect(() => {
    fetchProperties();
  }, [user, authLoading]);

  useEffect(() => {
    loadSavedProperties();
  }, [user?.id, user?.role]);

  const value: PropertyContextType = {
    properties,
    savedProperties,
    loading,
    error,
    addProperty,
    updateProperty,
    deleteProperty,
    saveProperty,
    unsaveProperty,
    getPropertyById,
    fetchProperties,
  };

  return <PropertyContext.Provider value={value}>{children}</PropertyContext.Provider>;
};
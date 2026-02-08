// src/pages/SavedProperties.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import PropertyCard from '@/components/PropertyCard';
import { useProperty } from '@/context/PropertyContext';
import { useAuth } from '@/context/AuthContext';

const SavedProperties: React.FC = () => {
  const { properties, savedProperties, unsaveProperty, loading } = useProperty();
  const { user } = useAuth();

  // Filter saved properties jo buyer ne save kiye hain
  const savedPropertiesData = properties.filter(p => savedProperties.includes(p.id));

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        {/* Header */}
        <div className="mb-10">
          <Link to="/dashboard">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <Heart className="w-10 h-10 text-red-500 fill-red-500" />
            <div>
              <h1 className="text-4xl font-bold">Saved Properties</h1>
              <p className="text-lg text-muted-foreground mt-1">
                {savedPropertiesData.length} {savedPropertiesData.length === 1 ? 'property' : 'properties'} saved
              </p>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-0">
                  <div className="bg-gray-300 h-64 rounded-t-lg" />
                  <div className="p-6 space-y-3">
                    <div className="h-6 bg-gray-300 rounded w-3/4" />
                    <div className="h-4 bg-gray-300 rounded w-1/2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Saved Properties Grid */}
        {!loading && savedPropertiesData.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {savedPropertiesData.map((property) => (
              <div key={property.id} className="relative group">
                {/* Unsave Button - Top Right */}
                <button
                  onClick={() => unsaveProperty(property.id)}
                  className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg hover:bg-red-50 transition-all hover:scale-110"
                  title="Remove from saved"
                >
                  <Heart className="w-5 h-5 text-red-600 fill-red-600" />
                </button>

                <PropertyCard property={property} />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && savedPropertiesData.length === 0 && (
          <Card className="max-w-2xl mx-auto mt-20 p-16 text-center border-dashed">
            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-32 h-32 mx-auto mb-8 flex items-center justify-center">
              <Heart className="w-16 h-16 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold mb-3">No saved properties yet</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Properties you save will appear here. Start exploring and tap the heart icon to save your favorites.
            </p>
            <Link to="/listings">
              <Button size="lg" className="btn-primary">
                <Home className="w-5 h-5 mr-2" />
                Browse Properties
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
};

export default SavedProperties;
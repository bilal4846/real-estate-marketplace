import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Bed, Bath, Square, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Property } from '@/context/PropertyContext';
import { useProperty } from '@/context/PropertyContext';
import { useAuth } from '@/context/AuthContext';



interface PropertyCardProps {
  property: Property;
  className?: string;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, className = '' }) => {
  const { savedProperties, saveProperty, unsaveProperty } = useProperty();
  const { user } = useAuth();
  
  const isSaved = savedProperties.includes(property.id);
const imageUrl = property.images[0] || '/placeholder.jpg';

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    if (isSaved) unsaveProperty(property.id);
    else saveProperty(property.id);
  };

// PropertyCard.tsx ya Listings mein
const formatPrice = (price: number): string => {
  if (!price || price <= 0) return 'Price on Request';

  if (price >= 10000000) {
    const cr = (price / 10000000).toFixed(2);
    return `PKR ${cr} Crore`;
  }
  if (price >= 100000) {
    const lakh = (price / 100000).toFixed(2);
    return `PKR ${lakh} Lakh`;
  }
  if (price >= 1000) {
    const k = (price / 1000).toFixed(1);
    return `PKR ${k} K`;
  }
  return `PKR ${price.toLocaleString('en-PK')}`;
};

// Card mein use karo
<p className="text-xl font-bold text-primary">
  {formatPrice(property.price)}
</p>

  const getTypeColor = (type: Property['type']) => {
    switch (type) {
      case 'house':
        return 'bg-primary/10 text-primary';
      case 'apartment':
        return 'bg-secondary-accent/10 text-secondary-accent';
      case 'commercial':
        return 'bg-warning/10 text-warning';
      case 'land':
        return 'bg-success/10 text-success';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Card className={`property-card overflow-hidden shadow-card hover:shadow-elevated ${className}`}>
      <Link to={`/property/${property.id}`}>
        <div className="relative overflow-hidden">
          <img
            src={imageUrl}
            alt={property.title}
            className="w-full h-48 object-cover transition-transform duration-300 hover:scale-105"
          />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {property.featured && (
              <Badge className="bg-secondary-accent text-white">
                <Star className="w-3 h-3 mr-1" />
                Featured
              </Badge>
            )}
            <Badge className={getTypeColor(property.type)}>
              {property.type ? property.type.charAt(0).toUpperCase() + property.type.slice(1) : 'Property'}
            </Badge>
          </div>

          {/* Save Button */}
          {user && user.role === 'buyer' && (
            <Button
              variant="outline"
              size="sm"
              className="absolute top-3 right-3 p-2 bg-white/90 border-white/20 hover:bg-white"
              onClick={handleSaveToggle}
            >
              <Heart
                className={`w-4 h-4 ${
                  isSaved ? 'fill-red-500 text-red-500' : 'text-muted-foreground'
                }`}
              />
            </Button>
          )}

          {/* Status */}
          <div className="absolute bottom-3 left-3">
            <Badge
              variant={property.status === 'available' ? 'default' : 'destructive'}
              className={
                property.status === 'available'
                  ? 'bg-success text-success-foreground'
                  : property.status === 'pending'
                  ? 'bg-warning text-warning-foreground'
                  : 'bg-destructive text-destructive-foreground'
              }
            >
              {property.status ? property.status.charAt(0).toUpperCase() + property.status.slice(1) : 'Available'}
            </Badge>
          </div>
        </div>

        <CardContent className="p-4">
          <div className="space-y-3">
            {/* Price */}
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-primary">
                {formatPrice(property.price)}
              </h3>
            </div>

            {/* Title */}
            <h4 className="font-semibold text-lg text-foreground line-clamp-1">
              {property.title}
            </h4>

            {/* Location */}
            <div className="flex items-center text-muted-foreground">
              <MapPin className="w-4 h-4 mr-1" />
              <span className="text-sm">{property.location}</span>
            </div>

            {/* Property Details */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {property.bedrooms && (
                <div className="flex items-center">
                  <Bed className="w-4 h-4 mr-1" />
                  <span>{property.bedrooms} bed</span>
                </div>
              )}
              {property.bathrooms && (
                <div className="flex items-center">
                  <Bath className="w-4 h-4 mr-1" />
                  <span>{property.bathrooms} bath</span>
                </div>
              )}
              <div className="flex items-center">
                <Square className="w-4 h-4 mr-1" />
                <span>{property.area.toLocaleString()} sq ft</span>
              </div>
            </div>

            {/* Agent Info */}
            <div className="pt-2 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Listed by <span className="font-medium text-foreground">{property.agentName}</span>
              </p>
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
};

export default PropertyCard;
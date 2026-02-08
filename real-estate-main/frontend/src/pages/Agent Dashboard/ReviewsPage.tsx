// src/pages/agent/ReviewsPage.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Star, Calendar } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';

const ReviewsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/agent/reviews', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        toast({ title: 'Error', description: 'Failed to load reviews', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
          />
        ))}
      </div>
    );
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading reviews...</div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-10">
          <h1 className="text-4xl font-bold mb-3">Client Reviews</h1>
          <p className="text-xl text-muted-foreground">
            What your clients say about your service
          </p>
        </div>

        {/* Overall Stats */}
        {data && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Average Rating</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold flex items-center gap-3">
                  {data.stats.avgRating} <span className="text-2xl">★</span>
                </div>
                <p className="text-muted-foreground mt-2">Based on {data.stats.totalReviews} reviews</p>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Total Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold">{data.stats.totalReviews}</div>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>5-Star Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold">{data.stats.ratingDistribution[5]}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-6">
          {data?.reviews.length === 0 ? (
            <Card className="p-16 text-center">
              <Star className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-xl text-muted-foreground">No reviews yet</p>
              <p className="text-muted-foreground mt-2">Reviews appear after successful property deals</p>
            </Card>
          ) : (
            data?.reviews.map((review: any) => (
              <Card key={review.id} className="shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        {renderStars(review.rating)}
                        <span className="font-semibold text-lg">{review.rating}.0</span>
                      </div>
                      <h4 className="font-semibold">{review.clientName}</h4>
                      <p className="text-sm text-muted-foreground">
                        Property: {review.propertyTitle || 'General Feedback'}
                      </p>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <div className="flex items-center gap-1 justify-end">
                        <Calendar className="w-4 h-4" />
                        {new Date(review.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground italic">"{review.comment}"</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewsPage;
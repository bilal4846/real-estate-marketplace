// src/components/MyProfileRouter.tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

import AgentProfileView from '@/pages/Agent Dashboard/AgentProfileView.tsx';
import SellerProfileView from '@/pages/SellerDashboard/SellerProfileView';
import BuyerProfileView from '@/pages/buyerDashboard/BuyerProfileView';
// import BuyerProfileView from ... (jab ban jaye)

const MyProfileRouter: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Role ke hisab se direct component render
  switch (user.role) {
    case 'agent':
      return <AgentProfileView />;
    case 'seller':
      return <SellerProfileView />;
    case 'buyer':
       return <BuyerProfileView />;
    default:
      return <Navigate to="/dashboard" replace />;
  }
};

export default MyProfileRouter;
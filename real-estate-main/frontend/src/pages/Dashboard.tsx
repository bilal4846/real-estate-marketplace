import React from 'react';
import { useAuth } from '@/context/AuthContext';
import BuyerDashboard from '@/pages/buyerDashboard/BuyerDashboard';
import SellerDashboard from '@/pages/SellerDashboard/SellerDashboard';
import AgentDashboard from '@/pages/Agent Dashboard/AgentDashboard';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return null; // This should be handled by routing protection
  }

  switch (user.role) {
    case 'buyer':
      return <BuyerDashboard />;
    case 'seller':
      return <SellerDashboard />;
    case 'agent':
      return <AgentDashboard />;
    default:
      return <BuyerDashboard />;
  }
};

export default Dashboard;
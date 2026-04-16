import React from 'react';
import { Badge } from '@/components/ui/badge';

interface StatusBadgeProps {
  status: 'Approved' | 'Rejected' | 'Pending';
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge 
      variant={status === 'Approved' ? 'default' : status === 'Rejected' ? 'destructive' : 'secondary'}
      className={status === 'Pending' ? 'bg-orange-500 text-orange-100 border-orange-400/50 hover:bg-orange-500' : ''}
    >
      {status}
    </Badge>
  );
}

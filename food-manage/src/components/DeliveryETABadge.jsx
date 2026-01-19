export default function DeliveryETABadge({ estimatedDeliveryTime }) {
  // Hide if ETA not available
  if (!estimatedDeliveryTime || estimatedDeliveryTime <= 0) {
    return null;
  }

  // Format delivery time
  const formatDeliveryTime = (minutes) => {
    if (minutes < 60) {
      return `${minutes} min${minutes !== 1 ? 's' : ''}`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours} hour${hours !== 1 ? 's' : ''}`;
    }
    return `${hours}h ${remainingMinutes}m`;
  };

  return (
    <div className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
      {/* Clock Icon */}
      <svg 
        className="w-5 h-5 text-blue-600 flex-shrink-0" 
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" 
        />
      </svg>
      
      {/* ETA Text */}
      <div className="flex flex-col">
        <span className="text-xs font-medium text-blue-700">Estimated Delivery</span>
        <span className="text-sm font-semibold text-blue-900">
          {formatDeliveryTime(estimatedDeliveryTime)}
        </span>
      </div>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Eye, Calendar, Package, User } from 'lucide-react';

const ScrapCard = ({ scrap, viewMode = 'grid' }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCategoryColor = (category) => {
    const colors = {
      paper: 'bg-green-100 text-green-800',
      metal: 'bg-gray-100 text-gray-800',
      plastic: 'bg-blue-100 text-blue-800',
      'e-waste': 'bg-red-100 text-red-800',
      glass: 'bg-purple-100 text-purple-800',
      textile: 'bg-pink-100 text-pink-800',
      cardboard: 'bg-yellow-100 text-yellow-800',
      other: 'bg-indigo-100 text-indigo-800'
    };
    return colors[category] || colors.other;
  };

  const getConditionColor = (condition) => {
    const colors = {
      excellent: 'text-green-600',
      good: 'text-blue-600',
      fair: 'text-yellow-600',
      poor: 'text-red-600'
    };
    return colors[condition] || colors.good;
  };

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
        <div className="p-4">
          <div className="flex items-start space-x-4">
            {/* Image */}
            <div className="flex-shrink-0">
              <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden">
                {scrap.images && scrap.images.length > 0 ? (
                  <img
                    src={`http://localhost:5000${scrap.images[0].url}`}
                    alt={scrap.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <Link 
                    to={`/scraps/${scrap._id}`}
                    className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                  >
                    {scrap.title}
                  </Link>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {scrap.description}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-blue-600">
                    {formatPrice(scrap.pricePerUnit)}/{scrap.quantity.unit}
                  </div>
                  <div className="text-sm text-gray-600">
                    Total: {formatPrice(scrap.totalPrice)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(scrap.category)}`}>
                    {scrap.category.charAt(0).toUpperCase() + scrap.category.slice(1)}
                  </span>
                  
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {scrap.location.city}, {scrap.location.state}
                  </div>
                  
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-1" />
                    {scrap.seller.name}
                  </div>
                  
                  <span className={`font-medium ${getConditionColor(scrap.condition)}`}>
                    {scrap.condition.charAt(0).toUpperCase() + scrap.condition.slice(1)}
                  </span>
                </div>

                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <div className="flex items-center">
                    <Eye className="h-3 w-3 mr-1" />
                    {scrap.views}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-3 w-3 mr-1" />
                    {formatDate(scrap.createdAt)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div className="bg-white rounded-lg shadow-sm border hover:shadow-lg transition-all duration-200 overflow-hidden">
      {/* Image */}
      <div className="aspect-w-16 aspect-h-12 bg-gray-200">
        <div className="w-full h-48 bg-gray-200 overflow-hidden">
          {scrap.images && scrap.images.length > 0 ? (
            <img
              src={`http://localhost:5000${scrap.images[0].url}`}
              alt={scrap.title}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="h-16 w-16 text-gray-400" />
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(scrap.category)}`}>
            {scrap.category.charAt(0).toUpperCase() + scrap.category.slice(1)}
          </span>
          <span className={`text-xs font-medium ${getConditionColor(scrap.condition)}`}>
            {scrap.condition.charAt(0).toUpperCase() + scrap.condition.slice(1)}
          </span>
        </div>

        {/* Title */}
        <Link 
          to={`/scraps/${scrap._id}`}
          className="block"
        >
          <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2 mb-2">
            {scrap.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-sm text-gray-600 mb-3 line-clamp-3">
          {scrap.description}
        </p>

        {/* Quantity and Price */}
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm text-gray-600">
            <span className="font-medium">{scrap.quantity.value} {scrap.quantity.unit}</span>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-blue-600">
              {formatPrice(scrap.pricePerUnit)}/{scrap.quantity.unit}
            </div>
            <div className="text-xs text-gray-600">
              Total: {formatPrice(scrap.totalPrice)}
            </div>
          </div>
        </div>

        {/* Location and Seller */}
        <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
          <div className="flex items-center">
            <MapPin className="h-4 w-4 mr-1" />
            {scrap.location.city}
          </div>
          <div className="flex items-center">
            <User className="h-4 w-4 mr-1" />
            {scrap.seller.name}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t text-xs text-gray-500">
          <div className="flex items-center">
            <Eye className="h-3 w-3 mr-1" />
            {scrap.views} views
          </div>
          <div className="flex items-center">
            <Calendar className="h-3 w-3 mr-1" />
            {formatDate(scrap.createdAt)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScrapCard;
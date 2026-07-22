import React from 'react';
import { ShoppingBag, Edit, Trash2, PlusCircle, AlertCircle, Calendar, Tag } from 'lucide-react';

const VehicleCard = ({ vehicle, user, onPurchase, onOpenRestock, onEdit, onDelete }) => {
  const isOutOfStock = vehicle.quantity <= 0;
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
  };

  return (
    <div className="group relative rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-blue-500/40 transition-all duration-300 overflow-hidden flex flex-col shadow-xl hover:shadow-2xl hover:shadow-blue-500/10">
      
      {/* Vehicle Image & Badges */}
      <div className="relative h-56 w-full overflow-hidden bg-slate-950">
        <img 
          src={vehicle.imageUrl} 
          alt={`${vehicle.make} ${vehicle.model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

        {/* Category Pill */}
        <div className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/60 text-xs font-semibold text-blue-300">
          <Tag className="w-3 h-3 text-blue-400" />
          {vehicle.category}
        </div>

        {/* Quantity Badge */}
        <div className={`absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md border ${
          isOutOfStock 
            ? 'bg-rose-950/80 text-rose-400 border-rose-800/60' 
            : 'bg-emerald-950/80 text-emerald-400 border-emerald-800/60'
        }`}>
          {isOutOfStock ? (
            <>
              <AlertCircle className="w-3.5 h-3.5" />
              Out of Stock
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {vehicle.quantity} In Stock
            </>
          )}
        </div>

        {/* Price Tag Overlay */}
        <div className="absolute bottom-4 left-4">
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">MSRP</div>
          <div className="text-2xl font-black text-white tracking-tight">{formatPrice(vehicle.price)}</div>
        </div>
      </div>

      {/* Details Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="font-bold text-lg text-slate-100 group-hover:text-blue-400 transition-colors">
              {vehicle.make} <span className="font-normal text-slate-300">{vehicle.model}</span>
            </h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {vehicle.year}
            </span>
          </div>

          <p className="text-xs text-slate-400 line-clamp-2 mt-2 leading-relaxed">
            {vehicle.description || 'No additional specifications provided for this luxury model.'}
          </p>
        </div>

        {/* Action Controls */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center gap-2">
          
          {/* Purchase Button */}
          <button
            onClick={() => onPurchase(vehicle)}
            disabled={isOutOfStock}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-lg ${
              isOutOfStock
                ? 'bg-slate-800/60 text-slate-500 cursor-not-allowed border border-slate-800'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-600/20 active:scale-95'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{isOutOfStock ? 'Sold Out' : 'Purchase'}</span>
          </button>

          {/* Admin Controls */}
          {user && user.role === 'admin' && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onOpenRestock(vehicle)}
                className="p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 transition-colors"
                title="Restock Stock Quantity"
              >
                <PlusCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => onEdit(vehicle)}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Edit Vehicle"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(vehicle)}
                className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors"
                title="Delete Vehicle"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default VehicleCard;

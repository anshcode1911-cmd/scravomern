const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  scrap: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scrap',
    required: [true, 'Scrap reference is required']
  },
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Buyer reference is required']
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Seller reference is required']
  },
  quantity: {
    value: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0.1, 'Quantity must be greater than 0']
    },
    unit: {
      type: String,
      required: true
    }
  },
  pricePerUnit: {
    type: Number,
    required: true,
    min: [0, 'Price must be non-negative']
  },
  totalPrice: {
    type: Number,
    required: true,
    min: [0, 'Total price must be non-negative']
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'disputed'],
      message: 'Invalid order status'
    },
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  deliveryDetails: {
    method: {
      type: String,
      enum: ['pickup', 'delivery', 'shipping'],
      default: 'pickup'
    },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: String
    },
    expectedDate: Date,
    actualDate: Date
  },
  notes: {
    buyer: { type: String, maxlength: 500 },
    seller: { type: String, maxlength: 500 },
    admin: { type: String, maxlength: 500 }
  },
  timeline: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    note: String
  }]
}, {
  timestamps: true
});

// Indexes
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ buyer: 1, status: 1 });
orderSchema.index({ seller: 1, status: 1 });
orderSchema.index({ status: 1, createdAt: -1 });

// Generate order number before saving
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    this.orderNumber = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase();
  }
  
  // Calculate total price
  if (this.isModified('quantity') || this.isModified('pricePerUnit')) {
    this.totalPrice = this.quantity.value * this.pricePerUnit;
  }
  
  next();
});

// Add timeline entry when status changes
orderSchema.pre('save', function(next) {
  if (this.isModified('status') && !this.isNew) {
    this.timeline.push({
      status: this.status,
      timestamp: new Date(),
      updatedBy: this._updatedBy || null
    });
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
const mongoose = require('mongoose');

const scrapSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['paper', 'metal', 'plastic', 'e-waste', 'glass', 'textile', 'cardboard', 'other'],
      message: 'Invalid category selected'
    }
  },
  quantity: {
    value: {
      type: Number,
      required: [true, 'Quantity value is required'],
      min: [0.1, 'Quantity must be greater than 0']
    },
    unit: {
      type: String,
      required: [true, 'Quantity unit is required'],
      enum: {
        values: ['kg', 'ton', 'piece', 'liter', 'cubic_meter'],
        message: 'Invalid quantity unit'
      }
    }
  },
  pricePerUnit: {
    type: Number,
    required: [true, 'Price per unit is required'],
    min: [0, 'Price must be non-negative']
  },
  totalPrice: {
    type: Number,
    required: true
  },
  images: [{
    url: { type: String, required: true },
    publicId: { type: String },
    filename: { type: String }
  }],
  location: {
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    pincode: {
      type: String,
      match: [/^\d{6}$/, 'Pincode must be 6 digits']
    },
    coordinates: {
      latitude: { type: Number, min: -90, max: 90 },
      longitude: { type: Number, min: -180, max: 180 }
    }
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Seller is required']
  },
  status: {
    type: String,
    enum: {
      values: ['available', 'reserved', 'sold', 'expired'],
      message: 'Invalid status'
    },
    default: 'available'
  },
  condition: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'good'
  },
  tags: [{ type: String, trim: true }],
  views: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
scrapSchema.index({ category: 1, status: 1 });
scrapSchema.index({ 'location.city': 1, 'location.state': 1 });
scrapSchema.index({ seller: 1, status: 1 });
scrapSchema.index({ createdAt: -1 });
scrapSchema.index({ pricePerUnit: 1 });

// Calculate total price before saving
scrapSchema.pre('save', function(next) {
  if (this.isModified('quantity') || this.isModified('pricePerUnit')) {
    this.totalPrice = this.quantity.value * this.pricePerUnit;
  }
  next();
});

// Virtual for formatted price
scrapSchema.virtual('formattedPrice').get(function() {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(this.totalPrice);
});

// Ensure virtual fields are serialised
scrapSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Scrap', scrapSchema);
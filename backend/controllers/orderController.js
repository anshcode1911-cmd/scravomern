
const Order = require('../models/Order');
const Scrap = require('../models/Scrap');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Buyer)
exports.createOrder = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { scrapId, quantity, deliveryMethod, deliveryAddress, notes } = req.body;

    // Find the scrap
    const scrap = await Scrap.findById(scrapId).populate('seller');

    if (!scrap) {
      return res.status(404).json({
        success: false,
        message: 'Scrap not found'
      });
    }

    // Check if scrap is available
    if (scrap.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'Scrap is not available for order'
      });
    }

    // Check if buyer is not the seller
    if (scrap.seller._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot order your own scrap'
      });
    }

    // Validate quantity
    const requestedQuantity = parseFloat(quantity);
    if (requestedQuantity > scrap.quantity.value) {
      return res.status(400).json({
        success: false,
        message: `Requested quantity (${requestedQuantity}) exceeds available quantity (${scrap.quantity.value})`
      });
    }

    // Calculate total price
    const totalPrice = requestedQuantity * scrap.pricePerUnit;

    // Create order
    const orderData = {
      scrap: scrapId,
      buyer: req.user.id,
      seller: scrap.seller._id,
      quantity: {
        value: requestedQuantity,
        unit: scrap.quantity.unit
      },
      pricePerUnit: scrap.pricePerUnit,
      totalPrice,
      deliveryDetails: {
        method: deliveryMethod || 'pickup',
        address: deliveryAddress
      },
      notes: {
        buyer: notes
      }
    };

    const order = await Order.create(orderData);

    // Update scrap status if full quantity is ordered
    if (requestedQuantity >= scrap.quantity.value) {
      scrap.status = 'reserved';
      await scrap.save();
    }

    // Populate order details
    await order.populate([
      { path: 'scrap', select: 'title category images' },
      { path: 'buyer', select: 'name email phone' },
      { path: 'seller', select: 'name email phone' }
    ]);

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating order'
    });
  }
};

// @desc    Get all orders for user
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    let filter = {};

    // Filter based on user role and query params
    if (req.user.role === 'buyer') {
      filter.buyer = req.user.id;
    } else if (req.user.role === 'seller') {
      filter.seller = req.user.id;
    }

    // Status filter
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Date range filter
    if (req.query.startDate || req.query.endDate) {
      filter.createdAt = {};
      if (req.query.startDate) {
        filter.createdAt.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        filter.createdAt.$lte = new Date(req.query.endDate);
      }
    }

    const orders = await Order.find(filter)
      .populate('scrap', 'title category images location')
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: orders.length,
      pagination: {
        page,
        pages: Math.ceil(total / limit),
        total,
        limit
      },
      data: orders
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('scrap')
      .populate('buyer', 'name email phone address')
      .populate('seller', 'name email phone address')
      .populate('timeline.updatedBy', 'name');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user has access to this order
    if (
      order.buyer._id.toString() !== req.user.id &&
      order.seller._id.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this order'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Get order error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order'
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check authorization based on status change
    const isAuthorized = 
      (req.user.role === 'admin') ||
      (order.buyer.toString() === req.user.id && ['cancelled'].includes(status)) ||
      (order.seller.toString() === req.user.id && ['confirmed', 'in_progress', 'completed'].includes(status));

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this order status'
      });
    }

    // Validate status transition
    const validTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['in_progress', 'cancelled'],
      in_progress: ['completed', 'cancelled'],
      completed: [],
      cancelled: [],
      disputed: ['cancelled', 'completed']
    };

    if (!validTransitions[order.status].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${order.status} to ${status}`
      });
    }

    // Update order
    order.status = status;
    order._updatedBy = req.user.id;

    // Add note to timeline if provided
    if (note) {
      order.timeline.push({
        status,
        timestamp: new Date(),
        updatedBy: req.user.id,
        note
      });
    }

    await order.save();

    // Update scrap status based on order status
    const scrap = await Scrap.findById(order.scrap);
    if (scrap) {
      if (status === 'completed') {
        scrap.status = 'sold';
      } else if (status === 'cancelled' && scrap.status === 'reserved') {
        scrap.status = 'available';
      }
      await scrap.save();
    }

    await order.populate([
      { path: 'scrap', select: 'title category' },
      { path: 'buyer', select: 'name email' },
      { path: 'seller', select: 'name email' }
    ]);

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating order status'
    });
  }
};

// @desc    Get order statistics
// @route   GET /api/orders/stats
// @access  Private
exports.getOrderStats = async (req, res) => {
  try {
    let filter = {};

    // Filter based on user role
    if (req.user.role === 'buyer') {
      filter.buyer = req.user.id;
    } else if (req.user.role === 'seller') {
      filter.seller = req.user.id;
    }

    const stats = await Order.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalValue: { $sum: '$totalPrice' }
        }
      }
    ]);

    const totalOrders = await Order.countDocuments(filter);
    const totalValue = await Order.aggregate([
      { $match: filter },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    // Recent orders
    const recentOrders = await Order.find(filter)
      .populate('scrap', 'title category')
      .populate('buyer', 'name')
      .populate('seller', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        statusStats: stats,
        totalOrders,
        totalValue: totalValue[0]?.total || 0,
        recentOrders
      }
    });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order statistics'
    });
  }
};

// @desc    Cancel order
// @route   DELETE /api/orders/:id
// @access  Private
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check authorization
    if (
      order.buyer.toString() !== req.user.id &&
      order.seller.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order'
      });
    }

    // Check if order can be cancelled
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled in current status'
      });
    }

    // Update order status
    order.status = 'cancelled';
    order._updatedBy = req.user.id;
    await order.save();

    // Update scrap status back to available
    const scrap = await Scrap.findById(order.scrap);
    if (scrap && scrap.status === 'reserved') {
      scrap.status = 'available';
      await scrap.save();
    }

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling order'
    });
  }
};
const Scrap = require('../models/Scrap');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const fs = require('fs').promises;
const path = require('path');

// @desc    Get all scraps with filtering, sorting, and pagination
// @route   GET /api/scraps
// @access  Public
exports.getScraps = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const skip = (page - 1) * limit;

    // Build filter object
    let filter = { status: 'available' };

    // Category filter
    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }

    // Location filters
    if (req.query.city) {
      filter['location.city'] = new RegExp(req.query.city, 'i');
    }
    if (req.query.state) {
      filter['location.state'] = new RegExp(req.query.state, 'i');
    }

    // Price filters
    if (req.query.minPrice || req.query.maxPrice) {
      filter.pricePerUnit = {};
      if (req.query.minPrice) {
        filter.pricePerUnit.$gte = parseFloat(req.query.minPrice);
      }
      if (req.query.maxPrice) {
        filter.pricePerUnit.$lte = parseFloat(req.query.maxPrice);
      }
    }

    // Search in title and description
    if (req.query.search) {
      filter.$or = [
        { title: new RegExp(req.query.search, 'i') },
        { description: new RegExp(req.query.search, 'i') }
      ];
    }
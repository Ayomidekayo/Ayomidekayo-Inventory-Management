import Item from '../models/Item.js';
import ReleaseLog from '../models/ReleaseLog.js';

import Notification from '../models/Notification.js';
import { sendEmail } from '../utils/sendEmail.js';
import mongoose from "mongoose";


const LOW = Number(process.env.LOW_STOCK_THRESHOLD || 20);

// GET all items (role-based visibility)
export const getItems = async (req, res) => {
  try {
    const role = req.user.role;
    let items;

    if (role === 'superadmin' || role === 'admin') {
      // Admins and superadmins see everything
      items = await Item.find().populate('addedBy', 'name email').populate('deletedBy', 'name email');
    } else {
      // Regular users see only items that are not deleted
      items = await Item.find({ isDeleted: { $ne: true } }).populate('addedBy', 'name email');
    }

    res.status(200).json(items);
  } catch (err) {
    console.error('Get items error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ GET single item by ID (detailed view)
export const getItemById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find item and populate related info
    const item = await Item.findById(id)
      .populate('addedBy', 'name email')
      .populate('deletedBy', 'name email');

    if (!item) return res.status(404).json({ message: 'Item not found' });

    // ✅ Include release history for this item
    const releaseLogs = await ReleaseLog.find({ item: id })
      .populate('releasedBy', 'name email')
      .sort({ createdAt: -1 });

    // ✅ Return both item details and history
    res.status(200).json({
      item,
      releaseHistory: releaseLogs,
    });
  } catch (err) {
    console.error('Get item by ID error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};



// ADD item (all users)
export const addItem = async (req, res) => {
  try {
    const { name, type, quantity, description } = req.body;

    if (!name || !type || quantity === undefined) {
      return res.status(400).json({ message: "Name, type, and quantity are required." });
    }

    const item = await Item.create({
      name,
      type,
      quantity,
      description,
      addedBy: req.user._id,
      currentStatus: quantity > 0 ? 'in' : 'out'
    });

    // Create notification
    const notif = await Notification.create({
      user: req.user._id,
      message: `Item "${item.name}" was added with quantity ${item.quantity}.`,
      date: new Date(),
      read: false
    });

    // Optionally: send email to admin or responsible person
    await sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: `New item added: ${item.name}`,
      text: `A new item was added:\n\nName: ${item.name}\nType: ${item.type}\nQuantity: ${item.quantity}`
    });

    res.status(201).json({
      message: "Item added successfully",
      item,
    });

    // If quantity is low immediately
    if (item.quantity < LOW) {
      await Notification.create({
        user: req.user._id,
        message: `Warning: Item "${item.name}" quantity is low (${item.quantity}).`,
        date: new Date(),
        read: false
      });

      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `Low stock warning: ${item.name}`,
        text: `Item "${item.name}" has low stock: ${item.quantity} units remaining.`
      });
    }

  } catch (error) {
    console.error('Error adding item:', error);
    res.status(500).json({ message: "Error adding item", error: error.message });
  }
};


// RELEASE item (admin & superadmin)
export const releaseItem = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const item = await Item.findById(id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const { qtyReleased, releasedTo } = req.body;
    if (qtyReleased > item.quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    item.quantity -= qtyReleased;
    item.currentStatus = item.quantity > 0 ? 'in' : 'out';
    await item.save();

    await ReleaseLog.create({
      item: item._id,
      qtyReleased,
      releasedTo,
      releasedBy: req.user._id,
    });

    // Notification for release
    await Notification.create({
      user: req.user._id,
      message: `Released ${qtyReleased} of "${item.name}" to ${releasedTo}. Remaining quantity: ${item.quantity}.`,
      date: new Date(),
      read: false
    });

    await sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: `Item released: ${item.name}`,
      text: `You have released ${qtyReleased} units of "${item.name}" to ${releasedTo}. Remaining quantity: ${item.quantity}.`
    });

    // Check for low stock
    if (item.quantity < LOW) {
      await Notification.create({
        user: req.user._id,
        message: `Warning: Item "${item.name}" quantity is low (${item.quantity}).`,
        date: new Date(),
        read: false
      });

      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `Low stock warning: ${item.name}`,
        text: `Item "${item.name}" has low stock: ${item.quantity} units remaining.`
      });
    }

    res.status(200).json({ message: 'Item released successfully', item });

  } catch (err) {
    console.error('Release item error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};



// UPDATE item (all users)
export const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, quantity, description } = req.body;

    // Validate required fields
    if (!name || !type || quantity === undefined) {
      return res.status(400).json({ message: 'All fields required' });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const oldQuantity = item.quantity;

    // Update fields
    item.name = name;
    item.type = type;
    item.quantity = quantity;
    item.description = description;
    item.currentStatus = quantity > 0 ? 'in' : 'out';

    await item.save();

    // Create notification: quantity changed
    await Notification.create({
      user: req.user._id,
      message: `Item "${item.name}" updated. Quantity changed from ${oldQuantity} to ${quantity}.`,
      date: new Date(),
      read: false
    });

    // Send email about the update
    await sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: `Item updated: ${item.name}`,
      text: `Item "${item.name}" was updated.\n\nOld quantity: ${oldQuantity}\nNew quantity: ${quantity}\nDescription: ${description || 'N/A'}`
    });

    // If stock now below threshold (or became below from above)
    if (quantity < LOW) {
      // Only notify if it just dropped below threshold or remains below
      await Notification.create({
        user: req.user._id,
        message: `Warning: Item "${item.name}" quantity is low (${quantity}).`,
        date: new Date(),
        read: false
      });

      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `Low stock warning: ${item.name}`,
        text: `Alert: Item "${item.name}" has low stock: ${quantity} units remaining.`
      });
    }

    res.status(200).json({ message: 'Item updated successfully', item });

  } catch (err) {
    console.error('Update item error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};



// DELETE item (superadmin only)
export const deleteItem = async (req, res) => {
  try {
    const role = req.user.role;
    if (role !== 'superadmin') return res.status(403).json({ message: 'Unauthorized' });

    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    await item.deleteOne();
    res.status(200).json({ message: 'Item permanently deleted' });
  } catch (err) {
    console.error('Delete item error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// RELEASE item (admin & superadmin)

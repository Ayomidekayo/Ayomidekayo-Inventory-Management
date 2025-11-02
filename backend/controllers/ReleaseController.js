import ReleaseLog from '../models/ReleaseLog.js';
import Item from '../models/Item.js';

// ✅ Create a new release record
export async function createRelease(req, res) {
  try {
    const { item, qtyReleased, releasedTo } = req.body;
    const releasedBy = req.user._id; // from protect middleware

    if (!item || !qtyReleased || !releasedTo) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    const existingItem = await Item.findById(item);
    if (!existingItem) {
      return res.status(404).json({ success: false, message: "Item not found." });
    }

    if (existingItem.quantity < qtyReleased) {
      return res.status(400).json({ success: false, message: "Insufficient item quantity." });
    }

    // Reduce item stock
    existingItem.quantity -= qtyReleased;
    existingItem.currentStatus = existingItem.quantity > 0 ? "in" : "out";
    await existingItem.save();

    // Create release log
    const release = await ReleaseLog.create({
      item,
      qtyReleased,
      releasedTo,
      releasedBy,
    });

    res.status(201).json({ success: true, release });
  } catch (error) {
    console.error("Error creating release:", error);
    res.status(500).json({ success: false, message: "Server error creating release." });
  }
}

// ✅ Get all release logs
export async function getReleases(req, res) {
  try {
    const releases = await ReleaseLog.find()
      .populate("item", "name type")
      .populate("releasedBy", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, releases });
  } catch (error) {
    console.error("Error fetching releases:", error);
    res.status(500).json({ success: false, message: "Server error fetching releases." });
  }
}

// ✅ Get a single release log by ID
export async function getReleaseById(req, res) {
  try {
    const release = await ReleaseLog.findById(req.params.id)
      .populate("item", "name type")
      .populate("releasedBy", "name email");

    if (!release) {
      return res.status(404).json({ success: false, message: "Release record not found." });
    }

    res.status(200).json({ success: true, release });
  } catch (error) {
    console.error("Error fetching release by ID:", error);
    res.status(500).json({ success: false, message: "Server error fetching release by ID." });
  }
}

// ✅ Update a release record
export async function updateRelease(req, res) {
  try {
    const { id } = req.params;
    const { qtyReleased, releasedTo } = req.body;

    const release = await ReleaseLog.findById(id);
    if (!release) {
      return res.status(404).json({ success: false, message: "Release record not found." });
    }

    if (qtyReleased) release.qtyReleased = qtyReleased;
    if (releasedTo) release.releasedTo = releasedTo;

    await release.save();

    res.status(200).json({ success: true, release });
  } catch (error) {
    console.error("Error updating release:", error);
    res.status(500).json({ success: false, message: "Server error updating release." });
  }
}

// ✅ Delete a release record
export async function deleteRelease(req, res) {
  try {
    const { id } = req.params;

    const release = await ReleaseLog.findById(id);
    if (!release) {
      return res.status(404).json({ success: false, message: "Release record not found." });
    }

    await release.deleteOne();
    res.status(200).json({ success: true, message: "Release record deleted successfully." });
  } catch (error) {
    console.error("Error deleting release:", error);
    res.status(500).json({ success: false, message: "Server error deleting release." });
  }
}

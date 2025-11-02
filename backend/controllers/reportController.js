import Item from '../models/Item.js';
import ReleaseLog from '../models/ReleaseLog.js';
import PDFDocument from 'pdfkit';


export async function monthlyReport(req, res) {
  try {
    const { month, year } = req.query;

    // Validate query params
    if (!month || !year) {
      return res.status(400).json({ message: 'Both month and year are required (e.g., ?month=10&year=2025).' });
    }

    // Convert to numbers and validate range
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);

    if (isNaN(m) || isNaN(y) || m < 1 || m > 12) {
      return res.status(400).json({ message: 'Invalid month or year format. Use numeric values (e.g., month=1-12, year=2025).' });
    }

    // Define date range
    const start = new Date(Date.UTC(y, m - 1, 1, 0, 0, 0));
    const end = new Date(Date.UTC(y, m, 1, 0, 0, 0));

    // Query items and releases
    const added = await Item.find({ dateAdded: { $gte: start, $lt: end } })
      .populate('addedBy', 'name');

    const released = await ReleaseLog.find({ dateReleased: { $gte: start, $lt: end } })
      .populate('releasedBy', 'name')
      .populate('item', 'name');

    // Create PDF document
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    doc.pipe(res);

    // Header
    doc.fontSize(18).text(`Inventory Report for ${month}/${year}`, { align: 'center' });
    doc.moveDown();

    // Added items
    doc.fontSize(14).text('Items Added:', { underline: true });
    if (added.length === 0) {
      doc.text('No items added this month.');
    } else {
      added.forEach(i => {
        doc.text(`${i.name} | Type: ${i.type} | Qty: ${i.quantity} | Added By: ${i.addedBy?.name || 'N/A'}`);
      });
    }

    // Released items
    doc.addPage();
    doc.fontSize(14).text('Items Released:', { underline: true });
    if (released.length === 0) {
      doc.text('No items released this month.');
    } else {
      released.forEach(r => {
        doc.text(`${r.item?.name || 'Unknown'} | Qty: ${r.qtyReleased} | Released To: ${r.releasedTo} | Released By: ${r.releasedBy?.name || 'N/A'}`);
      });
    }

    doc.end();

  } catch (error) {
    console.error('Error generating monthly report:', error);
    res.status(500).json({ message: 'An unexpected error occurred while generating the report.' });
  }
}


import Product from '../models/Product.js';
import Sale from '../models/Sale.js';
import Supplier from '../models/Supplier.js';

const LOOKBACK_DAYS = 14;
const TARGET_COVERAGE_DAYS = 14;

const buildForecastData = async () => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - LOOKBACK_DAYS);

  const [products, recentSales, suppliers] = await Promise.all([
    Product.find(),
    Sale.find({ createdAt: { $gte: cutoffDate } }),
    Supplier.find(),
  ]);

  const avgLeadTime =
    suppliers.length > 0
      ? Math.ceil(suppliers.reduce((sum, s) => sum + (s.leadTimeDays || 3), 0) / suppliers.length)
      : 3;

  // Aggregate units sold per product over the lookback window
  const soldMap = {};
  for (const sale of recentSales) {
    for (const item of sale.items) {
      const id = item.productId.toString();
      soldMap[id] = (soldMap[id] || 0) + item.quantity;
    }
  }

  const forecasts = products.map((p) => {
    const unitsSold = soldMap[p._id.toString()] || 0;
    const dailyVelocity = Number((unitsSold / LOOKBACK_DAYS).toFixed(2));
    const daysRemaining =
      dailyVelocity > 0 ? Math.floor(p.currentStock / dailyVelocity) : p.currentStock > 0 ? 999 : 0;

    let status = 'Healthy';
    if (p.currentStock === 0 || (dailyVelocity > 0 && daysRemaining <= avgLeadTime)) {
      status = 'Critical';
    } else if (
      p.currentStock <= p.reorderLevel ||
      (dailyVelocity > 0 && daysRemaining <= avgLeadTime + 4)
    ) {
      status = 'Reorder Soon';
    } else if (unitsSold === 0 && p.currentStock > 0) {
      status = 'Dead Stock';
    }

    const targetStock = Math.max(p.reorderLevel * 2, Math.ceil(dailyVelocity * TARGET_COVERAGE_DAYS));
    const suggestedOrderQty =
      status === 'Critical' || status === 'Reorder Soon'
        ? Math.max(1, targetStock - p.currentStock)
        : 0;

    return {
      _id: p._id,
      sku: p.sku,
      name: p.name,
      category: p.category,
      unit: p.unit,
      currentStock: p.currentStock,
      reorderLevel: p.reorderLevel,
      costPrice: p.costPrice,
      sellingPrice: p.sellingPrice,
      unitsSold14d: unitsSold,
      dailyVelocity,
      daysRemaining,
      status,
      suggestedOrderQty,
      estimatedRestockCost: suggestedOrderQty * p.costPrice,
    };
  });

  const priorityRank = { Critical: 1, 'Reorder Soon': 2, 'Dead Stock': 3, Healthy: 4 };
  forecasts.sort((a, b) => priorityRank[a.status] - priorityRank[b.status]);

  return { forecasts, avgLeadTime, defaultSupplier: suppliers[0] || null };
};

export const getRestockForecast = async (req, res) => {
  try {
    const data = await buildForecastData();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const askInventoryCopilot = async (req, res) => {
  try {
    const question = (req.body.question || '').toLowerCase().trim();
    if (!question) {
      return res.status(400).json({ message: 'Please enter a question.' });
    }

    const { forecasts, avgLeadTime } = await buildForecastData();
    const critical = forecasts.filter((f) => f.status === 'Critical' || f.status === 'Reorder Soon');
    const deadStock = forecasts.filter((f) => f.status === 'Dead Stock');

    let answer = '';

    if (question.includes('run out') || question.includes('restock') || question.includes('low') || question.includes('reorder')) {
      if (critical.length === 0) {
        answer = `All products have sufficient stock to cover your ${avgLeadTime}-day supplier lead time. No urgent reorders needed right now.`;
      } else {
        const list = critical
          .map(
            (f) =>
              `• ${f.name} (${f.sku}): ${f.currentStock} ${f.unit} left (~${
                f.daysRemaining === 999 ? 'N/A' : f.daysRemaining + ' days'
              }) — order ${f.suggestedOrderQty} ${f.unit} (₹${f.estimatedRestockCost.toLocaleString('en-IN')})`
          )
          .join('\n');
        const totalCost = critical.reduce((s, f) => s + f.estimatedRestockCost, 0);
        answer = `${critical.length} item(s) need restocking based on your ${avgLeadTime}-day supplier lead time:\n${list}\n\nTotal Estimated Restock Budget: ₹${totalCost.toLocaleString('en-IN')}`;
      }
    } else if (question.includes('dead') || question.includes('slow') || question.includes('not selling')) {
      if (deadStock.length === 0) {
        answer = 'Great news — every stocked product has recorded at least one sale in the past 14 days.';
      } else {
        const tiedCash = deadStock.reduce((s, f) => s + f.currentStock * f.costPrice, 0);
        const list = deadStock
          .map((f) => `• ${f.name}: ${f.currentStock} ${f.unit} sitting unsold (₹${(f.currentStock * f.costPrice).toLocaleString('en-IN')} tied up)`)
          .join('\n');
        answer = `${deadStock.length} item(s) had zero sales in the last 14 days, tying up ₹${tiedCash.toLocaleString('en-IN')} in capital:\n${list}\n\nRecommendation: Run a bundle offer or 10% counter discount to free up shelf space.`;
      }
    } else if (question.includes('margin') || question.includes('profit') || question.includes('best')) {
      const sortedByMargin = [...forecasts].sort(
        (a, b) => b.sellingPrice - b.costPrice - (a.sellingPrice - a.costPrice)
      );
      const top = sortedByMargin[0];
      if (!top) {
        answer = 'Add products to your catalog first so I can analyze profit margins.';
      } else {
        const unitMargin = top.sellingPrice - top.costPrice;
        const marginPct = top.sellingPrice > 0 ? Math.round((unitMargin / top.sellingPrice) * 100) : 0;
        answer = `Your highest-margin product is ${top.name} (${top.sku}), generating ₹${unitMargin} profit per ${top.unit} (${marginPct}% gross margin). Prioritize keeping its stock above ${top.reorderLevel} ${top.unit}.`;
      }
    } else {
      const totalStockValue = forecasts.reduce((s, f) => s + f.currentStock * f.costPrice, 0);
      answer = `Store Summary: You track ${forecasts.length} SKUs worth ₹${totalStockValue.toLocaleString('en-IN')} at cost. Currently ${critical.length} item(s) need restocking and ${deadStock.length} item(s) are slow-moving. Try asking about "restock alerts", "dead stock", or "highest margin".`;
    }

    res.json({ answer });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
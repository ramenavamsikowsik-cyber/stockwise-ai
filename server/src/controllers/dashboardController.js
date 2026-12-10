import Product from '../models/Product.js';
import Sale from '../models/Sale.js';
import PurchaseOrder from '../models/PurchaseOrder.js';

export const getDashboardStats = async (req, res) => {
  try {
    const [products, sales, purchaseOrders] = await Promise.all([
      Product.find(),
      Sale.find().populate('items.productId', 'name sku costPrice category'),
      PurchaseOrder.find(),
    ]);

    // 1. Inventory KPIs
    const totalProducts = products.length;
    const totalStockCost = products.reduce((sum, p) => sum + p.costPrice * p.currentStock, 0);
    const totalRetailValue = products.reduce((sum, p) => sum + p.sellingPrice * p.currentStock, 0);
    const lowStockItems = products.filter((p) => p.currentStock <= p.reorderLevel);
    const pendingOrdersCount = purchaseOrders.filter((po) => po.status !== 'Received').length;

    // 2. Revenue, Profit & Top-Selling Products
    let totalRevenue = 0;
    let totalProfit = 0;
    const productSalesMap = {};

    for (const sale of sales) {
      totalRevenue += sale.total;
      for (const item of sale.items) {
        const prod = item.productId;
        const cost = prod?.costPrice || 0;
        const itemProfit = (item.unitPrice - cost) * item.quantity;
        totalProfit += itemProfit;

        if (prod) {
          const id = prod._id.toString();
          if (!productSalesMap[id]) {
            productSalesMap[id] = {
              name: prod.name,
              sku: prod.sku,
              unitsSold: 0,
              revenue: 0,
              profit: 0,
            };
          }
          productSalesMap[id].unitsSold += item.quantity;
          productSalesMap[id].revenue += item.unitPrice * item.quantity;
          productSalesMap[id].profit += itemProfit;
        }
      }
    }

    const topProducts = Object.values(productSalesMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // 3. Last 7 Days Sales Trend
    const salesTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

      const daySales = sales.filter((s) => new Date(s.createdAt).toISOString().split('T')[0] === dateKey);
      const dayRevenue = daySales.reduce((sum, s) => sum + s.total, 0);

      salesTrend.push({ date: label, revenue: dayRevenue, orders: daySales.length });
    }

    // 4. Stock Value by Category
    const categoryMap = {};
    for (const p of products) {
      const cat = p.category || 'Uncategorized';
      if (!categoryMap[cat]) {
        categoryMap[cat] = { category: cat, stockValue: 0, units: 0 };
      }
      categoryMap[cat].stockValue += p.costPrice * p.currentStock;
      categoryMap[cat].units += p.currentStock;
    }
    const categoryBreakdown = Object.values(categoryMap);

    res.json({
      kpis: {
        totalRevenue,
        totalProfit,
        totalStockCost,
        totalRetailValue,
        totalProducts,
        lowStockCount: lowStockItems.length,
        pendingOrdersCount,
      },
      salesTrend,
      categoryBreakdown,
      topProducts,
      lowStockItems: lowStockItems.slice(0, 5),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
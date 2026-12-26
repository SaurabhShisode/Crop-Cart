import { sayDay, sayTime } from './dates';
import type { Analytics, FarmerOrder, Order } from './types';

// The built-in PDF fonts have no rupee sign.
const rs = (value: number) => `Rs ${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const GREEN: [number, number, number] = [15, 118, 60];

/** The PDF library is large, so it is only fetched when someone wants a PDF. */
async function sheet(title: string) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF();
  doc.setFont('helvetica', 'bold').setFontSize(20).setTextColor(...GREEN).text('CropCart', 15, 20);
  doc.setFontSize(14).setTextColor(30).text(title, 195, 20, { align: 'right' });
  doc.setDrawColor(...GREEN).setLineWidth(0.6).line(15, 25, 195, 25);
  doc.setFont('helvetica', 'normal').setFontSize(11);
  const table = (startY: number, head: string[], body: (string | number)[][], right: number[]) => {
    autoTable(doc, {
      startY,
      head: [head],
      body,
      margin: { left: 15, right: 15 },
      theme: 'striped',
      headStyles: { fillColor: GREEN },
      styles: { fontSize: 10.5, cellPadding: 2.6 },
      columnStyles: Object.fromEntries(right.map((column) => [column, { halign: 'right' }])),
      didParseCell: (cell) => {
        if (cell.section === 'head' && right.includes(cell.column.index)) cell.cell.styles.halign = 'right';
      },
    });
    return (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  };
  return { doc, table };
}

export async function saveInvoice(order: Order) {
  const { doc, table } = await sheet('Invoice');
  let y = 34;
  const address = doc.splitTextToSize(`Deliver to: ${order.address}`, 180) as string[];
  for (const line of [`Order ${order._id}`, `Placed ${sayDay(order.createdAt)}, ${sayTime(order.createdAt)}`, `${order.name}, ${order.phone}, ${order.email}`, ...address]) {
    doc.text(line, 15, y);
    y += 6.5;
  }
  y = table(y + 2, ['Item', 'Unit', 'Price', 'Units', 'Amount'], order.items.map((item) => [item.name, item.quantity, rs(item.price), item.quantityInCart, rs(item.price * item.quantityInCart)]), [2, 3, 4]) + 10;
  const items = order.items.reduce((sum, item) => sum + item.price * item.quantityInCart, 0);
  for (const [label, value] of [['Items', items], ['Tax, 18%', order.tax], ['Delivery', order.deliveryFee]] as const) {
    doc.text(label, 140, y).text(rs(value), 195, y, { align: 'right' });
    y += 6.5;
  }
  doc.setFont('helvetica', 'bold').setFontSize(13).text('Total', 140, y + 2).text(rs(order.total), 195, y + 2, { align: 'right' });
  doc.save(`CropCart-${order._id.slice(-6)}.pdf`);
}

export async function saveFarmReport(name: string, money: Analytics, orders: FarmerOrder[]) {
  const { doc, table } = await sheet('Farm report');
  doc.text(`${name}, ${sayDay(new Date())}`, 15, 34);
  let y = table(40, ['', 'Orders', 'Earned'], [['This month', money.currentMonthOrders, rs(money.currentMonthEarnings)], ['Last month', money.lastMonthOrders, rs(money.lastMonthEarnings)], ['Since the start', money.lifetimeOrders, rs(money.lifetimeEarnings)]], [1, 2]);
  if (money.topCrops.length) y = table(y + 10, ['Sold most', 'Units', 'Earned'], money.topCrops.map((crop) => [crop.cropName, crop.totalSold, rs(crop.earnings)]), [1, 2]);
  if (orders.length) {
    table(y + 10, ['Order', 'Date', 'Customer', 'Items', 'Earned'], orders.map((order) => [order._id.slice(-6), sayDay(order.createdAt), order.name, order.items.map((item) => `${item.quantityInCart} x ${item.name}`).join(', '), rs(order.items.reduce((sum, item) => sum + item.price * item.quantityInCart, 0))]), [4]);
  }
  doc.save('CropCart-farm-report.pdf');
}

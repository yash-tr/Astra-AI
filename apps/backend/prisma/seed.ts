/**
 * Astra AI - Database Seed Script
 * Creates sample data for development and testing
 */

import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function seed() {
  console.log("🌱 Seeding Astra AI database...\n");

  // Clean existing data
  await db.receipt.deleteMany();
  await db.transaction.deleteMany();
  await db.purchase.deleteMany();
  await db.chatMessage.deleteMany();
  await db.thread.deleteMany();
  await db.customer.deleteMany();

  // ============================================================
  // CREATE CUSTOMERS
  // ============================================================
  
  const customerAlice = await db.customer.create({
    data: {
      emailAddress: "alice.johnson@example.com",
      displayName: "Alice Johnson",
    },
  });

  const customerBob = await db.customer.create({
    data: {
      emailAddress: "bob.smith@example.com",
      displayName: "Bob Smith",
    },
  });

  console.log("✅ Created customers:", customerAlice.displayName, customerBob.displayName);

  // ============================================================
  // CREATE THREADS (Conversations)
  // ============================================================

  const threadAlice = await db.thread.create({
    data: {
      customerId: customerAlice.customerId,
      title: "Order inquiry",
      status: "ACTIVE",
    },
  });

  const threadBob = await db.thread.create({
    data: {
      customerId: customerBob.customerId,
      title: "Refund request",
      status: "ACTIVE",
    },
  });

  console.log("✅ Created conversation threads");

  // ============================================================
  // CREATE CHAT MESSAGES
  // ============================================================

  await db.chatMessage.createMany({
    data: [
      {
        threadId: threadAlice.threadId,
        sender: "CUSTOMER",
        body: "Hi, I placed an order last week and wanted to check the status.",
      },
      {
        threadId: threadAlice.threadId,
        sender: "AGENT",
        body: "Hello Alice! I'd be happy to help you check your order status. Let me look that up for you.",
        agentType: "orders",
      },
      {
        threadId: threadBob.threadId,
        sender: "CUSTOMER",
        body: "I need help with a refund for my recent purchase.",
      },
    ],
  });

  console.log("✅ Created chat messages");

  // ============================================================
  // CREATE PURCHASES (Orders)
  // ============================================================

  const purchaseAlice = await db.purchase.create({
    data: {
      customerId: customerAlice.customerId,
      orderNumber: "ORD-2024-78542",
      orderStatus: "SHIPPED",
      totalAmount: 149.99,
      currency: "USD",
      items: JSON.stringify([
        { name: "Wireless Headphones", quantity: 1, price: 89.99 },
        { name: "USB-C Cable Pack", quantity: 2, price: 30.00 },
      ]),
      shippingInfo: JSON.stringify({
        address: "123 Main Street, New York, NY 10001",
        carrier: "FedEx",
        trackingNumber: "FX789456123",
        estimatedDelivery: "2024-01-20",
      }),
    },
  });

  const purchaseBob = await db.purchase.create({
    data: {
      customerId: customerBob.customerId,
      orderNumber: "ORD-2024-78321",
      orderStatus: "DELIVERED",
      totalAmount: 299.50,
      currency: "USD",
      items: JSON.stringify([
        { name: "Smart Watch Pro", quantity: 1, price: 249.50 },
        { name: "Watch Band (Leather)", quantity: 1, price: 50.00 },
      ]),
      shippingInfo: JSON.stringify({
        address: "456 Oak Avenue, Los Angeles, CA 90001",
        carrier: "UPS",
        trackingNumber: "1Z999AA10123456784",
        deliveredAt: "2024-01-15",
      }),
    },
  });

  console.log("✅ Created purchases/orders");

  // ============================================================
  // CREATE TRANSACTIONS (Payments)
  // ============================================================

  const transactionAlice = await db.transaction.create({
    data: {
      purchaseId: purchaseAlice.purchaseId,
      referenceNumber: "TXN-CC-456789",
      paymentMethod: "credit_card",
      paymentStatus: "COMPLETED",
      paidAmount: 149.99,
      currency: "USD",
    },
  });

  const transactionBob = await db.transaction.create({
    data: {
      purchaseId: purchaseBob.purchaseId,
      referenceNumber: "TXN-PP-123456",
      paymentMethod: "paypal",
      paymentStatus: "COMPLETED",
      paidAmount: 299.50,
      currency: "USD",
    },
  });

  console.log("✅ Created payment transactions");

  // ============================================================
  // CREATE RECEIPTS
  // ============================================================

  await db.receipt.create({
    data: {
      transactionId: transactionAlice.transactionId,
      receiptNumber: "RCP-2024-00456",
      documentUrl: "https://astra.ai/receipts/RCP-2024-00456.pdf",
    },
  });

  await db.receipt.create({
    data: {
      transactionId: transactionBob.transactionId,
      receiptNumber: "RCP-2024-00321",
      documentUrl: "https://astra.ai/receipts/RCP-2024-00321.pdf",
    },
  });

  console.log("✅ Created receipts\n");

  // ============================================================
  // OUTPUT SUMMARY
  // ============================================================

  console.log("═══════════════════════════════════════════════════════");
  console.log("  🎉 Astra AI Database Seeded Successfully!");
  console.log("═══════════════════════════════════════════════════════");
  console.log("\n📋 Demo Credentials for Testing:\n");
  console.log(`  Customer 1: ${customerAlice.emailAddress}`);
  console.log(`    - Customer ID: ${customerAlice.customerId}`);
  console.log(`    - Thread ID: ${threadAlice.threadId}`);
  console.log(`    - Order: ${purchaseAlice.orderNumber} (SHIPPED)`);
  console.log("");
  console.log(`  Customer 2: ${customerBob.emailAddress}`);
  console.log(`    - Customer ID: ${customerBob.customerId}`);
  console.log(`    - Thread ID: ${threadBob.threadId}`);
  console.log(`    - Order: ${purchaseBob.orderNumber} (DELIVERED)`);
  console.log("\n═══════════════════════════════════════════════════════\n");
}

seed()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());

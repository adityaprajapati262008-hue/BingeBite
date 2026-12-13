import { NextResponse } from "next/server";
import crypto from "crypto";

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  address: string;
  paymentMethod: string;
  items: { id: string; name: string; price: number; quantity: number }[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  splitCount: number;
  claimedPerks: { tierId: string; code: string }[];
  status: "Preparing" | "Out for Delivery" | "Delivered";
  estimatedMinutes: number;
  deliveryOtp: string;
  signatureHash: string;
  autoDispatchStatus: {
    whatsappCloudApi: string;
    smsGateway: string;
  };
}

const ORDERS_DB: OrderRecord[] = [];

function createOrderSignature(orderId: string, phone: string, total: number, otp: string) {
  const secret = process.env.ORDER_SECRET_SALT || "bingebite-server-secret-2026";
  return crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${phone}|${total}|${otp}`)
    .digest("hex")
    .slice(0, 12)
    .toUpperCase();
}

async function dispatchAutoWhatsAppAndSms(order: OrderRecord) {
  const results = {
    whatsappCloudApi: "Simulated Auto-Push (Set WHATSAPP_CLOUD_TOKEN in .env for live Meta API)",
    smsGateway: "Simulated Auto-SMS (Set FAST2SMS_API_KEY in .env for live SMS)",
  };

  const digits = order.customerPhone.replace(/\D/g, "");
  const waPhone = digits.length === 10 ? `91${digits}` : digits;

  const messageBody = [
    `✅ *BINGEBITE OFFICIAL ORDER RECEIPT*`,
    `Order ID: *${order.id}*`,
    `Delivery OTP: *${order.deliveryOtp}*`,
    `Security Hash: *#${order.signatureHash}* (Tamper-Proof)`,
    `Customer: ${order.customerName}`,
    `Delivering to: ${order.address}`,
    `Total Paid/Due: ₹${order.total} (${order.paymentMethod})`,
    `ETA: ~${order.estimatedMinutes} mins`,
  ].join("\n");

  // 1. Automatic Meta WhatsApp Cloud API (Server-to-Customer, impossible for user to edit)
  if (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_ID) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v19.0/${process.env.WHATSAPP_PHONE_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: waPhone,
            type: "text",
            text: { body: messageBody },
          }),
        }
      );
      if (res.ok) results.whatsappCloudApi = "Sent automatically via Meta WhatsApp Cloud API";
    } catch {
      results.whatsappCloudApi = "Meta Cloud API fallback triggered";
    }
  }

  // 2. Automatic Fast2SMS Gateway (India)
  if (process.env.FAST2SMS_API_KEY && digits.length >= 10) {
    try {
      const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: process.env.FAST2SMS_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          route: "q",
          message: `BingeBite Order ${order.id} Confirmed! Total: Rs.${order.total}. Delivery OTP: ${order.deliveryOtp}. Hash: #${order.signatureHash}`,
          language: "english",
          numbers: digits.slice(-10),
        }),
      });
      if (res.ok) results.smsGateway = "Sent automatically via Fast2SMS";
    } catch {
      results.smsGateway = "SMS gateway fallback triggered";
    }
  }

  return results;
}

export async function GET() {
  return NextResponse.json({
    orders: ORDERS_DB,
    count: ORDERS_DB.length,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const id = `BB-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    const deliveryOtp = String(Math.floor(1000 + Math.random() * 9000));
    const total = Number(body.total) || 0;
    const customerPhone = body.customerPhone?.trim() || "";
    const signatureHash = createOrderSignature(id, customerPhone, total, deliveryOtp);

    const order: OrderRecord = {
      id,
      createdAt: new Date().toISOString(),
      customerName: body.customerName?.trim() || "Guest",
      customerPhone,
      address: body.address?.trim() || "Saved Address",
      paymentMethod: body.paymentMethod || "UPI",
      items: Array.isArray(body.items) ? body.items : [],
      subtotal: Number(body.subtotal) || 0,
      discount: Number(body.discount) || 0,
      deliveryFee: Number(body.deliveryFee) || 0,
      total,
      splitCount: Number(body.splitCount) || 1,
      claimedPerks: Array.isArray(body.claimedPerks) ? body.claimedPerks : [],
      status: "Preparing",
      estimatedMinutes: 25,
      deliveryOtp,
      signatureHash,
      autoDispatchStatus: {
        whatsappCloudApi: "Pending",
        smsGateway: "Pending",
      },
    };

    order.autoDispatchStatus = await dispatchAutoWhatsAppAndSms(order);
    ORDERS_DB.unshift(order);

    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid order payload" },
      { status: 400 }
    );
  }
}

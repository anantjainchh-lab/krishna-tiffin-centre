import { NextRequest, NextResponse } from "next/server";
import { readDb, uid, updateDb } from "@/lib/db";
import { todayIST } from "@/lib/dateUtils";
import { Order, OrderStatus } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      userId,
      customerName,
      customerMobile,
      type = "onetime",
      linkedSubscriptionId = null,
      scheduledDate = todayIST(),
      items,
      couponCode = null,
      fulfilment = "delivery",
      packagingId = "steel-dabba",
      address = null,
      upiUtr,
      paymentScreenshot,
    } = body;

    if (!userId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "User and cart items are required" }, { status: 400 });
    }
    const cleanUtr = String(upiUtr || "").trim();
    if (!/^\d{12}$/.test(cleanUtr)) {
      return NextResponse.json({ error: "Please enter a valid 12-digit UPI UTR / Transaction ID" }, { status: 400 });
    }
    if (!paymentScreenshot) {
      return NextResponse.json({ error: "Payment screenshot is required for UPI verification" }, { status: 400 });
    }
    if (fulfilment === "delivery" && !address?.fullAddress) {
      return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });
    }

    const db = readDb();
    const subtotal = items.reduce((sum: number, item: { price: number; quantity: number }) => {
      return sum + Number(item.price) * Number(item.quantity);
    }, 0);

    let discount = 0;
    let appliedCoupon: string | null = null;
    if (couponCode) {
      const today = todayIST();
      const cpn = db.coupons.find(
        (c) =>
          c.active &&
          c.code.toUpperCase() === String(couponCode).trim().toUpperCase() &&
          c.startDate <= today &&
          c.endDate >= today &&
          c.usedCount < c.usageLimit &&
          subtotal >= c.minOrder
      );
      if (cpn) {
        appliedCoupon = cpn.code;
        discount =
          cpn.discountType === "percent"
            ? Math.round((subtotal * cpn.value) / 100)
            : Math.min(cpn.value, subtotal);
      }
    }

    const netAfterDiscount = Math.max(0, subtotal - discount);
    const hasActiveSubAddon =
      type === "addon" &&
      linkedSubscriptionId &&
      db.subscriptions.some((s) => s.id === linkedSubscriptionId && s.status === "active");

    const deliveryFee =
      fulfilment === "pickup" || hasActiveSubAddon || netAfterDiscount >= db.settings.freeDeliveryMinOrder
        ? 0
        : db.settings.flatDeliveryFee;

    const pkg = db.settings.packagingOptions.find((p) => p.id === packagingId);
    const dabbaDeposit = pkg ? pkg.depositAmount : 0;
    const total = netAfterDiscount + deliveryFee + dabbaDeposit;

    let createdOrder: Order | null = null;

    updateDb((draft) => {
      const orderNum = `KTC-${1043 + draft.orders.length}`;
      const now = new Date().toISOString();
      const order: Order = {
        id: uid("ord"),
        orderNumber: orderNum,
        userId,
        customerName: customerName || "Customer",
        customerMobile: customerMobile || "",
        type: type === "addon" ? "addon" : "onetime",
        linkedSubscriptionId,
        scheduledDate: String(scheduledDate || todayIST()),
        items,
        subtotal,
        discount,
        deliveryFee,
        dabbaDeposit,
        total,
        couponCode: appliedCoupon,
        fulfilment,
        packagingId,
        address,
        paymentStatus: "pending_upi",
        upiUtr: cleanUtr,
        paymentScreenshot,
        status: "pending_upi",
        createdAt: now,
        updatedAt: now,
      };
      draft.orders.unshift(order);
      createdOrder = order;

      if (appliedCoupon) {
        const cpn = draft.coupons.find((c) => c.code === appliedCoupon);
        if (cpn) cpn.usedCount += 1;
      }

      draft.notifications.unshift({
        id: uid("notif"),
        userId,
        titleEn: `Order ${orderNum} Submitted`,
        titleHi: `ऑर्डर ${orderNum} सबमिट हो गया`,
        messageEn: `UTR ${cleanUtr} received. Pending quick UPI verification by our kitchen team.`,
        messageHi: `UTR ${cleanUtr} प्राप्त हुआ। हमारी टीम द्वारा UPI सत्यापन प्रतीक्षारत है।`,
        type: "upi",
        read: false,
        createdAt: now,
      });

      draft.smsLogs.unshift({
        id: uid("sms"),
        mobile: customerMobile,
        message: `Krishna Tiffin Centre: Order ${orderNum} (Rs.${total}) received. Pending UPI verification.`,
        purpose: "upi",
        status: draft.settings.smsApiKey ? "sent" : "demo_queued",
        createdAt: now,
      });
    });

    return NextResponse.json({ ok: true, order: createdOrder });
  } catch {
    return NextResponse.json({ error: "Failed to place order" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, orderId, status, isAdmin, cancelReason } = body;

    let updatedOrder: Order | null = null;
    let errorMsg = "";

    updateDb((draft) => {
      const order = draft.orders.find((o) => o.id === orderId);
      if (!order) {
        errorMsg = "Order not found";
        return;
      }
      const now = new Date().toISOString();

      if (action === "cancel") {
        if (!isAdmin) {
          const elapsedMs = Date.now() - new Date(order.createdAt).getTime();
          const maxMs = draft.settings.cancelWindowMinutes * 60 * 1000;
          if (elapsedMs > maxMs) {
            errorMsg = `Cancellation window of ${draft.settings.cancelWindowMinutes} minutes has expired.`;
            return;
          }
        }
        order.status = "cancelled";
        order.cancelReason = cancelReason || (isAdmin ? "Cancelled by Admin" : "Cancelled by Customer within window");
        order.updatedAt = now;
        updatedOrder = order;

        draft.notifications.unshift({
          id: uid("notif"),
          userId: order.userId,
          titleEn: `Order ${order.orderNumber} Cancelled`,
          titleHi: `ऑर्डर ${order.orderNumber} रद्द किया गया`,
          messageEn: `For any UPI refund inquiry, please call or WhatsApp Rakesh Kushwaha at ${draft.settings.supportPhone}.`,
          messageHi: `किसी भी रिफंड सहायता के लिए कृपया राकेश कुशवाहा (${draft.settings.supportPhone}) पर कॉल या व्हाट्सऐप करें।`,
          type: "order",
          read: false,
          createdAt: now,
        });
        return;
      }

      if (action === "verify_upi") {
        const approve = Boolean(body.approve);
        order.paymentStatus = approve ? "approved" : "rejected";
        order.status = approve ? "confirmed" : "rejected";
        order.updatedAt = now;
        updatedOrder = order;

        draft.notifications.unshift({
          id: uid("notif"),
          userId: order.userId,
          titleEn: approve
            ? `UPI Approved • ${order.orderNumber} Confirmed`
            : `UPI Verification Failed • ${order.orderNumber}`,
          titleHi: approve
            ? `UPI स्वीकृत • ऑर्डर ${order.orderNumber} कन्फर्म`
            : `UPI सत्यापन अस्वीकृत • ${order.orderNumber}`,
          messageEn: approve
            ? "Your payment is verified and your homemade tiffin order is confirmed!"
            : `UTR could not be verified. Please contact support at ${draft.settings.supportPhone}.`,
          messageHi: approve
            ? "आपका भुगतान सत्यापित हो गया है और आपका घर का टिफिन ऑर्डर कन्फर्म हो गया है!"
            : `UTR सत्यापित नहीं हो सका। कृपया ${draft.settings.supportPhone} पर संपर्क करें।`,
          type: "upi",
          read: false,
          createdAt: now,
        });

        draft.smsLogs.unshift({
          id: uid("sms"),
          mobile: order.customerMobile,
          message: approve
            ? `Krishna Tiffin Centre: Payment verified! Order ${order.orderNumber} is Confirmed.`
            : `Krishna Tiffin Centre: Payment for ${order.orderNumber} could not be verified. Call ${draft.settings.supportPhone}.`,
          purpose: "upi",
          status: draft.settings.smsApiKey ? "sent" : "demo_queued",
          createdAt: now,
        });
        return;
      }

      if (action === "status") {
        const nextStatus = status as OrderStatus;
        order.status = nextStatus;
        order.updatedAt = now;
        updatedOrder = order;

        const labels: Record<string, { en: string; hi: string }> = {
          confirmed: { en: "Order Confirmed", hi: "ऑर्डर कन्फर्म" },
          preparing: { en: "Preparing Your Fresh Meal", hi: "आपका ताज़ा खाना बन रहा है" },
          out_for_delivery: {
            en: order.fulfilment === "pickup" ? "Ready for Self-Pickup" : "Out for Delivery",
            hi: order.fulfilment === "pickup" ? "पिकअप के लिए तैयार" : "डिलीवरी के लिए निकला",
          },
          delivered: { en: "Delivered", hi: "डिलीवर हो गया" },
        };
        const lbl = labels[nextStatus] || { en: nextStatus, hi: nextStatus };

        draft.notifications.unshift({
          id: uid("notif"),
          userId: order.userId,
          titleEn: `${order.orderNumber}: ${lbl.en}`,
          titleHi: `${order.orderNumber}: ${lbl.hi}`,
          messageEn: `Your order status is now "${lbl.en}".`,
          messageHi: `आपके ऑर्डर की स्थिति अब "${lbl.hi}" है।`,
          type: "order",
          read: false,
          createdAt: now,
        });

        draft.smsLogs.unshift({
          id: uid("sms"),
          mobile: order.customerMobile,
          message: `Krishna Tiffin Centre: Order ${order.orderNumber} is now ${lbl.en}.`,
          purpose: "order_status",
          status: draft.settings.smsApiKey ? "sent" : "demo_queued",
          createdAt: now,
        });
        return;
      }

      errorMsg = "Unknown action";
    });

    if (errorMsg) {
      return NextResponse.json({ error: errorMsg }, { status: 400 });
    }
    return NextResponse.json({ ok: true, order: updatedOrder });
  } catch {
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

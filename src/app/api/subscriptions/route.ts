import { NextRequest, NextResponse } from "next/server";
import { readDb, uid, updateDb } from "@/lib/db";
import { addDays, isBeforeCutoff, minDate, todayIST } from "@/lib/dateUtils";
import { CustomerSubscription, MealSlotId } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      userId,
      customerName,
      customerMobile,
      planId,
      fulfilment = "delivery",
      packagingId = "steel-dabba",
      address = null,
      couponCode = null,
      upiUtr,
      paymentScreenshot,
    } = body;

    if (!userId || !planId) {
      return NextResponse.json({ error: "User and subscription plan are required" }, { status: 400 });
    }
    const cleanUtr = String(upiUtr || "").trim();
    if (!/^\d{12}$/.test(cleanUtr)) {
      return NextResponse.json({ error: "Please enter a valid 12-digit UPI UTR / Transaction ID" }, { status: 400 });
    }
    if (!paymentScreenshot) {
      return NextResponse.json({ error: "Payment screenshot is required" }, { status: 400 });
    }
    if (fulfilment === "delivery" && !address?.fullAddress) {
      return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });
    }

    const db = readDb();
    const plan = db.plans.find((p) => p.id === planId);
    if (!plan) {
      return NextResponse.json({ error: "Selected plan not found" }, { status: 404 });
    }

    const today = todayIST();
    // Dishes start serving on the day of payment
    const startDate = today;
    const currentEndDate = addDays(startDate, Math.max(0, plan.durationDays - 1));
    const maxValidUntil = addDays(startDate, Math.max(0, plan.maxValidityDays - 1));

    let discount = 0;
    let appliedCoupon: string | null = null;
    if (couponCode) {
      const cpn = db.coupons.find(
        (c) =>
          c.active &&
          c.code.toUpperCase() === String(couponCode).trim().toUpperCase() &&
          c.startDate <= today &&
          c.endDate >= today &&
          c.usedCount < c.usageLimit &&
          plan.price >= c.minOrder
      );
      if (cpn) {
        appliedCoupon = cpn.code;
        discount =
          cpn.discountType === "percent"
            ? Math.round((plan.price * cpn.value) / 100)
            : Math.min(cpn.value, plan.price);
      }
    }

    const pkg = db.settings.packagingOptions.find((p) => p.id === packagingId);
    const dabbaDeposit = pkg ? pkg.depositAmount : 0;
    const amountPaid = Math.max(0, plan.price - discount) + dabbaDeposit;

    let createdSub: CustomerSubscription | null = null;

    updateDb((draft) => {
      const now = new Date().toISOString();
      const sub: CustomerSubscription = {
        id: uid("sub"),
        userId,
        customerName: customerName || "Subscriber",
        customerMobile: customerMobile || "",
        planId: plan.id,
        planNameEn: plan.nameEn,
        planNameHi: plan.nameHi,
        mealSlots: plan.mealSlots,
        totalMeals: plan.includedMeals,
        remainingMeals: plan.includedMeals,
        usedMeals: 0,
        startDate,
        currentEndDate,
        maxValidUntil,
        skippedDates: [],
        holidayExtendedDays: 0,
        manualExtendedDays: 0,
        fulfilment,
        packagingId,
        address,
        status: "pending_upi",
        upiUtr: cleanUtr,
        paymentScreenshot,
        amountPaid,
        couponCode: appliedCoupon,
        createdAt: now,
      };
      draft.subscriptions.unshift(sub);
      createdSub = sub;

      if (appliedCoupon) {
        const cpn = draft.coupons.find((c) => c.code === appliedCoupon);
        if (cpn) cpn.usedCount += 1;
      }

      draft.notifications.unshift({
        id: uid("notif"),
        userId,
        titleEn: `Subscription Requested (${plan.nameEn})`,
        titleHi: `सब्सक्रिप्शन अनुरोध (${plan.nameHi})`,
        messageEn: `UTR ${cleanUtr} received. Will activate right after UPI verification.`,
        messageHi: `UTR ${cleanUtr} प्राप्त हुआ। UPI सत्यापन के तुरंत बाद प्लान सक्रिय हो जाएगा।`,
        type: "subscription",
        read: false,
        createdAt: now,
      });

      draft.smsLogs.unshift({
        id: uid("sms"),
        mobile: customerMobile,
        message: `Krishna Tiffin Centre: Subscription ${plan.nameEn} (Rs.${amountPaid}) pending UPI verification.`,
        purpose: "upi",
        status: draft.settings.smsApiKey ? "sent" : "demo_queued",
        createdAt: now,
      });
    });

    return NextResponse.json({ ok: true, subscription: createdSub });
  } catch {
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, subscriptionId } = body;

    let updatedSub: CustomerSubscription | null = null;
    let errorMsg = "";

    updateDb((draft) => {
      const sub = draft.subscriptions.find((s) => s.id === subscriptionId);
      if (!sub) {
        errorMsg = "Subscription not found";
        return;
      }
      const now = new Date().toISOString();

      if (action === "verify_upi") {
        const approve = Boolean(body.approve);
        sub.status = approve ? "active" : "rejected";
        updatedSub = sub;

        if (approve && sub.packagingId === "steel-dabba") {
          const user = draft.users.find((u) => u.id === sub.userId);
          if (user) {
            user.dabbasInHand += 1;
            draft.dabbaLogs.unshift({
              id: uid("dlog"),
              userId: user.id,
              customerName: user.name,
              customerMobile: user.mobile,
              action: "issued",
              count: 1,
              byStaff: "Admin Verification",
              note: `Initial steel dabba for ${sub.planNameEn}`,
              createdAt: now,
            });
          }
        }

        draft.notifications.unshift({
          id: uid("notif"),
          userId: sub.userId,
          titleEn: approve
            ? `Subscription Active • ${sub.planNameEn}`
            : `Subscription UPI Rejected`,
          titleHi: approve
            ? `सब्सक्रिप्शन सक्रिय • ${sub.planNameHi}`
            : `सब्सक्रिप्शन UPI अस्वीकृत`,
          messageEn: approve
            ? `Valid from ${sub.startDate} to ${sub.currentEndDate} (Max cap ${sub.maxValidUntil}).`
            : `UTR could not be verified. Contact Rakesh Kushwaha at ${draft.settings.supportPhone}.`,
          messageHi: approve
            ? `${sub.startDate} से ${sub.currentEndDate} तक वैध (अधिकतम सीमा ${sub.maxValidUntil})।`
            : `UTR सत्यापित नहीं हो सका। राकेश कुशवाहा (${draft.settings.supportPhone}) से संपर्क करें।`,
          type: "subscription",
          read: false,
          createdAt: now,
        });
        return;
      }

      if (action === "skip_meal") {
        const date = String(body.date || todayIST());
        const mealSlot = (body.mealSlot || "dinner") as MealSlotId;

        if (sub.status !== "active") {
          errorMsg = "Only active subscriptions can skip meals.";
          return;
        }
        if (sub.remainingMeals <= 0) {
          errorMsg = "No remaining meals left in this subscription.";
          return;
        }
        if (date < sub.startDate || date > sub.currentEndDate) {
          errorMsg = `You can only skip scheduled meals between ${sub.startDate} and ${sub.currentEndDate}.`;
          return;
        }
        if (draft.holidays.some((h) => h.date === date)) {
          errorMsg = "This date is already marked as a Kitchen Holiday (already auto-extended!).";
          return;
        }
        const slotCfg = draft.settings.mealSlots.find((s) => s.id === mealSlot);
        if (slotCfg && !isBeforeCutoff(date, slotCfg.skipCutoffTime)) {
          errorMsg = `Daily skip deadline (${slotCfg.skipCutoffTime}) has already passed for ${date}.`;
          return;
        }
        if (sub.skippedDates.some((s) => s.date === date && s.mealSlot === mealSlot)) {
          errorMsg = "You already skipped this meal.";
          return;
        }

        const alreadySkippedAnyOnDate = sub.skippedDates.some((s) => s.date === date);
        const plan = draft.plans.find((p) => p.id === sub.planId);
        const twoMealRule = plan?.twoMealSkipRule || "one_day";

        sub.skippedDates.push({
          date,
          mealSlot,
          reason: body.reason || "Customer skipped before cutoff",
          skippedAt: now,
        });

        let shouldExtend = true;
        if (sub.mealSlots.length > 1 && twoMealRule === "one_day" && alreadySkippedAnyOnDate) {
          shouldExtend = false;
        }

        if (shouldExtend) {
          sub.currentEndDate = minDate(addDays(sub.currentEndDate, 1), sub.maxValidUntil);
        }
        updatedSub = sub;

        draft.notifications.unshift({
          id: uid("notif"),
          userId: sub.userId,
          titleEn: `Meal Skipped for ${date}`,
          titleHi: `${date} का टिफिन स्किप किया गया`,
          messageEn: `Your meal balance (${sub.remainingMeals}) is preserved and added to ${sub.currentEndDate} (within max cap ${sub.maxValidUntil}).`,
          messageHi: `आपका टिफिन बैलेंस (${sub.remainingMeals}) सुरक्षित है और ${sub.currentEndDate} तक जोड़ दिया गया है (अधिकतम सीमा ${sub.maxValidUntil})।`,
          type: "subscription",
          read: false,
          createdAt: now,
        });
        return;
      }

      if (action === "unskip_meal") {
        const date = String(body.date || todayIST());
        const mealSlot = (body.mealSlot || "dinner") as MealSlotId;
        const slotCfg = draft.settings.mealSlots.find((s) => s.id === mealSlot);
        if (slotCfg && !isBeforeCutoff(date, slotCfg.skipCutoffTime)) {
          errorMsg = `Daily cutoff (${slotCfg.skipCutoffTime}) has already passed for ${date}.`;
          return;
        }
        const beforeLen = sub.skippedDates.length;
        sub.skippedDates = sub.skippedDates.filter((s) => !(s.date === date && s.mealSlot === mealSlot));
        if (sub.skippedDates.length < beforeLen) {
          const plan = draft.plans.find((p) => p.id === sub.planId);
          const baseEnd = addDays(sub.startDate, Math.max(0, (plan?.durationDays || sub.totalMeals) - 1));
          const totalExtra =
            sub.skippedDates.length + sub.holidayExtendedDays + sub.manualExtendedDays;
          sub.currentEndDate = minDate(addDays(baseEnd, totalExtra), sub.maxValidUntil);
        }
        updatedSub = sub;
        return;
      }

      if (action === "extend") {
        const extraDays = Math.max(1, Number(body.extraDays) || 1);
        sub.currentEndDate = addDays(sub.currentEndDate, extraDays);
        sub.maxValidUntil = addDays(sub.maxValidUntil, extraDays);
        sub.manualExtendedDays += extraDays;
        updatedSub = sub;

        draft.notifications.unshift({
          id: uid("notif"),
          userId: sub.userId,
          titleEn: `Subscription Extended by +${extraDays} Day(s)`,
          titleHi: `सब्सक्रिप्शन +${extraDays} दिन बढ़ाया गया`,
          messageEn: `Owner Admin extended your ${sub.planNameEn} until ${sub.currentEndDate}.`,
          messageHi: `ओनर एडमिन ने आपका ${sub.planNameHi} ${sub.currentEndDate} तक बढ़ा दिया है।`,
          type: "subscription",
          read: false,
          createdAt: now,
        });
        return;
      }

      errorMsg = "Unknown subscription action";
    });

    if (errorMsg) {
      return NextResponse.json({ error: errorMsg }, { status: 400 });
    }
    return NextResponse.json({ ok: true, subscription: updatedSub });
  } catch {
    return NextResponse.json({ error: "Failed to update subscription" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { uid, updateDb } from "@/lib/db";
import { addDays } from "@/lib/dateUtils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    let errorMsg = "";

    const updatedDb = updateDb((draft) => {
      const now = new Date().toISOString();

      if (action === "dabba_action") {
        const { userId, op, count = 1, byStaff = "Staff", note = "" } = body;
        const user = draft.users.find((u) => u.id === userId);
        if (!user) {
          errorMsg = "Customer not found";
          return;
        }
        const delta = Math.max(1, Number(count));
        if (op === "issued") {
          user.dabbasInHand += delta;
        } else {
          user.dabbasInHand = Math.max(0, user.dabbasInHand - delta);
        }
        draft.dabbaLogs.unshift({
          id: uid("dlog"),
          userId: user.id,
          customerName: user.name,
          customerMobile: user.mobile,
          action: op === "issued" ? "issued" : "collected",
          count: delta,
          byStaff,
          note: note || (op === "issued" ? "Steel dabba issued" : "Steel dabba collected"),
          createdAt: now,
        });
        return;
      }

      if (action === "save_category") {
        const cat = body.category;
        if (!cat?.nameEn) {
          errorMsg = "Category name is required";
          return;
        }
        const idx = draft.categories.findIndex((c) => c.id === cat.id);
        if (idx >= 0) {
          draft.categories[idx] = { ...draft.categories[idx], ...cat };
        } else {
          draft.categories.push({
            id: uid("cat"),
            nameEn: cat.nameEn,
            nameHi: cat.nameHi || cat.nameEn,
            sortOrder: draft.categories.length + 1,
            active: true,
          });
        }
        return;
      }

      if (action === "delete_category") {
        draft.categories = draft.categories.filter((c) => c.id !== body.categoryId);
        return;
      }

      if (action === "save_dish") {
        const dish = body.dish;
        if (!dish?.nameEn || dish.price === undefined) {
          errorMsg = "Dish name and price are required";
          return;
        }
        const idx = draft.menuItems.findIndex((m) => m.id === dish.id);
        if (idx >= 0) {
          draft.menuItems[idx] = { ...draft.menuItems[idx], ...dish, price: Number(dish.price) };
        } else {
          draft.menuItems.unshift({
            id: uid("dish"),
            categoryId: dish.categoryId || draft.categories[0]?.id || "cat-regular",
            nameEn: dish.nameEn,
            nameHi: dish.nameHi || dish.nameEn,
            descriptionEn: dish.descriptionEn || "",
            descriptionHi: dish.descriptionHi || dish.descriptionEn || "",
            price: Number(dish.price),
            image: dish.image || "/images/thali-regular.jpg",
            badges: dish.badges || [],
            available: dish.available ?? true,
            isAddon: dish.isAddon ?? true,
            mealSlot: dish.mealSlot || "all",
          });
        }
        return;
      }

      if (action === "delete_dish") {
        draft.menuItems = draft.menuItems.filter((m) => m.id !== body.dishId);
        return;
      }

      if (action === "save_plan") {
        const plan = body.plan;
        if (!plan?.nameEn || !plan?.price) {
          errorMsg = "Plan name and price are required";
          return;
        }
        const idx = draft.plans.findIndex((p) => p.id === plan.id);
        if (idx >= 0) {
          draft.plans[idx] = {
            ...draft.plans[idx],
            ...plan,
            price: Number(plan.price),
            durationDays: Number(plan.durationDays),
            includedMeals: Number(plan.includedMeals),
            maxValidityDays: Number(plan.maxValidityDays),
          };
        } else {
          draft.plans.push({
            id: uid("plan"),
            nameEn: plan.nameEn,
            nameHi: plan.nameHi || plan.nameEn,
            tier: plan.tier || "monthly",
            mealSlots: plan.mealSlots?.length ? plan.mealSlots : ["dinner"],
            durationDays: Number(plan.durationDays) || 30,
            includedMeals: Number(plan.includedMeals) || 30,
            maxValidityDays: Number(plan.maxValidityDays) || 40,
            price: Number(plan.price),
            twoMealSkipRule: plan.twoMealSkipRule || "one_day",
            featuresEn: plan.featuresEn || ["Homemade Pure Veg Meal", "₹0 Free Delivery"],
            featuresHi: plan.featuresHi || ["घर जैसा शुद्ध शाकाहारी भोजन", "₹0 मुफ़्त डिलीवरी"],
            popular: Boolean(plan.popular),
            active: plan.active ?? true,
            sundaySpecialIncluded: plan.sundaySpecialIncluded ?? true,
          });
        }
        return;
      }

      if (action === "delete_plan") {
        draft.plans = draft.plans.filter((p) => p.id !== body.planId);
        return;
      }

      if (action === "add_holiday") {
        const { date, reasonEn, reasonHi } = body;
        if (!date) {
          errorMsg = "Holiday date is required";
          return;
        }
        if (draft.holidays.some((h) => h.date === date)) {
          errorMsg = "This date is already marked as a Kitchen Holiday";
          return;
        }

        let extendedCount = 0;
        draft.subscriptions.forEach((sub) => {
          if (sub.status === "active") {
            sub.currentEndDate = addDays(sub.currentEndDate, 1);
            sub.maxValidUntil = addDays(sub.maxValidUntil, 1);
            sub.holidayExtendedDays += 1;
            extendedCount += 1;

            draft.notifications.unshift({
              id: uid("notif"),
              userId: sub.userId,
              titleEn: `Kitchen Holiday (${date}) • +1 Day Added`,
              titleHi: `रसोई अवकाश (${date}) • +1 दिन बढ़ाया गया`,
              messageEn: `${reasonEn || "Special Kitchen Holiday"}: Your ${sub.planNameEn} was automatically extended by +1 day to ${sub.currentEndDate}.`,
              messageHi: `${reasonHi || "विशेष रसोई अवकाश"}: आपका ${sub.planNameHi} स्वतः +1 दिन बढ़कर ${sub.currentEndDate} हो गया है।`,
              type: "holiday",
              read: false,
              createdAt: now,
            });
          }
        });

        draft.holidays.unshift({
          id: uid("hol"),
          date,
          reasonEn: reasonEn || "Special Kitchen Holiday",
          reasonHi: reasonHi || "विशेष रसोई अवकाश",
          createdAt: now,
          extendedCount,
        });
        return;
      }

      if (action === "delete_holiday") {
        draft.holidays = draft.holidays.filter((h) => h.id !== body.holidayId);
        return;
      }

      if (action === "save_coupon") {
        const cpn = body.coupon;
        if (!cpn?.code) {
          errorMsg = "Coupon code is required";
          return;
        }
        const code = String(cpn.code).trim().toUpperCase();
        const idx = draft.coupons.findIndex((c) => c.id === cpn.id);
        if (idx >= 0) {
          draft.coupons[idx] = { ...draft.coupons[idx], ...cpn, code, value: Number(cpn.value), minOrder: Number(cpn.minOrder), usageLimit: Number(cpn.usageLimit) };
        } else {
          draft.coupons.unshift({
            id: uid("cpn"),
            code,
            titleEn: cpn.titleEn || `${code} Offer`,
            titleHi: cpn.titleHi || cpn.titleEn || `${code} ऑफर`,
            discountType: cpn.discountType || "flat",
            value: Number(cpn.value) || 20,
            minOrder: Number(cpn.minOrder) || 100,
            startDate: cpn.startDate || "2026-01-01",
            endDate: cpn.endDate || "2027-12-31",
            usageLimit: Number(cpn.usageLimit) || 100,
            usedCount: 0,
            tag: cpn.tag || "regular",
            active: cpn.active ?? true,
          });
        }
        return;
      }

      if (action === "delete_coupon") {
        draft.coupons = draft.coupons.filter((c) => c.id !== body.couponId);
        return;
      }

      if (action === "save_settings") {
        draft.settings = {
          ...draft.settings,
          ...body.settings,
        };
        return;
      }

      if (action === "update_owner_credentials") {
        const { userId, username, email, newPassword } = body;
        const owner = draft.users.find((u) => u.role === "owner" && (!userId || u.id === userId));
        if (!owner) {
          errorMsg = "Owner account not found";
          return;
        }
        const cleanUser = String(username || "").trim();
        const cleanEmail = String(email || "").trim();
        if (!cleanUser) {
          errorMsg = "Username cannot be empty";
          return;
        }
        if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          errorMsg = "Please enter a valid email address";
          return;
        }
        owner.username = cleanUser;
        if (cleanEmail) owner.email = cleanEmail;
        if (newPassword && String(newPassword).trim().length > 0) {
          if (String(newPassword).trim().length < 4) {
            errorMsg = "New password must be at least 4 characters";
            return;
          }
          owner.password = String(newPassword).trim();
        }
        return;
      }

      if (action === "save_subadmin") {
        const { id, name, username, email, password, mobile } = body;
        if (!username || !password) {
          errorMsg = "Username and password required";
          return;
        }
        const idx = draft.users.findIndex((u) => u.id === id);
        if (idx >= 0) {
          draft.users[idx] = { ...draft.users[idx], name, username, email, password, mobile };
        } else {
          draft.users.push({
            id: uid("user"),
            name: name || "Kitchen Sub-Admin",
            mobile: mobile || "+919000000000",
            email: email || "",
            role: "subadmin",
            username,
            password,
            addresses: [],
            dabbasInHand: 0,
            createdAt: now,
          });
        }
        return;
      }

      if (action === "delete_subadmin") {
        draft.users = draft.users.filter((u) => !(u.id === body.userId && u.role === "subadmin"));
        return;
      }

      if (action === "delete_customer") {
        const targetId = String(body.userId || "");
        const target = draft.users.find((u) => u.id === targetId && u.role === "customer");
        if (!target) {
          errorMsg = "Customer not found";
          return;
        }
        draft.users = draft.users.filter((u) => u.id !== targetId);
        draft.subscriptions = draft.subscriptions.filter((s) => s.userId !== targetId);
        draft.orders = draft.orders.filter((o) => o.userId !== targetId);
        draft.dabbaLogs = draft.dabbaLogs.filter((d) => d.userId !== targetId);
        draft.notifications = draft.notifications.filter((n) => n.userId !== targetId);
        draft.reviews = draft.reviews.filter((r) => r.userId !== targetId);
        return;
      }

      if (action === "delete_review") {
        draft.reviews = draft.reviews.filter((r) => r.id !== body.reviewId);
        return;
      }

      if (action === "save_weekly_day") {
        const dayEntry = body.dayMenu;
        if (!dayEntry?.day) {
          errorMsg = "Day identifier required";
          return;
        }
        if (!Array.isArray(draft.weeklyMenu)) draft.weeklyMenu = [];
        const idx = draft.weeklyMenu.findIndex((d) => d.day === dayEntry.day);
        if (idx >= 0) {
          draft.weeklyMenu[idx] = {
            ...draft.weeklyMenu[idx],
            ...dayEntry,
            images: Array.isArray(dayEntry.images) ? dayEntry.images : draft.weeklyMenu[idx].images,
          };
        } else {
          draft.weeklyMenu.push(dayEntry);
        }
        return;
      }

      if (action === "update_dish_request") {
        const { requestId, status } = body;
        if (!Array.isArray(draft.dishRequests)) draft.dishRequests = [];
        const reqItem = draft.dishRequests.find((r) => r.id === requestId);
        if (reqItem && status) {
          reqItem.status = status;
        }
        return;
      }

      if (action === "delete_dish_request") {
        if (Array.isArray(draft.dishRequests)) {
          draft.dishRequests = draft.dishRequests.filter((r) => r.id !== body.requestId);
        }
        return;
      }

      errorMsg = "Unknown admin action";
    });

    if (errorMsg) {
      return NextResponse.json({ error: errorMsg }, { status: 400 });
    }
    const sanitizedUsers = updatedDb.users.map(({ password: _pw, ...rest }) => rest);
    return NextResponse.json({ ok: true, state: { ...updatedDb, users: sanitizedUsers } });
  } catch {
    return NextResponse.json({ error: "Admin operation failed" }, { status: 500 });
  }
}

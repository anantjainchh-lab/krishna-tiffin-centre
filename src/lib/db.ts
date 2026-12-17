import fs from "fs";
import path from "path";
import { Database, WeeklyDayMenu } from "./types";
import { addDays, todayIST } from "./dateUtils";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

function createDefaultWeeklyMenu(): WeeklyDayMenu[] {
  return [
    {
      day: "monday",
      dayEn: "Monday",
      dayHi: "सोमवार",
      dishesEn: "Desi Ghee Dal Tadka, Aloo Gobhi, 4 Ghee Tawa Rotis, Jeera Rice, Salad & Pickle",
      dishesHi: "देसी घी दाल तड़का, आलू गोभी, 4 घी तवा रोटी, जीरा राइस, सलाद व अचार",
      notesEn: "Light, comforting Ghar-ka-Khana start to the week",
      notesHi: "सप्ताह की हल्की व घर जैसी स्वादिष्ट शुरुआत",
      images: ["/images/dal-tadka.jpg", "/images/aloo-gobhi.jpg"],
    },
    {
      day: "tuesday",
      dayEn: "Tuesday",
      dayHi: "मंगलवार",
      dishesEn: "Paneer Butter Masala, Yellow Dal, 4 Ghee Tawa Rotis, Steamed Rice & Salad",
      dishesHi: "पनीर बटर मसाला, पीली दाल, 4 घी तवा रोटी, चावल व सलाद",
      notesEn: "Creamy homemade paneer delight",
      notesHi: "घर का बना मखनी पनीर विशेष",
      images: ["/images/paneer-butter-masala.jpg", "/images/tawa-roti.jpg"],
    },
    {
      day: "wednesday",
      dayEn: "Wednesday",
      dayHi: "बुधवार",
      dishesEn: "Ghar-Ka-Khana Dinner Thali, Mix Veg / Aloo Gobhi, Dal Tadka, 4 Rotis & Jeera Rice",
      dishesHi: "घर-का-खाना डिनर थाली, आलू गोभी / मिक्स वेज, दाल तड़का, 4 रोटी व जीरा राइस",
      notesEn: "Mid-week wholesome balanced dinner",
      notesHi: "संतुलित और पौष्टिक घर का भोजन",
      images: ["/images/thali-regular.jpg", "/images/jeera-rice.jpg"],
    },
    {
      day: "thursday",
      dayEn: "Thursday",
      dayHi: "गुरुवार",
      dishesEn: "Dal Tadka, Seasonal Sabzi, Chilled Boondi Raita, 4 Ghee Rotis & Jeera Rice",
      dishesHi: "दाल तड़का, मौसमी सब्जी, ठंडा बूंदी रायता, 4 घी रोटी व जीरा राइस",
      notesEn: "Fresh curd boondi raita paired with hot rotis",
      notesHi: "ताज़ा बूंदी रायता व गरमा-गरम रोटी",
      images: ["/images/boondi-raita.jpg", "/images/dal-tadka.jpg"],
    },
    {
      day: "friday",
      dayEn: "Friday",
      dayHi: "शुक्रवार",
      dishesEn: "Royal Paneer Curry, Dal Tadka, 4 Ghee Tawa Rotis, Jeera Rice & Pickle",
      dishesHi: "रॉयल पनीर करी, दाल तड़का, 4 घी तवा रोटी, जीरा राइस व अचार",
      notesEn: "Rich saffron gravy & fresh paneer",
      notesHi: "केसरिया ग्रेवी और ताज़ा पनीर",
      images: ["/images/hero-tiffin.jpg", "/images/paneer-butter-masala.jpg"],
    },
    {
      day: "saturday",
      dayEn: "Saturday",
      dayHi: "शनिवार",
      dishesEn: "Aloo Gobhi, Dal Tadka, 4 Ghee Rotis, Jeera Rice & Punjabi Samosa Snack",
      dishesHi: "आलू गोभी, दाल तड़का, 4 घी रोटी, जीरा राइस व पंजाबी समोसा स्नैक",
      notesEn: "Weekend warm comfort meal with crispy samosa treat",
      notesHi: "सप्ताह के अंत में गरमा-गरम समोसा ट्रीट के साथ डिनर",
      images: ["/images/samosa-snacks.jpg", "/images/aloo-gobhi.jpg"],
    },
    {
      day: "sunday",
      dayEn: "Sunday",
      dayHi: "रविवार",
      dishesEn: "Sunday Special Chole Bhature / Paneer Thali + Hot Khoya Gulab Jamun (2 Pcs)",
      dishesHi: "रविवार स्पेशल छोले भटूरे / पनीर थाली + गरम खोया गुलाब जामुन (2 पीस)",
      notesEn: "Special festive Sunday feast included in plans",
      notesHi: "रविवार स्पेशल दावत और मीठे में गुलाब जामुन",
      images: ["/images/chole-bhature.jpg", "/images/gulab-jamun.jpg"],
    },
  ];
}

function createInitialSeed(): Database {
  const today = todayIST();
  const prev3 = addDays(today, -3);
  const demoEnd30 = addDays(prev3, 29);
  const demoCap40 = addDays(prev3, 39);

  return {
    settings: {
      businessNameEn: "Krishna Tiffin Centre",
      businessNameHi: "कृष्णा टिफिन सेंटर",
      ownerName: "Rakesh Kushwaha",
      ownerNameHi: "राकेश कुशवाहा",
      addressEn: "Behind District Hospital (Near Darshan Sweet)",
      addressHi: "जिला अस्पताल के पीछे (दर्शन स्वीट के पास)",
      supportPhone: "+918770252834",
      supportWhatsapp: "918770252834",
      supportVisible: true,
      contactBeforeOrderingEnabled: true,
      upiId: "rakeshkushwaha@okicici",
      upiPayeeName: "Krishna Tiffin Centre",
      upiQrImage: null,
      defaultTheme: "light",
      darkModeEnabled: true,
      mealSlots: [
        {
          id: "dinner",
          nameEn: "Dinner",
          nameHi: "रात्रि भोजन (डिनर)",
          active: true,
          deliveryWindow: "7:30 PM – 9:30 PM",
          pickupWindow: "7:00 PM – 9:00 PM",
          skipCutoffTime: "16:00",
          startCutoffTime: "15:00",
        },
        {
          id: "lunch",
          nameEn: "Lunch",
          nameHi: "दोपहर का भोजन (लंच)",
          active: false,
          deliveryWindow: "12:00 PM – 2:00 PM",
          pickupWindow: "11:30 AM – 1:30 PM",
          skipCutoffTime: "09:30",
          startCutoffTime: "09:00",
        },
        {
          id: "breakfast",
          nameEn: "Breakfast",
          nameHi: "सुबह का नाश्ता",
          active: false,
          deliveryWindow: "8:00 AM – 10:00 AM",
          pickupWindow: "7:30 AM – 9:30 AM",
          skipCutoffTime: "21:00",
          startCutoffTime: "20:00",
        },
      ],
      sundayMode: "special",
      cancelWindowMinutes: 5,
      flatDeliveryFee: 20,
      freeDeliveryMinOrder: 250,
      deliveryRadiusKm: 5,
      packagingOptions: [
        {
          id: "steel-dabba",
          nameEn: "Returnable Steel Dabba (On Trust)",
          nameHi: "वापसी योग्य स्टील डिब्बा (भरोसे पर)",
          depositAmount: 0,
          forSubscriptionsOnly: false,
          active: true,
        },
        {
          id: "eco-disposable",
          nameEn: "Eco-Friendly Disposable Box",
          nameHi: "इको-फ्रेंडली डिस्पोजेबल बॉक्स",
          depositAmount: 0,
          forSubscriptionsOnly: false,
          active: true,
        },
      ],
      googleMapsApiKey: "",
      smsApiKey: "",
      storeCoords: { lat: 23.2599, lng: 77.4126 },
    },
    categories: [
      { id: "cat-regular", nameEn: "Regular Tiffin", nameHi: "नियमित टिफिन", sortOrder: 1, active: true },
      { id: "cat-special", nameEn: "Special Dishes", nameHi: "विशेष व्यंजन", sortOrder: 2, active: true },
      { id: "cat-snacks", nameEn: "Snacks", nameHi: "नाश्ता व स्नैक्स", sortOrder: 3, active: true },
      { id: "cat-sweets", nameEn: "Sweets & Desserts", nameHi: "मिठाइयाँ", sortOrder: 4, active: true },
    ],
    menuItems: [
      {
        id: "dish-regular-thali",
        categoryId: "cat-regular",
        nameEn: "Ghar-Ka-Khana Dinner Tiffin",
        nameHi: "घर का खाना डिनर टिफिन",
        descriptionEn: "Dal Tadka, Seasonal Sabzi, 4 Ghee Tawa Rotis, Jeera Rice, Salad & Pickle.",
        descriptionHi: "दाल तड़का, मौसमी सब्जी, 4 घी तवा रोटी, जीरा राइस, सलाद व अचार।",
        price: 85,
        image: "/images/thali-regular.jpg",
        badges: ["popular", "todays_special"],
        available: true,
        isAddon: false,
        mealSlot: "all",
      },
      {
        id: "dish-paneer-tiffin",
        categoryId: "cat-special",
        nameEn: "Royal Paneer Special Tiffin",
        nameHi: "रॉयल पनीर स्पेशल टिफिन",
        descriptionEn: "Paneer Butter Masala, Dal Tadka, 4 Ghee Tawa Rotis, Jeera Rice, Boondi Raita & Sweet.",
        descriptionHi: "पनीर बटर मसाला, दाल तड़का, 4 घी रोटी, जीरा राइस, बूंदी रायता व मिठाई।",
        price: 120,
        image: "/images/hero-tiffin.jpg",
        badges: ["popular", "todays_special"],
        available: true,
        isAddon: false,
        mealSlot: "all",
      },
      {
        id: "dish-sunday-chole",
        categoryId: "cat-special",
        nameEn: "Special Chole Bhature & Paneer Thali (All Days)",
        nameHi: "स्पेशल छोले भटूरे व पनीर थाली (सभी दिन)",
        descriptionEn: "Fluffy golden Bhature, spiced Amritsari Chole, Paneer sabzi, Pickle & Gulab Jamun — available every day!",
        descriptionHi: "गरमा-गरम फूले भटूरे, मसालेदार छोले, पनीर सब्जी, अचार व गुलाब जामुन — हर दिन उपलब्ध!",
        price: 130,
        image: "/images/chole-bhature.jpg",
        badges: ["sunday_special", "popular", "festival_special"],
        available: true,
        isAddon: false,
        mealSlot: "all",
      },
      {
        id: "dish-paneer",
        categoryId: "cat-special",
        nameEn: "Paneer Butter Masala",
        nameHi: "पनीर बटर मसाला",
        descriptionEn: "Soft fresh paneer cubes simmered in rich homemade saffron-tomato butter gravy.",
        descriptionHi: "ताज़ा पनीर के टुकड़े मखनी केसर-टमाटर ग्रेवी में।",
        price: 110,
        image: "/images/paneer-butter-masala.jpg",
        badges: ["popular", "todays_special"],
        available: true,
        isAddon: true,
        mealSlot: "all",
      },
      {
        id: "dish-dal-tadka",
        categoryId: "cat-regular",
        nameEn: "Desi Ghee Dal Tadka",
        nameHi: "देसी घी दाल तड़का",
        descriptionEn: "Yellow toor & moong lentils tempered with cumin, garlic, and pure desi ghee.",
        descriptionHi: "जीरा, लहसुन और शुद्ध देसी घी के तड़के वाली पीली दाल।",
        price: 55,
        image: "/images/dal-tadka.jpg",
        badges: ["recommended_addon"],
        available: true,
        isAddon: true,
        mealSlot: "all",
      },
      {
        id: "dish-aloo-gobhi",
        categoryId: "cat-regular",
        nameEn: "Homestyle Aloo Gobhi",
        nameHi: "घर की बनी आलू गोभी",
        descriptionEn: "Fresh cauliflower and potatoes slow-cooked with turmeric, ginger & coriander.",
        descriptionHi: "हल्दी, अदरक और हरे धनिये के साथ ताज़ी आलू-गोभी की सूखी सब्जी।",
        price: 50,
        image: "/images/aloo-gobhi.jpg",
        badges: ["recommended_addon"],
        available: true,
        isAddon: true,
        mealSlot: "all",
      },
      {
        id: "dish-tawa-roti",
        categoryId: "cat-regular",
        nameEn: "Extra Ghee Tawa Roti (2 Pcs)",
        nameHi: "एक्स्ट्रा घी तवा रोटी (2 पीस)",
        descriptionEn: "Soft whole-wheat chakki atta rotis brushed with pure cow ghee.",
        descriptionHi: "चक्की के आटे की नरम तवा रोटी शुद्ध घी लगी हुई।",
        price: 20,
        image: "/images/tawa-roti.jpg",
        badges: ["recommended_addon", "popular"],
        available: true,
        isAddon: true,
        mealSlot: "all",
      },
      {
        id: "dish-jeera-rice",
        categoryId: "cat-regular",
        nameEn: "Fragrant Jeera Rice",
        nameHi: "खुशबूदार जीरा राइस",
        descriptionEn: "Long-grain basmati rice tossed with roasted cumin seeds and fresh coriander.",
        descriptionHi: "भुने जीरे और हरे धनिये वाला बासमती चावल।",
        price: 45,
        image: "/images/jeera-rice.jpg",
        badges: ["recommended_addon"],
        available: true,
        isAddon: true,
        mealSlot: "all",
      },
      {
        id: "dish-boondi-raita",
        categoryId: "cat-special",
        nameEn: "Chilled Boondi Raita",
        nameHi: "ठंडा बूंदी रायता",
        descriptionEn: "Fresh homemade curd whisked with crispy boondi, roasted jeera, and mint.",
        descriptionHi: "ताज़ा दही में कुरकुरी बूंदी, भुना जीरा और पुदीना।",
        price: 35,
        image: "/images/boondi-raita.jpg",
        badges: ["recommended_addon"],
        available: true,
        isAddon: true,
        mealSlot: "all",
      },
      {
        id: "dish-samosa",
        categoryId: "cat-snacks",
        nameEn: "Homemade Punjabi Samosa (2 Pcs)",
        nameHi: "घर के बने पंजाबी समोसे (2 पीस)",
        descriptionEn: "Crispy golden samosas stuffed with spiced potatoes & peas, with green & sweet chutney.",
        descriptionHi: "मसालेदार आलू-मटर भरे कुरकुरे समोसे हरी व मीठी चटनी के साथ।",
        price: 35,
        image: "/images/samosa-snacks.jpg",
        badges: ["popular"],
        available: true,
        isAddon: true,
        mealSlot: "all",
      },
      {
        id: "dish-gulab-jamun",
        categoryId: "cat-sweets",
        nameEn: "Hot Khoya Gulab Jamun (2 Pcs)",
        nameHi: "गरमा-गरम खोया गुलाब जामुन (2 पीस)",
        descriptionEn: "Melt-in-mouth khoya gulab jamun soaked in warm saffron cardamom syrup.",
        descriptionHi: "केसर-इलायची की चाशनी में डूबे नरम खोया गुलाब जामुन।",
        price: 40,
        image: "/images/gulab-jamun.jpg",
        badges: ["festival_special", "recommended_addon", "popular"],
        available: true,
        isAddon: true,
        mealSlot: "all",
      },
    ],
    plans: [
      {
        id: "plan-daily",
        nameEn: "Daily Trial Dinner Thali",
        nameHi: "दैनिक ट्रायल डिनर थाली",
        tier: "daily",
        mealSlots: ["dinner"],
        durationDays: 1,
        includedMeals: 1,
        maxValidityDays: 1,
        price: 85,
        twoMealSkipRule: "one_day",
        featuresEn: ["4 Ghee Rotis + Dal + Sabzi + Rice + Salad", "Same-evening freshly cooked dinner", "Order or try before subscribing"],
        featuresHi: ["4 घी रोटी + दाल + सब्जी + चावल + सलाद", "शाम का ताज़ा बना शुद्ध भोजन", "सब्सक्रिप्शन से पहले स्वाद चखें"],
        popular: false,
        active: true,
        sundaySpecialIncluded: false,
      },
      {
        id: "plan-weekly",
        nameEn: "Weekly Dinner Tiffin Plan",
        nameHi: "साप्ताहिक डिनर टिफिन प्लान",
        tier: "weekly",
        mealSlots: ["dinner"],
        durationDays: 7,
        includedMeals: 7,
        maxValidityDays: 10,
        price: 560,
        twoMealSkipRule: "one_day",
        featuresEn: ["7 Dinner Tiffins (usable within 10 days)", "₹0 Free Home Delivery", "Skip dinner before cutoff & extend +1 day", "Returnable Steel Dabba on Trust"],
        featuresHi: ["7 डिनर टिफिन (10 दिनों की वैधता)", "₹0 मुफ़्त होम डिलीवरी", "कटऑफ से पहले स्किप करने पर +1 दिन वैधता", "भरोसे पर स्टील डिब्बा"],
        popular: false,
        active: true,
        sundaySpecialIncluded: true,
      },
      {
        id: "plan-monthly",
        nameEn: "Monthly Ghar-Ka-Khana Dinner Plan",
        nameHi: "मासिक घर-का-खाना डिनर प्लान",
        tier: "monthly",
        mealSlots: ["dinner"],
        durationDays: 30,
        includedMeals: 30,
        maxValidityDays: 40,
        price: 2250,
        twoMealSkipRule: "one_day",
        featuresEn: ["30 Dinner Tiffins (usable within 40 days)", "₹0 Free Home Delivery", "Includes Sunday Special Treat", "Smart Skip Carry-Forward + Holiday Extensions"],
        featuresHi: ["30 डिनर टिफिन (40 दिनों की वैधता)", "₹0 मुफ़्त होम डिलीवरी", "रविवार स्पेशल भोजन शामिल", "स्मार्ट स्किप कैरी-फॉरवर्ड व अवकाश विस्तार"],
        popular: true,
        active: true,
        sundaySpecialIncluded: true,
      },
      {
        id: "plan-yearly",
        nameEn: "Yearly Executive Dinner Plan",
        nameHi: "वार्षिक एग्जीक्यूटिव डिनर प्लान",
        tier: "yearly",
        mealSlots: ["dinner"],
        durationDays: 365,
        includedMeals: 365,
        maxValidityDays: 456,
        price: 24500,
        twoMealSkipRule: "one_day",
        featuresEn: ["365 Dinner Tiffins (usable within 15 months)", "₹0 Free Priority Delivery", "Sunday & Festival Specials Included", "Best Value for Students & Professionals"],
        featuresHi: ["365 डिनर टिफिन (15 महीनों की वैधता)", "₹0 मुफ़्त प्राथमिकता डिलीवरी", "रविवार व त्योहार स्पेशल शामिल", "छात्रों व नौकरीपेशा लोगों के लिए सर्वश्रेष्ठ बचत"],
        popular: false,
        active: true,
        sundaySpecialIncluded: true,
      },
    ],
    weeklyMenu: createDefaultWeeklyMenu(),
    dishRequests: [
      {
        id: "req-demo-1",
        customerName: "Aarav Sharma",
        customerMobile: "+919876543210",
        preferredDay: "Wednesday",
        dishRequest: "Please include Palak Paneer or Besan Chilla occasionally, and less spicy dal.",
        status: "planned",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    users: [
      {
        id: "user-owner",
        mobile: "+918770252834",
        name: "Rakesh Kushwaha (Owner)",
        email: "rakesh@krishnatiffin.in",
        role: "owner",
        username: "owner",
        password: "krishna@owner",
        addresses: [],
        dabbasInHand: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: "user-subadmin",
        mobile: "+919000011111",
        name: "Kitchen Staff (Sub-Admin)",
        email: "kitchen@krishnatiffin.in",
        role: "subadmin",
        username: "subadmin",
        password: "sub123",
        addresses: [],
        dabbasInHand: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: "user-demo-cust",
        mobile: "+919876543210",
        name: "Aarav Sharma",
        role: "customer",
        addresses: [
          {
            id: "addr-1",
            label: "PG / Room",
            fullAddress: "House 14, Shastri Nagar, Near District Hospital",
            landmark: "Opposite Medical Store",
            lat: 23.2615,
            lng: 77.4148,
            isDefault: true,
          },
        ],
        dabbasInHand: 1,
        createdAt: new Date().toISOString(),
      },
    ],
    subscriptions: [
      {
        id: "sub-demo-1",
        userId: "user-demo-cust",
        customerName: "Aarav Sharma",
        customerMobile: "+919876543210",
        planId: "plan-monthly",
        planNameEn: "Monthly Ghar-Ka-Khana Dinner Plan",
        planNameHi: "मासिक घर-का-खाना डिनर प्लान",
        mealSlots: ["dinner"],
        totalMeals: 30,
        remainingMeals: 27,
        usedMeals: 3,
        startDate: prev3,
        currentEndDate: demoEnd30,
        maxValidUntil: demoCap40,
        skippedDates: [],
        holidayExtendedDays: 0,
        manualExtendedDays: 0,
        fulfilment: "delivery",
        packagingId: "steel-dabba",
        address: {
          id: "addr-1",
          label: "PG / Room",
          fullAddress: "House 14, Shastri Nagar, Near District Hospital",
          landmark: "Opposite Medical Store",
          lat: 23.2615,
          lng: 77.4148,
          isDefault: true,
        },
        status: "active",
        upiUtr: "412345678901",
        paymentScreenshot: "/images/thali-regular.jpg",
        amountPaid: 2250,
        couponCode: null,
        createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      },
    ],
    orders: [
      {
        id: "ord-demo-1",
        orderNumber: "KTC-1042",
        userId: "user-demo-cust",
        customerName: "Aarav Sharma",
        customerMobile: "+919876543210",
        type: "onetime",
        linkedSubscriptionId: null,
        scheduledDate: today,
        items: [
          {
            menuItemId: "dish-regular-thali",
            nameEn: "Ghar-Ka-Khana Dinner Tiffin",
            nameHi: "घर का खाना डिनर टिफिन",
            price: 85,
            quantity: 1,
            image: "/images/thali-regular.jpg",
          },
          {
            menuItemId: "dish-gulab-jamun",
            nameEn: "Hot Khoya Gulab Jamun (2 Pcs)",
            nameHi: "गरमा-गरम खोया गुलाब जामुन (2 पीस)",
            price: 40,
            quantity: 1,
            image: "/images/gulab-jamun.jpg",
          },
        ],
        subtotal: 125,
        discount: 0,
        deliveryFee: 20,
        dabbaDeposit: 0,
        total: 145,
        couponCode: null,
        fulfilment: "delivery",
        packagingId: "steel-dabba",
        address: {
          id: "addr-1",
          label: "PG / Room",
          fullAddress: "House 14, Shastri Nagar, Near District Hospital",
          landmark: "Opposite Medical Store",
          lat: 23.2615,
          lng: 77.4148,
          isDefault: true,
        },
        paymentStatus: "approved",
        upiUtr: "498877665544",
        paymentScreenshot: "/images/thali-regular.jpg",
        status: "preparing",
        createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
        updatedAt: new Date(Date.now() - 10 * 60000).toISOString(),
      },
    ],
    coupons: [
      {
        id: "cpn-1",
        code: "GHARKHANA10",
        titleEn: "10% Off on First Dinner Order",
        titleHi: "पहले डिनर ऑर्डर पर 10% की छूट",
        discountType: "percent",
        value: 10,
        minOrder: 100,
        startDate: prev3,
        endDate: addDays(today, 90),
        usageLimit: 500,
        usedCount: 14,
        tag: "regular",
        active: true,
      },
      {
        id: "cpn-2",
        code: "SUNDAY25",
        titleEn: "₹25 Off Sunday Special Feast",
        titleHi: "रविवार स्पेशल पर ₹25 की छूट",
        discountType: "flat",
        value: 25,
        minOrder: 150,
        startDate: prev3,
        endDate: addDays(today, 90),
        usageLimit: 200,
        usedCount: 6,
        tag: "sunday_special",
        active: true,
      },
      {
        id: "cpn-3",
        code: "FESTIVAL50",
        titleEn: "₹50 Off Festival Family Pack",
        titleHi: "फेस्टिवल फैमिली पैक पर ₹50 छूट",
        discountType: "flat",
        value: 50,
        minOrder: 300,
        startDate: prev3,
        endDate: addDays(today, 60),
        usageLimit: 100,
        usedCount: 2,
        tag: "festival_special",
        active: true,
      },
    ],
    holidays: [],
    reviews: [
      {
        id: "rev-1",
        userId: "user-demo-cust",
        customerName: "Aarav Sharma",
        rating: 5,
        comment: "Bilkul ghar jaisa khana! Dal tadka aur soft ghee rotiyan hamesha garma-garam steel dabbe me milti hain.",
        orderOrSubLabel: "Monthly Ghar-Ka-Khana Dinner Plan",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: "rev-2",
        userId: "user-guest-2",
        customerName: "Priya Tiwari",
        rating: 5,
        comment: "Very hygienic pure veg tiffin near District Hospital. Skip dinner feature is super helpful for working folks.",
        orderOrSubLabel: "Weekly Dinner Tiffin Plan",
        createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      },
    ],
    notifications: [
      {
        id: "notif-1",
        userId: "user-demo-cust",
        titleEn: "Dinner Order #KTC-1042 Preparing",
        titleHi: "ऑर्डर #KTC-1042 तैयार हो रहा है",
        messageEn: "Your freshly cooked pure-veg dinner is being packed in our kitchen.",
        messageHi: "आपका ताज़ा शुद्ध शाकाहारी डिनर हमारी रसोई में पैक हो रहा है।",
        type: "order",
        read: false,
        createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
      },
    ],
    smsLogs: [
      {
        id: "sms-1",
        mobile: "+919876543210",
        message: "Krishna Tiffin Centre: Order #KTC-1042 is now Preparing. Delivery 7:30-9:30 PM.",
        purpose: "order_status",
        status: "demo_queued",
        createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
      },
    ],
    dabbaLogs: [
      {
        id: "dlog-1",
        userId: "user-demo-cust",
        customerName: "Aarav Sharma",
        customerMobile: "+919876543210",
        action: "issued",
        count: 1,
        byStaff: "Kitchen Staff (Sub-Admin)",
        note: "Initial steel dabba issued on trust",
        createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      },
    ],
    lastUpdated: new Date().toISOString(),
  };
}

export function readDb(): Database {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Database;
    const owner = parsed.users.find((u) => u.role === "owner");
    if (owner && !owner.email) owner.email = "rakesh@krishnatiffin.in";
    const sub = parsed.users.find((u) => u.role === "subadmin");
    if (sub && !sub.email) sub.email = "kitchen@krishnatiffin.in";

    // Ensure all tiffins & dishes are available across all dates and new tiffin is present
    parsed.menuItems.forEach((m) => {
      m.available = true;
      m.mealSlot = "all";
    });
    if (!parsed.menuItems.some((m) => m.id === "dish-paneer-tiffin")) {
      parsed.menuItems.splice(1, 0, {
        id: "dish-paneer-tiffin",
        categoryId: "cat-special",
        nameEn: "Royal Paneer Special Tiffin",
        nameHi: "रॉयल पनीर स्पेशल टिफिन",
        descriptionEn: "Paneer Butter Masala, Dal Tadka, 4 Ghee Tawa Rotis, Jeera Rice, Boondi Raita & Sweet.",
        descriptionHi: "पनीर बटर मसाला, दाल तड़का, 4 घी रोटी, जीरा राइस, बूंदी रायता व मिठाई।",
        price: 120,
        image: "/images/hero-tiffin.jpg",
        badges: ["popular", "todays_special"],
        available: true,
        isAddon: false,
        mealSlot: "all",
      });
    }
    const choleItem = parsed.menuItems.find((m) => m.id === "dish-sunday-chole");
    if (choleItem && choleItem.nameEn.startsWith("Sunday Special")) {
      choleItem.nameEn = "Special Chole Bhature & Paneer Thali (All Days)";
      choleItem.nameHi = "स्पेशल छोले भटूरे व पनीर थाली (सभी दिन)";
      choleItem.descriptionEn =
        "Fluffy golden Bhature, spiced Amritsari Chole, Paneer sabzi, Pickle & Gulab Jamun — available every day!";
      choleItem.descriptionHi =
        "गरमा-गरम फूले भटूरे, मसालेदार छोले, पनीर सब्जी, अचार व गुलाब जामुन — हर दिन उपलब्ध!";
    }
    const demoSub = parsed.subscriptions.find((s) => s.id === "sub-demo-1");
    if (demoSub && demoSub.skippedDates.length === 0 && demoSub.holidayExtendedDays === 0 && demoSub.manualExtendedDays === 0) {
      demoSub.currentEndDate = addDays(demoSub.startDate, 29);
      demoSub.maxValidUntil = addDays(demoSub.startDate, 39);
    }
    if (parsed.settings.contactBeforeOrderingEnabled === undefined) {
      parsed.settings.contactBeforeOrderingEnabled = true;
    }
    if (!Array.isArray(parsed.weeklyMenu) || parsed.weeklyMenu.length === 0) {
      parsed.weeklyMenu = createDefaultWeeklyMenu();
    }
    if (!Array.isArray(parsed.dishRequests)) {
      parsed.dishRequests = [];
    }
    return parsed;
  } catch {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

export function writeDb(db: Database): Database {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  db.lastUpdated = new Date().toISOString();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
  return db;
}

export function updateDb(mutator: (db: Database) => void): Database {
  const db = readDb();
  mutator(db);
  return writeDb(db);
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

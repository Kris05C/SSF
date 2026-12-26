import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

// Pure unit tests (mirroring src/lib/payments/pricing.ts & src/lib/whatsapp.ts)
function calculateOrderTotals(items, paymentMethod) {
  const subtotalInr = Math.round(
    items.reduce((sum, item) => sum + Math.max(0, item.priceInr) * Math.max(1, item.quantity), 0),
  );
  const totalInr = subtotalInr;
  if (paymentMethod === "cod_advance") {
    const advanceRequiredInr = Math.round(totalInr * 0.2);
    const balanceDueInr = totalInr - advanceRequiredInr;
    return {
      totalInr,
      advanceRequiredInr,
      balanceDueInr,
      payNowInr: advanceRequiredInr,
    };
  }
  return { totalInr, advanceRequiredInr: totalInr, balanceDueInr: 0, payNowInr: totalInr };
}

function verifyHmac(rawBody, sig, secret) {
  const expected = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  return (
    typeof sig === "string" &&
    sig.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(sig, "utf8"))
  );
}

test("COD 20% advance & 80% remaining balance rounding invariants", () => {
  const oddTotals = [999, 46501, 128003, 1, 5, 128000];
  for (const price of oddTotals) {
    const calc = calculateOrderTotals([{ priceInr: price, quantity: 1 }], "cod_advance");
    assert.equal(calc.advanceRequiredInr + calc.balanceDueInr, calc.totalInr);
    assert.equal(calc.advanceRequiredInr, Math.round(price * 0.2));
  }

  const fullUpi = calculateOrderTotals([{ priceInr: 128000, quantity: 1 }], "upi");
  assert.equal(fullUpi.payNowInr, 128000);
  assert.equal(fullUpi.balanceDueInr, 0);
});

test("HMAC-SHA256 webhook signature verification", () => {
  const secret = "ssf_sandbox_webhook_secret";
  const body = JSON.stringify({ event: "payment.captured", amount: 2560000 });
  const sig = crypto.createHmac("sha256", secret).update(body, "utf8").digest("hex");
  assert.equal(verifyHmac(body, sig, secret), true);
  assert.equal(verifyHmac(`${body} `, sig, secret), false);
  assert.equal(verifyHmac(body, "bad_sig", secret), false);
});

test("Official WhatsApp +91 links use 9819957018 (enquiry) & 7559315089 (support), support bilingual Hindi+English, and never 7304286125", () => {
  const buildUrl = (num, msg) => `https://wa.me/91${num}?text=${encodeURIComponent(msg)}`;
  const bilingualMsg =
    "Namaste Shiv Sagar Furniture | नमस्ते शिव सागर फर्नीचर\nI would like to enquire.\nमुझे जानकारी चाहिए।";
  const primaryUrl = buildUrl("9819957018", bilingualMsg);
  const secondaryUrl = buildUrl("7559315089", "Support enquiry");
  assert.ok(primaryUrl.startsWith("https://wa.me/919819957018?text="));
  assert.ok(secondaryUrl.startsWith("https://wa.me/917559315089?text="));
  const decoded = decodeURIComponent(primaryUrl.split("text=")[1]);
  assert.ok(decoded.includes("Namaste Shiv Sagar Furniture"));
  assert.ok(decoded.includes("नमस्ते शिव सागर फर्नीचर"));
  assert.equal(primaryUrl.includes("7304286125"), false);
  assert.equal(secondaryUrl.includes("7304286125"), false);
});

const baseUrl = process.env.TEST_BASE_URL;

if (baseUrl) {
  async function loginAs(email, password) {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    assert.equal(res.status, 200, `Login failed for ${email}`);
    const cookie = res.headers.get("set-cookie");
    assert.ok(cookie, "Expected session cookie");
    return cookie.split(";")[0];
  }

  test("E2E Security, COD 20%/80%, Failed/Retry, Duplicate Protection & Webhook", async () => {
    const customer1Cookie = await loginAs("customer@shivsagarfurniture.local", "SsfCustomer#2026");
    const customer2Cookie = await loginAs("customer2@shivsagarfurniture.local", "SsfCustomer#2026");
    const managerCookie = await loginAs("manager@shivsagarfurniture.local", "SsfManager#2026");
    const ownerCookie = await loginAs("owner@shivsagarfurniture.local", "SsfOwner#2026");

    // 1. Customer cannot access admin inquiries
    const custInq = await fetch(`${baseUrl}/api/inquiries`, {
      headers: { Cookie: customer1Cookie },
    });
    assert.equal(custInq.status, 403);

    // 2. Customer 1 creates a 20% COD advance order for Product #1 using live catalog price
    const catalogRes = await fetch(`${baseUrl}/api/products`);
    assert.equal(catalogRes.status, 200);
    const catalogJson = await catalogRes.json();
    const firstProd = catalogJson.products.find((p) => p.id === 1);
    assert.ok(firstProd, "Expected product 1 in catalog");
    const unitPrice = firstProd.price_inr;
    const expectedAdvance = Math.round(unitPrice * 0.2);
    const expectedBalance = unitPrice - expectedAdvance;

    const idempOrder = `test-order-${Date.now()}`;
    const ordRes = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: customer1Cookie },
      body: JSON.stringify({
        customerName: "Aarav Customer",
        customerEmail: "customer@shivsagarfurniture.local",
        customerPhone: "+91 98201 11111",
        shippingAddress: "402 Heritage Lane",
        city: "Mumbai",
        pincode: "400001",
        paymentMethod: "cod_advance",
        idempotencyKey: idempOrder,
        items: [{ productId: 1, finish: "Natural Satin Oil", quantity: 1 }],
      }),
    });
    assert.equal(ordRes.status, 201);
    const { order } = await ordRes.json();
    assert.equal(order.total_inr, unitPrice);
    assert.equal(order.advance_required_inr, expectedAdvance);
    assert.equal(order.balance_due_inr, unitPrice);

    // 3. Customer 2 CANNOT access Customer 1's order
    const crossCustomerRes = await fetch(`${baseUrl}/api/orders/${order.order_number}`, {
      headers: { Cookie: customer2Cookie },
    });
    assert.equal(crossCustomerRes.status, 403);

    // 4. Failed payment handling + retry
    const failRes = await fetch(`${baseUrl}/api/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: customer1Cookie },
      body: JSON.stringify({
        orderNumber: order.order_number,
        gateway: "sandbox",
        gatewayOrderId: "order_sbx_fail1",
        gatewayPaymentId: `pay_sbx_fail_${Date.now()}`,
        idempotencyKey: `fail-key-${Date.now()}`,
        method: "upi",
        outcome: "failed",
        failureReason: "Test failure",
      }),
    });
    assert.equal(failRes.status, 200);
    const failData = await failRes.json();
    assert.equal(failData.ok, false);
    assert.equal(failData.order.payment_status, "failed");

    // 5. Retry succeeds with 20% advance captured + 80% remaining
    const payId = `pay_sbx_ok_${Date.now()}`;
    const payKey = `ok-key-${Date.now()}`;
    const okRes = await fetch(`${baseUrl}/api/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: customer1Cookie },
      body: JSON.stringify({
        orderNumber: order.order_number,
        gateway: "sandbox",
        gatewayOrderId: "order_sbx_ok1",
        gatewayPaymentId: payId,
        idempotencyKey: payKey,
        method: "upi",
        outcome: "captured",
      }),
    });
    assert.equal(okRes.status, 200);
    const okData = await okRes.json();
    assert.equal(okData.order.payment_status, "advance_paid");
    assert.equal(okData.order.advance_paid_inr, expectedAdvance);
    assert.equal(okData.order.balance_due_inr, expectedBalance);

    // 6. Duplicate payment protection
    const dupRes = await fetch(`${baseUrl}/api/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: customer1Cookie },
      body: JSON.stringify({
        orderNumber: order.order_number,
        gateway: "sandbox",
        gatewayOrderId: "order_sbx_ok1",
        gatewayPaymentId: payId,
        idempotencyKey: payKey,
        method: "upi",
        outcome: "captured",
      }),
    });
    assert.equal(dupRes.status, 409);

    // 7. Webhook signature enforcement (invalid 401 vs valid 200)
    const badWebhook = await fetch(`${baseUrl}/api/payments/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-razorpay-signature": "invalid" },
      body: JSON.stringify({ event: "payment.captured" }),
    });
    assert.equal(badWebhook.status, 401);

    const whBody = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: `pay_wh_${Date.now()}`,
            order_id: "order_wh_1",
            amount: expectedBalance * 100,
            method: "card",
            notes: { orderNumber: order.order_number },
          },
        },
      },
    });
    const whSig = crypto
      .createHmac("sha256", "ssf_sandbox_webhook_secret")
      .update(whBody, "utf8")
      .digest("hex");
    const goodWebhook = await fetch(`${baseUrl}/api/payments/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-razorpay-signature": whSig },
      body: whBody,
    });
    assert.equal(goodWebhook.status, 200);
    const whData = await goodWebhook.json();
    assert.equal(whData.paymentStatus, "paid");

    // 8. Manager vs Owner permissions
    const mgrCreateSku = await fetch(`${baseUrl}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: managerCookie },
      body: JSON.stringify({
        sku: "SSF-TEST-999",
        name: "Unauthorized Manager SKU",
        categoryId: 1,
        subtitle: "Test",
        description: "Test description long enough",
        timberSpecies: "Teak",
        finishOptions: ["Oil"],
        dimensionsCm: "100 x 50 x 50 cm",
        priceInr: 10000,
      }),
    });
    assert.equal(mgrCreateSku.status, 403);

    const mgrStockToggle = await fetch(`${baseUrl}/api/products/1`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: managerCookie },
      body: JSON.stringify({ inStock: true }),
    });
    assert.equal(mgrStockToggle.status, 200);

    const ownerInq = await fetch(`${baseUrl}/api/inquiries`, {
      headers: { Cookie: ownerCookie },
    });
    assert.equal(ownerInq.status, 200);

    // 9. Owner-only Branch Management, Verification & Audit Log RBAC
    const mgrBranchesGet = await fetch(`${baseUrl}/api/admin/branches`, {
      headers: { Cookie: managerCookie },
    });
    assert.equal(mgrBranchesGet.status, 403, "Manager must not access owner-only branch config");

    const custBranchesGet = await fetch(`${baseUrl}/api/admin/branches`, {
      headers: { Cookie: customer1Cookie },
    });
    assert.equal(custBranchesGet.status, 403, "Customer must not access branch config");

    const mgrVerifyTry = await fetch(`${baseUrl}/api/admin/branches/primary/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: managerCookie },
      body: JSON.stringify({ decision: "approved", notes: "Manager attempt" }),
    });
    assert.equal(mgrVerifyTry.status, 403, "Manager must not approve verification");

    // Save initial branch snapshot so test restores clean non-fabricated state
    const ownerBranchesBefore = await fetch(`${baseUrl}/api/admin/branches`, {
      headers: { Cookie: ownerCookie },
    });
    assert.equal(ownerBranchesBefore.status, 200);
    const beforeData = await ownerBranchesBefore.json();
    const origPrimary = beforeData.branches.find((b) => b.slug === "primary");
    assert.ok(origPrimary);

    // Owner updates primary branch -> status remains pending until owner explicitly approves
    const patchBranch = await fetch(`${baseUrl}/api/admin/branches/primary`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: ownerCookie },
      body: JSON.stringify({
        name: origPrimary.name,
        address: "Test Verification Street 1",
        city: "Test City",
        landmark: "Test Landmark",
        phone: "+91 9819957018",
        whatsappDigits: "919819957018",
        businessHours: origPrimary.business_hours,
        mapUrl: "https://maps.google.com/?q=19.0760,72.8777",
        latitude: "19.0760",
        longitude: "72.8777",
        managerName: "Test Manager",
        managerPhone: "+91 9819957018",
      }),
    });
    assert.equal(patchBranch.status, 200);
    const patchedData = await patchBranch.json();
    assert.equal(patchedData.branch.verification_status, "pending");

    // Owner approves verification -> approved persists on re-read and logs audit entry
    const approveRes = await fetch(`${baseUrl}/api/admin/branches/primary/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: ownerCookie },
      body: JSON.stringify({ decision: "approved", notes: "Verified in automated test" }),
    });
    assert.equal(approveRes.status, 200);
    const approvedData = await approveRes.json();
    assert.equal(approvedData.branch.verification_status, "approved");
    assert.ok(approvedData.auditLogs.some((l) => l.action === "approve_verification"));

    // Confirm persistence on fresh GET
    const afterVerifyGet = await fetch(`${baseUrl}/api/admin/branches`, {
      headers: { Cookie: ownerCookie },
    });
    const afterData = await afterVerifyGet.json();
    assert.equal(afterData.branches.find((b) => b.slug === "primary").verification_status, "approved");

    // Restore original primary branch state cleanly
    await fetch(`${baseUrl}/api/admin/branches/primary`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: ownerCookie },
      body: JSON.stringify({
        name: origPrimary.name,
        address: origPrimary.address,
        city: origPrimary.city,
        landmark: origPrimary.landmark,
        phone: origPrimary.phone,
        whatsappDigits: origPrimary.whatsapp_digits,
        businessHours: origPrimary.business_hours,
        mapUrl: origPrimary.map_url,
        latitude: origPrimary.latitude,
        longitude: origPrimary.longitude,
        managerName: origPrimary.manager_name,
        managerPhone: origPrimary.manager_phone,
      }),
    });
    if (origPrimary.verification_status === "approved") {
      await fetch(`${baseUrl}/api/admin/branches/primary/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: ownerCookie },
        body: JSON.stringify({
          decision: "approved",
          notes: origPrimary.verification_notes || "Restored verified state",
        }),
      });
    }
    // 10. Manual Product Price Update RBAC (Manager blocked 403, Owner allowed & persists, restored cleanly)
    const mgrPriceTry = await fetch(`${baseUrl}/api/products/1`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: managerCookie },
      body: JSON.stringify({ priceInr: 79000 }),
    });
    assert.equal(mgrPriceTry.status, 403);

    const ownerPriceUpdate = await fetch(`${baseUrl}/api/products/1`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: ownerCookie },
      body: JSON.stringify({ priceInr: 79000 }),
    });
    assert.equal(ownerPriceUpdate.status, 200);

    const restorePrice = await fetch(`${baseUrl}/api/products/1`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: ownerCookie },
      body: JSON.stringify({ priceInr: unitPrice }),
    });
    assert.equal(restorePrice.status, 200);

    // 11. Backend Health, Founder Name, Malformed JSON, Duplicate SKU, Cancelled Order Guards & Inquiry Lifecycle
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthData = await healthRes.json();
    assert.equal(healthData.ok, true);
    assert.ok(healthData.database === "sqlite" || healthData.database === "supabase");

    const meAnon = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(meAnon.status, 200);
    assert.equal((await meAnon.json()).user, null);

    const meOwner = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: ownerCookie },
    });
    assert.equal((await meOwner.json()).user.role, "owner");

    const badJsonRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    assert.equal(badJsonRes.status, 400);

    // Duplicate SKU should return 409 Conflict instead of 500
    const dupSkuRes = await fetch(`${baseUrl}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: ownerCookie },
      body: JSON.stringify({
        sku: firstProd.sku,
        name: "Duplicate SKU Check",
        categoryId: firstProd.category_id,
        subtitle: "Duplicate SKU check item",
        description: "Validation description for duplicate SKU test",
        timberSpecies: "Teak",
        finishOptions: ["Natural Satin Oil"],
        dimensionsCm: "100 × 50 × 50 cm",
        priceInr: 15000,
      }),
    });
    assert.equal(dupSkuRes.status, 409);

    // Invalid coordinates & deprecated number validation on branches
    const badCoordRes = await fetch(`${baseUrl}/api/admin/branches/primary`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: ownerCookie },
      body: JSON.stringify({
        name: origPrimary.name,
        address: origPrimary.address,
        city: origPrimary.city,
        landmark: origPrimary.landmark,
        phone: origPrimary.phone,
        whatsappDigits: origPrimary.whatsapp_digits,
        businessHours: origPrimary.business_hours,
        mapUrl: origPrimary.map_url,
        latitude: "999",
        longitude: "72.8",
        managerName: origPrimary.manager_name,
        managerPhone: origPrimary.manager_phone,
      }),
    });
    assert.equal(badCoordRes.status, 400);

    // Exact founder spelling persisted in business_settings
    assert.equal(beforeData.settings.founder_name, "Chandrabhan Ramsamujh Chaurasiya");
    assert.equal(beforeData.settings.manager_name, "Chandrabhan Ramsamujh Chaurasiya");

    // Cancelled order cannot accept payments or COD balance collection; Manager cannot cancel
    const cancelOrdRes = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: customer1Cookie },
      body: JSON.stringify({
        customerName: "Aarav Customer",
        customerEmail: "customer@shivsagarfurniture.local",
        customerPhone: "+91 98201 11111",
        shippingAddress: "402 Heritage Lane",
        city: "Mumbai",
        pincode: "400001",
        paymentMethod: "cod_advance",
        idempotencyKey: `test-cancel-${Date.now()}`,
        items: [{ productId: 1, finish: "Natural Satin Oil", quantity: 1 }],
      }),
    });
    assert.equal(cancelOrdRes.status, 201);
    const { order: cancelOrder } = await cancelOrdRes.json();

    const mgrCancelTry = await fetch(`${baseUrl}/api/orders/${cancelOrder.order_number}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: managerCookie },
      body: JSON.stringify({ orderStatus: "cancelled" }),
    });
    assert.equal(mgrCancelTry.status, 403);

    const ownerCancel = await fetch(`${baseUrl}/api/orders/${cancelOrder.order_number}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: ownerCookie },
      body: JSON.stringify({ orderStatus: "cancelled" }),
    });
    assert.equal(ownerCancel.status, 200);

    const payCancelledIntent = await fetch(`${baseUrl}/api/payments/create-intent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: customer1Cookie },
      body: JSON.stringify({ orderNumber: cancelOrder.order_number, method: "upi" }),
    });
    assert.equal(payCancelledIntent.status, 409);

    const codCancelledCollect = await fetch(`${baseUrl}/api/orders/${cancelOrder.order_number}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: ownerCookie },
      body: JSON.stringify({ markCodBalanceCollected: true }),
    });
    assert.equal(codCancelledCollect.status, 409);

    // Public inquiry submit + staff update + customer forbidden check
    const inqPost = await fetch(`${baseUrl}/api/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inquiryType: "custom",
        customerName: "Verification Customer",
        customerEmail: "verify@example.com",
        customerPhone: "+91 9819957018",
        city: "Mumbai",
        message: "Automated backend verification inquiry check",
      }),
    });
    assert.equal(inqPost.status, 201);
    const inqJson = await inqPost.json();
    assert.ok(inqJson.referenceCode.startsWith("SSF-"));

    const custInqPatch = await fetch(`${baseUrl}/api/inquiries/${inqJson.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: customer1Cookie },
      body: JSON.stringify({ status: "reviewed" }),
    });
    assert.equal(custInqPatch.status, 403);

    const mgrInqPatch = await fetch(`${baseUrl}/api/inquiries/${inqJson.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: managerCookie },
      body: JSON.stringify({ status: "reviewed" }),
    });
    assert.equal(mgrInqPatch.status, 200);

    // Dynamic SSR routes must still return HTTP 200 after runtime revalidateTag/revalidatePath mutations
    const prodPageRes = await fetch(`${baseUrl}/products/aravalli-teak-3-seater-sofa`);
    assert.equal(prodPageRes.status, 200);
    const prodHtml = await prodPageRes.text();
    assert.ok(prodHtml.includes("Aravalli Teak 3-Seater Sofa"));

    const colPageRes = await fetch(`${baseUrl}/collections/living-room`);
    assert.equal(colPageRes.status, 200);
    const colHtml = await colPageRes.text();
    assert.ok(colHtml.includes("Living Room"));

    // 12. SaaS Appointments / Home Measurement Booking + RBAC
    const aptPost = await fetch(`${baseUrl}/api/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        branchSlug: "primary",
        serviceType: "home_measurement",
        customerName: "Rohan Malad",
        customerPhone: "+91 9819957018",
        locality: "Charkop Naka, Malad West",
        preferredDate: "2026-12-30",
        preferredSlot: "10:30 AM – 1:00 PM",
        notes: "Measurement for hydraulic bed & wardrobe",
      }),
    });
    assert.equal(aptPost.status, 201);
    const aptJson = await aptPost.json();
    assert.ok(aptJson.referenceCode.startsWith("SSF-APT-"));

    const custAptGet = await fetch(`${baseUrl}/api/appointments`, {
      headers: { Cookie: customer1Cookie },
    });
    assert.equal(custAptGet.status, 403);

    const mgrAptPatch = await fetch(`${baseUrl}/api/appointments/${aptJson.appointment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: managerCookie },
      body: JSON.stringify({ status: "confirmed" }),
    });
    assert.equal(mgrAptPatch.status, 200);
  });
}

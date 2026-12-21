// Facelab (IRONTECH / BeautyTune) Qonversion unlock v2
// Preserve server-returned structures; flip everything to active instead of replacing.
let body = $response.body;
try {
  const obj = JSON.parse(body);
  const data = obj.data || obj;
  const times = Math.floor(Date.now() / 1000);
  const expire = 4092599349; // 2099-09-09

  const products = Array.isArray(data.products) ? data.products : [];
  const firstProduct = products[0] || { id: "premium", type: 0, store_id: "premium", duration: 99999 };
  if (products.length === 0) data.products = [firstProduct];
  const pid = firstProduct.id || firstProduct.store_id || "premium";

  // Own every product the server listed
  data.user_products = data.products.slice();

  const tx = {
    ownership_type: "owner",
    transaction_id: "490001838737385",
    environment: "production",
    transaction_timestamp: times,
    expiration_timestamp: expire,
    original_transaction_id: "490001314520000",
    type: "trial_started",
    purchase_timestamp: times,
    quantity: 1
  };

  if (Array.isArray(data.permissions) && data.permissions.length > 0) {
    data.permissions = data.permissions.map(p => Object.assign({}, p, {
      active: 1,
      started_timestamp: p.started_timestamp || times,
      grant_type: p.grant_type || "purchase",
      associated_product: p.associated_product || pid,
      source: p.source || "appstore",
      store_transactions: [tx]
    }));
  } else {
    data.permissions = ["premium", "pro", "plus", "Premium", "all_access"].map(id => ({
      id,
      trial_start_timestamp: times,
      active: 1,
      started_timestamp: times,
      grant_type: "purchase",
      associated_product: pid,
      source: "appstore",
      renews_count: 0,
      store_transactions: [tx]
    }));
  }

  if (data.entitlements && typeof data.entitlements === "object") {
    for (const k in data.entitlements) {
      const e = data.entitlements[k] || {};
      data.entitlements[k] = Object.assign({}, e, {
        active: true,
        is_active: true,
        product_id: e.product_id || pid,
        expires_date: "2099-09-09T00:00:00Z",
        expiration_timestamp: expire
      });
    }
  }

  body = JSON.stringify(obj);
} catch (e) {}
$done({ body });

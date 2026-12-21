// Facelab (IRONTECH) Qonversion unlock — generic injection using ids from the response itself
let body = $response.body;
try {
  const obj = JSON.parse(body);
  const data = obj.data || obj;
  const times = Math.floor(Date.now() / 1000);
  const expire = 4092599349; // 2099-09-09

  let product = null;
  if (Array.isArray(data.products) && data.products.length > 0) {
    product = data.products[0];
  }
  if (!product) {
    product = { id: "premium", type: 0, store_id: "premium", duration: 99999 };
    data.products = [product];
  }
  const pid = product.id || product.store_id || "premium";

  data.user_products = [product];

  let permId = "premium";
  if (Array.isArray(data.permissions) && data.permissions.length > 0 && data.permissions[0].id) {
    permId = data.permissions[0].id;
  }
  data.permissions = [{
    id: permId,
    trial_start_timestamp: times,
    active: 1,
    started_timestamp: times,
    grant_type: "purchase",
    associated_product: pid,
    source: "appstore",
    renews_count: 0,
    store_transactions: [{
      ownership_type: "owner",
      transaction_id: "490001838737385",
      environment: "production",
      transaction_timestamp: times,
      expiration_timestamp: expire,
      original_transaction_id: "490001314520000",
      type: "trial_started",
      purchase_timestamp: times,
      quantity: 1
    }]
  }];

  if (data.entitlements && typeof data.entitlements === "object") {
    for (const k in data.entitlements) {
      data.entitlements[k] = Object.assign({}, data.entitlements[k], {
        active: true,
        product_id: pid,
        expires_date: "2099-09-09T00:00:00Z"
      });
    }
  }

  body = JSON.stringify(obj);
} catch (e) {}
$done({ body });

export async function createLabel(shipment, fetchImpl = fetch) {
  const res = await fetchImpl("https://carrier.example/labels", { method: "POST", body: JSON.stringify(shipment) });
  if (!res.ok) throw Object.assign(new Error(`carrier ${res.status}`), { status: res.status });
  return res.json();
}

export async function track(code, fetchImpl = fetch) {
  const res = await fetchImpl(`https://carrier.example/track/${code}`);
  if (!res.ok) throw Object.assign(new Error(`carrier ${res.status}`), { status: res.status });
  return res.json();
}

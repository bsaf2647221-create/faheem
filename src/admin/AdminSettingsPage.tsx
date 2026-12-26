import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { calculatePricingBreakdown, formatPKR } from '../services/pricing';
import type { BusinessSettings } from '../types';

export function AdminSettingsPage() {
  useDocumentTitle('Business Settings');
  const { settings, categories, updateSettings, showToast } = useStore();
  const [form, setForm] = useState<BusinessSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.discountPercentage < 0 || form.discountPercentage > 100) {
      showToast('Discount percentage must be between 0 and 100.', 'error');
      return;
    }
    if (form.discountThreshold < 0 || form.minimumOrderAmount < 0 || form.deliveryCharge < 0) {
      showToast('Pricing thresholds and delivery charges cannot be negative.', 'error');
      return;
    }

    setSaving(true);
    try {
      await updateSettings(form);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save settings.', 'error');
    } finally {
      setSaving(false);
    }
  }

  // Live Business Rules verification cases requested by Creamy Studio spec
  const testAmounts = [249, 250, 5000, 5001];

  const inputClass =
    'mt-1 w-full rounded-xl border border-[#EBD8C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#54352F] focus:border-[#54352F] focus:bg-white focus:outline-none';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#54352F]">Business Settings</h1>
        <p className="mt-1 text-sm text-[#7C5B54]">
          Configure shop details, delivery charges, minimum order rules, discount threshold, and optional category pricing.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Business Information */}
        <section className="rounded-2xl border border-[#EBD8C3]/80 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-[#54352F]">Business Information</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#54352F]">Business Name</label>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#54352F]">Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#54352F]">Contact Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#54352F]">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#54352F]">Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#54352F]">Opening Hours</label>
              <input
                type="text"
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Pricing & Order Rules */}
        <section className="rounded-2xl border border-[#EBD8C3]/80 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-[#54352F]">Discount &amp; Delivery Rules</h2>
          <p className="mt-1 text-xs text-[#7C5B54]">
            Discount applies strictly when order subtotal is greater than the threshold.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-[#54352F]">Discount (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={form.discountPercentage}
                onChange={(e) => setForm({ ...form, discountPercentage: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#54352F]">Discount Threshold (PKR)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.discountThreshold}
                onChange={(e) => setForm({ ...form, discountThreshold: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#54352F]">Minimum Order (PKR)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.minimumOrderAmount}
                onChange={(e) => setForm({ ...form, minimumOrderAmount: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#54352F]">Delivery Charge (PKR)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.deliveryCharge}
                onChange={(e) => setForm({ ...form, deliveryCharge: Number(e.target.value) })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-6 border-t border-[#EBD8C3]/80 pt-5">
            <h3 className="text-sm font-semibold text-[#54352F]">Optional Default Category Prices</h3>
            <p className="mt-0.5 text-xs text-[#7C5B54]">
              Leave blank to keep each flavour&apos;s own base price. Configure only if you want a global default per category.
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {categories.map((cat) => (
                <div key={cat.id}>
                  <label className="block text-xs font-medium text-[#54352F]">{cat.name} (PKR)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.categoryDefaultPrices?.[cat.slug] ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value.trim();
                      setForm({
                        ...form,
                        categoryDefaultPrices: {
                          ...form.categoryDefaultPrices,
                          [cat.slug]: raw && Number(raw) > 0 ? Number(raw) : null,
                        },
                      });
                    }}
                    placeholder="Use product base price"
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-11 items-center rounded-full bg-[#54352F] px-7 py-2.5 text-sm font-semibold text-white hover:bg-[#3F2622] disabled:opacity-50"
          >
            {saving ? 'Saving Settings…' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Live Business Rules Check */}
      <section className="rounded-2xl border border-[#EBD8C3]/80 bg-white p-6">
        <h2 className="font-display text-xl font-semibold text-[#54352F]">Rule Verification Table</h2>
        <p className="mt-1 text-xs text-[#7C5B54]">
          Live preview of how your current rules evaluate boundary subtotals.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EBD8C3]/70 bg-[#FAF7F2] text-xs font-medium text-[#7C5B54]">
              <tr>
                <th className="px-4 py-2.5">Test Subtotal</th>
                <th className="px-4 py-2.5">Delivery Eligible</th>
                <th className="px-4 py-2.5 text-right">Discount</th>
                <th className="px-4 py-2.5 text-right">Delivery</th>
                <th className="px-4 py-2.5 text-right">Final Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBD8C3]/60 font-mono text-xs tabular-nums">
              {testAmounts.map((amount) => {
                const res = calculatePricingBreakdown(amount, form);
                return (
                  <tr key={amount}>
                    <td className="px-4 py-2.5 font-semibold text-[#54352F]">{formatPKR(amount)}</td>
                    <td className={`px-4 py-2.5 font-sans font-medium ${res.isEligibleForDelivery ? 'text-[#0F766E]' : 'text-[#DC2626]'}`}>
                      {res.isEligibleForDelivery ? 'Eligible' : 'Not eligible'}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[#54352F]">
                      {res.discountAmount > 0 ? `− ${formatPKR(res.discountAmount)}` : 'No discount'}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[#7C5B54]">{formatPKR(res.deliveryCharge)}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-[#54352F]">
                      {formatPKR(res.finalAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

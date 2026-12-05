"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apiRequest, type ApiRequestError } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import type { LocationItem } from "@/types";

export default function AdminLocationsPage() {
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [name, setName] = useState("");
  const [areaLocality, setAreaLocality] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const res = await apiRequest<{ data: LocationItem[] }>("/admin/locations");
    setLocations(res.data);
  };

  useEffect(() => {
    let active = true;
    apiRequest<{ data: LocationItem[] }>("/admin/locations")
      .then((res) => {
        if (active) setLocations(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest("/admin/locations", {
        method: "POST",
        body: JSON.stringify({
          name,
          area_locality: areaLocality || null,
          city,
          district: district || null,
          state: "Maharashtra",
          pin_code: pinCode || null,
        }),
      });
      setName("");
      setAreaLocality("");
      setCity("");
      setDistrict("");
      setPinCode("");
      await load();
    } catch (err) {
      setError((err as ApiRequestError).message || "Failed to add location.");
    }
  };

  const handleDelete = async (id: number) => {
    await apiRequest(`/admin/locations/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <AdminShell title="Location Manager">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-4 bg-white rounded-lg border border-border-subtle p-5 space-y-3.5"
        >
          <h2 className="font-serif text-lg font-bold text-navy-primary">Add Location</h2>
          {error && <div className="p-2.5 rounded bg-red-50 text-xs text-red-700">{error}</div>}
          <div>
            <label className="block text-xs font-semibold mb-1">Display Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Wakad, Pune"
              className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Area / Locality</label>
            <input
              type="text"
              value={areaLocality}
              onChange={(e) => setAreaLocality(e.target.value)}
              className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">City *</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold mb-1">District</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">PIN Code</label>
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className="w-full h-9 rounded border border-border-subtle px-3 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full h-10 rounded bg-navy-primary hover:bg-navy-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-luxury-gold" />
            <span>Add Location</span>
          </button>
        </form>

        <div className="lg:col-span-8 bg-white rounded-lg border border-border-subtle overflow-hidden">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-surface-grey border-b border-border-subtle text-navy-primary">
              <tr>
                <th className="p-3.5">Location</th>
                <th className="p-3.5">City / District</th>
                <th className="p-3.5">PIN</th>
                <th className="p-3.5">Properties</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {locations.map((loc) => (
                <tr key={loc.id}>
                  <td className="p-3.5 font-semibold text-navy-primary">{loc.name}</td>
                  <td className="p-3.5 text-xs">
                    {loc.city} {loc.district ? `(${loc.district})` : ""}
                  </td>
                  <td className="p-3.5 text-xs">{loc.pin_code || "—"}</td>
                  <td className="p-3.5 text-xs font-semibold">{loc.properties_count ?? 0}</td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => void handleDelete(loc.id)}
                      className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}

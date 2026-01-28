"use client";

import { useState } from "react";
import { SmartBookingInput } from "@/components/snowclear/SmartBookingInput";

export default function BookingPage() {
  const [formData, setFormData] = useState({
    service: "",
    date: "",
    time: "",
    snowDepth: "",
    urgent: false,
  });

  // AI fills the form
  const handleAIParsed = (data: any) => {
    setFormData((prev) => ({
      ...prev,
      service: data.service || prev.service,
      date: data.date || prev.date,
      time: data.time || prev.time,
      snowDepth: data.snowDepth?.toString() || prev.snowDepth,
      urgent: data.urgent ?? prev.urgent,
    }));
  };

  return (
    <div className="max-w-xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Book Snow Removal</h1>

      {/* AI Input - Add this one component */}
      <SmartBookingInput onParsed={handleAIParsed} />

      {/* Existing form fields below */}
      <div className="space-y-4 pt-4 border-t">
        <div>
          <label className="block text-sm font-medium mb-1">Service Type</label>
          <select
            value={formData.service}
            onChange={(e) => setFormData({ ...formData, service: e.target.value })}
            className="w-full p-2 border rounded"
          >
            <option value="">Select service...</option>
            <option value="driveway">Driveway</option>
            <option value="sidewalk">Sidewalk</option>
            <option value="full_property">Full Property</option>
            <option value="parking_lot">Parking Lot</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Preferred Time</label>
          <input
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Snow Depth (inches)</label>
          <input
            type="number"
            value={formData.snowDepth}
            onChange={(e) => setFormData({ ...formData, snowDepth: e.target.value })}
            className="w-full p-2 border rounded"
            placeholder="Estimated depth"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="urgent"
            checked={formData.urgent}
            onChange={(e) => setFormData({ ...formData, urgent: e.target.checked })}
          />
          <label htmlFor="urgent" className="text-sm">Emergency service needed</label>
        </div>

        <button className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
          Find Providers
        </button>
      </div>
    </div>
  );
}


"use client";

import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";

interface BookingData {
  service?: string;
  date?: string;
  time?: string;
  snowDepth?: number;
  urgent?: boolean;
}

interface Props {
  onParsed: (data: BookingData) => void;
}

export function SmartBookingInput({ onParsed }: Props) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    setLoading(true);

    try {
      const res = await fetch("/api/snowclear/ai/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      const data = await res.json();
      if (!data.error) {
        onParsed(data);
        setInput("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2 p-3 border rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <Sparkles className="w-5 h-5 text-blue-500 flex-shrink-0" />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder='Try: "Clear my driveway tomorrow morning"'
          className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400"
          disabled={loading}
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !input.trim()}
          className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Go"}
        </button>
      </div>
      <p className="text-xs text-gray-500 mt-1 ml-1">
        Describe what you need in plain English
      </p>
    </div>
  );
}


import React, { useState } from "react";
import { X } from "lucide-react";

const CATEGORIES = ["All", "Devices", "Consumables", "Spare Parts", "Furniture", "Lab Equipment"];

export default function PostForm({ onCancel, onSubmit }) {
  const [form, setForm] = useState({
    title: "",
    category: "Devices",
    condition: "Used — Good",
    price: "",
    location: "",
    description: "",
  });

  const update = (field) => (e) => {
    setForm((current) => ({ ...current, [field]: e.target.value }));
  };

  const canSubmit = form.title.trim() && form.price && form.location.trim();

  const labelClass = "mb-1.5 block text-[13px] font-medium text-[#33465C]";

  const inputClass =
    "box-border w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm text-brand-900 outline-none transition focus:border-brand-500";

  return (
    <div className="mx-auto max-w-[560px] px-6 pb-16 pt-8">
      <div className="mb-7 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-brand-900">
          Add inventory item
        </h2>

        <button
          onClick={onCancel}
          aria-label="Cancel"
          className="border-0 bg-transparent p-1"
        >
          <X size={20} color="#5B6B7F" />
        </button>
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <label className={labelClass}>Item name</label>
          <input
            className={inputClass}
            value={form.title}
            onChange={update("title")}
            placeholder="e.g. Digital thermometer, forehead type"
          />
        </div>

        <div className="flex flex-col gap-3.5 sm:flex-row">
          <div className="flex-1">
            <label className={labelClass}>Category</label>
            <select
              className={inputClass}
              value={form.category}
              onChange={update("category")}
            >
              {CATEGORIES.filter((c) => c !== "All").map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label className={labelClass}>Condition</label>
            <select
              className={inputClass}
              value={form.condition}
              onChange={update("condition")}
            >
              <option>New, sealed</option>
              <option>Used — Like new</option>
              <option>Used — Good</option>
              <option>Used — Fair</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-3.5 sm:flex-row">
          <div className="flex-1">
            <label className={labelClass}>Price (KSh)</label>
            <input
              className={inputClass}
              value={form.price}
              onChange={update("price")}
              placeholder="0"
              inputMode="numeric"
            />
          </div>

          <div className="flex-1">
            <label className={labelClass}>Ships from</label>
            <input
              className={inputClass}
              value={form.location}
              onChange={update("location")}
              placeholder="e.g. Nairobi"
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Description</label>
          <textarea
            className={`${inputClass} min-h-[100px] resize-y`}
            value={form.description}
            onChange={update("description")}
            placeholder="Condition details, specs, anything a buyer should know."
          />
        </div>

        <button
          disabled={!canSubmit}
          onClick={() => onSubmit(form)}
          className={`mt-1 rounded-xl px-5 py-[13px] text-[15px] font-semibold text-white ${
            canSubmit
              ? "bg-brand-700 hover:bg-brand-800"
              : "cursor-not-allowed bg-[#B7C4CC]"
          }`}
        >
          Publish to shop
        </button>
      </div>
    </div>
  );
}
import React, { useState } from "react";
import { X, ImagePlus } from "lucide-react";

const CATEGORIES = ["All", "Devices", "Consumables", "Spare Parts", "Furniture", "Lab Equipment"];

export default function PostForm({ onCancel, onSubmit }) {
  const [form, setForm] = useState({
    title: "",
    category: "Devices",
    condition: "Used — Good",
    price: "",
    location: "",
    description: "",
    image: null,
  });

  const update = (field) => (e) => {
    setForm((current) => ({ ...current, [field]: e.target.value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => ({ ...current, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setForm((current) => ({ ...current, image: null }));
  };

  const canSubmit = form.title.trim() && form.price && form.location.trim();

  const labelClass = "mb-1.5 block text-[13px] font-medium text-[#3D4E49]";

  const inputClass =
    "box-border w-full rounded-md border border-[#C9D8DE] bg-white px-3.5 py-3 text-sm text-[#10223B] outline-none transition focus:border-[#1D4E89]";

  return (
    <div className="mx-auto max-w-[560px] px-6 pb-16 pt-8">
      <div className="mb-7 flex items-center justify-between">
        <h2 className="font-serif text-2xl font-semibold text-[#10223B]">
          Add inventory item
        </h2>

        <button
          onClick={onCancel}
          aria-label="Cancel"
          className="border-0 bg-transparent p-1"
        >
          <X size={20} color="#5A6B7A" />
        </button>
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <label className={labelClass}>Photo</label>

          {form.image ? (
            <div className="relative w-full overflow-hidden rounded-md border border-[#C9D8DE]">
              <img
                src={form.image}
                alt="Item preview"
                className="h-[180px] w-full object-cover"
              />
              <button
                onClick={removeImage}
                aria-label="Remove photo"
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-sm"
              >
                <X size={15} color="#10223B" />
              </button>
            </div>
          ) : (
            <label className="flex h-[120px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-[#C9D8DE] bg-white text-[#5A6B7A] transition hover:border-[#1D4E89] hover:text-[#1D4E89]">
              <ImagePlus size={22} />
              <span className="text-sm">Click to upload a photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}
        </div>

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
            <label className={labelClass}>Price (USD)</label>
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
          className={`mt-1 rounded-md px-5 py-[13px] text-[15px] font-semibold text-white ${
            canSubmit
              ? "bg-[#1D4E89] hover:bg-[#173F70]"
              : "cursor-not-allowed bg-[#B7C4CC]"
          }`}
        >
          Publish to shop
        </button>
      </div>
    </div>
  );
}
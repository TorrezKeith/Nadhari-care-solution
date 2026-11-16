import React, { useState, useEffect } from "react";
import { X, ImagePlus, Trash2 } from "lucide-react";
import Spinner from "./Spinner.jsx";

const CATEGORIES = ["All", "Devices", "Consumables", "Furniture", "Lab Equipment"];

export default function PostForm({ onCancel, onSubmit }) {
  const [form, setForm] = useState({
    title: "",
    category: "Devices",
    condition: "Used — Good",
    price: "",
    location: "",
    description: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Build/revoke a local preview URL for the chosen photo
  useEffect(() => {
    if (!imageFile) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be re-picked after removing
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file (JPG or PNG).");
      return;
    }
    setError("");
    setImageFile(file);
  };

  const handleSubmit = async () => {
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({ ...form, imageFile });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  const update = (field) => (e) => {
    setForm((current) => ({ ...current, [field]: e.target.value }));
  };

  const canSubmit =
    form.title.trim() && Number(form.price) > 0 && form.location.trim() && !submitting;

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
          <label className={labelClass}>Photo</label>
          {preview ? (
            <div className="relative overflow-hidden rounded-xl border border-line">
              <img src={preview} alt="Selected item" className="aspect-[4/3] w-full object-cover" />
              <button
                type="button"
                onClick={() => setImageFile(null)}
                disabled={submitting}
                aria-label="Remove photo"
                className="absolute right-2 top-2 flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#C0392B] shadow"
              >
                <Trash2 size={14} />
                Remove
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#BFD0E0] bg-white px-4 py-8 text-center text-sm text-muted transition hover:border-brand-500">
              <ImagePlus size={26} className="text-brand-700" />
              <span className="font-medium text-brand-900">Add a photo</span>
              <span className="text-xs">JPG or PNG. It's resized automatically.</span>
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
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
            <label className={labelClass}>Price (KSh)</label>
            <input
              className={inputClass}
              value={form.price}
              onChange={(e) =>
                setForm((c) => ({ ...c, price: e.target.value.replace(/[^\d]/g, "") }))
              }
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

        {error && <p className="text-xs text-[#C0392B]">{error}</p>}

        <button
          disabled={!canSubmit}
          onClick={handleSubmit}
          className={`mt-1 rounded-xl px-5 py-[13px] text-[15px] font-semibold text-white ${
            canSubmit
              ? "bg-brand-700 hover:bg-brand-800"
              : "cursor-not-allowed bg-[#B7C4CC]"
          }`}
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <Spinner size={15} />
              Publishing...
            </span>
          ) : (
            "Publish to shop"
          )}
        </button>
      </div>
    </div>
  );
}
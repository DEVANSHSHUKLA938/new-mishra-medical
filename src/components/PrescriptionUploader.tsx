"use client";

import React, { useEffect, useId, useState } from "react";
import { CheckCircle2, FileText, Trash2, UploadCloud } from "lucide-react";
import { validatePrescriptionFile } from "@/lib/validation";
import { PrescriptionMeta } from "@/types/pharmacy";

interface PrescriptionUploaderProps {
  value: { file: File; meta: PrescriptionMeta } | null;
  onChange: (next: { file: File; meta: PrescriptionMeta } | null) => void;
  label?: string;
}

export function PrescriptionUploader({
  value,
  onChange,
  label = "Upload Doctor's Prescription (JPG, PNG, WEBP, or PDF — max 5 MB)",
}: PrescriptionUploaderProps) {
  const inputId = useId();
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!value?.file || !value.file.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(value.file);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [value]);

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;
    setError(null);

    const check = validatePrescriptionFile(file);
    if (!check.ok) {
      setError(check.error);
      return;
    }

    const meta: PrescriptionMeta = {
      id: `RX-${Date.now().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 6)
        .toUpperCase()}`,
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
    };

    onChange({ file, meta });
  };

  return (
    <div className="space-y-2.5">
      <label
        htmlFor={inputId}
        className="block text-xs font-semibold uppercase tracking-wide text-[#52615e]"
      >
        {label}
      </label>

      {!value ? (
        <label
          htmlFor={inputId}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileSelect(e.dataTransfer.files?.[0]);
          }}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d8d1c5] bg-[#faf8f5] px-4 py-7 text-center transition-colors hover:border-[#0f5c52] hover:bg-emerald-50/40"
        >
          <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-900/10 text-[#0f5c52]">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-[#142220]">
            Tap to choose file or drop prescription here
          </p>
          <p className="mt-1 text-xs text-[#52615e]">
            Clear photo of doctor&apos;s signature, date &amp; medicine names
          </p>
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="sr-only"
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
          />
        </label>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
          <div className="flex items-center gap-3 overflow-hidden">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Prescription preview"
                className="h-14 w-14 shrink-0 rounded-xl border border-emerald-200 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-[#0f5c52] border border-emerald-200">
                <FileText className="h-6 w-6" />
              </div>
            )}
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[#142220] truncate">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0f5c52]" />
                <span className="truncate">{value.meta.fileName}</span>
              </p>
              <p className="text-xs text-[#52615e]">
                {(value.meta.sizeBytes / 1024).toFixed(1)} KB • Ready for
                pharmacist check
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChange(null)}
            className="touch-target inline-flex items-center justify-center rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs font-medium text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
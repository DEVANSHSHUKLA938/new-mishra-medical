"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  FileText,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { usePharmacy } from "@/context/PharmacyContext";
import { validatePrescriptionFile } from "@/lib/validation";

interface PrescriptionUploaderProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  required?: boolean;
  externalError?: string | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PrescriptionUploader({
  file,
  onFileChange,
  required = false,
  externalError = null,
}: PrescriptionUploaderProps) {
  const { lang, t } = usePharmacy();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const check = validatePrescriptionFile(selected);
    if (!check.valid) {
      const msg =
        lang === "hi"
          ? check.errorHi ?? check.errorEn ?? "Invalid file."
          : lang === "hinglish"
          ? check.errorHinglish ?? check.errorEn ?? "Invalid file."
          : check.errorEn ?? "Invalid file.";
      setLocalError(msg);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setLocalError(null);
    onFileChange(selected);
  };

  const handleRemove = () => {
    setLocalError(null);
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const activeError = localError || externalError;
  const isPdf = file?.type === "application/pdf";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 sm:text-base">
            {t.prescription.title}
            {required && <span className="ml-1 text-rose-700">*</span>}
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            {t.prescription.subtitle}
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,application/pdf"
        onChange={handleSelect}
        className="hidden"
        aria-label={t.prescription.chooseFile}
      />

      {!file ? (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="touch-target flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition-colors hover:border-teal-700 hover:bg-teal-50/40"
          >
            <Upload
              className="h-6 w-6 text-teal-700"
              aria-hidden="true"
            />
            <span className="mt-2 text-sm font-semibold text-teal-900">
              {t.prescription.chooseFile}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              {t.prescription.helper}
            </span>
          </button>
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-teal-200 bg-teal-50/40 p-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Prescription preview"
                  className="h-16 w-16 shrink-0 rounded-md border border-slate-200 bg-white object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-teal-700">
                  {isPdf ? (
                    <FileText className="h-7 w-7" aria-hidden="true" />
                  ) : (
                    <ImageIcon className="h-7 w-7" aria-hidden="true" />
                  )}
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {file.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {isPdf ? t.prescription.pdfPreviewLabel : "Image"} •{" "}
                  {formatBytes(file.size)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="touch-target inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.prescription.replaceFile}</span>
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="touch-target inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.prescription.removeFile}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{activeError}</span>
        </div>
      )}
    </div>
  );
}
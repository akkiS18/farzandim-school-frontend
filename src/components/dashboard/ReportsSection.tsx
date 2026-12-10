import React, { useState } from "react";
import { Download, FileSpreadsheet, Check } from "lucide-react";
import { ClassItem, UserInfo } from "./types";

interface ReportsSectionProps {
  token: string;
  API_URL: string;
  classes: ClassItem[];
  userInfo: UserInfo | null;
}

export default function ReportsSection({ token, API_URL, classes, userInfo }: ReportsSectionProps) {
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const allSelected = classes.length > 0 && selectedClassIds.length === classes.length;

  const toggleClass = (id: string) => {
    setError("");
    setSelectedClassIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAllClasses = () => {
    setError("");
    if (allSelected) {
      setSelectedClassIds([]);
    } else {
      setSelectedClassIds(classes.map((c) => c.id.toString()));
    }
  };

  const handleDownloadSocialPassport = async () => {
    if (selectedClassIds.length === 0) {
      setError("Iltimos, kamida bitta sinfni tanlang.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const schoolId = typeof window !== "undefined" ? localStorage.getItem("school_id") || "" : "";
      const queryParam = allSelected
        ? "class_ids=all"
        : selectedClassIds.length === 1
        ? `class_id=${selectedClassIds[0]}`
        : `class_ids=${selectedClassIds.join(",")}`;
      const url = `${API_URL}/api/schools/reports/social-passport?${queryParam}`;
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
      };
      if (schoolId) headers["X-School-ID"] = schoolId;

      const res = await fetch(url, { headers });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.error || "Hisobotni yuklab olishda xatolik yuz berdi");
      }

      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      if (selectedClassIds.length === 1) {
        const selectedClass = classes.find((c) => c.id.toString() === selectedClassIds[0]);
        a.download = `ijtimoiy_pasport_${selectedClass?.name || selectedClassIds[0]}.xlsx`;
      } else if (allSelected) {
        a.download = "ijtimoiy_pasport_barcha_sinflar.xlsx";
      } else {
        a.download = `ijtimoiy_pasport_${selectedClassIds.length}_sinf.xlsx`;
      }
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err: any) {
      setError(err.message || "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn font-sans max-w-5xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-none shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50">
          <div>
            <h2 className="text-xl font-black text-[#1D1E26] tracking-tight">Hisobotlar</h2>
            <p className="text-sm text-slate-500 font-medium mt-1">
              Maktab bo'yicha barcha hisobotlarni shu yerdan yuklab oling.
            </p>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Ijtimoiy Pasport Karta */}
          <div className="bg-white border border-slate-200 rounded-none p-5 flex flex-col h-full hover:border-indigo-300 hover:shadow-md transition md:col-span-2 lg:col-span-2">
            <div className="flex items-start space-x-3 mb-4">
              <div className="bg-indigo-50 p-2.5 rounded-none shrink-0 border border-indigo-100">
                <FileSpreadsheet className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-[#1D1E26]">Ijtimoiy pasport</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100">
                    16 ustunli rasmiy format
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Bir yoki bir nechta sinfni belgilang — har bir sinf bitta Excel fayl ichida alohida varaqda (sheet) yuklanadi.
                </p>
              </div>
            </div>

            <div className="mt-auto space-y-3 pt-4 border-t border-slate-100">
              {error && <p className="text-xs text-red-500 font-semibold">{error}</p>}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider font-mono">
                    Sinflarni tanlang ({selectedClassIds.length}/{classes.length}) *
                  </label>
                  <button
                    type="button"
                    onClick={toggleAllClasses}
                    disabled={classes.length === 0}
                    className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer disabled:opacity-40"
                  >
                    {allSelected ? "Barchasini bekor qilish" : "Barchasini tanlash"}
                  </button>
                </div>

                {classes.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">Sinflar topilmadi</p>
                ) : (
                  <div className="max-h-48 overflow-y-auto border border-slate-200 bg-slate-50/70 p-2.5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {classes.map((cls) => {
                      const idStr = cls.id.toString();
                      const checked = selectedClassIds.includes(idStr);
                      return (
                        <button
                          key={cls.id}
                          type="button"
                          onClick={() => toggleClass(idStr)}
                          className={`flex items-center gap-2 px-2.5 py-2 text-xs font-bold border transition text-left cursor-pointer ${
                            checked
                              ? "bg-[#1D1E26] text-[#D4F562] border-[#1D1E26]"
                              : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                          }`}
                        >
                          <span
                            className={`w-4 h-4 flex items-center justify-center border shrink-0 ${
                              checked
                                ? "bg-[#D4F562] border-[#D4F562] text-[#1D1E26]"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span className="truncate">{cls.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                onClick={handleDownloadSocialPassport}
                disabled={loading || selectedClassIds.length === 0}
                className="w-full flex items-center justify-center space-x-2 bg-[#1D1E26] text-[#D4F562] py-2.5 rounded-none font-bold hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-[#D4F562] border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>
                      {selectedClassIds.length === 0
                        ? "Yuklab olish"
                        : selectedClassIds.length === 1
                        ? "Yuklab olish (.xlsx)"
                        : allSelected
                        ? `Barcha sinflarni yuklab olish (${selectedClassIds.length} ta sheet)`
                        : `Tanlangan sinflarni yuklab olish (${selectedClassIds.length} ta sheet)`}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Keyingi hisobotlar uchun bo'sh joy */}
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-none p-5 flex flex-col h-full items-center justify-center text-center">
            <div className="bg-slate-200 p-2.5 rounded-full mb-3">
              <FileSpreadsheet className="w-6 h-6 text-slate-400" />
            </div>
            <h3 className="font-bold text-slate-500">Tez orada...</h3>
            <p className="text-xs text-slate-400 mt-1">
              Yangi hisobot turlari tez orada qo'shiladi.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

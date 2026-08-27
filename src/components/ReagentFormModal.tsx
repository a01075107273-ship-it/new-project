import React, { useState, useEffect } from 'react';
import { RawReagentRecord } from '../types';
import { X, Check } from 'lucide-react';

interface ReagentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: RawReagentRecord) => void;
  initialRecord?: RawReagentRecord | null;
  mode: 'add' | 'edit';
}

export const ReagentFormModal: React.FC<ReagentFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialRecord,
  mode,
}) => {
  const [formData, setFormData] = useState<RawReagentRecord>({
    reagent_id: '',
    reagent_name: '',
    cas_no: '',
    hazard_class: '해당없음',
    storage_temp: 'RT',
    location: '',
    init_qty: 100,
    remain_qty: 100,
    qty_unit: 'mL',
    receipt_date: '2026-08-27',
    expiry_date: '',
    emp_name: '',
    remark: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialRecord && mode === 'edit') {
      setFormData({
        ...initialRecord,
        expiry_date: initialRecord.expiry_date || '',
        remark: initialRecord.remark || '',
      });
    } else {
      setFormData({
        reagent_id: `RG-${String(Math.floor(Math.random() * 900) + 100)}`,
        reagent_name: '',
        cas_no: '',
        hazard_class: '해당없음',
        storage_temp: 'RT',
        location: 'LAB-1 A-01',
        init_qty: 500,
        remain_qty: 500,
        qty_unit: 'mL',
        receipt_date: '2026-08-27',
        expiry_date: '2028-12-31',
        emp_name: '',
        remark: '',
      });
    }
    setErrors({});
  }, [initialRecord, mode, isOpen]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.reagent_id.trim()) errs.reagent_id = '시약 ID는 필수입니다.';
    if (!formData.reagent_name.trim()) errs.reagent_name = '시약명은 필수입니다.';
    if (!formData.cas_no.trim()) errs.cas_no = 'CAS 번호는 필수입니다.';
    if (!formData.location.trim()) errs.location = '보관 위치는 필수입니다.';
    if (formData.init_qty === null || formData.init_qty <= 0) errs.init_qty = '초기량은 0보다 커야 합니다.';
    if (!formData.emp_name.trim()) errs.emp_name = '담당자명은 필수입니다.';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const recordToSave: RawReagentRecord = {
      ...formData,
      reagent_id: formData.reagent_id.trim(),
      reagent_name: formData.reagent_name, // keep exact string
      cas_no: formData.cas_no.trim(),
      location: formData.location.trim(),
      emp_name: formData.emp_name.trim(),
      expiry_date: formData.expiry_date && formData.expiry_date.trim() !== '' ? formData.expiry_date.trim() : null,
      remain_qty: formData.remain_qty !== null && formData.remain_qty !== undefined ? Number(formData.remain_qty) : null,
      init_qty: formData.init_qty !== null ? Number(formData.init_qty) : null,
      remark: formData.remark ? formData.remark.trim() : '',
    };

    onSave(recordToSave);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div
        id="reagent-form-modal"
        className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-base font-bold text-slate-900">
            {mode === 'add' ? '새 시약 품목 추가' : `시약 정보 수정 (${formData.reagent_id})`}
          </h3>
          <button
            id="close-form-modal-btn"
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          {/* Row 1: ID & Name */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                시약 ID <span className="text-rose-500">*</span>
              </label>
              <input
                id="form-input-reagent-id"
                type="text"
                value={formData.reagent_id}
                onChange={(e) => setFormData({ ...formData, reagent_id: e.target.value })}
                placeholder="RG-001"
                disabled={mode === 'edit'}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden disabled:bg-slate-100 disabled:text-slate-500 font-mono"
              />
              {errors.reagent_id && <p className="text-rose-500 text-[11px] mt-0.5">{errors.reagent_id}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-slate-700 font-bold mb-1">
                시약명 <span className="text-rose-500">*</span>
              </label>
              <input
                id="form-input-reagent-name"
                type="text"
                value={formData.reagent_name}
                onChange={(e) => setFormData({ ...formData, reagent_name: e.target.value })}
                placeholder="예: MMA-X"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-semibold"
              />
              {errors.reagent_name && <p className="text-rose-500 text-[11px] mt-0.5">{errors.reagent_name}</p>}
            </div>
          </div>

          {/* Row 2: CAS No & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                CAS No. <span className="text-rose-500">*</span>
              </label>
              <input
                id="form-input-cas-no"
                type="text"
                value={formData.cas_no}
                onChange={(e) => setFormData({ ...formData, cas_no: e.target.value })}
                placeholder="900-01-1"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-mono"
              />
              {errors.cas_no && <p className="text-rose-500 text-[11px] mt-0.5">{errors.cas_no}</p>}
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                보관 위치 <span className="text-rose-500">*</span>
              </label>
              <input
                id="form-input-location"
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="LAB-2 A-01"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
              {errors.location && <p className="text-rose-500 text-[11px] mt-0.5">{errors.location}</p>}
            </div>
          </div>

          {/* Row 3: Hazard Class & Storage Temp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">위험물 등급</label>
              <select
                id="form-select-hazard-class"
                value={formData.hazard_class}
                onChange={(e) => setFormData({ ...formData, hazard_class: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden cursor-pointer"
              >
                <option value="해당없음">해당없음</option>
                <option value="인화성">인화성</option>
                <option value="독성">독성</option>
                <option value="부식성">부식성</option>
                <option value="산화성">산화성</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">보관 온도</label>
              <select
                id="form-select-storage-temp"
                value={formData.storage_temp}
                onChange={(e) => setFormData({ ...formData, storage_temp: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden cursor-pointer"
              >
                <option value="RT">RT (상온)</option>
                <option value="4℃">4℃ (냉장)</option>
                <option value="-20℃">-20℃ (냉동)</option>
              </select>
            </div>
          </div>

          {/* Row 4: Quantities & Unit */}
          <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                초기량 <span className="text-rose-500">*</span>
              </label>
              <input
                id="form-input-init-qty"
                type="number"
                step="any"
                value={formData.init_qty ?? ''}
                onChange={(e) =>
                  setFormData({ ...formData, init_qty: e.target.value === '' ? null : Number(e.target.value) })
                }
                placeholder="500"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-mono"
              />
              {errors.init_qty && <p className="text-rose-500 text-[10px] mt-0.5">{errors.init_qty}</p>}
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">현재 잔량</label>
              <input
                id="form-input-remain-qty"
                type="number"
                step="any"
                value={formData.remain_qty ?? ''}
                onChange={(e) =>
                  setFormData({ ...formData, remain_qty: e.target.value === '' ? null : Number(e.target.value) })
                }
                placeholder="공란 가능"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">단위</label>
              <select
                id="form-select-qty-unit"
                value={formData.qty_unit}
                onChange={(e) => setFormData({ ...formData, qty_unit: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-hidden cursor-pointer"
              >
                <option value="mL">mL</option>
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="L">L</option>
              </select>
            </div>
          </div>

          {/* Row 5: Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">입고 일자</label>
              <input
                id="form-input-receipt-date"
                type="date"
                value={formData.receipt_date}
                onChange={(e) => setFormData({ ...formData, receipt_date: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">유효기간 (공란 가능)</label>
              <input
                id="form-input-expiry-date"
                type="date"
                value={formData.expiry_date || ''}
                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-mono"
              />
            </div>
          </div>

          {/* Row 6: Manager & Remark */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                담당 연구원 <span className="text-rose-500">*</span>
              </label>
              <input
                id="form-input-emp-name"
                type="text"
                value={formData.emp_name}
                onChange={(e) => setFormData({ ...formData, emp_name: e.target.value })}
                placeholder="홍길동"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
              {errors.emp_name && <p className="text-rose-500 text-[11px] mt-0.5">{errors.emp_name}</p>}
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">특이사항 (비고)</label>
              <input
                id="form-input-remark"
                type="text"
                value={formData.remark}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                placeholder="소분 용기 사용, 차광 보관 등"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Footer Action */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              id="cancel-form-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded transition-colors cursor-pointer border border-slate-200"
            >
              취소
            </button>
            <button
              id="save-form-btn"
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded shadow-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {mode === 'add' ? '시약 등록' : '변경사항 저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

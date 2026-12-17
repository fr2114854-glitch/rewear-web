import { CheckCircle2, ImagePlus, MapPin, Truck, Upload } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { ConditionGrade, SellSubmission } from '../types';
import {
  CASHBACK_PER_PIECE,
  EARLY_SUPPLIER_LIMIT,
  SELL_STATUS_FLOW,
  calculateSellCashback,
  formatRupiah,
} from '../utils/storeLogic';

interface SellToReWearViewProps {
  submissions: SellSubmission[];
  totalSubmissionCount?: number;
  isLoggedIn?: boolean;
  onGoLogin?: () => void;
  onSubmitSell: (
    payload: Omit<
      SellSubmission,
      'id' | 'status' | 'submittedAt' | 'estimatedCashback'
    >
  ) => void;
}

const CONDITIONS: ConditionGrade[] = [
  'Like New 95%',
  'Very Good 90%',
  'Good 85%',
];

export function SellToReWearView({
  submissions,
  totalSubmissionCount,
  isLoggedIn = true,
  onGoLogin,
  onSubmitSell,
}: SellToReWearViewProps) {
  const [sellerName, setSellerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [pickupArea, setPickupArea] = useState<'Surabaya' | 'Sidoarjo'>(
    'Surabaya'
  );
  const [pickupAddress, setPickupAddress] = useState('');
  const [clothingType, setClothingType] = useState('');
  const [quantity, setQuantity] = useState('3');
  const [estimatedCondition, setEstimatedCondition] =
    useState<ConditionGrade>('Like New 95%');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | undefined>();
  const [photoFileName, setPhotoFileName] = useState<string | undefined>();
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Base 10 initial suppliers + newly submitted records
  const currentSupplierCount = Math.min(
    EARLY_SUPPLIER_LIMIT,
    10 + (totalSubmissionCount ?? submissions.length)
  );
  const parsedQty = Number.parseInt(quantity, 10);
  const previewCashback = calculateSellCashback(
    Number.isNaN(parsedQty) ? 0 : parsedQty,
    currentSupplierCount
  );

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!sellerName.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }
    if (!whatsapp.trim() || whatsapp.replace(/\D/g, '').length < 9) {
      setErrorMsg('Masukkan nomor WhatsApp aktif yang valid.');
      return;
    }
    if (!pickupAddress.trim()) {
      setErrorMsg('Alamat penjemputan area Surabaya atau Sidoarjo wajib diisi.');
      return;
    }
    if (!clothingType.trim()) {
      setErrorMsg('Jelaskan jenis pakaian yang ingin dijual.');
      return;
    }
    if (Number.isNaN(parsedQty) || parsedQty < 1) {
      setErrorMsg('Jumlah pakaian minimal 1 potong.');
      return;
    }

    onSubmitSell({
      sellerName: sellerName.trim(),
      whatsapp: whatsapp.trim(),
      pickupArea,
      pickupAddress: pickupAddress.trim(),
      clothingType: clothingType.trim(),
      quantity: parsedQty,
      estimatedCondition,
      photoPreviewUrl,
      photoFileName,
    });

    setSellerName('');
    setWhatsapp('');
    setPickupAddress('');
    setClothingType('');
    setQuantity('3');
    setEstimatedCondition('Like New 95%');
    setPhotoPreviewUrl(undefined);
    setPhotoFileName(undefined);
    setSuccessMsg(
      'Pengajuan berhasil dikirim! Tim ReWear akan menghubungi WhatsApp kamu dalam 1x24 jam untuk jadwal penjemputan.'
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Header & Cashback Highlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 space-y-3">
          <p className="text-xs font-medium text-[#4A6B53]">
            Program Pemasok Komunitas · Area Surabaya & Sidoarjo
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1C241E] text-balance">
            Sell to ReWear: Ubah Isi Lemari Jadi Cuan
          </h1>
          <p className="text-sm sm:text-base text-[#4E564F] leading-relaxed max-w-2xl">
            Punya baju kuliah, jaket, atau kemeja layak pakai yang jarang
            tersentuh? Tim ReWear siap menjemput langsung, menyortir, mencuci,
            dan membelinya secara satuan maupun borongan.
          </p>
        </div>

        <div className="lg:col-span-4 bg-[#334B3B] text-[#FAF9F6] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-3">
          <div>
            <p className="text-xs text-[#CBE0D1] font-medium">
              Promo Pemasok Awal
            </p>
            <p className="font-display text-lg sm:text-xl font-bold mt-1">
              Bonus Cashback {formatRupiah(CASHBACK_PER_PIECE)}/potong untuk 30
              pemasok awal
            </p>
          </div>
          <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs">
            <span className="text-[#DDEBE1]">Kuota terisi saat ini</span>
            <span className="font-mono font-semibold tabular-nums">
              {currentSupplierCount} / {EARLY_SUPPLIER_LIMIT} pemasok
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Submission Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 bg-white border border-[#E4E0D8] rounded-xl p-5 sm:p-7 space-y-5"
        >
          <div className="border-b border-[#EFECE6] pb-4">
            <h2 className="font-display text-xl font-bold text-[#1C241E]">
              Formulir Pengajuan Jual Pakaian
            </h2>
            <p className="text-xs text-[#666F67] mt-1">
              Isi detail pakaian dan lokasi penjemputan. Estimasi nilai beli
              final dikonfirmasi setelah kurasi fisik tim.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-[#D4A59A] bg-[#FDF3F1] px-4 py-3 text-sm text-[#8E2E1D]"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="rounded-lg border border-[#B9D1C0] bg-[#EEF5F0] px-4 py-3 text-sm text-[#2A4A34] flex items-start gap-2.5"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="sell-name"
                className="block text-xs font-semibold text-[#1C241E]"
              >
                Nama Lengkap *
              </label>
              <input
                id="sell-name"
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="Contoh: Rina Oktavia (Mahasiswi UNAIR)"
                className="w-full h-10 px-3.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-sm text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sell-wa"
                className="block text-xs font-semibold text-[#1C241E]"
              >
                Kontak / WhatsApp *
              </label>
              <input
                id="sell-wa"
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full h-10 px-3.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-sm text-[#1C241E] font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="sell-area"
                className="block text-xs font-semibold text-[#1C241E]"
              >
                Area Penjemputan *
              </label>
              <select
                id="sell-area"
                value={pickupArea}
                onChange={(e) =>
                  setPickupArea(e.target.value as 'Surabaya' | 'Sidoarjo')
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-sm text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
              >
                <option value="Surabaya">Surabaya</option>
                <option value="Sidoarjo">Sidoarjo</option>
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="sell-address"
                className="block text-xs font-semibold text-[#1C241E]"
              >
                Alamat Penjemputan Lengkap *
              </label>
              <input
                id="sell-address"
                type="text"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="Jalan, nomor rumah/kos, kecamatan"
                className="w-full h-10 px-3.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-sm text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="sell-type"
                className="block text-xs font-semibold text-[#1C241E]"
              >
                Jenis Pakaian yang Dijual *
              </label>
              <input
                id="sell-type"
                type="text"
                value={clothingType}
                onChange={(e) => setClothingType(e.target.value)}
                placeholder="Misal: 2 Kemeja Flanel, 1 Jaket Denim"
                className="w-full h-10 px-3.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-sm text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sell-qty"
                className="block text-xs font-semibold text-[#1C241E]"
              >
                Jumlah (Potong) *
              </label>
              <input
                id="sell-qty"
                type="number"
                min={1}
                max={100}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-sm text-[#1C241E] font-mono tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="sell-condition"
                className="block text-xs font-semibold text-[#1C241E]"
              >
                Estimasi Kondisi
              </label>
              <select
                id="sell-condition"
                value={estimatedCondition}
                onChange={(e) =>
                  setEstimatedCondition(e.target.value as ConditionGrade)
                }
                className="w-full h-10 px-3 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-sm text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sell-photo"
                className="block text-xs font-semibold text-[#1C241E]"
              >
                Upload Foto Pakaian
              </label>
              <label
                htmlFor="sell-photo"
                className="flex items-center gap-2 h-10 px-3.5 rounded-lg border border-dashed border-[#B7B0A2] bg-[#FAF9F6] text-xs font-medium text-[#4E564F] hover:border-[#334B3B] hover:text-[#1C241E] cursor-pointer truncate"
              >
                <Upload className="h-4 w-4 shrink-0 text-[#4A6B53]" />
                <span className="truncate">
                  {photoFileName || 'Pilih file foto (JPG/PNG)'}
                </span>
              </label>
              <input
                id="sell-photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </div>
          </div>

          {photoPreviewUrl && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-[#F2EFE8] border border-[#E4E0D8]">
              <img
                src={photoPreviewUrl}
                alt="Pratinjau foto pakaian pengajuan"
                className="h-14 w-14 rounded object-cover border border-[#D8D3C8]"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#1C241E] truncate">
                  {photoFileName}
                </p>
                <p className="text-[11px] text-[#5A625B]">
                  Siap dilampirkan untuk kurasi tim
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPhotoPreviewUrl(undefined);
                  setPhotoFileName(undefined);
                }}
                className="text-xs font-medium text-[#8E2E1D] hover:underline cursor-pointer"
              >
                Hapus
              </button>
            </div>
          )}

          {/* Cashback Estimate Summary */}
          <div className="rounded-lg bg-[#F2EFE8] border border-[#E4E0D8] px-4 py-3 flex items-center justify-between gap-4">
            <span className="text-xs text-[#4E564F]">
              Estimasi Bonus Cashback Awal ({parsedQty > 0 ? parsedQty : 0}{' '}
              potong)
            </span>
            <span className="font-mono text-sm font-bold text-[#334B3B] tabular-nums">
              +{formatRupiah(previewCashback)}
            </span>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-[#334B3B] text-[#FAF9F6] text-sm font-semibold hover:bg-[#273B2E] transition-colors cursor-pointer"
          >
            Kirim Pengajuan Penjualan
          </button>
        </form>

        {/* Submission Status Tracker */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#1C241E]">
              Status Pengajuan ({submissions.length})
            </h2>
            <span className="text-xs text-[#5A625B] flex items-center gap-1">
              <Truck className="h-3.5 w-3.5 text-[#4A6B53]" />
              <span>Pickup Gratis Sby/Sda</span>
            </span>
          </div>

          {submissions.length === 0 ? (
            <div className="bg-white border border-[#E4E0D8] rounded-xl p-6 text-sm text-[#5A625B] space-y-3">
              <p>
                {!isLoggedIn
                  ? 'Silakan login untuk melihat riwayat pengajuan jual baju Anda.'
                  : 'Belum ada pengajuan yang masuk pada akun ini. Kirim formulir di samping untuk mulai menjual pakaianmu.'}
              </p>
              {!isLoggedIn && onGoLogin && (
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-[#334B3B] text-white text-xs font-semibold hover:bg-[#273B2E] transition-colors cursor-pointer"
                >
                  Login ke Akun
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4" data-testid="sell-submissions-list">
              {submissions.map((sub) => {
                const activeStepIdx = SELL_STATUS_FLOW.indexOf(sub.status);
                return (
                  <article
                    key={sub.id}
                    className="bg-white border border-[#E4E0D8] rounded-xl p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[11px] text-[#666F67]">
                          {sub.id} · {sub.submittedAt}
                        </p>
                        <h3 className="text-sm font-semibold text-[#1C241E] mt-0.5">
                          {sub.sellerName}
                        </h3>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#EAF0EB] text-[#334B3B] border border-[#C9D9CD] whitespace-nowrap">
                        {sub.status}
                      </span>
                    </div>

                    <div className="text-xs text-[#4E564F] space-y-1">
                      <p>
                        <strong className="text-[#1C241E]">Koleksi:</strong>{' '}
                        {sub.clothingType} ({sub.quantity} potong ·{' '}
                        {sub.estimatedCondition})
                      </p>
                      <p className="flex items-start gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#4A6B53]" />
                        <span>
                          {sub.pickupArea} — {sub.pickupAddress}
                        </span>
                      </p>
                      {sub.photoFileName && (
                        <p className="flex items-center gap-1.5 text-[#5A625B]">
                          <ImagePlus className="h-3.5 w-3.5 text-[#4A6B53]" />
                          <span>Foto terlampir: {sub.photoFileName}</span>
                        </p>
                      )}
                    </div>

                    {/* 3-Step Status Stepper */}
                    <div className="pt-2 border-t border-[#EFECE6]">
                      <div className="grid grid-cols-3 gap-2">
                        {SELL_STATUS_FLOW.map((step, idx) => {
                          const completed = idx <= activeStepIdx;
                          return (
                            <div key={step} className="space-y-1.5">
                              <div
                                className={`h-1.5 rounded-full ${
                                  completed ? 'bg-[#334B3B]' : 'bg-[#E4E0D8]'
                                }`}
                              />
                              <p
                                className={`text-[11px] leading-tight ${
                                  completed
                                    ? 'font-semibold text-[#1C241E]'
                                    : 'text-[#848C85]'
                                }`}
                              >
                                {step}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 text-[#5A625B]">
                      <span>Estimasi Bonus Cashback</span>
                      <span className="font-mono font-semibold text-[#334B3B] tabular-nums">
                        {formatRupiah(sub.estimatedCashback)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, Send } from "lucide-react";
import Link from "next/link";
import {
  addDaysISO,
  addHoursDateTime,
  billedDays,
  calcDays,
  calcHours,
  formatTarif,
  isValidDateStr,
  isValidDateTimeStr,
  nowDateTimeLocal,
  priceLabel,
  todayISO,
} from "@/lib/utils/format";
import { computeBookingPrice } from "@/lib/domain/pricing";
import { DEFAULT_PICKUP_LOCATION } from "@/lib/utils/constants";
import { DEFAULT_SERVICE_PACKAGE, SERVICES } from "@/lib/data/services";
import { useRental } from "@/context/RentalContext";
import BookingSuccess from "@/features/booking/BookingSuccess";
import MorphingButton from "@/components/shared/MorphingButton";
import {
  MORPH_MIN_LOADING_MS,
  MORPH_SUCCESS_MS,
  prefersReducedMotion,
  wait,
} from "@/lib/utils/motion";

const PHONE_PATTERN = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;
const MAX_DAYS = 365;
const MAX_HOURS = 720;

export default function BookingForm({ defaultUnitId, prefill = {}, onDone }) {
  const { business, units, addBooking } = useRental();
  const activeUnits = useMemo(() => units.filter((u) => u.active), [units]);

  const prefillStart =
    prefill.start && isValidDateStr(prefill.start) ? prefill.start : "";
  const prefillEnd =
    prefill.end && isValidDateStr(prefill.end) ? prefill.end : "";
  const initialDuration =
    prefillStart && prefillEnd && prefillEnd >= prefillStart
      ? Math.min(MAX_DAYS, calcDays(prefillStart, prefillEnd))
      : 1;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [unitId, setUnitId] = useState(
    defaultUnitId || activeUnits[0]?.unit_id || "UNT-001",
  );
  const [durationUnit, setDurationUnit] = useState("day");
  const [durationValue, setDurationValue] = useState(initialDuration);
  const [durationInput, setDurationInput] = useState(String(initialDuration));
  const [startDate, setStartDate] = useState(prefillStart);
  const [endDate, setEndDate] = useState(
    prefillEnd || (prefillStart ? addDaysISO(prefillStart, 1) : ""),
  );
  const [startDateTime, setStartDateTime] = useState("");
  const [endDateTime, setEndDateTime] = useState("");
  const [pickupLocation, setPickupLocation] = useState(
    prefill.pickup || DEFAULT_PICKUP_LOCATION,
  );
  const [servicePackage, setServicePackage] = useState(
    prefill.service || DEFAULT_SERVICE_PACKAGE,
  );
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("08:00");
  const [addon, setAddon] = useState("none");
  const [notes, setNotes] = useState(prefill.notes || "");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [submitState, setSubmitState] = useState("idle");
  const [submitted, setSubmitted] = useState(null);

  useEffect(() => {
    const nowDate = todayISO(0);
    const nowDt = nowDateTimeLocal(0);
    setStartDateTime(nowDt);
    setEndDateTime(addHoursDateTime(nowDt, 1));
    if (!prefillStart && !prefillEnd) {
      setStartDate(nowDate);
      setEndDate(addDaysISO(nowDate, 1));
    } else if (!prefillStart && prefillEnd) {
      setStartDate(nowDate);
      if (prefillEnd >= nowDate) {
        const nextDays = Math.min(MAX_DAYS, calcDays(nowDate, prefillEnd));
        setDurationValue(nextDays);
        setDurationInput(String(nextDays));
      }
    }
  }, [prefillStart, prefillEnd]);

  const selectedUnit = useMemo(
    () => activeUnits.find((u) => u.unit_id === unitId) || activeUnits[0],
    [activeUnits, unitId],
  );

  const isHourly = durationUnit === "hour";
  const maxDuration = isHourly ? MAX_HOURS : MAX_DAYS;
  const unitLabel = isHourly ? "jam" : "hari";

  const scheduleReady = isHourly
    ? isValidDateTimeStr(startDateTime) && isValidDateTimeStr(endDateTime)
    : isValidDateStr(startDate) && isValidDateStr(endDate);
  const invalidDate = scheduleReady
    ? isHourly
      ? calcHours(startDateTime, endDateTime) === 0
      : endDate < startDate
    : false;
  const duration =
    !scheduleReady || invalidDate
      ? 0
      : isHourly
        ? calcHours(startDateTime, endDateTime)
        : billedDays(startDate, startTime, endDate, endTime);

  const pricing = computeBookingPrice({
    unit: selectedUnit || {},
    tariffs: {
      delivery_fee: business.delivery_fee,
      driver_fee: business.driver_fee,
      deposit_amount: business.deposit_amount,
    },
    durationUnit,
    durationValue: duration > 0 ? duration : 1,
    addon,
  });
  const driverIncluded = selectedUnit?.service_type === "Dengan Supir";

  function handleUnitChange(nextUnit) {
    if (nextUnit === durationUnit) return;
    setError("");
    if (nextUnit === "hour") {
      const nowDt = nowDateTimeLocal(0);
      const baseDate = isValidDateStr(startDate)
        ? startDate
        : nowDt.slice(0, 10);
      const nextStart = `${baseDate}T${nowDt.slice(11, 16)}`;
      const nextDuration = Math.min(Math.max(durationValue, 1), 24);
      setDurationUnit("hour");
      setDurationValue(nextDuration);
      setDurationInput(String(nextDuration));
      setStartDateTime(nextStart);
      setEndDateTime(addHoursDateTime(nextStart, nextDuration));
      return;
    }
    const baseDate = isValidDateTimeStr(startDateTime)
      ? startDateTime.slice(0, 10)
      : todayISO(0);
    const nextDuration = Math.max(
      1,
      Math.min(MAX_DAYS, Math.ceil(durationValue / 24)),
    );
    setDurationUnit("day");
    setDurationValue(nextDuration);
    setDurationInput(String(nextDuration));
    setStartDate(baseDate);
    setEndDate(addDaysISO(baseDate, nextDuration));
  }

  function applyDuration(nextRaw) {
    const clamped = Math.min(maxDuration, Math.max(1, nextRaw));
    setDurationValue(clamped);
    setDurationInput(String(clamped));
    if (isHourly && isValidDateTimeStr(startDateTime)) {
      setEndDateTime(addHoursDateTime(startDateTime, clamped));
    } else if (!isHourly && isValidDateStr(startDate)) {
      setEndDate(addDaysISO(startDate, clamped));
    }
  }

  function handleDurationInputChange(e) {
    const val = e.target.value;
    setDurationInput(val);
    if (val === "") return;
    const parsed = Number.parseInt(val, 10);
    if (Number.isNaN(parsed) || parsed < 1) return;
    const clamped = Math.min(maxDuration, parsed);
    setDurationValue(clamped);
    if (isHourly && isValidDateTimeStr(startDateTime)) {
      setEndDateTime(addHoursDateTime(startDateTime, clamped));
    } else if (!isHourly && isValidDateStr(startDate)) {
      setEndDate(addDaysISO(startDate, clamped));
    }
  }

  function handleStartChange(e) {
    const val = e.target.value;
    if (isHourly) {
      setStartDateTime(val);
      if (isValidDateTimeStr(val)) {
        setEndDateTime(addHoursDateTime(val, durationValue));
      }
      return;
    }
    setStartDate(val);
    if (isValidDateStr(val)) {
      setEndDate(addDaysISO(val, durationValue));
    }
  }

  function handleEndChange(e) {
    const val = e.target.value;
    if (isHourly) {
      setEndDateTime(val);
      if (isValidDateTimeStr(startDateTime) && isValidDateTimeStr(val)) {
        const nextHours = calcHours(startDateTime, val);
        if (nextHours >= 1) {
          const clamped = Math.min(MAX_HOURS, nextHours);
          setDurationValue(clamped);
          setDurationInput(String(clamped));
        }
      }
      return;
    }
    setEndDate(val);
    if (isValidDateStr(startDate) && isValidDateStr(val) && val >= startDate) {
      const nextDays = Math.min(MAX_DAYS, calcDays(startDate, val));
      setDurationValue(nextDays);
      setDurationInput(String(nextDays));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitState !== "idle") return;
    setError("");

    const cleanPhone = phone.replace(/[^0-9+]/g, "");
    if (name.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (!PHONE_PATTERN.test(cleanPhone)) {
      setError(
        "Format nomor WhatsApp tidak valid. Gunakan format 08xx atau +628xx.",
      );
      return;
    }
    if (!selectedUnit || !selectedUnit.active) {
      setError("Unit yang dipilih tidak aktif atau tidak ditemukan (BR-07).");
      return;
    }
    if (!scheduleReady) {
      setError(
        isHourly
          ? "Waktu mulai dan waktu selesai wajib diisi."
          : "Tanggal mulai dan tanggal selesai wajib diisi.",
      );
      return;
    }
    if (invalidDate) {
      setError(
        isHourly
          ? "Waktu selesai harus lebih akhir dari waktu mulai (BR-03)."
          : "Tanggal selesai tidak boleh lebih awal dari tanggal mulai (BR-03).",
      );
      return;
    }
    if (duration > maxDuration) {
      setError(
        isHourly
          ? `Durasi sewa per jam maksimal ${MAX_HOURS} jam (30 hari).`
          : `Durasi sewa maksimal ${MAX_DAYS} hari.`,
      );
      return;
    }

    setSubmitState("loading");
    const loadingStartedAt = Date.now();
    const bookingPayload = {
      customer_name: name.trim(),
      phone_number: cleanPhone,
      address: address.trim(),
      unit_id: selectedUnit.unit_id,
      duration_unit: durationUnit,
      duration_value: duration,
      start_date: isHourly ? startDateTime.slice(0, 10) : startDate,
      end_date: isHourly ? endDateTime.slice(0, 10) : endDate,
      start_datetime: isHourly ? startDateTime : undefined,
      end_datetime: isHourly ? endDateTime : undefined,
      duration,
      start_time: isHourly ? startDateTime.slice(11, 16) : startTime,
      end_time: isHourly ? endDateTime.slice(11, 16) : endTime,
      pickup_location: pickupLocation.trim(),
      return_location: prefill.returnLoc || pickupLocation.trim(),
      service_package: servicePackage,
      service_addon: addon,
      notes: notes.trim(),
    };

    try {
      const booking = await addBooking(bookingPayload);
      if (!prefersReducedMotion()) {
        await wait(
          Math.max(0, MORPH_MIN_LOADING_MS - (Date.now() - loadingStartedAt)),
        );
        setSubmitState("success");
        await wait(MORPH_SUCCESS_MS);
      }
      setSubmitted(booking);
    } catch (err) {
      if (!prefersReducedMotion()) {
        await wait(
          Math.max(0, MORPH_MIN_LOADING_MS - (Date.now() - loadingStartedAt)),
        );
      }
      setError(err.message || "Gagal menyimpan booking.");
      setSubmitState("idle");
    }
  }

  if (submitted && selectedUnit) {
    return (
      <BookingSuccess
        submitted={submitted}
        selectedUnit={selectedUnit}
        business={business}
        onDone={onDone}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-ink-secondary mb-1 block">
            Nama Lengkap *
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink placeholder:text-ink-subtle text-sm focus:ring-2 focus:ring-brand/40 focus:outline-none"
            placeholder="Contoh: Budi Santoso"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-secondary mb-1 block">
            Nomor WhatsApp *
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink placeholder:text-ink-subtle text-sm focus:ring-2 focus:ring-brand/40 focus:outline-none"
            placeholder="0812xxxxxxxx"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-ink-secondary mb-1 block">
          Alamat Penyewa *
        </label>
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
          maxLength={255}
          className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink placeholder:text-ink-subtle text-sm focus:ring-2 focus:ring-brand/40 focus:outline-none"
          placeholder="Alamat sesuai tempat tinggal"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-ink-secondary mb-1 block">
          Pilih Unit Kendaraan *
        </label>
        <select
          value={unitId}
          onChange={(e) => setUnitId(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:ring-2 focus:ring-brand/40 focus:outline-none"
        >
          {activeUnits.map((u) => (
            <option key={u.unit_id} value={u.unit_id}>
              {u.unit_name} ({priceLabel(isHourly ? u.hourly_price : u.price, isHourly ? "jam" : "hari")})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-semibold text-ink-secondary mb-1 block">
          Jenis Layanan *
        </label>
        <select
          value={servicePackage}
          onChange={(e) => setServicePackage(e.target.value)}
          required
          className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:ring-2 focus:ring-brand/40 focus:outline-none"
        >
          {SERVICES.map((service) => (
            <option key={service.id} value={service.id}>
              {service.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">
              Tipe Waktu Sewa *
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-elevated border border-line">
              <button
                type="button"
                onClick={() => handleUnitChange("day")}
                className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  !isHourly
                    ? "bg-brand text-brand-fg"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Per Hari
              </button>
              <button
                type="button"
                onClick={() => handleUnitChange("hour")}
                className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  isHourly
                    ? "bg-brand text-brand-fg"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Per Jam
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">
              Durasi Sewa ({unitLabel}) *
            </label>
            <div className="flex items-center rounded-xl bg-elevated border border-line overflow-hidden focus-within:ring-2 focus-within:ring-brand/40">
              <button
                type="button"
                onClick={() => applyDuration(durationValue - 1)}
                disabled={durationValue <= 1}
                aria-label={`Kurangi durasi ${unitLabel}`}
                className="px-3 py-2.5 text-ink-secondary hover:bg-hover disabled:opacity-40 transition cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={1}
                max={maxDuration}
                value={durationInput}
                onChange={handleDurationInputChange}
                onBlur={() => setDurationInput(String(durationValue))}
                className="w-full py-2.5 bg-transparent text-ink text-center text-sm font-semibold focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-xs text-ink-muted pr-2">{unitLabel}</span>
              <button
                type="button"
                onClick={() => applyDuration(durationValue + 1)}
                disabled={durationValue >= maxDuration}
                aria-label={`Tambah durasi ${unitLabel}`}
                className="px-3 py-2.5 text-ink-secondary hover:bg-hover disabled:opacity-40 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">
              {isHourly ? "Tanggal & Jam Mulai *" : "Tanggal Mulai *"}
            </label>
            <input
              type={isHourly ? "datetime-local" : "date"}
              value={isHourly ? startDateTime : startDate}
              onChange={handleStartChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:ring-2 focus:ring-brand/40 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">
              {isHourly ? "Tanggal & Jam Selesai *" : "Tanggal Selesai *"}
            </label>
            <input
              type={isHourly ? "datetime-local" : "date"}
              value={isHourly ? endDateTime : endDate}
              min={(isHourly ? startDateTime : startDate) || undefined}
              onChange={handleEndChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:ring-2 focus:ring-brand/40 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {!isHourly && (
        <div className="grid grid-cols-2 gap-4">
        {[["Jam Mulai", startTime, setStartTime], ["Jam Kembali", endTime, setEndTime]].map(([label, value, setValue]) => (
          <label key={label} className="text-xs font-semibold text-ink-secondary">
            {label} (WIB)
            <input type="time" required value={value} onChange={(e) => setValue(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl bg-elevated border border-line text-ink" />
          </label>
        ))}
      </div>
      )}

      <p className="text-[11px] text-ink-muted leading-relaxed">
        Tanggal dan jam yang Anda pilih adalah permintaan jadwal. Ketersediaan unit akan dikonfirmasi admin melalui WhatsApp sebelum pembayaran.{" "}
        <Link href="/syarat-ketentuan" className="font-semibold text-brand-text hover:underline">
          Baca syarat &amp; ketentuan
        </Link>
        .
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-ink-secondary mb-1 block">
            Lokasi Pengambilan
          </label>
          <input
            value={pickupLocation}
            onChange={(e) => setPickupLocation(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:ring-2 focus:ring-brand/40 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-secondary mb-1 block">
            Layanan Tambahan
          </label>
          <select
            value={addon}
            onChange={(e) => setAddon(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:ring-2 focus:ring-brand/40 focus:outline-none"
          >
            <option value="none">Tanpa Tambahan</option>
            <option value="delivery">
              {Number(business.delivery_fee) > 0
                ? `Antar-Jemput Unit (+${formatTarif(business.delivery_fee)})`
                : "Antar-Jemput Unit (Hubungi kami)"}
            </option>
            <option value="driver">
              {driverIncluded
                ? "Dengan Supir (Termasuk paket unit)"
                : isHourly
                  ? "Dengan Supir (Tarif dikonfirmasi admin)"
                  : Number(business.driver_fee) > 0
                    ? `Dengan Supir (+${formatTarif(business.driver_fee)} / hari)`
                    : "Dengan Supir (Hubungi kami)"}
            </option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-ink-secondary mb-1 block">
          Catatan Tambahan
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          placeholder="Jam pengambilan, permintaan khusus, dll."
          className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink placeholder:text-ink-subtle text-sm focus:ring-2 focus:ring-brand/40 focus:outline-none"
        />
      </div>

      <div className="bg-brand-soft rounded-2xl p-4 border border-brand/35">
        {!scheduleReady || !selectedUnit ? (
          <p className="text-xs text-ink-secondary">Menyiapkan jadwal sewa...</p>
        ) : invalidDate ? (
          <p className="text-xs font-semibold text-danger-text">
            {isHourly
              ? "Waktu selesai harus lebih akhir dari waktu mulai."
              : "Tanggal selesai tidak boleh lebih awal dari tanggal mulai."}
          </p>
        ) : (
          <>
            <div className="text-xs font-bold text-ink mb-2">Rincian Estimasi Biaya</div>
            <div className="flex justify-between text-xs text-ink-secondary mb-1.5">
              <span>
                Sewa {selectedUnit.unit_name} &times; {duration} {unitLabel}
              </span>
              <span className="font-semibold">{formatTarif(pricing.rentalFee)}</span>
            </div>
            {pricing.deliverySelected && (
              <div className="flex justify-between text-xs text-ink-secondary mb-1.5">
                <span>Antar-jemput unit</span>
                <span className="font-semibold">{formatTarif(pricing.deliveryFee)}</span>
              </div>
            )}
            {addon === "driver" && (
              <div className="flex justify-between text-xs text-ink-secondary mb-1.5">
                <span>
                  Supir {pricing.driverIncluded ? "(termasuk paket)" : isHourly ? "(dikonfirmasi admin)" : `(${duration} hari)`}
                </span>
                <span className="font-semibold">
                  {pricing.driverIncluded ? "Termasuk" : formatTarif(pricing.driverFee)}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-brand/25">
              <span className="text-sm font-bold text-ink">
                Estimasi Total
              </span>
              <span className="text-lg font-extrabold text-brand-text">
                {formatTarif(pricing.total)}
              </span>
            </div>
            {pricing.depositFee > 0 && (
              <div className="flex justify-between text-xs text-ink-secondary mt-1.5">
                <span>Deposit jaminan (di luar total, dikembalikan)</span>
                <span className="font-semibold">{formatTarif(pricing.depositFee)}</span>
              </div>
            )}
            <p className="text-[11px] text-ink-muted mt-2">
              {pricing.complete
                ? "Total akhir dan ketersediaan unit dikonfirmasi admin melalui WhatsApp sebelum pembayaran."
                : "Sebagian tarif belum diatur admin. Hubungi admin atau lanjutkan permintaan untuk konfirmasi."}
            </p>
          </>
        )}
      </div>

      {error && (
        <div className="text-xs text-danger-text bg-danger-soft border border-danger-border rounded-xl p-3">
          {error}
        </div>
      )}

      <MorphingButton
        state={submitState}
        icon={Send}
        loadingLabel="Mengirim permintaan booking"
        successText="Booking terkirim"
      >
        Kirim Permintaan Booking
      </MorphingButton>
    </form>
  );
}

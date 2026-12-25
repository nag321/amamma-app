// Put in src/components/
import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Bluetooth } from "lucide-react";

// Recordings: public/audio/<key>.mp3
const lines = {
  "vitals-hello": "అమ్మా, ఎలా ఉన్నావు తల్లీ? ఈరోజు నీ బీపీ, బరువు రాసుకుందాం.",
  "vitals-saved": "అమ్మా, నీ వివరాలు ఉన్నాయి. తలనొప్పి, కళ్ళు మసకగా ఉండటం, వాపు ఉంటే వెంటనే డాక్టర్‌కి చెప్పు తల్లీ.",
  "vitals-high": "అమ్మా, నీ బీపీ ఎక్కువగా ఉంది. ఈరోజే డాక్టర్‌తో మాట్లాడు తల్లీ.",
  "vitals-veryhigh": "అమ్మా, నీ బీపీ చాలా ఎక్కువగా ఉంది. వెంటనే ఆసుపత్రికి వెళ్ళు తల్లీ."
};

export function AmmaTalk({ latest }) {
  const key = !latest ? "vitals-hello"
    : latest.systolic >= 160 || latest.diastolic >= 110 ? "vitals-veryhigh"
    : latest.systolic >= 140 || latest.diastolic >= 90 ? "vitals-high"
    : "vitals-saved";
  const [on, setOn] = useState(() => localStorage.getItem("amma_auto_voice") !== "off");
  const audio = useRef(null);

  const stop = () => {
    audio.current?.pause();
    audio.current = null;
    window.speechSynthesis?.cancel();
  };

  const speak = () => {
    stop();
    const current = new Audio(`/audio/${key}.mp3`);
    audio.current = current;
    current.play().catch((e) => {
      // NotAllowedError: the browser needs a tap first
      if (audio.current !== current || e.name === "NotAllowedError" || !window.speechSynthesis) return;
      const talk = new SpeechSynthesisUtterance(lines[key]);
      talk.lang = "te-IN";
      talk.rate = 0.85;
      window.speechSynthesis.speak(talk);
    });
  };

  useEffect(() => {
    if (on) speak();
    return stop;
  }, [key, latest?.id, on]);

  const toggle = () => {
    localStorage.setItem("amma_auto_voice", on ? "off" : "on");
    setOn(!on);
  };

  return (
    <div className="bg-white border border-pink-200 rounded-3xl p-4 space-y-3">
      <p className="text-purple-950 font-semibold">“{lines[key]}”</p>
      <div className="flex gap-3 flex-wrap">
        <button onClick={speak} className="flex items-center gap-2 bg-pink-600 text-white rounded-full px-5 py-3 text-sm font-bold">
          <Volume2 size={18} /> అమ్మ మాట వినండి
        </button>
        <button onClick={toggle} className="flex items-center gap-2 bg-pink-100 text-pink-800 rounded-full px-5 py-3 text-sm font-bold">
          {!on && <VolumeX size={18} />} Auto voice: {on ? "ON" : "OFF"}
        </button>
      </div>
    </div>
  );
}

// Bluetooth medical number format (16-bit SFLOAT)
function sfloat(view, at) {
  const raw = view.getUint16(at, true);
  let mantissa = raw & 0x0fff;
  if (mantissa >= 0x07fe && mantissa <= 0x0802) return NaN;
  if (mantissa >= 0x0800) mantissa -= 0x1000;
  let exponent = raw >> 12;
  if (exponent >= 8) exponent -= 16;
  return mantissa * 10 ** exponent;
}

export function DeviceSync({ onBloodPressure }) {
  const [status, setStatus] = useState("");
  const device = useRef(null);
  useEffect(() => () => device.current?.gatt?.disconnect(), []);

  const connect = async (service, characteristic, onData) => {
    if (!navigator.bluetooth) {
      setStatus("This browser can't use Bluetooth. Try Chrome on Android, or type the reading.");
      return;
    }
    try {
      device.current?.gatt?.disconnect();
      device.current = await navigator.bluetooth.requestDevice({ filters: [{ services: [service] }] });
      setStatus("Connecting...");
      const server = await device.current.gatt.connect();
      const item = await (await server.getPrimaryService(service)).getCharacteristic(characteristic);
      item.addEventListener("characteristicvaluechanged", (e) => onData(e.target.value));
      await item.startNotifications();
      setStatus("Connected. Take your reading now.");
    } catch (e) {
      setStatus(`Not connected: ${e.message}`);
    }
  };

  const bloodPressure = () =>
    connect("blood_pressure", "blood_pressure_measurement", (view) => {
      const factor = view.getUint8(0) & 1 ? 7.50062 : 1; // kPa to mmHg
      const systolic = Math.round(sfloat(view, 1) * factor);
      const diastolic = Math.round(sfloat(view, 3) * factor);
      if (!systolic || !diastolic) return setStatus("The cuff sent an error. Measure again.");
      onBloodPressure(systolic, diastolic);
      setStatus(`Cuff sent ${systolic}/${diastolic}. Check it matches the cuff, add weight, then Save.`);
    });

  const heartRate = () =>
    connect("heart_rate", "heart_rate_measurement", (view) => {
      const bpm = view.getUint8(0) & 1 ? view.getUint16(1, true) : view.getUint8(1);
      setStatus(`Live heart rate: ${bpm} bpm`);
    });

  return (
    <section className="bg-white border border-pink-200 rounded-3xl p-5 space-y-3">
      <h2 className="font-bold text-purple-950 flex items-center gap-2"><Bluetooth size={18} /> Connect a device</h2>
      <div className="flex gap-3 flex-wrap">
        <button onClick={bloodPressure} className="bg-purple-600 text-white rounded-xl px-4 py-3 text-sm font-bold">BP machine</button>
        <button onClick={heartRate} className="bg-purple-600 text-white rounded-xl px-4 py-3 text-sm font-bold">Heart rate band</button>
      </div>
      {status && <p role="status" className="text-sm text-purple-900">{status}</p>}
    </section>
  );
}

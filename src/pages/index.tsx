import Image from "next/image";
import Head from "next/head";
import { useState } from "react";
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function Home() {
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmi, setBmi] = useState<string | null>(null);

  const handleBMI = () => {
    const h = parseFloat(height) / 100;
    const w = parseFloat(weight);
    if (!isNaN(h) && !isNaN(w) && h > 0) {
      const bmiValue = (w / (h * h)).toFixed(2);
      setBmi(bmiValue);
    }
  };

  return (
    <>
   console.log("nidhi")
      <Head>
        <title>Vitalè Health Dashboard</title>
        <meta name="description" content="Real-time Health Monitor - SwasthBand" />
      </Head>

      <div className={`${geistSans.className} ${geistMono.className} font-sans min-h-screen p-8 sm:p-20 bg-[#f9f9f9]`}>
        <h1 className="text-3xl font-bold mb-8 text-center text-black">🩺 Vitalè Health Dashboard</h1>

        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">👤 User Info</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="number"
              placeholder="Age (years)"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="p-2 border rounded w-full sm:w-auto"
            />
            <input
              type="number"
              placeholder="Height (cm)"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="p-2 border rounded w-full sm:w-auto"
            />
            <input
              type="number"
              placeholder="Weight (kg)"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="p-2 border rounded w-full sm:w-auto"
            />
            <button
              onClick={handleBMI}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Calculate BMI
            </button>
          </div>
          {bmi && <p className="mt-4 text-lg">Your BMI: <strong>{bmi}</strong></p>}
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <Card title="SpO₂ Level" value="98%" />
          <Card title="Heart Rate" value="76 BPM" />
          <Card title="Temperature" value="36.7°C" />
          <Card title="ECG Status" value="Normal" />
          <Card title="BMI" value={bmi ? `${bmi}` : "Not calculated"} />
        </section>
      </div>
    </>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-white shadow-md rounded-lg p-6 text-center">
      <h3 className="text-gray-500 text-sm">{title}</h3>
      <p className="text-2xl font-bold text-black mt-2">{value}</p>
    </div>
  );
}


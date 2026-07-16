'use client';

import { useMemo, useState } from 'react';

type CropName = 'Rice' | 'Tea' | 'Maize' | 'Mustard' | 'Tomato' | 'Cabbage';
type SoilType = 'Sandy' | 'Loamy' | 'Clay' | 'Silty';

type FormState = {
  crop: CropName;
  stage: string;
  location: string;
  soilType: SoilType;
  rainfall: string;
  humidity: string;
  temperature: string;
  soilMoisture: string;
  fertilizer: string;
  symptoms: string;
};

type AdvisoryReport = {
  score: number;
  weatherRisk: 'Low' | 'Moderate' | 'High';
  irrigationNeed: 'Low' | 'Moderate' | 'High';
  diseaseAlerts: string[];
  advice: string[];
  priorityActions: string[];
  weeklyTrend: { day: string; score: number }[];
};

const crops: Record<
  CropName,
  { stages: string[]; tips: { irrigation: string; nutrition: string; disease: string; market: string } }
> = {
  Rice: {
    stages: ['Nursery', 'Transplanting', 'Tillering', 'Panicle initiation', 'Flowering', 'Maturity'],
    tips: {
      irrigation: 'Keep water depth around 2–5 cm during active vegetative growth unless heavy rainfall is expected.',
      nutrition: 'Split nitrogen application into 2–3 doses. Avoid over-application if the field is already lush green.',
      disease: 'Watch for blast, bacterial leaf blight, and sheath blight in humid weather.',
      market: 'Harvest at 80–85% grain maturity for better milling recovery.',
    },
  },
  Tea: {
    stages: ['Plucking', 'Pruning recovery', 'Flush growth', 'Fertilizer response'],
    tips: {
      irrigation: 'Light irrigation or mulching is helpful during dry spells, especially in young plantations.',
      nutrition: 'Nitrogen, potassium, and micronutrient balance are important for flush quality.',
      disease: 'Monitor for blister blight, red spider mite, and tea mosquito bug.',
      market: 'Plucking standard and leaf quality affect price more than volume alone.',
    },
  },
  Maize: {
    stages: ['Sowing', 'Vegetative', 'Tasseling', 'Silking', 'Grain filling', 'Maturity'],
    tips: {
      irrigation: 'Avoid moisture stress during tasseling and silking.',
      nutrition: 'Top-dress nitrogen before tasseling and maintain balanced potassium.',
      disease: 'Look out for fall armyworm, leaf blight, and rust.',
      market: 'Timely harvest reduces field losses and aflatoxin risk.',
    },
  },
  Mustard: {
    stages: ['Sowing', 'Rosette', 'Flowering', 'Pod formation', 'Maturity'],
    tips: {
      irrigation: 'One light irrigation at flowering and pod filling often gives the highest response.',
      nutrition: 'Sulphur and boron deficiency can reduce oil content and seed set.',
      disease: 'Watch for aphids, alternaria blight, and white rust.',
      market: 'Harvest when 70–80% siliquae turn yellow to avoid shattering.',
    },
  },
  Tomato: {
    stages: ['Nursery', 'Transplanting', 'Vegetative', 'Flowering', 'Fruit set', 'Harvest'],
    tips: {
      irrigation: 'Maintain consistent moisture; avoid irregular watering to reduce fruit cracking.',
      nutrition: 'Calcium and potassium support fruit quality and reduce blossom-end rot.',
      disease: 'Monitor for early blight, late blight, and fruit borer.',
      market: 'Harvest at breaker stage for distant markets and at red ripe stage for local sale.',
    },
  },
  Cabbage: {
    stages: ['Nursery', 'Transplanting', 'Head initiation', 'Head development', 'Harvest'],
    tips: {
      irrigation: 'Keep the root zone evenly moist, especially during head formation.',
      nutrition: 'Nitrogen supports growth while excess can delay head formation.',
      disease: 'Monitor for diamondback moth, black rot, and clubroot.',
      market: 'Uniform head size and tightness improve market grade.',
    },
  },
};

const soilAdvice: Record<SoilType, string> = {
  Sandy: 'Sandy soil dries quickly. Use frequent light irrigation, mulching, and split fertilizer doses.',
  Loamy: 'Loamy soil is ideal for most crops. Maintain balanced moisture and regular nutrient replenishment.',
  Clay: 'Clay soil retains moisture. Avoid over-irrigation and ensure good drainage to prevent root stress.',
  Silty: 'Silty soil is fertile but erosion-prone. Use cover crops and reduce runoff during rains.',
};

const symptomKeywords: Record<string, string[]> = {
  blast: ['blast', 'spindle', 'lesion', 'neck blast'],
  blight: ['blight', 'brown spot', 'leaf spot', 'rot'],
  aphid: ['aphid', 'sticky', 'honeydew', 'curling leaves'],
  mite: ['mite', 'webbing', 'bronzing'],
  caterpillar: ['caterpillar', 'armyworm', 'borer', 'chewed'],
  virus: ['mosaic', 'stunted', 'yellowing', 'curl', 'virus'],
};

function detectDiseaseHints(text: string) {
  const lower = text.toLowerCase();
  return Object.entries(symptomKeywords)
    .filter(([, keywords]) => keywords.some((k) => lower.includes(k)))
    .map(([disease]) => disease);
}

function buildAdvice(form: FormState): AdvisoryReport {
  const cropData = crops[form.crop];
  const rainfall = Number(form.rainfall || 0);
  const humidity = Number(form.humidity || 0);
  const temperature = Number(form.temperature || 0);
  const moisture = Number(form.soilMoisture || 0);
  const fertilizer = Number(form.fertilizer || 0);
  const diseaseAlerts = detectDiseaseHints(form.symptoms);

  let weatherRisk: AdvisoryReport['weatherRisk'] = 'Low';
  if (rainfall > 40 || humidity > 85) weatherRisk = 'High';
  else if (rainfall > 20 || humidity > 70) weatherRisk = 'Moderate';

  const irrigationNeed: AdvisoryReport['irrigationNeed'] = moisture < 35 ? 'High' : moisture < 60 ? 'Moderate' : 'Low';

  let score = 78;
  if (weatherRisk === 'High') score -= 15;
  if (irrigationNeed === 'High') score -= 10;
  if (diseaseAlerts.length > 0) score -= 12;
  if (temperature < 18 || temperature > 36) score -= 8;
  score = Math.max(25, Math.min(98, score));

  const weeklyTrend = [
    { day: 'Mon', score: Math.max(30, score - 8) },
    { day: 'Tue', score: Math.max(30, score - 4) },
    { day: 'Wed', score },
    { day: 'Thu', score: Math.min(98, score + 4) },
    { day: 'Fri', score: Math.min(98, score + 6) },
    { day: 'Sat', score: Math.min(98, score + 2) },
    { day: 'Sun', score: Math.min(98, score + 1) },
  ];

  return {
    score,
    weatherRisk,
    irrigationNeed,
    diseaseAlerts,
    weeklyTrend,
    advice: [
      `For ${form.crop} at ${form.stage}, prioritize: ${cropData.tips.irrigation}`,
      `Nutrient guidance: ${cropData.tips.nutrition}`,
      `Disease watch: ${cropData.tips.disease}`,
      `Soil note: ${soilAdvice[form.soilType]}`,
      `Weather note: Current risk is ${weatherRisk}.`,
      `Temperature input: ${temperature ? `${temperature}°C` : 'Not provided'}. If temperature is outside crop comfort range, reduce stress with irrigation, mulch, or shade where appropriate.`,
      diseaseAlerts.length > 0
        ? `Possible issues detected: ${diseaseAlerts.join(', ')}. Scout affected plants, remove infected parts, and consult a local agri-expert before spraying.`
        : 'No strong symptom-based disease signal detected. Continue field scouting every 2–3 days.',
      `Market/harvest tip: ${cropData.tips.market}`,
    ],
    priorityActions: [
      irrigationNeed === 'High'
        ? 'Irrigate within 24 hours or schedule moisture conservation measures.'
        : 'Irrigation can be deferred briefly, but monitor soil moisture daily.',
      diseaseAlerts.length > 0
        ? 'Inspect affected plants, isolate hotspots, and avoid blanket spraying without diagnosis.'
        : 'Continue regular scouting, especially after rainfall and cloudy weather.',
      fertilizer < 1
        ? 'Apply the next split fertilizer dose only if crops are in active growth stage.'
        : 'Do not exceed recommended fertilizer dose; use split application and irrigate lightly after application.',
    ],
  };
}

function MiniIcon({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-white/15 text-lg">{children}</span>;
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">
      <div className="text-xs uppercase tracking-wide text-white/70">{title}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}

export default function Page() {
  const [form, setForm] = useState<FormState>({
    crop: 'Rice',
    stage: 'Tillering',
    location: 'Assam',
    soilType: 'Loamy',
    rainfall: '18',
    humidity: '72',
    temperature: '29',
    soilMoisture: '48',
    fertilizer: '1',
    symptoms: 'Leaves look healthy, no major issue observed.',
  });
  const [report, setReport] = useState<AdvisoryReport | null>(null);

  const stages = crops[form.crop].stages;

  const stats = useMemo(
    () => [
      { title: 'Farmers onboarded', value: '12,000+' },
      { title: 'Languages supported', value: '6+' },
      { title: 'Alert time', value: '< 5 min' },
      { title: 'Yield improvement potential', value: '10–20%' },
    ],
    []
  );

  function updateField(key: keyof FormState, value: string) {
    setForm((prev) => {
      if (key === 'crop') {
        const crop = value as CropName;
        return { ...prev, crop, stage: crops[crop].stages[0] };
      }
      return { ...prev, [key]: value } as FormState;
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setReport(buildAdvice(form));
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-sky-50 text-slate-800">
      <section className="mx-auto max-w-7xl px-4 py-8 md:px-6 lg:px-8">
        <div className="mb-8 rounded-3xl bg-hero-gradient p-8 text-white shadow-soft">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
                <MiniIcon>✨</MiniIcon>
                AI-based Crop Advisory Platform
              </div>
              <h1 className="text-3xl font-bold leading-tight md:text-5xl">Smart crop decisions for farmers in Assam and beyond</h1>
              <p className="mt-4 max-w-2xl text-white/90 md:text-lg">
                Get weather-aware, crop-specific, and symptom-based recommendations for irrigation, nutrition, disease prevention, and harvest timing.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((item) => (
                  <StatCard key={item.title} title={item.title} value={item.value} />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                ['Weather-ready', 'Flood & rainfall aware', 'Use weather signals to reduce crop stress and loss.'],
                ['AI insights', 'Actionable guidance', 'Simple steps that translate into field action.'],
                ['Crop first', 'Crop-aware advice', 'Advice changes by crop, growth stage and soil.'],
                ['Risk alerts', 'Disease tracking', 'Get quick flags by symptoms and climate pattern.'],
              ].map(([label, title, text]) => (
                <div key={title} className="rounded-3xl border border-white/20 bg-white/15 p-4 text-white shadow-none backdrop-blur">
                  <div className="flex items-center gap-2 text-sm text-white/80">
                    <span className="h-4 w-4 rounded-full bg-white/80" /> {label}
                  </div>
                  <div className="mt-2 text-xl font-semibold">{title}</div>
                  <p className="mt-1 text-sm text-white/80">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-slate-200 bg-white shadow-soft">
            <div className="border-b border-slate-100 p-6">
              <h2 className="flex items-center gap-2 text-2xl font-semibold">
                <span className="text-emerald-600">🌱</span> Farm profile
              </h2>
              <p className="mt-1 text-sm text-slate-500">Enter crop and field conditions to generate AI-style advice.</p>
            </div>
            <div className="p-6">
              <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
                <Field label="Crop">
                  <select className="input" value={form.crop} onChange={(e) => updateField('crop', e.target.value)}>
                    {Object.keys(crops).map((crop) => (
                      <option key={crop} value={crop}>{crop}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Growth stage">
                  <select className="input" value={form.stage} onChange={(e) => updateField('stage', e.target.value)}>
                    {stages.map((stage) => (
                      <option key={stage} value={stage}>{stage}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Location">
                  <input className="input" value={form.location} onChange={(e) => updateField('location', e.target.value)} />
                </Field>
                <Field label="Soil type">
                  <select className="input" value={form.soilType} onChange={(e) => updateField('soilType', e.target.value)}>
                    {(['Sandy', 'Loamy', 'Clay', 'Silty'] as SoilType[]).map((soil) => (
                      <option key={soil} value={soil}>{soil}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Expected rainfall (mm)">
                  <input type="number" className="input" value={form.rainfall} onChange={(e) => updateField('rainfall', e.target.value)} />
                </Field>
                <Field label="Humidity (%)">
                  <input type="number" className="input" value={form.humidity} onChange={(e) => updateField('humidity', e.target.value)} />
                </Field>
                <Field label="Temperature (°C)">
                  <input type="number" className="input" value={form.temperature} onChange={(e) => updateField('temperature', e.target.value)} />
                </Field>
                <Field label="Soil moisture (%)">
                  <input type="number" className="input" value={form.soilMoisture} onChange={(e) => updateField('soilMoisture', e.target.value)} />
                </Field>
                <div className="md:col-span-2">
                  <Field label="Observed symptoms / notes">
                    <textarea
                      rows={4}
                      className="input"
                      value={form.symptoms}
                      onChange={(e) => updateField('symptoms', e.target.value)}
                      placeholder="Example: yellowing leaves, spots, white powder, chewed leaves, stunted growth..."
                    />
                  </Field>
                </div>
                <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500">This demo uses rule-based AI logic to simulate advisory output.</p>
                  <button type="submit" className="rounded-2xl bg-emerald-600 px-6 py-3 font-medium text-white transition hover:bg-emerald-700">
                    Generate advisory
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="grid gap-6">
            <div className="rounded-3xl border border-slate-200 bg-white shadow-soft">
              <div className="border-b border-slate-100 p-6">
                <h3 className="flex items-center gap-2 text-xl font-semibold">📘 Crop-specific guidance</h3>
              </div>
              <div className="space-y-4 p-6">
                <Card label="Selected crop" value={form.crop} />
                <Card label="Irrigation" value={crops[form.crop].tips.irrigation} />
                <Card label="Nutrition" value={crops[form.crop].tips.nutrition} />
                <Card label="Disease watch" value={crops[form.crop].tips.disease} />
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-soft">
              <div className="border-b border-slate-100 p-6">
                <h3 className="flex items-center gap-2 text-xl font-semibold">🚜 Why this website is useful</h3>
              </div>
              <div className="space-y-3 p-6 text-sm text-slate-600">
                <Bullet>Reduces guesswork in crop care.</Bullet>
                <Bullet>Makes advisory faster and easier to understand.</Bullet>
                <Bullet>Can be extended with real weather, soil, and satellite data.</Bullet>
                <Bullet>Can support Assamese and other local languages later.</Bullet>
              </div>
            </div>
          </div>
        </div>

        {report && (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-slate-200 bg-white shadow-soft">
              <div className="border-b border-slate-100 p-6">
                <h3 className="text-2xl font-semibold">🧠 AI advisory result</h3>
                <p className="mt-1 text-sm text-slate-500">Summary for {form.crop} in {form.location} at {form.stage}.</p>
              </div>
              <div className="space-y-4 p-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <Metric title="Crop health score" value={`${report.score}/100`} tone="emerald" />
                  <Metric title="Weather risk" value={report.weatherRisk} tone="sky" />
                  <Metric title="Irrigation need" value={report.irrigationNeed} tone="amber" />
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="mb-3 text-sm font-semibold text-slate-700">⚠️ Top priority actions</div>
                  <ul className="space-y-2 text-sm leading-relaxed text-slate-600">
                    {report.priorityActions.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  {report.advice.map((item) => (
                    <div key={item} className="flex gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                      <span className="mt-0.5 text-sky-600">ℹ️</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-violet-50 p-4 text-sm text-violet-900">
                  <div className="font-semibold">Recommended next step</div>
                  <div className="mt-1">
                    If symptoms are severe or the crop is at a critical stage, connect this advisory flow to a local agri-expert,
                    geolocation, and plant-photo analysis for stronger recommendations.
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-soft">
              <div className="border-b border-slate-100 p-6">
                <h3 className="text-xl font-semibold">📈 Weekly risk trend</h3>
                <p className="mt-1 text-sm text-slate-500">Indicative advisory health score for the next 7 days.</p>
              </div>
              <div className="p-6">
                <div className="flex h-72 items-end gap-3 rounded-2xl bg-slate-50 p-4">
                  {report.weeklyTrend.map((point) => (
                    <div key={point.day} className="flex flex-1 flex-col items-center gap-2">
                      <div className="flex h-56 w-full items-end rounded-xl bg-white p-2 shadow-inner">
                        <div
                          className="w-full rounded-lg bg-emerald-500 transition-all"
                          style={{ height: `${point.score}%`, minHeight: '18%' }}
                          title={`${point.day}: ${point.score}`}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-500">{point.day}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                  Higher score means fewer immediate risks. A lower score signals stronger need for monitoring, irrigation, or pest/disease action.
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <InfoCard title="Weather integration" accent="emerald" text="Add live rainfall, temperature, and wind feeds to improve disease and irrigation alerts." />
          <InfoCard title="Multilingual support" accent="sky" text="Add Assamese, Bengali, Hindi, and local dialects so farmers can understand advice easily." />
          <InfoCard title="Photo disease diagnosis" accent="violet" text="Upload plant photos later to detect disease categories and suggest safer field actions." />
        </div>
      </section>

      <style jsx global>{`
        .input {
          width: 100%;
          border-radius: 1rem;
          border: 1px solid rgb(226 232 240);
          background: white;
          padding: 0.75rem 1rem;
          font-size: 0.95rem;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .input:focus {
          border-color: rgb(16 185 129);
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15);
        }
      `}</style>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-2">
      <span className="block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="text-sm font-medium text-slate-500">{label}</div>
      <div className="mt-1 text-sm leading-relaxed text-slate-700">{value}</div>
    </div>
  );
}

function Metric({ title, value, tone }: { title: string; value: string; tone: 'emerald' | 'sky' | 'amber' }) {
  const toneClasses = {
    emerald: 'bg-emerald-50 text-emerald-700',
    sky: 'bg-sky-50 text-sky-700',
    amber: 'bg-amber-50 text-amber-700',
  } as const;

  return (
    <div className={`rounded-2xl p-4 ${toneClasses[tone]}`}>
      <div className="text-sm text-slate-500">{title}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <span className="mt-0.5 text-emerald-500">✔</span>
      <span>{children}</span>
    </div>
  );
}

function InfoCard({ title, accent, text }: { title: string; accent: 'emerald' | 'sky' | 'violet'; text: string }) {
  const accentMap = {
    emerald: 'text-emerald-600',
    sky: 'text-sky-600',
    violet: 'text-violet-600',
  } as const;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className={`mb-2 flex items-center gap-2 font-medium ${accentMap[accent]}`}>● {title}</div>
      <p className="text-sm text-slate-600">{text}</p>
    </div>
  );
}

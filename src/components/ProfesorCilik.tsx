import React from 'react';
import { Lightbulb } from 'lucide-react';

interface ProfesorCilikProps {
  mood?: 'curious' | 'happy' | 'thinking' | 'celebrate';
  title?: string;
  message: string;
  hint1?: string;
  hint2?: string;
  showHints?: boolean;
}

export const ProfesorCilik: React.FC<ProfesorCilikProps> = ({
  mood = 'curious',
  title = 'Kata Profesor Cilik',
  message,
  hint1,
  hint2,
  showHints = false,
}) => {
  const [hintLevel, setHintLevel] = React.useState<0 | 1 | 2>(0);

  React.useEffect(() => {
    setHintLevel(0);
  }, [message, hint1, hint2]);

  return (
    <aside
      aria-label="Panduan Profesor Cilik"
      className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-4 sm:p-5"
    >
      <div className="flex flex-col sm:flex-row items-start gap-4">
        {/* Ilustrasi SVG inline Profesor Cilik bernuansa alam */}
        <div className="shrink-0 mx-auto sm:mx-0">
          <svg
            width="84"
            height="84"
            viewBox="0 0 96 96"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Ilustrasi maskot Profesor Cilik"
            className="rounded-xl bg-[#EDF5EE] border border-[#D4E4D1]"
          >
            {/* Latar daun lembut */}
            <circle cx="48" cy="50" r="36" fill="#DCFCE7" />
            <path d="M16 74C24 62 34 62 40 74" fill="#BBF7D0" />
            <path d="M62 76C68 64 78 65 82 76" fill="#BBF7D0" />

            {/* Baju lapangan hijau rimba */}
            <path
              d="M27 88C27 72 36 65 48 65C60 65 69 72 69 88H27Z"
              fill="#15803D"
            />
            {/* Kerah kemeja krem */}
            <path d="M40 65L48 73L56 65H40Z" fill="#FEF3C7" />

            {/* Kepala */}
            <circle cx="48" cy="46" r="17" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />

            {/* Kacamata bundar */}
            <circle cx="41" cy="46" r="5.5" fill="#FFFFFF" fillOpacity="0.65" stroke="#1E293B" strokeWidth="1.8" />
            <circle cx="55" cy="46" r="5.5" fill="#FFFFFF" fillOpacity="0.65" stroke="#1E293B" strokeWidth="1.8" />
            <line x1="46.5" y1="46" x2="49.5" y2="46" stroke="#1E293B" strokeWidth="1.8" />

            {/* Mata & Ekspresi */}
            <circle cx="41" cy="46" r="1.8" fill="#0F172A" />
            <circle cx="55" cy="46" r="1.8" fill="#0F172A" />
            {mood === 'thinking' ? (
              <line x1="44" y1="55" x2="52" y2="54" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path
                d={mood === 'celebrate' ? 'M41 53C43.5 58 52.5 58 55 53' : 'M43 54C45.5 57 50.5 57 53 54'}
                stroke="#78350F"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}

            {/* Topi penjelajah alam */}
            <ellipse cx="48" cy="31" rx="24" ry="5" fill="#166534" />
            <path d="M32 30C33 19 40 15 48 15C56 15 63 19 64 30H32Z" fill="#15803D" />
            {/* Pin daun kecil di topi */}
            <path d="M48 19C52 19 54 22 52 25C49 26 46 23 48 19Z" fill="#86EFAC" />

            {/* Kaca pembesar kecil di sisi kanan */}
            <circle cx="75" cy="56" r="6" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2" />
            <line x1="79" y1="61" x2="84" y2="67" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>

        {/* Teks Dialog */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#166534]">
            <span>{title}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#4B5E4E]">
              {mood === 'celebrate'
                ? 'Misi Berhasil'
                : mood === 'thinking'
                ? 'Petunjuk Penyelidikan'
                : 'Pemandu Lab Alam'}
            </span>
          </div>
          <p className="text-[15px] leading-relaxed text-[#1A261C]">{message}</p>

          {(showHints || hint1 || hint2) && (hint1 || hint2) && (
            <div className="pt-1 space-y-2">
              <div className="flex flex-wrap gap-2">
                {hint1 && hintLevel < 1 && (
                  <button
                    type="button"
                    onClick={() => setHintLevel(1)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D97706]/40 bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] transition-colors min-h-[40px]"
                  >
                    <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Minta Petunjuk 1</span>
                  </button>
                )}
                {hint2 && hintLevel === 1 && (
                  <button
                    type="button"
                    onClick={() => setHintLevel(2)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D97706]/40 bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] transition-colors min-h-[40px]"
                  >
                    <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Buka Petunjuk 2</span>
                  </button>
                )}
              </div>

              {hintLevel >= 1 && hint1 && (
                <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-sm text-[#78350F]">
                  <strong className="font-semibold">Petunjuk 1: </strong>
                  {hint1}
                </div>
              )}
              {hintLevel >= 2 && hint2 && (
                <div className="rounded-lg border border-[#FCD34D] bg-[#FEF3C7] p-3 text-sm text-[#78350F]">
                  <strong className="font-semibold">Petunjuk 2: </strong>
                  {hint2}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

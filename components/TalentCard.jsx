import Image from "next/image";

export default function TalentCard() {
  return (
    <div className="relative w-full max-w-[420px] rounded-3xl bg-white/70 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
      <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="text-lg font-semibold text-gray-800">Top Talent Match</h2>

        <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700">
          98% Match Score
        </span>
      </div>

      <div className="mb-8 flex items-center gap-4">
        <Image
          src="https://i.pravatar.cc/100"
          alt="Candidate portrait"
          width={48}
          height={48}
          sizes="48px"
          className="h-12 w-12 rounded-full object-cover"
        />
        <div>
          <p className="font-semibold text-gray-900">Elena Rodriguez</p>
          <p className="text-sm text-gray-500">Senior Cloud Architect</p>
        </div>
      </div>

      <div className="flex h-36 items-end gap-2 rounded-2xl bg-[#f3f4fb] p-4 sm:gap-4 sm:p-6">
        <div className="h-12 w-8 rounded bg-gray-300" />
        <div className="h-20 w-8 rounded bg-gray-400" />
        <div className="h-28 w-8 rounded bg-[#6c72b5]" />
        <div className="h-24 w-8 rounded bg-[#2d0b5c]" />
        <div className="h-18 w-8 rounded bg-gray-400" />
        <div className="h-32 w-8 rounded bg-[#7c82b9]" />
      </div>

      <button className="mt-6 inline-flex rounded-full bg-[#2d0b5c] px-5 py-2 text-sm text-white shadow-lg sm:absolute sm:bottom-4 sm:right-4 sm:mt-0">
        Ready to interview
      </button>
    </div>
  );
}

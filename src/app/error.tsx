'use client';

export default function Error() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center text-center text-gray-400">
      <h2 className="text-2xl font-bold text-white">Something went wrong</h2>
      <p className="mt-2">Please refresh and try again.</p>
    </div>
  );
}

export default function AdminLoadingFallback() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading section">
      <div className="border-b border-[#E4E4E7] pb-4 space-y-2">
        <div className="h-7 w-48 bg-[#E4E4E7] rounded" />
        <div className="h-3.5 w-80 bg-[#F4F4F5] rounded" />
      </div>
      <div className="bg-white border border-[#E4E4E7] rounded-xl p-6 space-y-4">
        <div className="h-4 w-full bg-[#F4F4F5] rounded" />
        <div className="h-4 w-5/6 bg-[#F4F4F5] rounded" />
        <div className="h-4 w-2/3 bg-[#F4F4F5] rounded" />
      </div>
    </div>
  );
}

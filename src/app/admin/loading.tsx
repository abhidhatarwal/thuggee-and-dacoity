export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-56 bg-[#E4DDD0] border border-[#4A3522]/25" />
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        <div className="h-20 bg-[#E4DDD0] border border-[#4A3522]/25" />
        <div className="h-20 bg-[#E4DDD0] border border-[#4A3522]/25" />
        <div className="h-20 bg-[#E4DDD0] border border-[#4A3522]/25" />
        <div className="h-20 bg-[#E4DDD0] border border-[#4A3522]/25" />
      </div>
      <div className="h-56 w-full bg-[#E4DDD0] border border-[#4A3522]/25" />
    </div>
  );
}

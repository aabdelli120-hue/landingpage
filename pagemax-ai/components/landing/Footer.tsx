export function Footer({ storeName }: { storeName?: string }) {
  return (
    <footer className="mt-auto px-12 py-10 text-center text-sm text-slate-500">
      {storeName ? <p className="font-medium text-[#0F172A]">{storeName}</p> : null}
      <p className="mt-2">صفحة مولَّدة عبر PageMax AI</p>
    </footer>
  );
}

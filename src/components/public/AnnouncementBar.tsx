interface AnnouncementBarProps {
  text: string;
}

export default function AnnouncementBar({ text }: AnnouncementBarProps) {
  return (
    <div className="w-full bg-black text-white border-b border-white/10">
      <p className="mx-auto max-w-7xl px-4 py-2 text-center text-[10px] sm:text-xs font-medium tracking-[0.16em] uppercase leading-relaxed">
        {text}
      </p>
    </div>
  );
}

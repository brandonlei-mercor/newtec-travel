import { setRequestLocale } from "next-intl/server";

/** Only the photographs actually shipped on the site, in the order they appear. */
const credits = [
  {
    title: "Ha Long Bay, sunset",
    creator: "Andrew Crump",
    license: "CC BY 2.0",
    href: "https://commons.wikimedia.org/wiki/File:Ha_Long_Bay,_sunset.jpg"
  },
  {
    title: "Halongbay panorama",
    creator: "Stephen Obermeier",
    license: "Public domain",
    href: "https://commons.wikimedia.org/wiki/File:Halongbay_panorama.jpg"
  },
  {
    title: "Jw-marriott-phu-quoc-bai-kem",
    creator: "Vivu Vietnam",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Jw-marriott-phu-quoc-bai-kem.jpg"
  },
  {
    title: "Hoi An by night",
    creator: "Andre Hospers",
    license: "CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Hoi_An_by_night.jpg"
  },
  {
    title: "One Pillar Pagoda in Hanoi, Vietnam",
    creator: "katiebordner",
    license: "CC BY 2.0",
    href: "https://commons.wikimedia.org/wiki/File:One_Pillar_Pagoda_in_Hanoi,_Vietnam_(25708058514).jpg"
  },
  {
    title: "Trang An Landscape Complex, Ninh Binh Province, Vietnam",
    creator: "Jakub Hałun",
    license: "CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Trang_An_Landscape_Complex,_Ninh_Binh_Province,_Vietnam,_20240202_1433_5283.jpg"
  },
  {
    title: "Ha Long Bay, Vietnam, View from above",
    creator: "Vyacheslav Argenberg",
    license: "CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Ha_Long_Bay,_Vietnam,_View_from_above.jpg"
  },
  {
    title: "Hội An, Chùa Cầu, 2020-01 CN-03",
    creator: "Steffen Schmitz",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:H%E1%BB%99i_An,_Ch%C3%B9a_C%E1%BA%A7u,_2020-01_CN-03.jpg"
  },
  {
    title: "Golden Bridge, Da Nang (I)",
    creator: "Supanut Arunoprayote",
    license: "CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Golden_Bridge,_Da_Nang_(I).jpg"
  },
  {
    title: "Oficina Central de Correos, Ciudad Ho Chi Minh, Vietnam, 2013-08-14, DD 06",
    creator: "Diego Delso",
    license: "CC BY-SA 3.0",
    href: "https://commons.wikimedia.org/wiki/File:Oficina_Central_de_Correos,_Ciudad_Ho_Chi_Minh,_Vietnam,_2013-08-14,_DD_06.JPG"
  },
  {
    title: "Ha Long Bay, Vietnam, Islands",
    creator: "Vyacheslav Argenberg",
    license: "CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Ha_Long_Bay,_Vietnam,_Islands.jpg"
  },
  {
    title: "Golden Gate Bridge at Purple sunset",
    creator: "Umer Sayyam",
    license: "CC0",
    href: "https://commons.wikimedia.org/wiki/File:Golden_Gate_Bridge_at_Purple_sunset.jpg"
  }
] as const;

export default async function PhotoCreditsPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isVietnamese = locale === "vi";

  return (
    <main id="main-content" className="flex-1 bg-[var(--paper)] text-[color:var(--ink)]">
      <div className="shell max-w-3xl py-16 sm:py-20">
        <p className="eyebrow">NEWTEC TRAVEL AND TOURS</p>
        <h1 className="font-display mt-4 text-3xl tracking-[-0.02em] sm:text-4xl">
          {isVietnamese ? "Nguồn ảnh" : "Photography credits"}
        </h1>
        <p className="muted mt-4 max-w-2xl leading-7">
          {isVietnamese
            ? "Các hình ảnh du lịch trên trang này được lưu cục bộ, đổi kích thước và nén lại để hiển thị trên web."
            : "Travel photographs on this site are stored locally, resized, and recompressed for web delivery."}
        </p>

        <ul className="mt-10 border-t border-[var(--line)] p-0">
          {credits.map((credit) => (
            <li
              className="grid list-none gap-2 border-b border-[var(--line)] py-5 sm:grid-cols-[1fr_auto] sm:items-center"
              key={credit.href}
            >
              <div>
                <h2 className="text-base font-bold tracking-[-0.01em]">{credit.title}</h2>
                <p className="muted mt-1 text-sm">{credit.creator}</p>
              </div>
              <a
                className="text-sm font-semibold text-[color:var(--brand)] underline-offset-4 hover:underline"
                href={credit.href}
                rel="noreferrer"
                target="_blank"
              >
                {credit.license}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

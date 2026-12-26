import { Helmet } from "react-helmet-async";
import { Check, MessageCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLocale } from "@/hooks/useLocale";
import { BRAND } from "@/lib/brand";
import { DESTINATIONS } from "@/lib/destinations";
import { PACKAGES, currentRate, dubaiToday, visiblePackages } from "@/data/packages";

const waLink = (message: string) =>
  `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(message)}`;

const formatDate = (iso: string, ar: boolean) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(ar ? "ar-AE" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

/**
 * Packages: published rates from src/data/packages.ts, then every other
 * destination as "Price on request".
 */
const Packages = () => {
  const ar = useLocale() === "ar";
  const today = dubaiToday();
  const packages = visiblePackages(PACKAGES, today);
  const covered = new Set(packages.map((p) => p.destination));
  const onRequest = DESTINATIONS.filter((d) => d.kind === "place" && !covered.has(d.slug));
  const requestLabel = ar ? "السعر عند الطلب" : "Price on request";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Helmet>
        <title>{`${ar ? "الباقات" : "Holiday Packages"} · ${BRAND.name}`}</title>
        <meta
          name="description"
          content={
            ar
              ? "أحدث باقات السفر الفاخرة. الأسعار المنشورة محدّثة، وباقي الوجهات عند الطلب عبر واتساب."
              : "Our latest luxury holiday packages with current rates. All other destinations are priced on request via WhatsApp."
          }
        />
      </Helmet>
      <Navbar />
      <main className="flex-1 pt-14">
        <section className="container mx-auto px-6 pt-16 pb-12 md:pt-20 max-w-3xl text-center">
          <h1 className="font-serif text-3xl md:text-5xl text-primary mb-5 leading-tight">
            {ar ? "باقات العطلات" : "Holiday Packages"}
          </h1>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
            {ar
              ? "الأسعار تتغير يومياً. راسلنا عبر واتساب لتأكيد السعر والتوفر لتواريخك."
              : "Rates change daily. Message us on WhatsApp to confirm the price and availability for your dates."}
          </p>
        </section>

        {packages.length > 0 && (
          <section className="container mx-auto px-6 pb-16">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((p) => {
                const rate = currentRate(p, today);
                const title = (ar && p.title_ar) || p.title_en;
                const place = DESTINATIONS.find((d) => d.slug === p.destination);
                const travel = (ar && p.travel_ar) || p.travel_en;
                const includes = (ar && p.includes_ar) || p.includes_en;
                return (
                  <article key={p.id} className="flex flex-col border border-border bg-card overflow-hidden">
                    {p.image && (
                      <img src={p.image} alt={title} loading="lazy" className="w-full aspect-[4/5] object-cover" />
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-xs text-muted-foreground mb-2">
                        {[
                          place && (ar ? place.name_ar : place.name_en),
                          p.nights && (ar ? `عدد الليالي: ${p.nights}` : `${p.nights} ${p.nights === 1 ? "night" : "nights"}`),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <h2 className="font-serif text-xl text-primary leading-snug mb-2">{title}</h2>
                      {travel && <p className="text-sm text-muted-foreground mb-4">{travel}</p>}
                      <ul className="space-y-2 mb-6">
                        {includes.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-sm text-primary/90">
                            <Check className="h-4 w-4 mt-0.5 shrink-0 text-accent-strong" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto border-t border-border pt-5">
                        {rate && p.rateValidUntil ? (
                          <>
                            <p className="font-serif text-2xl text-accent-strong">
                              {rate.currency} {rate.amount.toLocaleString("en-US")}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {(ar && rate.basis_ar) || rate.basis_en}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {ar ? "السعر صالح حتى " : "Rate valid until "}
                              {formatDate(p.rateValidUntil, ar)}
                            </p>
                          </>
                        ) : (
                          <p className="font-serif text-xl text-accent-strong">{requestLabel}</p>
                        )}
                        <a
                          href={waLink(
                            ar
                              ? `مرحباً، أرغب في الاستفسار عن باقة: ${title}`
                              : `Hello, I'm interested in this package: ${title}. Please confirm the rate and availability.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1da851] text-[#04291a] rounded-md px-5 py-3 text-sm font-medium transition-colors"
                        >
                          <MessageCircle className="h-4 w-4" />
                          {ar ? "استفسر عبر واتساب" : "Enquire on WhatsApp"}
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <section className="container mx-auto px-6 pb-20">
          {packages.length > 0 && (
            <h2 className="font-serif text-2xl md:text-3xl text-primary mb-6">
              {ar ? "وجهات أخرى" : "Other destinations"}
            </h2>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {onRequest.map((d) => {
              const name = ar ? d.name_ar : d.name_en;
              return (
                <a
                  key={d.slug}
                  href={waLink(
                    ar
                      ? `مرحباً، أرغب في معرفة سعر باقة إلى ${name}.`
                      : `Hello, I'd like a price for a package to ${name}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col border border-border bg-card p-6 hover:border-accent transition-colors"
                >
                  <span className="font-serif text-xl text-primary mb-1">{name}</span>
                  <span className="text-sm text-muted-foreground mb-5">{ar ? d.blurb_ar : d.blurb_en}</span>
                  <span className="mt-auto flex items-center justify-between gap-3 text-sm font-medium text-accent-strong">
                    {requestLabel}
                    <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden />
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Packages;

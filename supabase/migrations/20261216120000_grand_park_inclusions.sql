-- Grand Park Kodhipparu, Maldives: add the hotel (if missing) and a
-- 3-night Pool Villa package with its inclusions, valid until 24 Dec 2026.
-- Safe to run more than once: nothing is added twice.

-- 1. Hotel
INSERT INTO public.hotels (slug, name_en, name_ar, destination, country,
                           short_desc_en, short_desc_ar, is_published, tags)
SELECT 'grand-park-kodhipparu-maldives',
       'Grand Park Kodhipparu, Maldives',
       'جراند بارك كودهيبارو، المالديف',
       'Maldives', 'Maldives',
       'A 20-minute speedboat ride from Malé, with private pool villas, a Beach Club and daily yoga.',
       'على بُعد 20 دقيقة بالقارب السريع من ماليه، مع فلل بمسابح خاصة ونادٍ شاطئي ويوغا يومية.',
       true, '{}'::text[]
WHERE NOT EXISTS (
  SELECT 1 FROM public.hotels WHERE name_en ILIKE '%grand park%'
);

-- Make sure the existing Grand Park hotel (if there was one) is published.
UPDATE public.hotels SET is_published = true, updated_at = now()
WHERE name_en ILIKE '%grand park%';

-- 2. Package
INSERT INTO public.offers (hotel_id, hotel_name, destination, title, description,
                           price, currency, nights, valid_until, category,
                           is_active, display_order, features)
SELECT h.id, h.name_en, 'Maldives',
       'Grand Park Kodhipparu: 3 Nights in a Pool Villa',
       '3 nights in a Pool Villa with daily breakfast, a spa treatment, a floating breakfast and round-trip speedboat transfers. Offer valid until 24 December 2026; rates are rechecked for each request.',
       3270, 'USD', 3, DATE '2026-12-24', 'package', true, 0,
       jsonb_build_array(
         'One-time Shisha Experience at Breeze Poolside Dining & Bar (not available for children)',
         'One-time 50-minute Spa Treatment per adult per stay (not applicable to children)',
         'One-time floating breakfast, once per stay per room (Pool Villa only). Subject to weather conditions; advance reservation at the time of booking or upon arrival is highly recommended',
         'Daily breakfast at The Edge, plus the booked meal plan',
         'Combined round-trip airport transfers by speedboat on a shared basis (20 minutes)',
         'Complimentary welcome tropical fruits in the villa upon arrival',
         'Welcome drink on arrival, in-villa check-in, and a dedicated Lifestyle Host throughout the stay',
         'Complimentary two (2) bottles of water per villa daily',
         'In-villa tea and coffee making facilities',
         'Complimentary Wi-Fi access throughout the resort',
         'Complimentary use of bicycles (first come, first served)',
         'Complimentary snorkeling equipment throughout the stay',
         'Early check-in (subject to availability)',
         'Daily group Sunrise Yoga (6:00 AM) and Sunset Yoga (5:00 PM), pre-booking required, subject to availability',
         'Complimentary access to the Beach Club, including Kids Club, Gym, Yoga Pavilion, and recreational games such as billiards, table football, PlayStation station, carom, table tennis and board games'
       )
FROM public.hotels h
WHERE h.name_en ILIKE '%grand park%'
  AND NOT EXISTS (
    SELECT 1 FROM public.offers o
    WHERE o.hotel_id = h.id AND o.title = 'Grand Park Kodhipparu: 3 Nights in a Pool Villa'
  );

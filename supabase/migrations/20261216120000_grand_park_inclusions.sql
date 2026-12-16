-- Grand Park: add the stay inclusions to every active offer of the hotel
-- (all offers except the Terms & Conditions block). Inclusions already
-- present on an offer are not added twice, so this can be run more than once.

WITH inclusions(item, ord) AS (
  SELECT * FROM unnest(ARRAY[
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
  ]) WITH ORDINALITY
),
targets AS (
  SELECT o.id, COALESCE(o.features, '[]'::jsonb) AS features
  FROM public.offers o
  LEFT JOIN public.hotels h ON h.id = o.hotel_id
  WHERE (h.name_en ILIKE '%grand park%' OR o.hotel_name ILIKE '%grand park%')
    AND COALESCE(o.category, '') <> 'terms'
)
UPDATE public.offers o
SET features = t.features || COALESCE((
      SELECT jsonb_agg(to_jsonb(i.item) ORDER BY i.ord)
      FROM inclusions i
      WHERE NOT t.features @> jsonb_build_array(i.item)
    ), '[]'::jsonb),
    updated_at = now()
FROM targets t
WHERE o.id = t.id;

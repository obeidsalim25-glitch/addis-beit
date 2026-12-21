do $$
declare
  seed_owner_id uuid;
begin
  select id
  into seed_owner_id
  from public.profiles
  where role = 'host'
  order by id
  limit 1;

  if seed_owner_id is null then
    raise exception 'Create or promote a host profile before seeding demo listings.';
  end if;

  insert into public.listings (
    id,
    owner_id,
    title,
    description,
    neighborhood,
    address,
    latitude,
    longitude,
    nightly_rate,
    currency,
    status,
    property_type,
    bedrooms,
    beds,
    bathrooms,
    max_guests,
    amenities,
    images,
    weekend_rate
  )
  values
    (
      '7c2d2000-0000-4000-8000-000000000001',
      seed_owner_id,
      'Modern 2-Bedroom Suite',
      'Settle into a bright, comfortable suite in the heart of Bole. Enjoy secure access, reliable utilities and room to unwind, just minutes from cafés, restaurants and Bole Medhanialem. Whether you''re visiting Addis for work or a relaxing getaway, you''ll have high-speed Wi-Fi, a fully equipped kitchen, and 24/7 support right at your fingertips.',
      'bole',
      null,
      8.9949,
      38.7868,
      55,
      'USD',
      'active',
      'Apartment',
      2,
      2,
      2,
      4,
      array['Wi-Fi', 'Fully equipped kitchen', 'Secure access', 'Reliable utilities', '24/7 support', 'Hot water', 'Bed linen', 'Coffee maker', 'Fridge', 'TV', 'Towels', 'Hair dryer', 'Air conditioning', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Washing machine', 'Hangers'],
      '{}',
      55
    ),
    (
      '7c2d2000-0000-4000-8000-000000000002',
      seed_owner_id,
      'Kazanchis City Retreat',
      'Sun-drenched residence steps from the UN ECA headquarters and Kazanchis hotels. Designed for business travelers and families seeking calm, reliable comfort. Includes backup generator power, reserve water tanks, high-speed fiber Wi-Fi, and 24/7 Addis Beit support.',
      'kazanchis',
      null,
      9.0185,
      38.7618,
      80,
      'USD',
      'active',
      'Apartment',
      2,
      2,
      2,
      4,
      array['Backup generator', 'Reserve water tanks', 'High-speed fiber Wi-Fi', '24/7 Addis Beit support', 'Hot water', 'Bed linen', 'Coffee maker', 'Mini fridge', 'TV', 'Towels', 'Hair dryer', 'Air conditioning', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Essentials', 'Hangers', 'Washing machine'],
      '{}',
      80
    ),
    (
      '7c2d2000-0000-4000-8000-000000000003',
      seed_owner_id,
      'The CMC Residence',
      'Generous 3-bedroom residence in peaceful CMC with private balcony, modern kitchen, and dedicated workspace for longer stays in Addis Ababa. Equipped with uninterrupted utilities, 24/7 compound security, and reserved parking.',
      'cmc',
      null,
      9.0268,
      38.8421,
      110,
      'USD',
      'active',
      'Apartment',
      3,
      3,
      2,
      6,
      array['Private balcony', 'Modern kitchen', 'Dedicated workspace', '24/7 security', 'Reserved parking', 'Hot water', 'Bed linen', 'Coffee maker', 'Fridge', 'TV', 'Towels', 'Hair dryer', 'Air conditioning', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Essentials', 'Washing machine'],
      '{}',
      110
    ),
    (
      '7c2d2000-0000-4000-8000-000000000004',
      seed_owner_id,
      'Old Airport Garden Suite',
      'Quiet, leafy 1-bedroom garden suite in Old Airport, ideal for solo guests and couples looking for privacy and quick access to diplomatic areas. Features keypad self check-in, reliable backup utilities, and a serene back garden.',
      'oldAirport',
      null,
      8.9834,
      38.7254,
      40,
      'USD',
      'active',
      'Apartment',
      1,
      1,
      1,
      2,
      array['Keypad self check-in', 'Backup utilities', 'Garden', 'Hot water', 'Bed linen', 'Coffee maker', 'Mini fridge', 'TV', 'Towels', 'Hair dryer', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Essentials', 'Hangers'],
      '{}',
      40
    ),
    (
      '7c2d2000-0000-4000-8000-000000000005',
      seed_owner_id,
      'Bole Atlas Terrace Loft',
      'Contemporary loft in Bole Atlas minutes from Bole International Airport, top coffee roasters, and restaurants. Includes smart keypad entry, dedicated work desk, and backup power & water.',
      'bole',
      null,
      8.9949,
      38.7868,
      75,
      'USD',
      'active',
      'Apartment',
      2,
      2,
      2,
      4,
      array['Smart keypad entry', 'Dedicated work desk', 'Backup power', 'Backup water', 'Wi-Fi', 'Hot water', 'Bed linen', 'Coffee maker', 'Fridge', 'TV', 'Towels', 'Hair dryer', 'Air conditioning', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Essentials'],
      '{}',
      75
    ),
    (
      '7c2d2000-0000-4000-8000-000000000006',
      seed_owner_id,
      'Kazanchis Diplomatic Flat',
      'High-floor diplomatic apartment in Kazanchis with panoramic city views, 24/7 security guard, and high-speed Wi-Fi. Built for effortless business and diplomatic stays in Addis Ababa.',
      'kazanchis',
      null,
      9.0185,
      38.7618,
      95,
      'USD',
      'active',
      'Apartment',
      2,
      2,
      2,
      4,
      array['Panoramic city views', '24/7 security', 'High-speed Wi-Fi', 'Hot water', 'Bed linen', 'Coffee maker', 'Fridge', 'TV', 'Towels', 'Hair dryer', 'Air conditioning', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Essentials'],
      '{}',
      95
    )
  on conflict (id) do nothing;
end;
$$;

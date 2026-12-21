update public.listings as listing
set amenities = demo.amenities
from (
  values
    (
      '7c2d2000-0000-4000-8000-000000000001'::uuid,
      array['Wi-Fi', 'Fully equipped kitchen', 'Secure access', 'Reliable utilities', '24/7 support', 'Hot water', 'Bed linen', 'Coffee maker', 'Fridge', 'TV', 'Towels', 'Hair dryer', 'Air conditioning', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Washing machine', 'Hangers']::text[]
    ),
    (
      '7c2d2000-0000-4000-8000-000000000002'::uuid,
      array['Backup generator', 'Reserve water tanks', 'High-speed fiber Wi-Fi', '24/7 Addis Beit support', 'Hot water', 'Bed linen', 'Coffee maker', 'Mini fridge', 'TV', 'Towels', 'Hair dryer', 'Air conditioning', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Essentials', 'Hangers', 'Washing machine']::text[]
    ),
    (
      '7c2d2000-0000-4000-8000-000000000003'::uuid,
      array['Private balcony', 'Modern kitchen', 'Dedicated workspace', '24/7 security', 'Reserved parking', 'Hot water', 'Bed linen', 'Coffee maker', 'Fridge', 'TV', 'Towels', 'Hair dryer', 'Air conditioning', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Essentials', 'Washing machine']::text[]
    ),
    (
      '7c2d2000-0000-4000-8000-000000000004'::uuid,
      array['Keypad self check-in', 'Backup utilities', 'Garden', 'Hot water', 'Bed linen', 'Coffee maker', 'Mini fridge', 'TV', 'Towels', 'Hair dryer', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Essentials', 'Hangers']::text[]
    ),
    (
      '7c2d2000-0000-4000-8000-000000000005'::uuid,
      array['Smart keypad entry', 'Dedicated work desk', 'Backup power', 'Backup water', 'Wi-Fi', 'Hot water', 'Bed linen', 'Coffee maker', 'Fridge', 'TV', 'Towels', 'Hair dryer', 'Air conditioning', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Essentials']::text[]
    ),
    (
      '7c2d2000-0000-4000-8000-000000000006'::uuid,
      array['Panoramic city views', '24/7 security', 'High-speed Wi-Fi', 'Hot water', 'Bed linen', 'Coffee maker', 'Fridge', 'TV', 'Towels', 'Hair dryer', 'Air conditioning', 'Microwave', 'Cooking basics', 'Dishes & cutlery', 'Essentials']::text[]
    )
) as demo(id, amenities)
where listing.id = demo.id;

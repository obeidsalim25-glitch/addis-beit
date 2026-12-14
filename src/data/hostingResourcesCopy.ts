export interface HostingGuideSection {
  title: string;
  points: string[];
  actionLabel: string;
  action: 'listings' | 'create';
}

export interface HostingResourcesCopy {
  title: string;
  subtitle: string;
  brand: string;
  sections: HostingGuideSection[];
  support: string;
}

export const HOSTING_RESOURCES_COPY: HostingResourcesCopy = {
  title: 'Hosting resources',
  subtitle: 'Practical guides for welcoming guests in Addis Ababa.',
  brand: 'Addis Beit',
  sections: [
    {
      title: 'Prepare your apartment',
      points: [
        'Take clear photos in natural daylight and show each room honestly.',
        'Share the Wi-Fi network and password before arrival.',
        'Explain backup generator or inverter power, including which outlets it supports.',
        'Confirm water availability, storage, and hot-water arrangements.',
        'Write clear house rules for visitors, smoking, and quiet hours.',
      ],
      actionLabel: 'Create a new listing',
      action: 'create',
    },
    {
      title: 'Check-in and guest arrival',
      points: [
        'Send a map pin and recognizable compound or street landmarks; Addis addresses can be hard to find.',
        'Explain exactly where to collect the key and what to tell the guard or compound staff.',
        'Coordinate Bole Airport arrivals: ask for the flight arrival time and confirm the pickup or handoff plan.',
      ],
      actionLabel: 'View your listings',
      action: 'listings',
    },
    {
      title: 'Pricing, deposits, and payouts',
      points: [
        'State clearly when the 30% deposit option is due and how the remaining balance will be paid.',
        'Agree in advance whether you accept Telebirr or local bank transfers.',
        'For USD or ETB cash payments, confirm the currency, amount, and handoff time with the guest.',
      ],
      actionLabel: 'Review your listing',
      action: 'listings',
    },
    {
      title: 'Calendar and response speed',
      points: [
        'Keep availability and nightly prices up to date; block dates booked elsewhere.',
        'Review new booking requests promptly and confirm as soon as your calendar is accurate.',
        'Reply to guest questions quickly, especially about arrival, power, and water.',
      ],
      actionLabel: 'View your listings',
      action: 'listings',
    },
  ],
  support: 'Contact Host Support',
};

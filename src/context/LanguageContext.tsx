import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform, type TextStyle, type ViewStyle } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { hapticSelection } from '@/utils/haptics';
import { ADDIS_BEIT_SUPPORT_PHONE } from '@/constants/contact';
import { type AmenityTranslations } from '@/utils/amenityLocalization';

const LANGUAGE_STORAGE_KEY = '@addis_beit/language';

export type Language = 'en' | 'ar';
export type NeighborhoodKey = 'bole' | 'fiyalBet' | 'kazanchis' | 'cmc' | 'oldAirport';

interface Translations {
  brandFirst: string;
  brandSecond: string;
  brandFull: string;
  languageBadge: string;
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  searchInputPlaceholder: string;
  clearSearch: string;
  noSearchResults: string;
  sections: {
    mostRelevant: string;
    popularBole: string;
    popularFiyalBet: string;
    popularKazanchis: string;
    searchResults: string;
  };
  neighborhoods: Record<NeighborhoodKey, string>;
  card: {
    selfCheckIn: string;
    perNight: string;
    beds: (count: number) => string;
    baths: (count: number) => string;
    guests: (count: number) => string;
  };
  listingText: {
    originalIn: (language: Language) => string;
  };
  whyBook: {
    eyebrow: string;
    heading: string;
    description: string;
    items: {
      verifiedHostsTitle: string;
      verifiedHostsDesc: string;
      whatsappCoordinationTitle: string;
      whatsappCoordinationDesc: string;
      clearPricingTitle: string;
      clearPricingDesc: string;
    };
  };
  payment: {
    eyebrow: string;
    heading: string;
    telebirr: string;
    bankTransfer: string;
    deposit: string;
  };
  welcome: {
    eyebrow: string;
    heading: string;
    description: string;
    startExploring: string;
  };
  owners: {
    eyebrow: string;
    heading: string;
    description: string;
    cta: string;
  };
  footer: {
    whatsappPrefix: string;
    phone: string;
    copyright: string;
  };
  tabs: {
    explore: string;
    saved: string;
    trips: string;
    profile: string;
  };
  notifications: {
    bookingUpdates: string;
    unreadCount: (count: number) => string;
    loading: string;
    error: string;
    empty: string;
    retry: string;
    openHint: string;
    markReadError: string;
  };
  details: {
    guestsPill: (count: number) => string;
    bedroomsPill: (count: number) => string;
    bedsPill: (count: number) => string;
    bathsPill: (count: number) => string;
    managedBy: string;
    highlights: {
      selfCheckInTitle: string;
      selfCheckInDesc: string;
      utilitiesTitle: string;
      utilitiesDesc: string;
      workReadyTitle: string;
      workReadyDesc: string;
    };
    aboutTitle: string;
    showMore: string;
    whereSleep: string;
    bedroomTitle: string;
    livingRoomTitle: string;
    amenitiesTitle: string;
    showAllAmenities: string;
    amenityLabels: {
      wifi: string;
      kitchen: string;
      washer: string;
      hotWater: string;
      backupPower: string;
      backupParking: string;
      securityGuard: string;
      workspace: string;
    };
    selectDates: string;
    checkInLabel: string;
    checkOutLabel: string;
    addDate: string;
    calendarHint: string;
    usdPerNight: string;
    months: {
      november: string;
      december: string;
      novemberYear: string;
      decemberYear: string;
      novShort: string;
      decShort: string;
      fullNames: string[];
      shortNames: string[];
    };
    weekdays: string[];
    locationTitle: string;
    locationNote: string;
    airportDriveEstimate: (distanceKm: string, estimatedMinutes: number) => string;
    rulesTitle: string;
    rules: {
      checkIn: string;
      noSmoking: string;
      noParties: string;
      quietHours: string;
      idRequired: string;
      safetyDisclosures: string;
      outdoorCameras: string;
      noiseMonitor: string;
      weapons: string;
    };
    cancellationLead: string;
    cancellationBanner: string;
    reviewsTitle: string;
    newApartmentBadge: string;
    reviewsNote: string;
    reviewsEmptyTitle: string;
    reviewsEmptySubtitle: string;
    leaveReview: string;
    reviewModalTitle: string;
    reviewRatingPrompt: string;
    reviewStarLabel: (rating: number) => string;
    reviewRatingRequired: string;
    reviewSelectedRating: (rating: number) => string;
    reviewCommentLabel: string;
    reviewCommentPlaceholder: string;
    reviewSubmit: string;
    reviewSubmitting: string;
    reviewCancel: string;
    reviewClose: string;
    reviewSaveError: string;
    reviewLoadError: string;
    retryReviews: string;
    reviewsLoading: string;
    reviewAuthor: string;
    reviewSummary: (rating: string, count: number) => string;
    chooseDatesPrompt: string;
    nightsSelected: (nights: number) => string;
    bookButton: string;
    reserveButton: string;
    showAllPhotos: string;
    showLess: string;
    verifiedHost: string;
    openInMaps: string;
    approximateArea: string;
    quickSelect: {
      weekend: string;
      week1: string;
      week2: string;
      month1: string;
      longStayHint: string;
    };
  };
  amenitiesModal: {
    title: string;
    categories: {
      scenic: string;
      bathroom: string;
      bedroom: string;
      safety: string;
      internet: string;
      kitchen: string;
      utilities: string;
      services: string;
      outdoor: string;
      other: string;
      notIncluded: string;
    };
    items: AmenityTranslations;
  };
  photoTour: {
    title: string;
    checkAvailability: string;
    allPhotos: string;
    kitchenAndDining: string;
    photoCount: (count: number) => string;
    previousPhoto: string;
    nextPhoto: string;
    loadError: string;
    retry: string;
    emptyPhotos: string;
    sections: {
      bedroom: string;
      livingRoom: string;
      kitchenette: string;
      fullBathroom: string;
      balcony: string;
      kitchen: string;
      diningArea: string;
      exterior: string;
      additionalPhotos: string;
    };
  };
  priceModal: {
    title: string;
    nightlyRate: string;
    nightsCalculation: (rate: number, nights: number) => string;
    subtotal: string;
    cleaningFee: string;
    totalUsd: string;
    deposit30: string;
    depositNotice: string;
  };
  searchModal: {
    title: string;
    allNeighborhoods: string;
    neighborhoodLabel: string;
    keywordLabel: string;
    datesLabel: string;
    guestsLabel: string;
    clearAll: string;
    showStays: (count: number) => string;
    noMatchesHint: string;
  };
  guestModal: {
    title: string;
    done: string;
    adults: string;
    adultsDesc: string;
    children: string;
    childrenDesc: string;
    infants: string;
    infantsDesc: string;
    summary: (adults: number, children: number, infants: number) => string;
  };
  checkout: {
    help: string;
    eyebrow: string;
    title: string;
    yourTrip: string;
    edit: string;
    editModalTitle: string;
    saveChanges: string;
    chooseYourDates: string;
    guestDetails: string;
    leadGuestHint: string;
    fullName: string;
    emailAddress: string;
    phoneNumber: string;
    priceDetails: string;
    arrivalTimeTitle: string;
    arrivalSlots: {
      morning: string;
      afternoon: string;
      evening: string;
      lateNight: string;
    };
    nextButton: string;
    creatingBooking: string;
    bookingCreateError: string;
    listingUnavailable: string;
    specSummary: (bedrooms: number, beds: number, baths: number) => string;
  };
  reserved: {
    badge: (ref: string) => string;
    title: string;
    subtitle: string;
    bookingSummary: string;
    leadGuest: string;
    includesCleaning: (fee: number) => string;
    whatHappensNext: string;
    steps: {
      step1Title: string;
      step1Desc: string;
      step2Title: string;
      step3Title: string;
      step4Title: string;
    };
    freeCancellationTitle: string;
    freeCancellationDesc: string;
    viewTripStatus: string;
    backToHome: string;
    helpFooter: string;
  };
  placeholders: {
    savedTitle: string;
    savedSubtitle: string;
    tripsTitle: string;
    tripsSubtitle: string;
    profileTitle: string;
    profileSubtitle: string;
    apartmentTitle: string;
    apartmentBack: string;
  };
  savedScreen: {
    title: string;
    subtitle: string;
    loading: string;
    loadError: string;
    retry: string;
    saveError: string;
    unavailable: string;
    emptyTitle: string;
    emptyBody: string;
    exploreStays: string;
  };
  tripsScreen: {
    title: string;
    subtitle: string;
    tabUpcoming: (count: number) => string;
    tabPast: (count: number) => string;
    tabCanceled: (count: number) => string;
    emptyUpcomingTitle: string;
    emptyUpcomingBody: string;
    emptyPastTitle: string;
    emptyPastBody: string;
    canceledEmptyTitle: string;
    canceledEmptyBody: string;
    exploreApartments: string;
    bookingsLoading: string;
    bookingsLoadError: string;
    retryBookings: string;
    listingUnavailable: string;
    checkInInstructionsPending: string;
    checkOutInstructionsPending: string;
    checkInInstructionsTitle: string;
    checkOutInstructionsTitle: string;
    pendingHostBadge: (ref: string) => string;
    confirmedBadge: (ref: string) => string;
    declinedBadge: (ref: string) => string;
    pastBadge: (ref: string) => string;
    completedBadge: (ref: string) => string;
    canceledBadge: (ref: string) => string;
    cancelRequest: string;
    cancelReservation: string;
    cancelConfirmTitle: string;
    cancelConfirmBody: string;
    cancelConfirmAction: string;
    cancelingBooking: string;
    keepBooking: string;
    cancelBookingError: string;
    depositDue: (amount: number) => string;
    completePaymentCta: string;
    viewListingCta: string;
    whatsappModalTitle: string;
    whatsappModalBody: (ref: string, deposit: number) => string;
    depositDueLabel: (amount: number) => string;
    whatsAppOpenError: string;
    openWhatsAppCta: string;
    backToTripCta: string;
  };
}

const translations: Record<Language, Translations> = {
  en: {
    brandFirst: 'Addis ',
    brandSecond: 'Beit',
    brandFull: 'Addis Beit',
    languageBadge: 'EN',
    heroEyebrow: 'ADDIS ABABA, ETHIOPIA',
    heroTitleLine1: 'Stay in Addis,',
    heroTitleLine2: 'Hassle-Free',
    heroSubtitle: 'Vetted furnished homes across Addis Ababa.',
    searchPlaceholder: 'Start your search',
    searchInputPlaceholder: 'Search Bole, Fiyal Bet, Kazanchis, CMC, Old Airport...',
    clearSearch: 'Clear',
    noSearchResults: 'No apartments matched your search.',
    sections: {
      mostRelevant: 'The most relevant',
      popularBole: 'Popular homes in Bole',
      popularFiyalBet: 'Popular homes in Fiyal Bet',
      popularKazanchis: 'Popular homes in Kazanchis',
      searchResults: 'Matching stays',
    },
    neighborhoods: {
      bole: 'Bole',
      fiyalBet: 'Fiyal Bet',
      kazanchis: 'KAZANCHIS',
      cmc: 'CMC',
      oldAirport: 'OLD AIRPORT',
    },
    card: {
      selfCheckIn: 'Self Check-in',
      perNight: '/ night',
      beds: (count) => `${count} ${count === 1 ? 'bed' : 'beds'}`,
      baths: (count) => `${count} ${count === 1 ? 'bath' : 'baths'}`,
      guests: (count) => `${count} ${count === 1 ? 'guest' : 'guests'}`,
    },
    listingText: {
      originalIn: (language) =>
        language === 'ar' ? 'Original in Arabic' : 'Original in English',
    },
    whyBook: {
      eyebrow: 'THE ADDIS BEIT STANDARD',
      heading: 'Why Book With Us',
      description: 'Vetted stays, clear pricing, 30% upfront.',
      items: {
        verifiedHostsTitle: 'Verified Hosts',
        verifiedHostsDesc: 'ID-checked owners & vetted stays',
        whatsappCoordinationTitle: 'WhatsApp Coordination',
        whatsappCoordinationDesc: 'Booking & check-in support',
        clearPricingTitle: 'Clear Pricing',
        clearPricingDesc: 'ETB/USD, 30% upfront deposit',
      },
    },
    payment: {
      eyebrow: 'PAY YOUR WAY',
      heading: 'Flexible Payment Options',
      telebirr: 'Telebirr',
      bankTransfer: 'Bank Transfer',
      deposit: '30% Deposit',
    },
    welcome: {
      eyebrow: 'WELCOME TO ADDIS BEIT',
      heading: 'A better way to stay in Addis',
      description: 'Vetted stays, clear pricing, 30% upfront deposit.',
      startExploring: 'Start exploring',
    },
    owners: {
      eyebrow: 'FOR OWNERS',
      heading: 'Have a place in Addis?',
      description: 'List your furnished home on Addis Beit.',
      cta: 'List your place',
    },
    footer: {
      whatsappPrefix: 'WhatsApp:',
      phone: ADDIS_BEIT_SUPPORT_PHONE,
      copyright: '© 2026 Addis Beit. All rights reserved.',
    },
    tabs: {
      explore: 'Explore',
      saved: 'Saved',
      trips: 'Trips',
      profile: 'Profile',
    },
    notifications: {
      bookingUpdates: 'Booking updates',
      unreadCount: (count) => `${count} unread`,
      loading: 'Loading booking updates…',
      error: 'Booking updates could not be loaded.',
      empty: 'You have no booking updates yet.',
      retry: 'Try again',
      openHint: 'Marks this update as read and opens the related page.',
      markReadError: 'This update could not be marked as read. Try again.',
    },
    details: {
      guestsPill: (count) => `${count} Guests`,
      bedroomsPill: (count) => `${count} ${count === 1 ? 'Bedroom' : 'Bedrooms'}`,
      bedsPill: (count) => `${count} ${count === 1 ? 'Bed' : 'Beds'}`,
      bathsPill: (count) => `${count} ${count === 1 ? 'Bath' : 'Baths'}`,
      managedBy: 'Managed by Addis Beit',
      highlights: {
        selfCheckInTitle: 'Self Check-in',
        selfCheckInDesc: 'Keypad entry',
        utilitiesTitle: 'Uninterrupted Utilities',
        utilitiesDesc: 'Backup generator & water tank',
        workReadyTitle: 'Work-Ready',
        workReadyDesc: 'High-speed Wi-Fi & dedicated desk',
      },
      aboutTitle: 'About this space',
      showMore: 'Show more',
      whereSleep: 'Where you’ll sleep',
      bedroomTitle: 'Bedroom',
      livingRoomTitle: 'Living room',
      amenitiesTitle: 'Amenities',
      showAllAmenities: 'Show all amenities',
      amenityLabels: {
        wifi: 'Wi-Fi',
        kitchen: 'Kitchen',
        washer: 'Washing Machine',
        hotWater: 'Hot Water',
        backupPower: 'Backup Power',
        backupParking: 'Backup Parking',
        securityGuard: '24/7 Security Guard',
        workspace: 'Dedicated Workspace',
      },
      selectDates: 'Select dates',
      checkInLabel: 'CHECK-IN',
      checkOutLabel: 'CHECK-OUT',
      addDate: 'Add date',
      calendarHint: 'Tap a check-in date, then a later check-out date.',
      usdPerNight: 'USD / night',
      months: {
        november: 'November',
        december: 'December',
        novemberYear: 'November 2026',
        decemberYear: 'December 2026',
        novShort: 'Nov',
        decShort: 'Dec',
        fullNames: [
          'January',
          'February',
          'March',
          'April',
          'May',
          'June',
          'July',
          'August',
          'September',
          'October',
          'November',
          'December',
        ],
        shortNames: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      },
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      locationTitle: "Where you'll be",
      locationNote: 'Exact address is shared after booking confirmation.',
      airportDriveEstimate: (distanceKm, estimatedMinutes) =>
        `~${distanceKm} km · ~${estimatedMinutes} min drive to Bole Airport`,
      rulesTitle: 'House rules & cancellation',
      rules: {
        checkIn: 'Flexible check-in/out — coordinated on WhatsApp after booking',
        noSmoking: 'No smoking',
        noParties: 'No parties or events',
        quietHours: 'Quiet hours after 10 PM',
        idRequired: 'Passport or ID required at check-in',
        safetyDisclosures: 'Safety disclosures',
        outdoorCameras: 'Outdoor security cameras',
        noiseMonitor: 'Noise-level monitor',
        weapons: 'Weapons on the property',
      },
      cancellationLead: '30% deposit secures your reservation.',
      cancellationBanner:
        'Cancellation & refund terms are confirmed via WhatsApp before payment.',
      reviewsTitle: 'Reviews',
      newApartmentBadge: 'New Apartment',
      reviewsNote: 'Reviews can only be submitted by guests who have completed their stay.',
      reviewsEmptyTitle: 'Be among the first to stay',
      reviewsEmptySubtitle: 'A new space. Your next Addis experience.',
      leaveReview: 'Leave a review',
      reviewModalTitle: 'Share your stay',
      reviewRatingPrompt: 'Choose a rating',
      reviewStarLabel: (rating) => `${rating} out of 5 stars`,
      reviewRatingRequired: 'Select a star rating to submit.',
      reviewSelectedRating: (rating) => `${rating} out of 5`,
      reviewCommentLabel: 'Your review (optional)',
      reviewCommentPlaceholder: 'What should future guests know?',
      reviewSubmit: 'Submit review',
      reviewSubmitting: 'Submitting...',
      reviewCancel: 'Cancel',
      reviewClose: 'Close review form',
      reviewSaveError: 'Could not save your review. Please try again.',
      reviewLoadError: 'Reviews could not load.',
      retryReviews: 'Try again',
      reviewsLoading: 'Loading reviews...',
      reviewAuthor: 'You',
      reviewSummary: (rating, count) =>
        `${rating} · ${count.toLocaleString('en-US')} ${count === 1 ? 'review' : 'reviews'}`,
      chooseDatesPrompt: 'Choose your dates',
      nightsSelected: (nights) => `${nights} ${nights === 1 ? 'night' : 'nights'}`,
      bookButton: 'Book',
      reserveButton: 'Reserve',
      showAllPhotos: 'Show all photos',
      showLess: 'Show less',
      verifiedHost: 'Verified Host',
      openInMaps: 'Open in Maps',
      approximateArea: 'Approximate neighborhood area · Exact address shared after booking.',
      quickSelect: {
        weekend: 'Weekend',
        week1: '1 Week',
        week2: '2 Weeks',
        month1: '1 Month',
        longStayHint: 'Long-stay rates available for 7+ nights',
      },
    },
    amenitiesModal: {
      title: 'What this place offers',
      categories: {
        scenic: 'Scenic views',
        bathroom: 'Bathroom',
        bedroom: 'Bedroom',
        safety: 'Privacy and safety',
        internet: 'Internet and office',
        kitchen: 'Kitchen and dining',
        utilities: 'Utilities',
        services: 'Services and support',
        outdoor: 'Outdoor',
        other: 'Other amenities',
        notIncluded: 'Not Included',
      },
      items: {
        cityView: 'City Skyline view',
        hotWater: 'Hot Water',
        washer: 'Washing machine',
        essentials: 'Essentials',
        tv: 'TV',
        iron: 'Iron',
        bedLinen: 'Bed linen',
        hangers: 'Hangers',
        doorLock: 'Lock on every door',
        cctv: 'Exterior security cameras on property',
        wifi: 'Wi-Fi',
        workspace: 'Dedicated Workspace',
        fridge: 'Fridge',
        miniFridge: 'Mini fridge',
        coffeeMaker: 'Coffee maker',
        balcony: 'Balcony',
        backGarden: 'Back garden',
        airConditioning: 'Air conditioning',
        fullyEquippedKitchen: 'Fully equipped kitchen',
        secureAccess: 'Secure access',
        reliableUtilities: 'Reliable utilities',
        support: '24/7 support',
        addisBeitSupport: '24/7 Addis Beit support',
        towels: 'Towels',
        hairDryer: 'Hair dryer',
        microwave: 'Microwave',
        cookingBasics: 'Cooking basics',
        dishesCutlery: 'Dishes & cutlery',
        backupGenerator: 'Backup generator',
        reserveWaterTanks: 'Reserve water tanks',
        securityGuard: '24/7 security',
        reservedParking: 'Reserved parking',
        privateBalcony: 'Private balcony',
        modernKitchen: 'Modern kitchen',
        keypadCheckIn: 'Keypad self check-in',
        backupUtilities: 'Backup utilities',
        smartKeypadEntry: 'Smart keypad entry',
        backupPower: 'Backup power',
        backupWater: 'Backup water',
        garden: 'Garden',
      },
    },
    photoTour: {
      title: 'Photo tour',
      checkAvailability: 'Check availability',
      allPhotos: 'All photos',
      kitchenAndDining: 'Kitchen & dining',
      photoCount: (count) => `${count} ${count === 1 ? 'photo' : 'photos'}`,
      previousPhoto: 'Previous photo',
      nextPhoto: 'Next photo',
      loadError: 'Photos could not be loaded.',
      retry: 'Try again',
      emptyPhotos: 'No photos have been uploaded for this listing yet.',
      sections: {
        bedroom: 'Bedroom',
        livingRoom: 'Living room',
        kitchenette: 'Kitchenette',
        fullBathroom: 'Full bathroom',
        balcony: 'Balcony',
        kitchen: 'Kitchen',
        diningArea: 'Dining area',
        exterior: 'Exterior',
        additionalPhotos: 'Additional photos',
      },
    },
    priceModal: {
      title: 'Price details',
      nightlyRate: 'Nightly rate',
      nightsCalculation: (rate, nights) => `$${rate} × ${nights} ${nights === 1 ? 'night' : 'nights'}`,
      subtotal: 'Stay subtotal',
      cleaningFee: 'Cleaning fee',
      totalUsd: 'Total · USD',
      deposit30: '30% deposit due to reserve',
      depositNotice: 'Pay 30% now to lock your dates, and the balance upon check-in.',
    },
    searchModal: {
      title: 'Find your stay',
      allNeighborhoods: 'All',
      neighborhoodLabel: 'Neighborhood',
      keywordLabel: 'Search by area or apartment',
      datesLabel: 'Select dates',
      guestsLabel: 'Guests',
      clearAll: 'Clear all',
      showStays: (count) => `Show ${count} ${count === 1 ? 'stay' : 'stays'}`,
      noMatchesHint: 'Try adjusting your neighborhood, dates, or guest count.',
    },
    guestModal: {
      title: 'Guests',
      done: 'Done',
      adults: 'Adults',
      adultsDesc: 'Ages 13 or above',
      children: 'Children',
      childrenDesc: 'Ages 2–12',
      infants: 'Infants',
      infantsDesc: 'Under 2',
      summary: (adults, children, infants) =>
        `Adults ${adults} · Children ${children} · Infants ${infants}`,
    },
    checkout: {
      help: 'Help',
      eyebrow: 'YOUR STAY · LOCAL PAYMENT',
      title: 'Checkout',
      yourTrip: 'Your trip',
      edit: 'Edit',
      editModalTitle: 'Edit dates & guests',
      saveChanges: 'Save',
      chooseYourDates: 'Choose your dates',
      guestDetails: 'Guest details',
      leadGuestHint: 'Lead guest · Use the name on your ID.',
      fullName: 'Full name',
      emailAddress: 'Email address',
      phoneNumber: 'Phone number',
      priceDetails: 'Price details',
      arrivalTimeTitle: 'Expected Arrival Time',
      arrivalSlots: {
        morning: 'Morning',
        afternoon: 'Afternoon',
        evening: 'Evening',
        lateNight: 'Late Night',
      },
      nextButton: 'Next',
      creatingBooking: 'Creating booking…',
      bookingCreateError: 'We could not save your booking. Please try again.',
      listingUnavailable:
        "This demo apartment isn't in Supabase yet, so it can't be booked online.",
      specSummary: (bedrooms, beds, baths) =>
        `${bedrooms} bedrooms · ${beds} beds · ${baths} baths`,
    },
    reserved: {
      badge: (ref) => `Pending host approval • Ref: ${ref}`,
        title: 'Request sent to host',
        subtitle: 'Your booking is pending host approval. You can pay after the host confirms.',
      bookingSummary: 'Booking summary',
      leadGuest: 'LEAD GUEST',
      includesCleaning: (fee) => `Includes $${fee} cleaning fee`,
      whatHappensNext: 'What happens next',
      steps: {
        step1Title: 'Now — Waiting for host approval',
        step1Desc: 'We will notify you when the host responds. Payment comes after approval.',
        step2Title: 'After approval — Complete payment',
        step3Title: 'After payment — Receive check-in details',
        step4Title: 'After check-out — Leave a review',
      },
      freeCancellationTitle: 'Free cancellation',
      freeCancellationDesc: 'Cancel up to 48 hours before check-in.',
      viewTripStatus: 'View booking status',
      backToHome: 'Back to Home',
      helpFooter: 'Need a hand? Tap Help above.',
    },
    placeholders: {
      savedTitle: 'Saved stays',
      savedSubtitle: 'Tap the heart on any apartment to keep it here.',
      tripsTitle: 'Your trips',
      tripsSubtitle: 'Upcoming and past Addis Beit stays will appear here.',
      profileTitle: 'Profile',
      profileSubtitle: 'Switch language or manage your Addis Beit preferences.',
      apartmentTitle: 'Apartment Details',
      apartmentBack: 'Back to Explore',
    },
    savedScreen: {
      title: 'Saved',
      subtitle: 'Your bookmarked stays in Addis Ababa',
      loading: 'Loading your saved stays…',
      loadError: 'Your saved stays could not be loaded.',
      retry: 'Try again',
      saveError: 'This stay could not be saved. Please try again.',
      unavailable: 'Preview stays cannot be saved yet.',
      emptyTitle: 'No saved stays yet',
      emptyBody:
        'Save a live apartment listing to keep it here for later.',
      exploreStays: 'Explore stays',
    },
    tripsScreen: {
      title: 'Trips',
      subtitle: 'Your upcoming and past stays in Addis Ababa',
      tabUpcoming: (count) => `Upcoming (${count})`,
      tabPast: (count) => `Past (${count})`,
      tabCanceled: (count) => `Canceled (${count})`,
      emptyUpcomingTitle: 'No upcoming trips',
      emptyUpcomingBody: 'Your stays will appear here after you book an apartment.',
      emptyPastTitle: 'No past trips',
      emptyPastBody: 'Completed stays will appear here.',
      canceledEmptyTitle: 'No canceled trips',
      canceledEmptyBody: 'Canceled reservations will appear here.',
      exploreApartments: 'Explore apartments',
      bookingsLoading: 'Loading your trips…',
      bookingsLoadError: 'We could not load your trips.',
      retryBookings: 'Try again',
      listingUnavailable: 'Listing details are unavailable.',
      checkInInstructionsPending: 'Your host will share access details before check-in.',
      checkOutInstructionsPending: 'Your host will share check-out instructions before departure.',
      checkInInstructionsTitle: 'Check-in instructions',
      checkOutInstructionsTitle: 'Check-out instructions',
      pendingHostBadge: (ref) => `Pending host approval • Ref: ${ref}`,
      confirmedBadge: (ref) => `Confirmed • Ref: ${ref}`,
      declinedBadge: (ref) => `Declined • Ref: ${ref}`,
      pastBadge: (ref) => `Past trip • Ref: ${ref}`,
      completedBadge: (ref) => `Completed • Ref: ${ref}`,
      canceledBadge: (ref) => `Canceled • Ref: ${ref}`,
      cancelRequest: 'Cancel request',
      cancelReservation: 'Cancel reservation',
      cancelConfirmTitle: 'Cancel this booking?',
      cancelConfirmBody:
        'This will cancel the booking and release the dates. You cannot undo this action.',
      cancelConfirmAction: 'Confirm cancellation',
      cancelingBooking: 'Canceling…',
      keepBooking: 'Keep booking',
      cancelBookingError: 'Could not cancel this booking. Please try again.',
      depositDue: (amount) => `30% Deposit Due: $${amount}`,
      completePaymentCta: 'Complete payment on WhatsApp',
      viewListingCta: 'View apartment',
      whatsappModalTitle: 'Complete your payment',
      whatsappModalBody: (ref, deposit) =>
        `Open WhatsApp and choose your Addis Beit contact. Your message includes booking ${ref} and the $${deposit} deposit.`,
      depositDueLabel: (amount) => `Deposit due: $${amount}`,
      whatsAppOpenError: 'WhatsApp could not be opened. Please try again.',
      openWhatsAppCta: 'Open WhatsApp',
      backToTripCta: 'Back to trip',
    },
  },
  ar: {
    brandFirst: 'أديس ',
    brandSecond: 'بيت',
    brandFull: 'أديس بيت',
    languageBadge: 'AR',
    heroEyebrow: 'أديس أبابا، إثيوبيا',
    heroTitleLine1: 'أقم في أديس،',
    heroTitleLine2: 'بكل راحة وسهولة',
    heroSubtitle: 'شقق مخدومة تُدار مباشرة من قِبل أديس بيت.',
    searchPlaceholder: 'ابدأ بحثك',
    searchInputPlaceholder: 'ابحث في بولي، فيال بيت، كازانشيس، سي إم سي، المطار القديم...',
    clearSearch: 'مسح',
    noSearchResults: 'لم يتم العثور على شقق مطابقة لبحثك.',
    sections: {
      mostRelevant: 'الأكثر ملاءمة',
      popularBole: 'إقامات مميزة في بولي',
      popularFiyalBet: 'إقامات مميزة في فيال بيت',
      popularKazanchis: 'إقامات مميزة في كازانشيس',
      searchResults: 'نتائج البحث',
    },
    neighborhoods: {
      bole: 'بولي',
      fiyalBet: 'فيال بيت',
      kazanchis: 'كازانشيس',
      cmc: 'سي إم سي',
      oldAirport: 'المطار القديم',
    },
    card: {
      selfCheckIn: 'تسجيل دخول ذاتي',
      perNight: '/ ليلة',
      beds: (count) => `${count} غرف نوم`,
      baths: (count) => `${count} حمام`,
      guests: (count) => `${count} ضيوف`,
    },
    listingText: {
      originalIn: (language) =>
        language === 'ar' ? 'باللغة العربية' : 'باللغة الإنجليزية',
    },
    whyBook: {
      eyebrow: 'معيار أديس بيت',
      heading: 'لماذا تحجز معنا',
      description: 'إقامات موثوقة، أسعار واضحة، وعربون 30% مقدمًا.',
      items: {
        verifiedHostsTitle: 'مضيفون موثّقون',
        verifiedHostsDesc: 'ملاك تم التحقق من هوياتهم وإقامات تم فحصها',
        whatsappCoordinationTitle: 'تنسيق عبر واتساب',
        whatsappCoordinationDesc: 'دعم الحجز وتسجيل الوصول',
        clearPricingTitle: 'أسعار واضحة',
        clearPricingDesc: 'ETB/USD، عربون 30% مقدمًا',
      },
    },
    payment: {
      eyebrow: 'ادفع بالطريقة التي تناسبك',
      heading: 'خيارات دفع مرنة',
      telebirr: 'تيليبير',
      bankTransfer: 'تحويل بنكي',
      deposit: 'عربون 30%',
    },
    welcome: {
      eyebrow: 'مرحبًا بك في أديس بيت',
      heading: 'إقامة أفضل في أديس',
      description: 'إقامات موثوقة، أسعار واضحة، وعربون 30% مقدمًا.',
      startExploring: 'ابدأ الاستكشاف',
    },
    owners: {
      eyebrow: 'للملاك',
      heading: 'هل لديك مكان في أديس؟',
      description: 'أدرج منزلك المفروش مباشرة عبر أديس بيت.',
      cta: 'أدرج مكانك',
    },
    footer: {
      whatsappPrefix: 'واتساب:',
      phone: ADDIS_BEIT_SUPPORT_PHONE,
      copyright: '© 2026 أديس بيت. جميع الحقوق محفوظة.',
    },
    tabs: {
      explore: 'استكشف',
      saved: 'المحفوظات',
      trips: 'رحلاتي',
      profile: 'حسابي',
    },
    notifications: {
      bookingUpdates: 'تحديثات الحجوزات',
      unreadCount: (count) => `${count} غير مقروء`,
      loading: 'جارٍ تحميل تحديثات الحجوزات…',
      error: 'تعذر تحميل تحديثات الحجوزات.',
      empty: 'لا توجد تحديثات للحجوزات حالياً.',
      retry: 'حاول مرة أخرى',
      openHint: 'يُعلّم التحديث كمقروء ويفتح الصفحة المرتبطة به.',
      markReadError: 'تعذر تعليم التحديث كمقروء. حاول مرة أخرى.',
    },
    details: {
      guestsPill: (count) => `${count} ضيوف`,
      bedroomsPill: (count) => `${count} غرف نوم`,
      bedsPill: (count) => `${count} أسرّة`,
      bathsPill: (count) => `${count} حمامات`,
      managedBy: 'تُدار بواسطة أديس بيت',
      highlights: {
        selfCheckInTitle: 'تسجيل دخول ذاتي',
        selfCheckInDesc: 'دخول برمز لوحة المفاتيح',
        utilitiesTitle: 'خدمات متواصلة',
        utilitiesDesc: 'مولد كهربائي وخزان مياه احتياطي',
        workReadyTitle: 'جاهزة للعمل',
        workReadyDesc: 'واي فاي سريع ومكتب مخصص',
      },
      aboutTitle: 'عن هذا المسكن',
      showMore: 'عرض المزيد',
      whereSleep: 'أماكن النوم',
      bedroomTitle: 'غرفة النوم',
      livingRoomTitle: 'غرفة المعيشة',
      amenitiesTitle: 'المرافق',
      showAllAmenities: 'عرض جميع المرافق',
      amenityLabels: {
        wifi: 'واي فاي',
        kitchen: 'مطبخ',
        washer: 'غسالة ملابس',
        hotWater: 'مياه ساخنة',
        backupPower: 'كهرباء احتياطية',
        backupParking: 'موقف سيارات احتياطي',
        securityGuard: 'حراسة أمنية 24/7',
        workspace: 'مساحة عمل مخصصة',
      },
      selectDates: 'اختر التواريخ',
      checkInLabel: 'تسجيل الوصول',
      checkOutLabel: 'تسجيل المغادرة',
      addDate: 'أضف تاريخاً',
      calendarHint: 'اختر تاريخ الوصول ثم تاريخ المغادرة.',
      usdPerNight: 'دولار / ليلة',
      months: {
        november: 'نوفمبر',
        december: 'ديسمبر',
        novemberYear: 'نوفمبر 2026',
        decemberYear: 'ديسمبر 2026',
        novShort: 'نوفمبر',
        decShort: 'ديسمبر',
        fullNames: [
          'يناير',
          'فبراير',
          'مارس',
          'أبريل',
          'مايو',
          'يونيو',
          'يوليو',
          'أغسطس',
          'سبتمبر',
          'أكتوبر',
          'نوفمبر',
          'ديسمبر',
        ],
        shortNames: [
          'يناير',
          'فبراير',
          'مارس',
          'أبريل',
          'مايو',
          'يونيو',
          'يوليو',
          'أغسطس',
          'سبتمبر',
          'أكتوبر',
          'نوفمبر',
          'ديسمبر',
        ],
      },
      weekdays: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
      locationTitle: 'موقع السكن',
      locationNote: 'يتم مشاركة العنوان الدقيق بعد تأكيد الحجز.',
      airportDriveEstimate: (distanceKm, estimatedMinutes) =>
        `~${distanceKm} كم · ~${estimatedMinutes} دقيقة بالسيارة إلى مطار بولي`,
      rulesTitle: 'قواعد المنزل والإلغاء',
      rules: {
        checkIn: 'تسجيل الوصول والمغادرة بمرونة — يتم التنسيق عبر واتساب بعد الحجز',
        noSmoking: 'ممنوع التدخين',
        noParties: 'ممنوع إقامة الحفلات أو الفعاليات',
        quietHours: 'الهدوء بعد الساعة 10 مساءً',
        idRequired: 'مطلوب جواز سفر أو هوية عند الوصول',
        safetyDisclosures: 'إفصاحات السلامة',
        outdoorCameras: 'كاميرات مراقبة خارجية',
        noiseMonitor: 'جهاز مراقبة مستوى الضوضاء',
        weapons: 'أسلحة في العقار',
      },
      cancellationLead: 'عربون 30% يؤكد حجزك.',
      cancellationBanner:
        'يتم تأكيد شروط الإلغاء واسترداد المبلغ عبر واتساب قبل الدفع.',
      reviewsTitle: 'التقييمات',
      newApartmentBadge: 'شقة جديدة',
      reviewsNote: 'يمكن تقديم التقييمات فقط من قِبل الضيوف الذين أتموا إقامتهم.',
      reviewsEmptyTitle: 'كن من أوائل المقيمين',
      reviewsEmptySubtitle: 'مساحة جديدة. تجربتك القادمة في أديس.',
      leaveReview: 'اترك تقييماً',
      reviewModalTitle: 'شاركنا تجربتك',
      reviewRatingPrompt: 'اختر تقييماً',
      reviewStarLabel: (rating) => `${rating} من 5 نجوم`,
      reviewRatingRequired: 'اختر عدد النجوم قبل الإرسال.',
      reviewSelectedRating: (rating) => `${rating} من 5`,
      reviewCommentLabel: 'تعليقك (اختياري)',
      reviewCommentPlaceholder: 'ما الذي ينبغي للضيوف معرفته؟',
      reviewSubmit: 'إرسال التقييم',
      reviewSubmitting: 'جارٍ إرسال التقييم...',
      reviewCancel: 'إلغاء',
      reviewClose: 'إغلاق نموذج التقييم',
      reviewSaveError: 'تعذر حفظ تقييمك. حاول مرة أخرى.',
      reviewLoadError: 'تعذر تحميل التقييمات.',
      retryReviews: 'حاول مرة أخرى',
      reviewsLoading: 'جارٍ تحميل التقييمات...',
      reviewAuthor: 'أنت',
      reviewSummary: (rating, count) =>
        `${rating} · ${count.toLocaleString('en-US')} ${
          count === 1 ? 'تقييم' : 'تقييمات'
        }`,
      chooseDatesPrompt: 'اختر تواريخك',
      nightsSelected: (nights) => `${nights} ليالٍ`,
      bookButton: 'احجز',
      reserveButton: 'احجز الآن',
      showAllPhotos: 'عرض كل الصور',
      showLess: 'عرض أقل',
      verifiedHost: 'مضيف موثق',
      openInMaps: 'فتح في الخرائط',
      approximateArea: 'المنطقة التقريبية للحي · يُشارك العنوان الدقيق بعد الحجز.',
      quickSelect: {
        weekend: 'عطلة نهاية الأسبوع',
        week1: 'أسبوع 1',
        week2: 'أسبوعان',
        month1: 'شهر 1',
        longStayHint: 'تتوفر أسعار مخفضة للإقامة 7 ليالٍ أو أكثر',
      },
    },
    amenitiesModal: {
      title: 'ما يقدمه هذا المسكن',
      categories: {
        scenic: 'إطلالات مميزة',
        bathroom: 'الحمام',
        bedroom: 'غرفة النوم',
        safety: 'الخصوصية والأمان',
        internet: 'الإنترنت والمكتب',
        kitchen: 'المطبخ والطعام',
        utilities: 'المرافق الأساسية',
        services: 'الخدمات والدعم',
        outdoor: 'المساحات الخارجية',
        other: 'مرافق أخرى',
        notIncluded: 'غير مشمول',
      },
      items: {
        cityView: 'إطلالة على أفق المدينة',
        hotWater: 'مياه ساخنة',
        washer: 'غسالة ملابس',
        essentials: 'مستلزمات أساسية',
        tv: 'تلفاز',
        iron: 'مكواة',
        bedLinen: 'بياضات الأسرّة',
        hangers: 'شماعات ملابس',
        doorLock: 'قفل على كل باب',
        cctv: 'كاميرات مراقبة خارجية في العقار',
        wifi: 'واي فاي',
        workspace: 'مساحة عمل مخصصة',
        fridge: 'ثلاجة',
        miniFridge: 'ثلاجة صغيرة',
        coffeeMaker: 'صانعة قهوة',
        balcony: 'شرفة',
        backGarden: 'حديقة خلفية',
        airConditioning: 'تكييف هواء',
        fullyEquippedKitchen: 'مطبخ مجهز بالكامل',
        secureAccess: 'دخول آمن',
        reliableUtilities: 'خدمات موثوقة',
        support: 'دعم على مدار الساعة',
        addisBeitSupport: 'دعم أديس بيت على مدار الساعة',
        towels: 'مناشف',
        hairDryer: 'مجفف شعر',
        microwave: 'ميكروويف',
        cookingBasics: 'أساسيات الطهي',
        dishesCutlery: 'أطباق وأدوات مائدة',
        backupGenerator: 'مولد كهرباء احتياطي',
        reserveWaterTanks: 'خزانات مياه احتياطية',
        securityGuard: 'حراسة أمنية على مدار الساعة',
        reservedParking: 'موقف سيارات مخصص',
        privateBalcony: 'شرفة خاصة',
        modernKitchen: 'مطبخ حديث',
        keypadCheckIn: 'تسجيل دخول ذاتي بلوحة مفاتيح',
        backupUtilities: 'خدمات أساسية احتياطية',
        smartKeypadEntry: 'دخول ذكي بلوحة مفاتيح',
        backupPower: 'كهرباء احتياطية',
        backupWater: 'مياه احتياطية',
        garden: 'حديقة',
      },
    },
    photoTour: {
      title: 'جولة الصور',
      checkAvailability: 'تحقق من التوفر',
      allPhotos: 'كل الصور',
      kitchenAndDining: 'المطبخ والطعام',
      photoCount: (count) => (count === 1 ? 'صورة واحدة' : `${count} صورة`),
      previousPhoto: 'الصورة السابقة',
      nextPhoto: 'الصورة التالية',
      loadError: 'تعذر تحميل الصور.',
      retry: 'حاول مرة أخرى',
      emptyPhotos: 'لم تُرفع صور لهذا الإعلان بعد.',
      sections: {
        bedroom: 'غرفة النوم',
        livingRoom: 'غرفة المعيشة',
        kitchenette: 'مطبخ صغير',
        fullBathroom: 'حمام كامل',
        balcony: 'شرفة',
        kitchen: 'المطبخ',
        diningArea: 'منطقة الطعام',
        exterior: 'الواجهة الخارجية',
        additionalPhotos: 'صور إضافية',
      },
    },
    priceModal: {
      title: 'تفاصيل السعر',
      nightlyRate: 'السعر الليلي',
      nightsCalculation: (rate, nights) => `$${rate} × ${nights} ليالٍ`,
      subtotal: 'المجموع الفرعي للإقامة',
      cleaningFee: 'رسوم التنظيف',
      totalUsd: 'الإجمالي · دولار',
      deposit30: 'عربون 30% لتأكيد الحجز',
      depositNotice: 'ادفع 30% الآن لتثبيت التواريخ، والباقي عند تسجيل الوصول.',
    },
    searchModal: {
      title: 'ابحث عن إقامتك',
      allNeighborhoods: 'الكل',
      neighborhoodLabel: 'الحي',
      keywordLabel: 'ابحث بالمنطقة أو اسم الشقة',
      datesLabel: 'اختر التواريخ',
      guestsLabel: 'الضيوف',
      clearAll: 'مسح الكل',
      showStays: (count) => `عرض ${count} ${count === 1 ? 'شقة' : 'شقق'}`,
      noMatchesHint: 'جرّب تغيير الحي أو التواريخ أو عدد الضيوف.',
    },
    guestModal: {
      title: 'الضيوف',
      done: 'تم',
      adults: 'البالغون',
      adultsDesc: '13 سنة فأكثر',
      children: 'الأطفال',
      childrenDesc: 'من 2 إلى 12 سنة',
      infants: 'الرضّع',
      infantsDesc: 'أقل من سنتين',
      summary: (adults, children, infants) =>
        `البالغون ${adults} · الأطفال ${children} · الرضّع ${infants}`,
    },
    checkout: {
      help: 'مساعدة',
      eyebrow: 'إقامتك · دفع محلي',
      title: 'إتمام الحجز',
      yourTrip: 'رحلتك',
      edit: 'تعديل',
      editModalTitle: 'تعديل التواريخ والضيوف',
      saveChanges: 'حفظ',
      chooseYourDates: 'اختر تواريخك',
      guestDetails: 'بيانات الضيف',
      leadGuestHint: 'الضيف الرئيسي · استخدم الاسم المطابق للهوية.',
      fullName: 'الاسم الكامل',
      emailAddress: 'البريد الإلكتروني',
      phoneNumber: 'رقم الهاتف',
      priceDetails: 'تفاصيل السعر',
      arrivalTimeTitle: 'وقت الوصول المتوقع',
      arrivalSlots: {
        morning: 'صباحاً',
        afternoon: 'بعد الظهر',
        evening: 'مساءً',
        lateNight: 'ليلاً',
      },
      nextButton: 'التالي',
      creatingBooking: 'جارٍ إنشاء الحجز…',
      bookingCreateError: 'تعذر حفظ حجزك. حاول مرة أخرى.',
      listingUnavailable:
        'هذه الشقة التجريبية غير موجودة في قاعدة البيانات بعد، لذلك لا يمكن حجزها عبر الإنترنت.',
      specSummary: (bedrooms, beds, baths) =>
        `${bedrooms} غرف نوم · ${beds} أسرّة · ${baths} حمامات`,
    },
    reserved: {
      badge: (ref) => `بانتظار موافقة المضيف • المرجع: ${ref}`,
      title: 'تم إرسال طلب الحجز للمضيف',
      subtitle: 'طلبك بانتظار موافقة المضيف. يمكنك الدفع بعد تأكيد المضيف.',
      bookingSummary: 'ملخص الحجز',
      leadGuest: 'الضيف الرئيسي',
      includesCleaning: (fee) => `يشمل رسوم تنظيف $${fee}`,
      whatHappensNext: 'الخطوات التالية',
      steps: {
        step1Title: 'الآن — بانتظار موافقة المضيف',
        step1Desc: 'سنبلغك عند رد المضيف. يتم الدفع بعد الموافقة.',
        step2Title: 'بعد الموافقة — أكمل الدفع',
        step3Title: 'بعد الدفع — استلم تعليمات الدخول',
        step4Title: 'بعد المغادرة — أضف تقييماً',
      },
      freeCancellationTitle: 'إلغاء مجاني',
      freeCancellationDesc: 'يمكنك الإلغاء مجاناً حتى 48 ساعة قبل تسجيل الوصول.',
      viewTripStatus: 'عرض حالة الحجز',
      backToHome: 'العودة للرئيسية',
      helpFooter: 'هل تحتاج مساعدة؟ اضغط على مساعدة أعلاه.',
    },
    placeholders: {
      savedTitle: 'الإقامات المحفوظة',
      savedSubtitle: 'اضغط على القلب في أي شقة لحفظها هنا.',
      tripsTitle: 'رحلاتك',
      tripsSubtitle: 'ستظهر حجوزاتك القادمة والسابقة في أديس بيت هنا.',
      profileTitle: 'حسابي',
      profileSubtitle: 'بدّل اللغة أو أدر تفضيلاتك في أديس بيت.',
      apartmentTitle: 'تفاصيل الشقة',
      apartmentBack: 'العودة للاستكشاف',
    },
    savedScreen: {
      title: 'المحفوظات',
      subtitle: 'إقاماتك المحفوظة في أديس أبابا',
      loading: 'جارٍ تحميل الإقامات المحفوظة…',
      loadError: 'تعذر تحميل الإقامات المحفوظة.',
      retry: 'حاول مرة أخرى',
      saveError: 'تعذر حفظ هذه الإقامة. حاول مرة أخرى.',
      unavailable: 'لا يمكن حفظ الإقامات التجريبية حالياً.',
      emptyTitle: 'لا توجد إقامات محفوظة بعد',
      emptyBody:
        'احفظ إعلان شقة متاحاً لتجده هنا لاحقاً.',
      exploreStays: 'استكشف الإقامات',
    },
    tripsScreen: {
      title: 'رحلاتي',
      subtitle: 'إقاماتك القادمة والسابقة في أديس أبابا',
      tabUpcoming: (count) => `القادمة (${count})`,
      tabPast: (count) => `السابقة (${count})`,
      tabCanceled: (count) => `الملغاة (${count})`,
      emptyUpcomingTitle: 'لا توجد رحلات قادمة',
      emptyUpcomingBody: 'ستظهر إقاماتك هنا بعد حجز شقة.',
      emptyPastTitle: 'لا توجد رحلات سابقة',
      emptyPastBody: 'ستظهر إقاماتك المكتملة هنا.',
      canceledEmptyTitle: 'لا توجد رحلات ملغاة',
      canceledEmptyBody: 'ستظهر الحجوزات الملغاة هنا.',
      exploreApartments: 'استكشف الشقق',
      bookingsLoading: 'جارٍ تحميل رحلاتك…',
      bookingsLoadError: 'تعذر تحميل رحلاتك.',
      retryBookings: 'حاول مرة أخرى',
      listingUnavailable: 'تفاصيل العقار غير متاحة.',
      checkInInstructionsPending: 'سيشاركك المضيف تفاصيل الدخول قبل موعد الوصول.',
      checkOutInstructionsPending: 'سيشاركك المضيف تعليمات المغادرة قبل موعدها.',
      checkInInstructionsTitle: 'تعليمات تسجيل الوصول',
      checkOutInstructionsTitle: 'تعليمات تسجيل المغادرة',
      pendingHostBadge: (ref) => `بانتظار موافقة المضيف • المرجع: ${ref}`,
      confirmedBadge: (ref) => `مؤكد • المرجع: ${ref}`,
      declinedBadge: (ref) => `مرفوض • المرجع: ${ref}`,
      pastBadge: (ref) => `رحلة سابقة • المرجع: ${ref}`,
      completedBadge: (ref) => `مكتملة • المرجع: ${ref}`,
      canceledBadge: (ref) => `ملغاة • المرجع: ${ref}`,
      cancelRequest: 'إلغاء الطلب',
      cancelReservation: 'إلغاء الحجز',
      cancelConfirmTitle: 'هل تريد إلغاء هذا الحجز؟',
      cancelConfirmBody:
        'سيتم إلغاء الحجز وإتاحة التواريخ مجدداً. لا يمكن التراجع عن هذا الإجراء.',
      cancelConfirmAction: 'تأكيد الإلغاء',
      cancelingBooking: 'جارٍ إلغاء الحجز…',
      keepBooking: 'الاحتفاظ بالحجز',
      cancelBookingError: 'تعذر إلغاء هذا الحجز. حاول مرة أخرى.',
      depositDue: (amount) => `عربون 30% مستحق: $${amount}`,
      completePaymentCta: 'إتمام الدفع عبر واتساب',
      viewListingCta: 'عرض الشقة',
      whatsappModalTitle: 'أكمل دفعتك',
      whatsappModalBody: (ref, deposit) =>
        `افتح واتساب واختر جهة اتصال أديس بيت. تتضمن رسالتك الحجز ${ref} وعربون $${deposit}.`,
      depositDueLabel: (amount) => `العربون المستحق: $${amount}`,
      whatsAppOpenError: 'تعذر فتح واتساب. حاول مرة أخرى.',
      openWhatsAppCta: 'فتح واتساب',
      backToTripCta: 'العودة للرحلة',
    },
  },
};

export interface LanguageContextValue {
  language: Language;
  isRTL: boolean;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: Translations;
  rowDirection: ViewStyle['flexDirection'];
  alignStart: ViewStyle['alignItems'];
  textAlign: TextStyle['textAlign'];
  writingDirection: TextStyle['writingDirection'];
  nativeTextFlexShrink: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const languageChanged = useRef(false);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)
      .then((storedLanguage) => {
        if (
          active &&
          !languageChanged.current &&
          (storedLanguage === 'en' || storedLanguage === 'ar')
        ) {
          setLanguageState(storedLanguage);
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to load language preference', error);
      });

    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    hapticSelection();
    languageChanged.current = true;
    setLanguageState(lang);
    void AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang).catch((error: unknown) => {
      console.error('Failed to save language preference', error);
    });
  }, []);

  const toggleLanguage = useCallback(() => {
    hapticSelection();
    languageChanged.current = true;
    const nextLanguage = language === 'en' ? 'ar' : 'en';
    setLanguageState(nextLanguage);
    void AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage).catch((error: unknown) => {
      console.error('Failed to save language preference', error);
    });
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    const isRTL = language === 'ar';
    const nativeRTL = Platform.OS !== 'web' && isRTL;
    return {
      language,
      isRTL,
      setLanguage,
      toggleLanguage,
      t: translations[language],
      rowDirection: nativeRTL ? 'row-reverse' : 'row',
      alignStart: nativeRTL ? 'flex-end' : 'flex-start',
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
      nativeTextFlexShrink: true,
    };
  }, [language, setLanguage, toggleLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function EnglishOnlyLanguageProvider({ children }: { children: React.ReactNode }) {
  const languageContext = useLanguage();
  const value = useMemo<LanguageContextValue>(
    () => ({
      ...languageContext,
      language: 'en',
      isRTL: false,
      setLanguage: () => {},
      toggleLanguage: () => {},
      t: translations.en,
      rowDirection: 'row',
      alignStart: 'flex-start',
      textAlign: 'left',
      writingDirection: 'ltr',
      nativeTextFlexShrink: false,
    }),
    [languageContext]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}

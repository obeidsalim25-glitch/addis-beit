import { type Language } from '@/context/LanguageContext';
import {
  ADDIS_BEIT_SUPPORT_PHONE,
} from '@/constants/contact';

export interface SettingsCopy {
  settings: {
    eyebrow: string;
    title: string;
    subtitle: string;
    guestWelcomeTitle: string;
    guestWelcomeSubtitle: string;
    guestSignInCta: string;
    accountHeading: string;
    personalDetailsTitle: string;
    personalDetailsDesc: string;
    securityTitle: string;
    securityDesc: string;
    paymentsTitle: string;
    paymentsDesc: string;
    preferencesHeading: string;
    languageTitle: string;
    languageCurrent: string;
    currencyTitle: string;
    currencyUsd: string;
    currencyEtb: string;
    notificationsTitle: string;
    notificationsDesc: string;
    pushNotificationsTitle: string;
    back: string;
    notifyMeAbout: string;
    newBookingRequestsTitle: string;
    newBookingRequestsDesc: string;
    bookingUpdatesTitle: string;
    bookingUpdatesDesc: string;
    notificationPermissionDenied: string;
    notificationPermissionError: string;
    notificationPreferencesLoadError: string;
    notificationPreferencesSaveError: string;
    notificationPreferencesRetry: string;
    supportHeading: string;
    privacyTitle: string;
    privacyDesc: string;
    getHelpTitle: string;
    getHelpDesc: string;
    previewOnboardingTitle: string;
    previewOnboardingDesc: string;
    listYourHome: string;
    logOut: string;
    logIn: string;
    legalLinks: string;
    notifModalTitle: string;
    notifModalSubtitle: string;
    notifToggleCopy: string;
    notifButton: string;
  };
  personalInfo: {
    title: string;
    legalName: string;
    preferredName: string;
    phoneNumber: string;
    whatsapp: string;
    phoneHint: string;
    emailManagedByOtp: string;
    email: string;
    residentialAddress: string;
    notProvided: string;
    edit: string;
    add: string;
    save: string;
    cancel: string;
  };
  security: {
    title: string;
    loginSection: string;
    loginMethodTitle: string;
    loginMethodDescription: string;
    accountSection: string;
    accountDeletionTitle: string;
    accountDeletionDesc: string;
    accountDeletionAction: string;
    accountDeletionConfirmTitle: string;
    accountDeletionConfirmBody: string;
    accountDeletionConfirmAction: string;
    accountDeletionCancel: string;
    accountDeletionLoading: string;
    accountDeletionError: string;
  };
  payments: {
    title: string;
    travelingHeading: string;
    paymentMethods: string;
    yourPayments: string;
    hostingHeading: string;
    payoutMethods: string;
    transactionHistory: string;
    methodsTitle: string;
    methodsSubtitle: string;
    addPaymentMethod: string;
    whatsappTitle: string;
    whatsappBody: string;
    learnMore: string;
    savedMethodsLabel: string;
    newMethodPlaceholder: string;
    saveMethodBtn: string;
    yourPaymentsTitle: string;
    yourPaymentsSubtitle: string;
    helpPrompt: string;
    helpCentre: string;
    emptyPaymentTitle: string;
    emptyPaymentBody: string;
    payoutNote: string;
  };
  languageScreen: {
    title: string;
    english: string;
    arabic: string;
    confirm: string;
  };
  privacy: {
    title: string;
    tabs: {
      id: 'collected' | 'usage' | 'payments' | 'sharing' | 'rights';
      label: string;
      headingNumber: string;
      headingTitle: string;
      items: { lead: string; body: string }[];
    }[];
  };
  help: {
    title: string;
    giveFeedback: string;
    contactUs: string;
  };
  feedback: {
    title: string;
    typeQuestion: string;
    topicQuestion: string;
    addDetailsLabel: string;
    detailsPlaceholder: string;
    pleaseSelect: string;
    submit: string;
    submitting: string;
    submitError: string;
    submittedTitle: string;
    submittedHeading: string;
    submittedBody: string;
    backToHelp: string;
    types: { id: 'renting' | 'service' | 'hosting' | 'other'; label: string }[];
    topicsByType: Record<'renting' | 'service' | 'hosting' | 'other', string[]>;
  };
  contact: {
    title: string;
    subtitle: string;
    chatWhatsApp: string;
    supportDescription: string;
    phoneNumber: string;
    messageWhatsApp: string;
    callUs: string;
    emailUs: string;
    linkError: string;
    referenceTip: string;
  };
  listings: {
    loadError: string;
    publishError: string;
    loading: string;
    notFound: string;
    retry: string;
    noAmenities: string;
    publishReview: {
      checklistTitle: string;
      checksComplete: (complete: number, total: number) => string;
      listingReview: string;
      reviewedBy: string;
      reviewBody: string;
      phoneTitle: string;
      phoneInputLabel: string;
      phoneInputPlaceholder: string;
      phoneHelper: string;
      savePhone: string;
      phoneInvalid: string;
      phoneSaveError: string;
      dateOfBirthTitle: string;
      completed: string;
      notStarted: string;
      readyEyebrow: string;
      readyTitle: string;
      readySubtitle: string;
      phoneAdded: string;
      dateOfBirthConfirmed: string;
      reviewReadiness: string;
      publishing: string;
      publish: string;
    };
  };
  auth: {
    welcomeTagline: string;
    findHomeLine1: string;
    findHomeLine2: string;
    findHomeSubtitle: string;
    continueGoogle: string;
    continueApple: string;
    continueEmail: string;
    alreadyAccount: string;
    browseAsGuest: string;
    chooseLangSubtitle: string;
    continueBtn: string;
    loginCta: string;
    createAccountCta: string;
    continueGuestCta: string;
    backLabel: string;
    loginTitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailError: string;
    legalDisclaimer: string;
    createTitle: string;
    createSubtitle: string;
    legalNameLabel: string;
    firstNamePlaceholder: string;
    lastNamePlaceholder: string;
    nameError: string;
    idMatchHint: string;
    phoneLabel: string;
    phonePlaceholder: string;
    phoneHelper: string;
    phoneError: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    passwordRequirementError: string;
    showPassword: string;
    hidePassword: string;
    creatingAccount: string;
    createAccountError: string;
    dobLabel: string;
    dobPlaceholder: string;
    dobError: string;
    sendCodeCta: string;
    sendingCode: string;
    verifyCodeCta: string;
    verifyingCode: string;
    resendingCode: string;
    otpTitle: string;
    otpDescription: string;
    otpCodeLabel: string;
    otpInvalid: string;
    otpRequestError: string;
    otpRateLimitError: (seconds: number) => string;
    otpRetryIn: (seconds: number) => string;
    otpVerifyError: string;
    otpProfileError: string;
    retryProfileSync: string;
    otpResend: string;
    otpResendIn: (seconds: number) => string;
    createAccountPrompt: string;
    signInPrompt: string;
    profileSyncError: string;
    profileSaveError: string;
    signOutError: string;
    agreeTitle: string;
    promisePrefix: string;
    promiseHighlight: string;
    promiseBody: string;
    agreeContinue: string;
    decline: string;
  };
}

export const SETTINGS_COPY: Record<Language, SettingsCopy> = {
  en: {
    settings: {
      eyebrow: 'YOUR ACCOUNT',
      title: 'Settings',
      subtitle: 'A little more you. A smoother stay.',
      guestWelcomeTitle: 'Welcome to Addis Beit',
      guestWelcomeSubtitle: 'Sign in or create an account to manage your stays.',
      guestSignInCta: 'Sign in',
      accountHeading: 'Account',
      personalDetailsTitle: 'Personal details',
      personalDetailsDesc: 'Name and contact information',
      securityTitle: 'Login & security',
      securityDesc: 'Email sign-in and account access',
      paymentsTitle: 'Payments',
      paymentsDesc: 'Payment methods and billing',
      preferencesHeading: 'Preferences',
      languageTitle: 'Language',
      languageCurrent: 'English',
      currencyTitle: 'Currency',
      currencyUsd: 'USD · US Dollar',
      currencyEtb: 'ETB · Ethiopian Birr',
      notificationsTitle: 'Notifications',
      notificationsDesc: 'Booking requests and status updates',
      pushNotificationsTitle: 'Push Notifications',
      back: 'Back',
      notifyMeAbout: 'Notify me about…',
      newBookingRequestsTitle: 'New booking requests',
      newBookingRequestsDesc: 'When a guest requests a stay at your listing.',
      bookingUpdatesTitle: 'Booking updates',
      bookingUpdatesDesc: 'When a host confirms or declines your request.',
      notificationPermissionDenied:
        'Allow notifications in your device settings to receive booking alerts.',
      notificationPermissionError: 'Could not enable push notifications.',
      notificationPreferencesLoadError:
        'Could not load your notification preferences.',
      notificationPreferencesSaveError:
        'Could not save your notification preferences.',
      notificationPreferencesRetry: 'Try again',
      supportHeading: 'Privacy & support',
      privacyTitle: 'Privacy policy',
      privacyDesc: 'Read our privacy policy',
      getHelpTitle: 'Get help',
      getHelpDesc: 'Contact our team for help.',
      previewOnboardingTitle: 'Welcome & onboarding',
      previewOnboardingDesc: 'Preview sign-up, language and alerts setup',
      listYourHome: 'List your home',
      logOut: 'Log out',
      logIn: 'Log in or sign up',
      legalLinks: 'Terms of service  ·  Privacy policy',
      notifModalTitle: 'Turn on notifications',
      notifModalSubtitle:
        'Don’t miss important messages like check-in details and account activity.',
      notifToggleCopy:
        'Get alerts for guest booking requests and updates to your trips.',
      notifButton: 'Notify me',
    },
    personalInfo: {
      title: 'Personal info',
      legalName: 'Legal name',
      preferredName: 'Preferred first name',
      phoneNumber: 'Phone number',
      whatsapp: 'WhatsApp number',
      phoneHint: 'Optional. Include country code, for example +251.',
      emailManagedByOtp: 'This email is used to sign in and cannot be changed here.',
      email: 'Email',
      residentialAddress: 'Residential address',
      notProvided: 'Not provided',
      edit: 'Edit',
      add: 'Add',
      save: 'Save',
      cancel: 'Cancel',
    },
    security: {
      title: 'Login and Security',
      loginSection: 'Sign-in method',
      loginMethodTitle: 'Email one-time code',
      loginMethodDescription: 'A 6-digit code is sent to your email when you sign in.',
      accountSection: 'Account',
      accountDeletionTitle: 'Delete account',
      accountDeletionDesc: 'Permanently delete your account and its associated data.',
      accountDeletionAction: 'Delete account',
      accountDeletionConfirmTitle: 'Delete your account?',
      accountDeletionConfirmBody:
        'This permanently deletes your account, profile, listings, bookings, and reviews. This action cannot be undone.',
      accountDeletionConfirmAction: 'Delete account',
      accountDeletionCancel: 'Cancel',
      accountDeletionLoading: 'Deleting account…',
      accountDeletionError: 'Could not delete your account. Try again.',
    },
    payments: {
      title: 'Payments & payouts',
      travelingHeading: 'Traveling',
      paymentMethods: 'Payment methods',
      yourPayments: 'Your payments',
      hostingHeading: 'Hosting',
      payoutMethods: 'Payout methods',
      transactionHistory: 'Transaction history',
      methodsTitle: 'Payment methods',
      methodsSubtitle:
        'Add a payment method using our secure local coordination system, then start planning your next trip.',
      addPaymentMethod: 'Add payment method',
      whatsappTitle: 'Make all payments through WhatsApp',
      whatsappBody:
        'Always pay and communicate through Addis Beit to ensure you’re protected under our Terms of service, Payments Terms of service, cancellation and other safeguards.',
      learnMore: 'Learn more',
      savedMethodsLabel: 'Saved payment methods',
      newMethodPlaceholder: 'e.g., Telebirr (+251...) or CBE Account',
      saveMethodBtn: 'Save payment method',
      yourPaymentsTitle: 'Your payments',
      yourPaymentsSubtitle:
        'Once you have a reservation, this is where you can come to track your payments and refunds.',
      helpPrompt: 'To find another payment, try our ',
      helpCentre: 'Help Centre.',
      emptyPaymentTitle: 'No payments yet',
      emptyPaymentBody: 'Your payment and refund history will appear here after your first reservation.',
      payoutNote: 'Owner payouts are settled directly via local bank transfer or Telebirr.',
    },
    languageScreen: {
      title: 'Choose the language',
      english: 'English',
      arabic: 'العربية',
      confirm: 'Confirm',
    },
    privacy: {
      title: 'Privacy Policy',
      tabs: [
        {
          id: 'collected',
          label: 'Data Collected',
          headingNumber: '1.',
          headingTitle: 'Information You Share',
          items: [
            {
              lead: 'Identity & Contact Details:',
              body: ' Your full name, email address, and phone or WhatsApp number (including +251 or international numbers) so we can reach you quickly about reservations, arrival updates, and support.',
            },
            {
              lead: 'Reservation & Stay Details:',
              body: ' Booking references (such as AS-4829), check-in and check-out dates, nightly and cleaning-fee breakdowns, guest counts (adults, children, infants), neighborhood preferences (Bole, Kazanchis, CMC, Old Airport), and saved apartments.',
            },
            {
              lead: 'Payment & Settlement Records:',
              body: ' Records tied to your local booking coordination—such as payment method selected (Cash in USD or Birr, Telebirr, or Bank Transfer), deposit or balance status, and confirmation notes—without storing external credit card numbers.',
            },
            {
              lead: 'Messages, Check-In & Feedback:',
              body: ' Messages or trip lookups you submit, arrival and check-in coordination notes, and any bug reports, feature requests, or stay feedback you share with our team.',
            },
            {
              lead: 'Basic App & Device Info:',
              body: ' Essential preferences like your selected language (EN or AR), saved bookmarks, and app settings to keep screens and calendars running smoothly.',
            },
          ],
        },
        {
          id: 'usage',
          label: 'Data Usage',
          headingNumber: '2.',
          headingTitle: 'How We Use Information',
          items: [
            {
              lead: 'Reservation Coordination:',
              body: ' Confirming apartment availability, calculating 30% deposits and total USD pricing, and sending door keypad codes before arrival.',
            },
            {
              lead: 'Local Support:',
              body: ' Responding promptly over WhatsApp, phone, or email for check-in guidance, housekeeping requests, or itinerary adjustments.',
            },
            {
              lead: 'Service Quality:',
              body: ' Reviewing guest feedback to improve neighborhood guides, power/water reliability checks, and listing accuracy.',
            },
          ],
        },
        {
          id: 'payments',
          label: 'Payments',
          headingNumber: '3.',
          headingTitle: 'Local Payments & Receipts',
          items: [
            {
              lead: '30% Deposit Structure:',
              body: ' Reservations lock upon confirming your 30% deposit via Telebirr or local bank transfer on WhatsApp, with remaining balance settled on check-in.',
            },
            {
              lead: 'Transparent Breakdown:',
              body: ' Nightly rates, cleaning fees, and deposit receipts are always logged under your booking reference (e.g., AS-4829).',
            },
          ],
        },
        {
          id: 'sharing',
          label: 'Data Sharing',
          headingNumber: '4.',
          headingTitle: 'When Information Is Shared',
          items: [
            {
              lead: 'Managed Property Access:',
              body: ' Because Addis Beit directly manages all listed residences, only essential guest arrival info is shared with on-site building security and check-in coordinators.',
            },
            {
              lead: 'No Third-Party Ad Sales:',
              body: ' We never sell or rent your contact details to third-party brokers or marketing networks.',
            },
          ],
        },
        {
          id: 'rights',
          label: 'Your Rights',
          headingNumber: '5.',
          headingTitle: 'Your Choices & Control',
          items: [
            {
              lead: 'Edit or Update Anytime:',
              body: ' Update your name, phone number, email, and language preferences directly from Personal details in Settings.',
            },
            {
              lead: 'Account Deactivation:',
              body: ' You may deactivate your local account or request data deletion anytime via Login & security or Contact us.',
            },
          ],
        },
      ],
    },
    help: {
      title: 'Get help',
      giveFeedback: 'Give us feedback',
      contactUs: 'Contact us',
    },
    feedback: {
      title: 'Share your feedback',
      typeQuestion: 'Feedback type?',
      topicQuestion: 'What topic or feature?',
      addDetailsLabel: 'Add details',
      detailsPlaceholder: 'Tell us what worked well or what we can improve...',
      pleaseSelect: 'Please select',
      submit: 'Submit',
      submitting: 'Sending…',
      submitError: 'We could not send your feedback. Please try again.',
      submittedTitle: 'Feedback submitted',
      submittedHeading: 'Thank you for your feedback',
      submittedBody:
        "We've received your note and shared it with the Addis Beit team. If your feedback is about an active stay or booking and you need help, reach out to us on WhatsApp.",
      backToHelp: 'Back to help',
      types: [
        { id: 'renting', label: 'Renting' },
        { id: 'service', label: 'Service' },
        { id: 'hosting', label: 'Hosting' },
        { id: 'other', label: 'Other' },
      ],
      topicsByType: {
        renting: [
          'Finding a home',
          'Apartment details',
          'Booking & payment',
          'Trips & check-in',
          'Other',
        ],
        service: [
          'Cleaning & linens',
          'Backup power & water',
          'Self check-in keypad',
          'Local support',
          'Other',
        ],
        hosting: [
          'Listing onboarding',
          'Pricing & payouts',
          'Property management',
          'Other',
        ],
        other: ['App experience', 'Language & RTL', 'Suggestion', 'Other'],
      },
    },
    contact: {
      title: 'Contact us',
      subtitle:
        'Contact our team about a booking, payment, or apartment in Addis Ababa.',
      chatWhatsApp: 'Chat on WhatsApp',
      supportDescription: 'Contact us about bookings, payments, and check-in.',
      phoneNumber: ADDIS_BEIT_SUPPORT_PHONE,
      messageWhatsApp: 'Message on WhatsApp',
      callUs: 'Call us',
      emailUs: 'Email us',
      linkError: 'Could not open that contact link. Try again or use the details above.',
      referenceTip:
        'Have a booking reference (e.g., AS-4829)? Include it in your message so we can assist you faster.',
    },
    listings: {
      loadError: 'Some stays could not load. You can still browse available homes.',
      publishError: 'Could not publish the listing. Check required details and try again.',
      loading: 'Loading listing…',
      notFound: 'This listing is not available.',
      retry: 'Try again',
      noAmenities: 'No amenities listed yet.',
      publishReview: {
        checklistTitle: 'Publishing checklist',
        checksComplete: (complete, total) =>
          `${complete} of ${total} checks complete`,
        listingReview: 'Listing review',
        reviewedBy: 'Reviewed by Addis Beit',
        reviewBody:
          "Your listing will be reviewed by the Addis Beit team before going live. We'll reach out on WhatsApp to confirm your details and availability.",
        phoneTitle: 'Add your phone number',
        phoneInputLabel: 'Phone number',
        phoneInputPlaceholder: '9XXXXXXXX',
        phoneHelper: 'Used for booking & WhatsApp coordination',
        savePhone: 'Save number',
        phoneInvalid: 'Enter a valid international phone number.',
        phoneSaveError: 'Could not save your phone number. Try again.',
        dateOfBirthTitle: 'Date of birth confirmation',
        completed: 'Completed',
        notStarted: 'Not started',
        readyEyebrow: 'YOUR CHECKS ARE COMPLETE',
        readyTitle: 'Your listing is ready for review',
        readySubtitle:
          'Your phone number is saved. The Addis Beit team will review your listing before it goes live.',
        phoneAdded: 'Phone number added',
        dateOfBirthConfirmed: 'Date of birth confirmed',
        reviewReadiness: 'Review readiness',
        publishing: 'Submitting for review…',
        publish: 'Submit for review',
      },
    },
    auth: {
      welcomeTagline: 'Serviced apartments in Addis Ababa, managed directly for peace of mind.',
      findHomeLine1: 'Find Your Home on',
      findHomeLine2: 'Addis Beit',
      findHomeSubtitle: 'Search, Select and Settle In',
      continueGoogle: 'Continue with Google',
      continueApple: 'Continue with Apple',
      continueEmail: 'Continue with Email',
      alreadyAccount: 'Already have an account? Log in',
      browseAsGuest: 'Browse as guest',
      chooseLangSubtitle: 'Select your preferred language for browsing and booking.',
      continueBtn: 'Continue',
      loginCta: 'Log in',
      createAccountCta: 'Create your account',
      continueGuestCta: 'Continue as guest',
      backLabel: 'Back',
      loginTitle: 'Log in',
      emailLabel: 'Email',
      emailPlaceholder: 'name@example.com',
      emailError: 'Enter a valid email address.',
      legalDisclaimer:
        'By continuing, you agree to Addis Beit Terms of service, Payments Terms of service, and acknowledge our Privacy Policy.',
      createTitle: 'Let’s create your account',
      createSubtitle: 'Required to book or host',
      legalNameLabel: 'Legal name',
      firstNamePlaceholder: 'First name',
      lastNamePlaceholder: 'Last name',
      nameError: 'First name and last name is required.',
      idMatchHint: 'Make sure it matches the name on your government ID',
      phoneLabel: 'Phone number',
      phonePlaceholder: '912 345 678',
      phoneHelper: 'Used for booking & WhatsApp coordination',
      phoneError: 'Enter a valid international phone number.',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Password',
      passwordRequirementError:
        'Enter a combination of at least six numbers, letters and punctuation marks (like ! and &).',
      showPassword: 'Show',
      hidePassword: 'Hide',
      creatingAccount: 'Creating account…',
      createAccountError: 'Could not create your account. Check your details and try again.',
      dobLabel: 'Date of birth',
      dobPlaceholder: 'Select a date (YYYY-MM-DD)',
      dobError: 'Select your date of birth.',
      sendCodeCta: 'Send sign-in code',
      sendingCode: 'Sending code…',
      verifyCodeCta: 'Verify code',
      verifyingCode: 'Verifying code…',
      resendingCode: 'Sending another code…',
      otpTitle: 'Verify your email',
      otpDescription: 'We sent a 6-digit code to',
      otpCodeLabel: '6-digit code',
      otpInvalid: 'Enter the 6-digit code from your email.',
      otpRequestError: 'Could not send a code. Check your email and try again.',
      otpRateLimitError: (seconds) =>
        `A code was requested recently. Please wait ${seconds}s before trying again.`,
      otpRetryIn: (seconds) => `Try again in ${seconds}s`,
      otpVerifyError: 'That code could not be verified. Check it and try again.',
      otpProfileError:
        'Your email is verified, but your profile could not be saved. Apply supabase/schema.sql, then retry.',
      retryProfileSync: 'Retry profile save',
      otpResend: 'Resend code',
      otpResendIn: (seconds) => `Resend in ${seconds}s`,
      createAccountPrompt: 'New to Addis Beit?',
      signInPrompt: 'Already have an account?',
      profileSyncError: 'Your profile could not be loaded from Supabase.',
      profileSaveError: 'Your profile could not be saved to Supabase.',
      signOutError: 'Could not sign out. Check your connection and try again.',
      agreeTitle: 'Welcome to Addis Beit',
      promisePrefix: 'Before you book or host with Addis Beit, we ask you to agree to our ',
      promiseHighlight: 'Hospitality & Community Promise:',
      promiseBody:
        'I will treat every guest, host, neighbor, and team member with warmth and respect—regardless of background, nationality, religion, or age—and care for every apartment as if it were my own home.',
      agreeContinue: 'Agree and continue',
      decline: 'Decline',
    },
  },
  ar: {
    settings: {
      eyebrow: 'حسابك',
      title: 'الإعدادات',
      subtitle: 'خصوصية أكثر. إقامة أكثر سلاسة.',
      guestWelcomeTitle: 'مرحبًا بك في أديس بيت',
      guestWelcomeSubtitle: 'سجّل الدخول أو أنشئ حسابًا لإدارة إقاماتك.',
      guestSignInCta: 'تسجيل الدخول',
      accountHeading: 'الحساب',
      personalDetailsTitle: 'البيانات الشخصية',
      personalDetailsDesc: 'الاسم ومعلومات التواصل',
      securityTitle: 'تسجيل الدخول والأمان',
      securityDesc: 'تسجيل الدخول بالبريد وصلاحيات الحساب',
      paymentsTitle: 'المدفوعات',
      paymentsDesc: 'طرق الدفع والفوترة',
      preferencesHeading: 'التفضيلات',
      languageTitle: 'اللغة',
      languageCurrent: 'العربية',
      currencyTitle: 'العملة',
      currencyUsd: 'USD · دولار أمريكي',
      currencyEtb: 'ETB · بير إثيوبي',
      notificationsTitle: 'الإشعارات',
      notificationsDesc: 'طلبات الحجز وتحديثات حالتها',
      pushNotificationsTitle: 'الإشعارات الفورية',
      back: 'رجوع',
      notifyMeAbout: 'أعلمني عن…',
      newBookingRequestsTitle: 'طلبات الحجز الجديدة',
      newBookingRequestsDesc: 'عندما يطلب ضيف الإقامة في شقتك.',
      bookingUpdatesTitle: 'تحديثات الحجز',
      bookingUpdatesDesc: 'عندما يؤكد المضيف طلبك أو يرفضه.',
      notificationPermissionDenied:
        'اسمح بالإشعارات من إعدادات جهازك لتلقي تنبيهات الحجز.',
      notificationPermissionError: 'تعذر تفعيل الإشعارات الفورية.',
      notificationPreferencesLoadError: 'تعذر تحميل تفضيلات الإشعارات.',
      notificationPreferencesSaveError: 'تعذر حفظ تفضيلات الإشعارات.',
      notificationPreferencesRetry: 'حاول مرة أخرى',
      supportHeading: 'الخصوصية والدعم',
      privacyTitle: 'الخصوصية',
      privacyDesc: 'إدارة بياناتك وأذوناتك',
      getHelpTitle: 'الحصول على المساعدة',
      getHelpDesc: 'تواصل مع فريقنا للحصول على المساعدة.',
      previewOnboardingTitle: 'معاينة الترحيب والإعداد',
      previewOnboardingDesc: 'استعراض شاشات الترحيب واللغة والإشعارات',
      listYourHome: 'أضف شقتك معنا',
      logOut: 'تسجيل الخروج',
      logIn: 'تسجيل الدخول أو إنشاء حساب',
      legalLinks: 'شروط الخدمة  ·  سياسة الخصوصية',
      notifModalTitle: 'تفعيل الإشعارات',
      notifModalSubtitle: 'لا تفوّت الرسائل المهمة مثل تفاصيل تسجيل الوصول ونشاط الحساب.',
      notifToggleCopy: 'احصل على تنبيهات بطلبات حجز الضيوف وتحديثات رحلاتك.',
      notifButton: 'أعلمني',
    },
    personalInfo: {
      title: 'المعلومات الشخصية',
      legalName: 'الاسم القانوني',
      preferredName: 'الاسم الأول المفضل',
      phoneNumber: 'رقم الهاتف',
      whatsapp: 'رقم واتساب',
      phoneHint: 'اختياري. أضف رمز الدولة، مثل +251.',
      emailManagedByOtp: 'يُستخدم هذا البريد لتسجيل الدخول ولا يمكن تغييره من هنا.',
      email: 'البريد الإلكتروني',
      residentialAddress: 'عنوان السكن',
      notProvided: 'غير متوفر',
      edit: 'تعديل',
      add: 'إضافة',
      save: 'حفظ',
      cancel: 'إلغاء',
    },
    security: {
      title: 'تسجيل الدخول والأمان',
      loginSection: 'طريقة تسجيل الدخول',
      loginMethodTitle: 'رمز لمرة واحدة عبر البريد',
      loginMethodDescription: 'يُرسل رمز مكوّن من 6 أرقام إلى بريدك عند تسجيل الدخول.',
      accountSection: 'الحساب',
      accountDeletionTitle: 'حذف الحساب',
      accountDeletionDesc: 'احذف حسابك والبيانات المرتبطة به نهائياً.',
      accountDeletionAction: 'حذف الحساب',
      accountDeletionConfirmTitle: 'هل تريد حذف حسابك؟',
      accountDeletionConfirmBody:
        'سيؤدي هذا إلى حذف حسابك وملفك الشخصي وإعلاناتك وحجوزاتك وتقييماتك نهائياً. لا يمكن التراجع عن هذا الإجراء.',
      accountDeletionConfirmAction: 'حذف الحساب',
      accountDeletionCancel: 'إلغاء',
      accountDeletionLoading: 'جارٍ حذف الحساب…',
      accountDeletionError: 'تعذر حذف حسابك. حاول مرة أخرى.',
    },
    payments: {
      title: 'المدفوعات والتحويلات',
      travelingHeading: 'السفر',
      paymentMethods: 'طرق الدفع',
      yourPayments: 'مدفوعاتك',
      hostingHeading: 'الاستضافة',
      payoutMethods: 'طرق استلام العوائد',
      transactionHistory: 'سجل المعاملات',
      methodsTitle: 'طرق الدفع',
      methodsSubtitle: 'أضف طريقة دفع عبر نظامنا الآمن، ثم ابدأ التخطيط لرحلتك القادمة.',
      addPaymentMethod: 'إضافة طريقة دفع',
      whatsappTitle: 'أتمم جميع المدفوعات عبر واتساب',
      whatsappBody:
        'ادفع وتواصل دائماً عبر أديس بيت لضمان حمايتك بموجب شروط الخدمة وشروط الدفع وسياسات الإلغاء.',
      learnMore: 'اعرف المزيد',
      savedMethodsLabel: 'طرق الدفع المحفوظة',
      newMethodPlaceholder: 'مثال: تيليبير (+251...) أو حساب بنكي',
      saveMethodBtn: 'حفظ طريقة الدفع',
      yourPaymentsTitle: 'مدفوعاتك',
      yourPaymentsSubtitle: 'بمجرد تأكيد حجزك، يمكنك متابعة مدفوعاتك ومبالغ الاسترداد هنا.',
      helpPrompt: 'للبحث عن دفعة أخرى، جرّب ',
      helpCentre: 'مركز المساعدة.',
      emptyPaymentTitle: 'لا توجد مدفوعات بعد',
      emptyPaymentBody: 'سيظهر سجل المدفوعات والمبالغ المستردة هنا بعد حجزك الأول.',
      payoutNote: 'تُحوَّل عوائد الملاك مباشرة عبر التحويل البنكي المحلي أو تيليبير.',
    },
    languageScreen: {
      title: 'اختر اللغة',
      english: 'English',
      arabic: 'العربية',
      confirm: 'تأكيد',
    },
    privacy: {
      title: 'سياسة الخصوصية',
      tabs: [
        {
          id: 'collected',
          label: 'البيانات المجمعة',
          headingNumber: '1.',
          headingTitle: 'المعلومات التي تشاركها',
          items: [
            {
              lead: 'الهوية وبيانات التواصل:',
              body: ' اسمك الكامل، وبريدك الإلكتروني، ورقم الهاتف أو الواتساب للتواصل معك بسرعة بشأن الحجوزات وتحديثات الوصول والدعم.',
            },
            {
              lead: 'تفاصيل الحجز والإقامة:',
              body: ' مراجع الحجز (مثل AS-4829)، تواريخ الوصول والمغادرة، تفاصيل الأسعار ورسوم التنظيف، عدد الضيوف، والأحياء المفضلة (بولي، كازانشيس، سي إم سي، المطار القديم).',
            },
            {
              lead: 'سجلات الدفع والتسوية:',
              body: ' سجلات تنسيق الدفع المحلي مثل تيليبير أو التحويل البنكي أو الدفع نقداً وحالة العربون (30%) دون تخزين أرقام بطاقات ائتمان خارجية.',
            },
            {
              lead: 'الرسائل والملاحظات:',
              body: ' رسائل الاستفسار وملاحظات تسجيل الوصول وأي بلاغات أو ملاحظات تشاركها مع فريق أديس بيت.',
            },
          ],
        },
        {
          id: 'usage',
          label: 'استخدام البيانات',
          headingNumber: '2.',
          headingTitle: 'كيف نستخدم المعلومات',
          items: [
            {
              lead: 'تنسيق الحجوزات:',
              body: ' تأكيد توفر الشقة، حساب عربون 30% والإجمالي بالدولار، وإرسال رمز الدخول الذاتي قبل الوصول.',
            },
            {
              lead: 'الدعم المحلي:',
              body: ' الرد الفوري عبر واتساب أو الهاتف أو البريد لمساعدتك في الوصول أو التعديلات.',
            },
          ],
        },
        {
          id: 'payments',
          label: 'المدفوعات',
          headingNumber: '3.',
          headingTitle: 'المدفوعات المحلية والإيصالات',
          items: [
            {
              lead: 'نظام عربون 30%:',
              body: ' يتم تثبيت التواريخ عند تأكيد دفع عربون 30% عبر تيليبير أو التحويل البنكي على واتساب، ودفع المتبقي عند الوصول.',
            },
          ],
        },
        {
          id: 'sharing',
          label: 'مشاركة البيانات',
          headingNumber: '4.',
          headingTitle: 'متى تُشارك المعلومات',
          items: [
            {
              lead: 'إدارة العقارات المباشرة:',
              body: ' لأن أديس بيت تدير جميع الشقق مباشرة، تتم مشاركة بيانات الوصول الضرورية فقط مع فريق الأمن والاستقبال.',
            },
            {
              lead: 'عدم بيع البيانات:',
              body: ' لا نبيع أو نؤجر بياناتك لأي جهات تسويق أو وسطاء خارجيين.',
            },
          ],
        },
        {
          id: 'rights',
          label: 'حقوقك',
          headingNumber: '5.',
          headingTitle: 'خياراتك وتحكمك',
          items: [
            {
              lead: 'التعديل في أي وقت:',
              body: ' حدّث اسمك وهاتفك وبريدك وتفضيلات اللغة مباشرة من صفحة البيانات الشخصية.',
            },
            {
              lead: 'تعطيل الحساب:',
              body: ' يمكنك تعطيل حسابك أو طلب حذف بياناتك في أي وقت من صفحة الأمان أو تواصل معنا.',
            },
          ],
        },
      ],
    },
    help: {
      title: 'الحصول على المساعدة',
      giveFeedback: 'أرسل لنا ملاحظاتك',
      contactUs: 'تواصل معنا',
    },
    feedback: {
      title: 'شاركنا ملاحظاتك',
      typeQuestion: 'ما نوع الملاحظة؟',
      topicQuestion: 'ما الموضوع أو الميزة؟',
      addDetailsLabel: 'أضف التفاصيل',
      detailsPlaceholder: 'أخبرنا بما أعجبك أو ما يمكننا تحسينه...',
      pleaseSelect: 'يرجى الاختيار',
      submit: 'إرسال',
      submitting: 'جارٍ الإرسال…',
      submitError: 'تعذّر إرسال ملاحظاتك. يرجى المحاولة مرة أخرى.',
      submittedTitle: 'تم إرسال الملاحظات',
      submittedHeading: 'شكراً لك على ملاحظاتك',
      submittedBody:
        'استلمنا ملاحظتك وشاركناها مع فريق أديس بيت. إذا كانت ملاحظتك تخص إقامة حالية وتحتاج مساعدة فورية، تواصل معنا في أي وقت عبر واتساب.',
      backToHelp: 'العودة إلى المساعدة',
      types: [
        { id: 'renting', label: 'الاستئجار' },
        { id: 'service', label: 'الخدمات' },
        { id: 'hosting', label: 'الاستضافة' },
        { id: 'other', label: 'أخرى' },
      ],
      topicsByType: {
        renting: [
          'البحث عن شقة',
          'تفاصيل الشقة',
          'الحجز والدفع',
          'الرحلات وتسجيل الوصول',
          'أخرى',
        ],
        service: [
          'التنظيف والمفارش',
          'الكهرباء والمياه الاحتياطية',
          'الدخول الذاتي',
          'الدعم المحلي',
          'أخرى',
        ],
        hosting: ['إضافة عقار', 'الأسعار والعوائد', 'إدارة العقار', 'أخرى'],
        other: ['تجربة التطبيق', 'اللغة والواجهة العربية', 'اقتراح', 'أخرى'],
      },
    },
    contact: {
      title: 'تواصل معنا',
      subtitle: 'تواصل مع فريقنا بشأن الحجوزات والمدفوعات والشقق في أديس أبابا.',
      chatWhatsApp: 'الدردشة عبر واتساب',
      supportDescription: 'تواصل معنا بشأن الحجوزات والمدفوعات وتسجيل الوصول.',
      phoneNumber: ADDIS_BEIT_SUPPORT_PHONE,
      messageWhatsApp: 'راسلنا على واتساب',
      callUs: 'اتصل بنا',
      emailUs: 'راسلنا عبر البريد الإلكتروني',
      linkError: 'تعذر فتح رابط التواصل. حاول مرة أخرى أو استخدم بيانات التواصل أعلاه.',
      referenceTip: 'هل لديك رقم مرجع للحجز (مثل AS-4829)؟ أدرجه في رسالتك لمساعدتك بشكل أسرع.',
    },
    listings: {
      loadError: 'تعذر تحميل بعض الإقامات. يمكنك متابعة تصفح المنازل المتاحة.',
      publishError: 'تعذر نشر الإعلان. تحقق من التفاصيل المطلوبة وحاول مرة أخرى.',
      loading: 'جارٍ تحميل الإعلان…',
      notFound: 'هذا الإعلان غير متاح.',
      retry: 'حاول مرة أخرى',
      noAmenities: 'لم تُدرج أي وسائل راحة بعد.',
      publishReview: {
        checklistTitle: 'قائمة التحقق قبل النشر',
        checksComplete: (complete, total) =>
          `${complete} من أصل ${total} من عناصر التحقق مكتملة`,
        listingReview: 'مراجعة الإعلان',
        reviewedBy: 'مراجَع من فريق أديس بيت',
        reviewBody:
          'سيراجع فريق أديس بيت إعلانك قبل نشره. سنتواصل معك عبر واتساب لتأكيد التفاصيل ومدى التوفر.',
        phoneTitle: 'أضف رقم هاتفك',
        phoneInputLabel: 'رقم الهاتف',
        phoneInputPlaceholder: '9XXXXXXXX',
        phoneHelper: 'يُستخدم لتنسيق الحجوزات والتواصل عبر واتساب',
        savePhone: 'حفظ الرقم',
        phoneInvalid: 'أدخل رقم هاتف دولي صالحًا.',
        phoneSaveError: 'تعذر حفظ رقم الهاتف. حاول مرة أخرى.',
        dateOfBirthTitle: 'تأكيد تاريخ الميلاد',
        completed: 'مكتمل',
        notStarted: 'لم يبدأ',
        readyEyebrow: 'اكتملت عناصر التحقق',
        readyTitle: 'إعلانك جاهز للمراجعة',
        readySubtitle:
          'تم حفظ رقم هاتفك. سيراجع فريق أديس بيت إعلانك قبل نشره.',
        phoneAdded: 'تمت إضافة رقم الهاتف',
        dateOfBirthConfirmed: 'تم تأكيد تاريخ الميلاد',
        reviewReadiness: 'مراجعة الجاهزية',
        publishing: 'جارٍ الإرسال للمراجعة…',
        publish: 'إرسال للمراجعة',
      },
    },
    auth: {
      welcomeTagline: 'شقق مخدومة في أديس أبابا تُدار مباشرة لراحة بالك.',
      findHomeLine1: 'ابحث عن منزلك في',
      findHomeLine2: 'أديس بيت',
      findHomeSubtitle: 'تصفح، اختر واستقر بكل راحة!',
      continueGoogle: 'المتابعة عبر Google',
      continueApple: 'المتابعة عبر Apple',
      continueEmail: 'المتابعة عبر البريد الإلكتروني',
      alreadyAccount: 'لديك حساب بالفعل؟ تسجيل الدخول',
      browseAsGuest: 'التصفح كضيف',
      chooseLangSubtitle: 'اختر لغتك المفضلة للتصفح والحجز.',
      continueBtn: 'متابعة',
      loginCta: 'تسجيل الدخول',
      createAccountCta: 'إنشاء حساب',
      continueGuestCta: 'المتابعة كضيف',
      backLabel: 'رجوع',
      loginTitle: 'تسجيل الدخول',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'name@example.com',
      emailError: 'أدخل بريداً إلكترونياً صالحاً.',
      legalDisclaimer:
        'بالمتابعة، فإنك توافق على شروط خدمة أديس بيت وشروط الدفع وتقر بسياسة الخصوصية.',
      createTitle: 'لننشئ حسابك',
      createSubtitle: 'مطلوب للحجز أو الاستضافة',
      legalNameLabel: 'الاسم القانوني',
      firstNamePlaceholder: 'الاسم الأول',
      lastNamePlaceholder: 'اسم العائلة',
      nameError: 'الاسم الأول واسم العائلة مطلوبان.',
      idMatchHint: 'تأكد من مطابقته للاسم في الهوية الرسمية',
      phoneLabel: 'رقم الهاتف',
      phonePlaceholder: '912 345 678',
      phoneHelper: 'يُستخدم لتنسيق الحجوزات والتواصل عبر واتساب',
      phoneError: 'أدخل رقم هاتف دولي صالحًا.',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: 'كلمة المرور',
      passwordRequirementError:
        'أدخل كلمة مرور من 6 أحرف أو أكثر، تتضمن أحرفاً وأرقاماً وعلامات ترقيم مثل ! و &.',
      showPassword: 'إظهار',
      hidePassword: 'إخفاء',
      creatingAccount: 'جارٍ إنشاء الحساب…',
      createAccountError: 'تعذر إنشاء الحساب. تحقق من البريد وكلمة المرور وحاول مرة أخرى.',
      dobLabel: 'تاريخ الميلاد',
      dobPlaceholder: 'اختر تاريخاً (YYYY-MM-DD)',
      dobError: 'اختر تاريخ ميلادك.',
      sendCodeCta: 'إرسال رمز تسجيل الدخول',
      sendingCode: 'جارٍ إرسال الرمز…',
      verifyCodeCta: 'التحقق من الرمز',
      verifyingCode: 'جارٍ التحقق من الرمز…',
      resendingCode: 'جارٍ إرسال رمز آخر…',
      otpTitle: 'تحقق من بريدك الإلكتروني',
      otpDescription: 'أرسلنا رمزاً مكوّناً من 6 أرقام إلى',
      otpCodeLabel: 'الرمز المكوّن من 6 أرقام',
      otpInvalid: 'أدخل الرمز المكوّن من 6 أرقام من بريدك.',
      otpRequestError: 'تعذر إرسال الرمز. تحقق من البريد وحاول مرة أخرى.',
      otpRateLimitError: (seconds) =>
        `تم طلب رمز مؤخراً. يرجى الانتظار \u2066${seconds}\u2069 ثانية قبل المحاولة مجدداً.`,
      otpRetryIn: (seconds) => `حاول مرة أخرى خلال \u2066${seconds}\u2069 ثانية`,
      otpVerifyError: 'تعذر التحقق من الرمز. راجعه وحاول مرة أخرى.',
      otpProfileError:
        'تم التحقق من بريدك، لكن تعذر حفظ ملفك الشخصي. شغّل supabase/schema.sql ثم أعد المحاولة.',
      retryProfileSync: 'إعادة محاولة حفظ الملف الشخصي',
      otpResend: 'إعادة إرسال الرمز',
      otpResendIn: (seconds) => `إعادة الإرسال خلال \u2066${seconds}\u2069 ثانية`,
      createAccountPrompt: 'جديد في أديس بيت؟',
      signInPrompt: 'لديك حساب بالفعل؟',
      profileSyncError: 'تعذر تحميل ملفك الشخصي من Supabase.',
      profileSaveError: 'تعذر حفظ ملفك الشخصي في Supabase.',
      signOutError: 'تعذر تسجيل الخروج. تحقق من اتصالك وحاول مرة أخرى.',
      agreeTitle: 'مرحباً بك في أديس بيت',
      promisePrefix: 'قبل الحجز أو الاستضافة مع أديس بيت، نطلب منك الموافقة على ',
      promiseHighlight: 'وعد الضيافة والمجتمع:',
      promiseBody:
        'سأعامل كل ضيف ومضيف وجار وعضو في الفريق بدفء واحترام — بغض النظر عن الخلفية أو الجنسية أو الدين أو العمر — وسأحافظ على كل شقة وكأنها منزلي.',
      agreeContinue: 'الموافقة والمتابعة',
      decline: 'رفض',
    },
  },
};

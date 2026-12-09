import { type Language } from '@/context/LanguageContext';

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
    passwordTitle: string;
    passwordLastChanged: (days: number) => string;
    change: string;
    accountSection: string;
    deactivateTitle: string;
    deactivateDesc: string;
    deactivateAction: string;
    newPasswordLabel: string;
    confirmPasswordLabel: string;
    passwordPlaceholder: string;
    changePasswordBtn: string;
    passwordMismatch: string;
    passwordTooShort: string;
    deactivateConfirmTitle: string;
    deactivateConfirmBody: string;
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
    activeReservationLabel: string;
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
    fastestResponse: string;
    phoneNumber: string;
    messageWhatsApp: string;
    callUs: string;
    emailUs: string;
    emailAddress: string;
    referenceTip: string;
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
    loginTitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailError: string;
    passwordLabel: string;
    forgotPassword: string;
    legalDisclaimer: string;
    createTitle: string;
    createSubtitle: string;
    legalNameLabel: string;
    firstNamePlaceholder: string;
    lastNamePlaceholder: string;
    nameError: string;
    idMatchHint: string;
    dobLabel: string;
    dobPlaceholder: string;
    dobError: string;
    passwordError: string;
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
      securityDesc: 'Password and account access',
      paymentsTitle: 'Payments',
      paymentsDesc: 'Payment methods and billing',
      preferencesHeading: 'Preferences',
      languageTitle: 'Language',
      languageCurrent: 'English',
      currencyTitle: 'Currency',
      currencyUsd: 'USD · US Dollar',
      currencyEtb: 'ETB · Ethiopian Birr',
      notificationsTitle: 'Notifications',
      notificationsDesc: 'Booking updates and offers',
      supportHeading: 'Privacy & support',
      privacyTitle: 'Privacy policy',
      privacyDesc: 'Read our privacy policy',
      getHelpTitle: 'Get help',
      getHelpDesc: 'We’re here for you, 24/7',
      previewOnboardingTitle: 'Welcome & onboarding',
      previewOnboardingDesc: 'Preview sign-up, language and alerts setup',
      listYourHome: 'List your home',
      logOut: 'Log out',
      logIn: 'Log in or sign up',
      legalLinks: 'Terms of service  ·  Privacy policy',
      notifModalTitle: 'Turn on notifications',
      notifModalSubtitle:
        'Don’t miss important messages like check-in details and account activity.',
      notifToggleCopy: 'Get travel deals, personalized recommendations and more.',
      notifButton: 'Notify me',
    },
    personalInfo: {
      title: 'Personal info',
      legalName: 'Legal name',
      preferredName: 'Preferred first name',
      phoneNumber: 'Phone number',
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
      loginSection: 'Login',
      passwordTitle: 'Password',
      passwordLastChanged: (days) => `Last changed ${days} days ago`,
      change: 'Change',
      accountSection: 'Account',
      deactivateTitle: 'Deactivate account',
      deactivateDesc: 'This action cannot be undone',
      deactivateAction: 'Deactivate',
      newPasswordLabel: 'New password',
      confirmPasswordLabel: 'Confirm password',
      passwordPlaceholder: 'Password',
      changePasswordBtn: 'Change password',
      passwordMismatch: 'Passwords do not match.',
      passwordTooShort: 'Password must be at least 6 characters.',
      deactivateConfirmTitle: 'Deactivate your account?',
      deactivateConfirmBody:
        'You will be signed out of Addis Beit on this device. You can sign back in anytime.',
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
      activeReservationLabel: 'Ref AS-4829 · Modern 2-Bedroom Suite (Bole)',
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
              lead: '24/7 Local Support:',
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
      submittedTitle: 'Feedback submitted',
      submittedHeading: 'Thank you for your feedback',
      submittedBody:
        "We've received your note and shared it with the Addis Beit team. If your feedback is about an active stay or booking and you need immediate help, reach out to us anytime on WhatsApp.",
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
          '24/7 support response',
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
        'Need help with a booking, payment, or apartment in Addis Ababa? Reach our team anytime.',
      chatWhatsApp: 'Chat on WhatsApp',
      fastestResponse: 'Fastest response · 24/7 booking, payment & check-in help',
      phoneNumber: '+251 911 234 567',
      messageWhatsApp: 'Message on WhatsApp',
      callUs: 'Call us',
      emailUs: 'Email us',
      emailAddress: 'support@addisbeit.com',
      referenceTip:
        'Have a booking reference (e.g., AS-4829)? Include it in your message so we can assist you faster.',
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
      loginTitle: 'Log in',
      emailLabel: 'Email',
      emailPlaceholder: 'name@example.com',
      emailError: 'Enter a valid email address.',
      passwordLabel: 'Password',
      forgotPassword: 'Forgot password?',
      legalDisclaimer:
        'By continuing, you agree to Addis Beit Terms of service, Payments Terms of service, and acknowledge our Privacy Policy.',
      createTitle: 'Let’s create your account',
      createSubtitle: 'Required to book or host',
      legalNameLabel: 'Legal name',
      firstNamePlaceholder: 'First name',
      lastNamePlaceholder: 'Last name',
      nameError: 'First name and last name is required.',
      idMatchHint: 'Make sure it matches the name on your government ID',
      dobLabel: 'Date of birth',
      dobPlaceholder: 'Select a date (YYYY-MM-DD)',
      dobError: 'Select your date of birth.',
      passwordError: 'Meet all password requirements before continuing.',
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
      securityDesc: 'كلمة المرور وصلاحيات الحساب',
      paymentsTitle: 'المدفوعات',
      paymentsDesc: 'طرق الدفع والفوترة',
      preferencesHeading: 'التفضيلات',
      languageTitle: 'اللغة',
      languageCurrent: 'العربية',
      currencyTitle: 'العملة',
      currencyUsd: 'USD · دولار أمريكي',
      currencyEtb: 'ETB · بير إثيوبي',
      notificationsTitle: 'الإشعارات',
      notificationsDesc: 'تحديثات الحجز والعروض',
      supportHeading: 'الخصوصية والدعم',
      privacyTitle: 'الخصوصية',
      privacyDesc: 'إدارة بياناتك وأذوناتك',
      getHelpTitle: 'الحصول على المساعدة',
      getHelpDesc: 'نحن هنا لخدمتك 24/7',
      previewOnboardingTitle: 'معاينة الترحيب والإعداد',
      previewOnboardingDesc: 'استعراض شاشات الترحيب واللغة والإشعارات',
      listYourHome: 'أضف شقتك معنا',
      logOut: 'تسجيل الخروج',
      logIn: 'تسجيل الدخول أو إنشاء حساب',
      legalLinks: 'شروط الخدمة  ·  سياسة الخصوصية',
      notifModalTitle: 'تفعيل الإشعارات',
      notifModalSubtitle: 'لا تفوّت الرسائل المهمة مثل تفاصيل تسجيل الوصول ونشاط الحساب.',
      notifToggleCopy: 'احصل على عروض السفر والتوصيات المخصصة والمزيد.',
      notifButton: 'أعلمني',
    },
    personalInfo: {
      title: 'المعلومات الشخصية',
      legalName: 'الاسم القانوني',
      preferredName: 'الاسم الأول المفضل',
      phoneNumber: 'رقم الهاتف',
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
      loginSection: 'تسجيل الدخول',
      passwordTitle: 'كلمة المرور',
      passwordLastChanged: (days) => `تم التغيير قبل ${days} أيام`,
      change: 'تغيير',
      accountSection: 'الحساب',
      deactivateTitle: 'تعطيل الحساب',
      deactivateDesc: 'لا يمكن التراجع عن هذا الإجراء',
      deactivateAction: 'تعطيل',
      newPasswordLabel: 'كلمة المرور الجديدة',
      confirmPasswordLabel: 'تأكيد كلمة المرور',
      passwordPlaceholder: 'كلمة المرور',
      changePasswordBtn: 'تغيير كلمة المرور',
      passwordMismatch: 'كلمتا المرور غير متطابقتين.',
      passwordTooShort: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
      deactivateConfirmTitle: 'هل تريد تعطيل حسابك؟',
      deactivateConfirmBody:
        'سيتم تسجيل خروجك من أديس بيت على هذا الجهاز. يمكنك تسجيل الدخول مجدداً في أي وقت.',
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
      activeReservationLabel: 'المرجع AS-4829 · جناح عصري بغرفتي نوم (بولي)',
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
              lead: 'دعم محلي 24/7:',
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
          'استجابة الدعم 24/7',
          'أخرى',
        ],
        hosting: ['إضافة عقار', 'الأسعار والعوائد', 'إدارة العقار', 'أخرى'],
        other: ['تجربة التطبيق', 'اللغة والواجهة العربية', 'اقتراح', 'أخرى'],
      },
    },
    contact: {
      title: 'تواصل معنا',
      subtitle: 'هل تحتاج مساعدة في حجز أو دفع أو شقة في أديس أبابا؟ تواصل مع فريقنا في أي وقت.',
      chatWhatsApp: 'الدردشة عبر واتساب',
      fastestResponse: 'أسرع استجابة · دعم الحجوزات والدفع والوصول 24/7',
      phoneNumber: '+251 911 234 567',
      messageWhatsApp: 'راسلنا على واتساب',
      callUs: 'اتصل بنا',
      emailUs: 'راسلنا بالبريد',
      emailAddress: 'support@addisbeit.com',
      referenceTip: 'هل لديك رقم مرجع للحجز (مثل AS-4829)؟ أدرجه في رسالتك لمساعدتك بشكل أسرع.',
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
      loginTitle: 'تسجيل الدخول',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'name@example.com',
      emailError: 'أدخل بريداً إلكترونياً صالحاً.',
      passwordLabel: 'كلمة المرور',
      forgotPassword: 'هل نسيت كلمة المرور؟',
      legalDisclaimer:
        'بالمتابعة، فإنك توافق على شروط خدمة أديس بيت وشروط الدفع وتقر بسياسة الخصوصية.',
      createTitle: 'لننشئ حسابك',
      createSubtitle: 'مطلوب للحجز أو الاستضافة',
      legalNameLabel: 'الاسم القانوني',
      firstNamePlaceholder: 'الاسم الأول',
      lastNamePlaceholder: 'اسم العائلة',
      nameError: 'الاسم الأول واسم العائلة مطلوبان.',
      idMatchHint: 'تأكد من مطابقته للاسم في الهوية الرسمية',
      dobLabel: 'تاريخ الميلاد',
      dobPlaceholder: 'اختر تاريخاً (YYYY-MM-DD)',
      dobError: 'اختر تاريخ ميلادك.',
      passwordError: 'يرجى استيفاء جميع متطلبات كلمة المرور للمتابعة.',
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

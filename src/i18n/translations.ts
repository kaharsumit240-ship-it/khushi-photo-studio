import type { Language, PageRoute } from '../types/studio';

export function buildWhatsAppHref(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, '');
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function parseJsonList(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item));
    }
  } catch {
    // Fallback to newline splitting if admin entered plain lines
  }
  return raw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export const UI_COPY: Record<
  Language,
  {
    nav: {
      home: string;
      services: string;
      gallery: string;
      packages: string;
      contact: string;
      bookNow: string;
      allPages: string;
      about: string;
      wedding: string;
      preWedding: string;
      birthday: string;
      events: string;
      albumDesigning: string;
      videoMixing: string;
      booking: string;
      admin: string;
    };
    hero: {
      eyebrow: string;
      primaryCta: string;
      secondaryCta: string;
      imageCaption: string;
    };
    pillars: {
      locationTitle: string;
      locationValue: string;
      specialtiesTitle: string;
      specialtiesValue: string;
      languagesTitle: string;
      languagesValue: string;
      whatsappTitle: string;
      whatsappValue: string;
    };
    sections: {
      servicesHeading: string;
      servicesSub: string;
      viewAllServices: string;
      exploreService: string;
      galleryHeading: string;
      gallerySub: string;
      viewFullGallery: string;
      packagesHeading: string;
      packagesSub: string;
      viewAllPackages: string;
      bookThisPackage: string;
      aboutHeading: string;
      aboutLead: string;
      readOurStory: string;
      whatsappHeading: string;
      whatsappSub: string;
      whatsappDesk1: string;
      whatsappDesk2: string;
      whatsappContact1: string;
      whatsappContact2: string;
      whatsappMessagePrefix: string;
      marqueeText: string;
      prevFrame: string;
      nextFrame: string;
      quickQuoteTitle: string;
      quickQuoteSub: string;
      quickQuoteEvent: string;
      quickQuoteDate: string;
      quickQuoteBtn: string;
      quickQuoteWhatsapp: string;
      promiseHeading: string;
      promiseSub: string;
      promises: { title: string; body: string }[];
      cameraShowcaseEyebrow: string;
      cameraShowcaseTitle: string;
      cameraShowcaseMeta: string;
      cameraShowcaseAlt: string;
      stepsHeading: string;
      stepsSub: string;
      steps: { step: string; title: string; body: string }[];
      backToTop: string;
    };
    quickGuide: {
      label: string;
      services: string;
      gallery: string;
      packages: string;
      booking: string;
      feedback: string;
    };
    feedback: {
      eyebrow: string;
      heading: string;
      sub: string;
      formTitle: string;
      formHint: string;
      nameLabel: string;
      namePlaceholder: string;
      serviceLabel: string;
      generalOption: string;
      ratingLabel: string;
      ratingDescriptions: string[];
      messageLabel: string;
      messagePlaceholder: string;
      submitBtn: string;
      submittingBtn: string;
      successTitle: string;
      successDesc: string;
      validationError: string;
      recentTitle: string;
      countLabel: string;
      averageLabel: string;
      emptyTitle: string;
      emptyDesc: string;
      ctaLabel: string;
      charHint: string;
    };
    gallery: {
      all: string;
      wedding: string;
      preWedding: string;
      birthday: string;
      events: string;
      albumDesigning: string;
      videoMixing: string;
      bookSimilar: string;
      empty: string;
      prevPhoto: string;
      nextPhoto: string;
    };
    booking: {
      heading: string;
      sub: string;
      nameLabel: string;
      namePlaceholder: string;
      mobileLabel: string;
      mobilePlaceholder: string;
      serviceLabel: string;
      dateLabel: string;
      locationLabel: string;
      locationPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      submitBtn: string;
      submittingBtn: string;
      successTitle: string;
      successDesc: string;
      referencePrefix: string;
      sendOnWhatsapp: string;
      bookAnother: string;
      validationError: string;
      sideHelpTitle: string;
      sideHelpSub: string;
      sideHelpPoints: string[];
    };
    contact: {
      heading: string;
      sub: string;
      locationCardTitle: string;
      whatsappCardTitle: string;
      hoursNote: string;
      bookOnlineBtn: string;
    };
    about: {
      heading: string;
      sub: string;
      founderTitle: string;
      founderCaption: string;
      commitmentHeading: string;
      commitments: { title: string; body: string }[];
    };
    footer: {
      pagesTitle: string;
      specialtiesTitle: string;
      connectTitle: string;
      rights: string;
      adminPortal: string;
    };
    admin: {
      title: string;
      subtitle: string;
      signInHeading: string;
      signInDesc: string;
      signInBtn: string;
      signOutBtn: string;
      switchAccountBtn: string;
      retryBtn: string;
      signedInAs: string;
      verifyingAccess: string;
      verifyErrorTitle: string;
      verifyErrorDesc: string;
      accessDeniedTitle: string;
      accessDeniedDesc: string;
      tabs: {
        bookings: string;
        feedback: string;
        gallery: string;
        services: string;
        packages: string;
        content: string;
      };
    };
  }
> = {
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      gallery: 'Gallery',
      packages: 'Packages',
      contact: 'Contact',
      bookNow: 'Book Now',
      allPages: 'Studio Pages',
      about: 'About Us',
      wedding: 'Wedding Photography',
      preWedding: 'Pre-Wedding Photography',
      birthday: 'Birthday Photography',
      events: 'Event Photography',
      albumDesigning: 'Album Designing',
      videoMixing: 'Video Mixing',
      booking: 'Online Booking',
      admin: 'Admin',
    },
    hero: {
      eyebrow: 'Harda, Madhya Pradesh, India · Luxury Visual Storytelling',
      primaryCta: 'Book Your Shoot',
      secondaryCta: 'Explore Gallery',
      imageCaption: 'KHUSHI PHOTO STUDIO · Harda, Madhya Pradesh',
    },
    pillars: {
      locationTitle: 'Studio Base',
      locationValue: 'Harda, Madhya Pradesh',
      specialtiesTitle: 'Core Specialties',
      specialtiesValue: 'Wedding · Pre-Wedding · Album Designing · Video Mixing',
      languagesTitle: 'Client Service',
      languagesValue: 'English & हिंदी',
      whatsappTitle: 'Easy Online Booking',
      whatsappValue: 'Direct WhatsApp During Booking',
    },
    sections: {
      servicesHeading: 'Signature Photography Services',
      servicesSub:
        'Dedicated creative teams in Harda for weddings, intimate pre-wedding sessions, family birthdays, and grand cultural events.',
      viewAllServices: 'All Services',
      exploreService: 'View Details',
      galleryHeading: 'Curated Studio Portfolio',
      gallerySub:
        'Selected wedding, pre-wedding, birthday, and stage celebration photographs crafted in warm gold and deep shadow.',
      viewFullGallery: 'Open Full Gallery',
      packagesHeading: 'Packages & Pricing',
      packagesSub:
        'Tailored photography coverage built around your ceremony schedule in Harda and across Madhya Pradesh.',
      viewAllPackages: 'Compare All Packages',
      bookThisPackage: 'Inquire & Book',
      aboutHeading: 'About KHUSHI PHOTO STUDIO',
      aboutLead: 'Preserving Harda’s Most Cherished Celebrations',
      readOurStory: 'Read Studio Story',
      whatsappHeading: 'Book Your Event Online',
      whatsappSub:
        'Open the online booking form to check date availability, customize your package, and connect with our Harda studio team on WhatsApp.',
      whatsappDesk1: 'Manoj Kahar · WhatsApp 1',
      whatsappDesk2: 'Sumit Kahar · WhatsApp 2',
      whatsappContact1: 'Manoj Kahar',
      whatsappContact2: 'Sumit Kahar',
      whatsappMessagePrefix:
        'Hello KHUSHI PHOTO STUDIO (Harda), I would like to inquire about photography booking.',
      marqueeText:
        'KHUSHI PHOTO STUDIO · HARDA, MADHYA PRADESH · WEDDING PHOTOGRAPHY · PRE-WEDDING STORIES · ALBUM DESIGNING · VIDEO MIXING · BIRTHDAY & EVENTS ·',
      prevFrame: 'Previous portrait',
      nextFrame: 'Next portrait',
      quickQuoteTitle: 'Check Your Celebration Date & Request a Custom Quote',
      quickQuoteSub:
        'Select your event type and preferred date in Harda to continue to online booking.',
      quickQuoteEvent: 'Celebration Type',
      quickQuoteDate: 'Preferred Date',
      quickQuoteBtn: 'Continue to Booking',
      quickQuoteWhatsapp: 'Ask on WhatsApp',
      promiseHeading: 'The Khushi Studio Standard',
      promiseSub:
        'Thoughtful preparation, calm direction on your celebration day, and refined finishing on every photograph.',
      promises: [
        {
          title: '01. Natural Posing & Candid Joy',
          body: 'Relaxed guidance for couples and elders so every ritual feels effortless and unhurried.',
        },
        {
          title: '02. Warm Gold Editorial Grading',
          body: 'Hand-balanced color grading crafted to flatter traditional attire, jewellery, and evening lighting.',
        },
        {
          title: '03. Harda & MP On-Location Team',
          body: 'Dedicated photography coverage across Harda, Narmada ghats, and surrounding celebration venues.',
        },
      ],
      cameraShowcaseEyebrow: 'Cinema & Prime Gear',
      cameraShowcaseTitle: 'Full-Frame Mirrorless & Fast Prime Optics',
      cameraShowcaseMeta: 'Sony Alpha Full-Frame · 50mm f/1.2 GM · 4K Cinema Detail',
      cameraShowcaseAlt:
        'Professional full-frame mirrorless camera and 50mm prime lens used at KHUSHI PHOTO STUDIO in Harda',
      stepsHeading: 'Simple 3-Step Studio Booking',
      stepsSub:
        'Clear, stress-free booking designed for families across Harda and Madhya Pradesh.',
      steps: [
        {
          step: '01',
          title: 'Select Service & Date',
          body: 'Choose Wedding, Pre-Wedding, Birthday, or Event coverage and pick your celebration date.',
        },
        {
          step: '02',
          title: 'Direct WhatsApp or Online Form',
          body: 'Send your inquiry online or message either official Harda WhatsApp desk for custom package options.',
        },
        {
          step: '03',
          title: 'Coverage & Timeless Delivery',
          body: 'Our photography team arrives prepared on location and delivers warm, hand-finished albums and photos.',
        },
      ],
      backToTop: 'Back to top',
    },
    quickGuide: {
      label: 'Quick Jump',
      services: 'Services',
      gallery: 'View Photos',
      packages: 'Check Packages',
      booking: 'Book a Date',
      feedback: 'Give Feedback',
    },
    feedback: {
      eyebrow: 'Customer Voices · Harda',
      heading: 'Share Your Experience & Feedback',
      sub: 'Your suggestions and reviews help us serve every family in Harda even better. Tell us how you liked our website or photography service.',
      formTitle: 'Write Your Feedback',
      formHint: 'Takes less than a minute — no sign-in needed.',
      nameLabel: 'Your Name',
      namePlaceholder: 'Enter your name',
      serviceLabel: 'Which Service or Topic?',
      generalOption: 'General / Website Experience',
      ratingLabel: 'Rate Your Experience',
      ratingDescriptions: ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'],
      messageLabel: 'Your Feedback or Suggestion',
      messagePlaceholder:
        'Share what you liked, or suggest how we can make our website or service easier for you...',
      submitBtn: 'Submit Feedback',
      submittingBtn: 'Saving Feedback...',
      successTitle: 'Thank you for your feedback!',
      successDesc: 'Your review has been saved and added to our customer feedback list.',
      validationError:
        'Please enter your name (at least 2 letters), pick a star rating, and write a short message.',
      recentTitle: 'Recent Customer Feedback',
      countLabel: 'Reviews',
      averageLabel: 'Average',
      emptyTitle: 'Be the first to share feedback',
      emptyDesc:
        'Have you visited our studio or browsed our portfolio? Leave a quick review on the left.',
      ctaLabel: 'Feedback',
      charHint: 'Minimum 5 characters',
    },
    gallery: {
      all: 'All Works',
      wedding: 'Wedding',
      preWedding: 'Pre-Wedding',
      birthday: 'Birthday',
      events: 'Events',
      albumDesigning: 'Album Designing',
      videoMixing: 'Video Mixing',
      bookSimilar: 'Book Similar Shoot',
      empty: 'No photographs available in this category yet.',
      prevPhoto: 'Previous photograph',
      nextPhoto: 'Next photograph',
    },
    booking: {
      heading: 'Online Photography Booking',
      sub: 'Reserve your wedding, pre-wedding, birthday, or event photography date with KHUSHI PHOTO STUDIO in Harda, Madhya Pradesh.',
      nameLabel: 'Customer Name',
      namePlaceholder: 'Enter your full name',
      mobileLabel: 'Mobile / WhatsApp Number',
      mobilePlaceholder: '+91 98XXXXXXXX',
      serviceLabel: 'Photography Service',
      dateLabel: 'Event Date',
      locationLabel: 'Event Location',
      locationPlaceholder: 'e.g. Harda, Madhya Pradesh',
      messageLabel: 'Message & Event Details',
      messagePlaceholder:
        'Share ceremony timings, venue name in Harda or nearby, or special photography requests...',
      submitBtn: 'Submit Booking Request',
      submittingBtn: 'Saving Request...',
      successTitle: 'Booking Request Received',
      successDesc:
        'Thank you! Your inquiry has been securely saved. Our Harda studio team will reach out shortly.',
      referencePrefix: 'Booking Reference',
      sendOnWhatsapp: 'Also Share via WhatsApp',
      bookAnother: 'Submit Another Request',
      validationError:
        'Please enter your name, a valid 10-digit mobile number, service, event date, and location.',
      sideHelpTitle: 'Direct Harda Studio Assistance',
      sideHelpSub:
        'Prefer speaking on WhatsApp first? Reach our Harda team directly on either official number.',
      sideHelpPoints: [
        'Instant date availability check for Harda & nearby venues',
        'Custom wedding, pre-wedding, birthday & stage package quotes',
        'Bilingual support in Hindi and English',
      ],
    },
    contact: {
      heading: 'Contact KHUSHI PHOTO STUDIO',
      sub: 'Serving families and celebrations across Harda, Madhya Pradesh, India.',
      locationCardTitle: 'Official Studio Location',
      whatsappCardTitle: 'Online Booking & WhatsApp Support',
      hoursNote:
        'Submit an online booking inquiry to check date availability. Official WhatsApp numbers are shown once on the booking page.',
      bookOnlineBtn: 'Open Online Booking Form',
    },
    about: {
      heading: 'Our Craft & Heritage in Harda',
      sub: 'Dedicated to natural light, authentic human emotion, and timeless black-and-gold visual craft.',
      founderTitle: 'Studio Craftsmanship',
      founderCaption: 'Every frame balanced for emotion, clarity, and archival longevity.',
      commitmentHeading: 'Why Families in Harda Choose Us',
      commitments: [
        {
          title: '01. Documentary Honesty',
          body: 'We capture real laughter, quiet blessings, and vibrant traditions without stiff staging.',
        },
        {
          title: '02. Fine-Art Color Grading',
          body: 'Rich skin tones, warm ceremonial gold highlights, and crisp low-light detail in every frame.',
        },
        {
          title: '03. Bilingual Hospitality',
          body: 'Seamless communication in both Hindi and English from first consultation to final album.',
        },
      ],
    },
    footer: {
      pagesTitle: 'Website Pages',
      specialtiesTitle: 'Photography',
      connectTitle: 'Harda Studio & WhatsApp',
      rights: 'All rights reserved.',
      adminPortal: 'Admin Dashboard',
    },
    admin: {
      title: 'Studio Admin Dashboard',
      subtitle:
        'Manage customer bookings, gallery photographs, services, packages, and Harda studio content.',
      signInHeading: 'Secure Studio Admin Access',
      signInDesc:
        'Sign in with your authorized Google account to access customer bookings and studio management tools.',
      signInBtn: 'Sign in with Google',
      signOutBtn: 'Sign Out',
      switchAccountBtn: 'Switch Google Account',
      retryBtn: 'Retry Verification',
      signedInAs: 'Signed in as',
      verifyingAccess: 'Verifying studio owner permissions...',
      verifyErrorTitle: 'Could Not Verify Admin Session',
      verifyErrorDesc:
        'A temporary authentication or server error prevented verification. Please retry or sign in again.',
      accessDeniedTitle: 'Admin Permission Required',
      accessDeniedDesc:
        'Your signed-in account does not have studio administrator permissions. Please sign in with the authorized studio owner account.',
      tabs: {
        bookings: 'Customer Bookings',
        feedback: 'Feedback',
        gallery: 'Gallery Photos',
        services: 'Services',
        packages: 'Packages',
        content: 'Website Content',
      },
    },
  },
  hi: {
    nav: {
      home: 'होम',
      services: 'सेवाएं',
      gallery: 'गैलरी',
      packages: 'पैकेज',
      contact: 'संपर्क',
      bookNow: 'बुकिंग करें',
      allPages: 'सभी पेज',
      about: 'हमारे बारे में',
      wedding: 'विवाह फ़ोटोग्राफ़ी',
      preWedding: 'प्री-वेडिंग फ़ोटोग्राफ़ी',
      birthday: 'जन्मदिन फ़ोटोग्राफ़ी',
      events: 'इवेंट फ़ोटोग्राफ़ी',
      albumDesigning: 'एल्बम डिज़ाइनिंग',
      videoMixing: 'वीडियो मिक्सिंग',
      booking: 'ऑनलाइन बुकिंग',
      admin: 'एडमिन',
    },
    hero: {
      eyebrow: 'हरदा, मध्य प्रदेश, भारत · प्रीमियम विज़ुअल स्टोरीटेलिंग',
      primaryCta: 'शूट बुक करें',
      secondaryCta: 'गैलरी देखें',
      imageCaption: 'KHUSHI PHOTO STUDIO · हरदा, मध्य प्रदेश',
    },
    pillars: {
      locationTitle: 'स्टूडियो स्थान',
      locationValue: 'हरदा, मध्य प्रदेश',
      specialtiesTitle: 'मुख्य सेवाएं',
      specialtiesValue: 'विवाह · प्री-वेडिंग · एल्बम डिज़ाइनिंग · वीडियो मिक्सिंग',
      languagesTitle: 'ग्राहक सेवा',
      languagesValue: 'English और हिंदी',
      whatsappTitle: 'आसान ऑनलाइन बुकिंग',
      whatsappValue: 'बुकिंग के समय व्हाट्सएप सहायता',
    },
    sections: {
      servicesHeading: 'हमारी विशेष फ़ोटोग्राफ़ी सेवाएं',
      servicesSub:
        'हरदा में विवाह समारोह, प्री-वेडिंग शूट, जन्मदिन और भव्य कार्यक्रमों के लिए अनुभवी फ़ोटोग्राफ़ी टीम।',
      viewAllServices: 'सभी सेवाएं देखें',
      exploreService: 'विस्तार से देखें',
      galleryHeading: 'चुनिंदा स्टूडियो गैलरी',
      gallerySub:
        'विवाह, प्री-वेडिंग, जन्मदिन और स्टेज समारोह की सुनहरी और कलात्मक झलकियाँ।',
      viewFullGallery: 'पूरी गैलरी देखें',
      packagesHeading: 'पैकेज और मूल्य विवरण',
      packagesSub:
        'हरदा और पूरे मध्य प्रदेश में आपके कार्यक्रम के अनुसार कस्टमाइज़ फ़ोटोग्राफ़ी पैकेज।',
      viewAllPackages: 'सभी पैकेज देखें',
      bookThisPackage: 'पूछताछ और बुकिंग',
      aboutHeading: 'KHUSHI PHOTO STUDIO के बारे में',
      aboutLead: 'हरदा के सबसे खूबसूरत उत्सवों की यादगार तस्वीरों का संगम',
      readOurStory: 'हमारी कहानी पढ़ें',
      whatsappHeading: 'अपने कार्यक्रम की ऑनलाइन बुकिंग करें',
      whatsappSub:
        'तारीख की उपलब्धता जानने, पैकेज चुनने और बुकिंग के समय सीधे व्हाट्सएप पर बात करने के लिए ऑनलाइन बुकिंग फ़ॉर्म खोलें।',
      whatsappDesk1: 'मनोज कहार · व्हाट्सएप 1',
      whatsappDesk2: 'सुमित कहार · व्हाट्सएप 2',
      whatsappContact1: 'मनोज कहार (Manoj Kahar)',
      whatsappContact2: 'सुमित कहार (Sumit Kahar)',
      whatsappMessagePrefix:
        'नमस्ते KHUSHI PHOTO STUDIO (हरदा), मुझे फ़ोटोग्राफ़ी बुकिंग के बारे में जानकारी चाहिए।',
      marqueeText:
        'KHUSHI PHOTO STUDIO · हरदा, मध्य प्रदेश · विवाह फ़ोटोग्राफ़ी · प्री-वेडिंग शूट · एल्बम डिज़ाइनिंग · वीडियो मिक्सिंग · जन्मदिन और इवेंट ·',
      prevFrame: 'पिछली फ़ोटो',
      nextFrame: 'अगली फ़ोटो',
      quickQuoteTitle: 'अपने कार्यक्रम की तारीख चुनें और तुरंत जानकारी पाएं',
      quickQuoteSub:
        'हरदा में अपने विवाह या उत्सव का प्रकार और तारीख चुनकर सीधे ऑनलाइन बुकिंग फ़ॉर्म भरें।',
      quickQuoteEvent: 'कार्यक्रम चुनें',
      quickQuoteDate: 'कार्यक्रम की तारीख',
      quickQuoteBtn: 'ऑनलाइन बुकिंग पर जाएं',
      quickQuoteWhatsapp: 'व्हाट्सएप पर पूछें',
      promiseHeading: 'KHUSHI PHOTO STUDIO की विशेषता',
      promiseSub:
        'सुगम तैयारी, कार्यक्रम के दिन शांत मार्गदर्शन और हर तस्वीर में प्रीमियम फ़िनिशिंग।',
      promises: [
        {
          title: '01. सहज पोज़िंग और स्वाभाविक मुस्कान',
          body: 'दूल्हा-दुल्हन और पूरे परिवार को आरामदायक मार्गदर्शन, ताकि हर रस्म की सच्ची खुशी तस्वीरों में दिखे।',
        },
        {
          title: '02. सुनहरी और स्पष्ट एडिटिंग',
          body: 'पारंपरिक परिधान, आभूषण और शाम की रोशनी को निखारने वाली संतुलित कलर ग्रेडिंग।',
        },
        {
          title: '03. हरदा और आस-पास ऑन-लोकेशन टीम',
          body: 'हरदा, नर्मदा घाट और आस-पास के सभी वेन्यू पर समय पर समर्पित फ़ोटोग्राफ़ी सेवा।',
        },
      ],
      cameraShowcaseEyebrow: 'प्रोफेशनल स्टूडियो गियर',
      cameraShowcaseTitle: 'फुल-फ़्रेम मिररलेस कैमरा और प्राइम लेंस',
      cameraShowcaseMeta: 'सोनी अल्फ़ा फुल-फ़्रेम · 50mm f/1.2 GM · अल्ट्रा-शार्प पोर्ट्रेट',
      cameraShowcaseAlt:
        'KHUSHI PHOTO STUDIO हरदा का प्रोफेशनल फुल-फ़्रेम कैमरा और प्राइम लेंस',
      stepsHeading: 'बुकिंग की आसान 3-स्टेप प्रक्रिया',
      stepsSub:
        'हरदा और मध्य प्रदेश के परिवारों के लिए सरल, पारदर्शी और भरोसेमंद बुकिंग अनुभव।',
      steps: [
        {
          step: '01',
          title: 'सेवा और तारीख चुनें',
          body: 'विवाह, प्री-वेडिंग, जन्मदिन या इवेंट में से अपनी ज़रूरत और कार्यक्रम की तारीख चुनें।',
        },
        {
          step: '02',
          title: 'ऑनलाइन फ़ॉर्म या व्हाट्सएप',
          body: 'सीधे ऑनलाइन बुकिंग अनुरोध भेजें या दोनों आधिकारिक व्हाट्सएप नंबरों पर बात करें।',
        },
        {
          step: '03',
          title: 'शानदार शूट और डिलीवरी',
          body: 'हमारी टीम समय पर पहुँचकर आपकी यादों को खूबसूरती से कैद और तैयार करती है।',
        },
      ],
      backToTop: 'ऊपर जाएं',
    },
    quickGuide: {
      label: 'सीधे जाएं',
      services: 'सेवाएं',
      gallery: 'फ़ोटो देखें',
      packages: 'पैकेज देखें',
      booking: 'तारीख बुक करें',
      feedback: 'फ़ीडबैक दें',
    },
    feedback: {
      eyebrow: 'ग्राहकों की राय · हरदा',
      heading: 'अपना अनुभव और फ़ीडबैक साझा करें',
      sub: 'आपकी राय और सुझाव हमें हरदा के हर परिवार को और बेहतर सेवा देने में मदद करते हैं। हमें बताएं कि आपको हमारी वेबसाइट या फ़ोटोग्राफ़ी सेवा कैसी लगी।',
      formTitle: 'अपना फ़ीडबैक लिखें',
      formHint: 'सिर्फ़ 1 मिनट में भेजें — लॉगिन की ज़रूरत नहीं।',
      nameLabel: 'आपका नाम',
      namePlaceholder: 'अपना नाम लिखें',
      serviceLabel: 'कौन-सी सेवा या विषय?',
      generalOption: 'सामान्य / वेबसाइट अनुभव',
      ratingLabel: 'अपना अनुभव रेट करें',
      ratingDescriptions: ['कमज़ोर', 'ठीक', 'अच्छा', 'बहुत अच्छा', 'शानदार'],
      messageLabel: 'आपका फ़ीडबैक या सुझाव',
      messagePlaceholder:
        'आपको हमारी सेवा या वेबसाइट में क्या पसंद आया, या हम इसे और आसान कैसे बना सकते हैं, यहाँ लिखें...',
      submitBtn: 'फ़ीडबैक भेजें',
      submittingBtn: 'सेव हो रहा है...',
      successTitle: 'आपके फ़ीडबैक के लिए धन्यवाद!',
      successDesc: 'आपकी राय सफलतापूर्वक सुरक्षित कर ली गई है और नीचे सूची में जुड़ गई है।',
      validationError:
        'कृपया अपना नाम (कम से कम 2 अक्षर), स्टार रेटिंग और एक छोटा संदेश लिखें।',
      recentTitle: 'हाल ही में मिले ग्राहक फ़ीडबैक',
      countLabel: 'समीक्षाएं',
      averageLabel: 'औसत',
      emptyTitle: 'सबसे पहले अपना फ़ीडबैक साझा करें',
      emptyDesc:
        'क्या आपने हमारी वेबसाइट देखी या स्टूडियो सेवा ली है? बाईं ओर से अपनी राय साझा करें।',
      ctaLabel: 'फ़ीडबैक',
      charHint: 'कम से कम 5 अक्षर लिखें',
    },
    gallery: {
      all: 'सभी फ़ोटो',
      wedding: 'विवाह',
      preWedding: 'प्री-वेडिंग',
      birthday: 'जन्मदिन',
      events: 'इवेंट',
      albumDesigning: 'एल्बम डिज़ाइनिंग',
      videoMixing: 'वीडियो मिक्सिंग',
      bookSimilar: 'ऐसा शूट बुक करें',
      empty: 'इस श्रेणी में अभी कोई फ़ोटो उपलब्ध नहीं है।',
      prevPhoto: 'पिछली फ़ोटो',
      nextPhoto: 'अगली फ़ोटो',
    },
    booking: {
      heading: 'ऑनलाइन फ़ोटोग्राफ़ी बुकिंग',
      sub: 'हरदा, मध्य प्रदेश में अपने विवाह, प्री-वेडिंग, जन्मदिन या इवेंट के लिए KHUSHI PHOTO STUDIO की तारीख सुरक्षित करें।',
      nameLabel: 'ग्राहक का नाम',
      namePlaceholder: 'अपना पूरा नाम लिखें',
      mobileLabel: 'मोबाइल / व्हाट्सएप नंबर',
      mobilePlaceholder: '+91 98XXXXXXXX',
      serviceLabel: 'फ़ोटोग्राफ़ी सेवा चुनें',
      dateLabel: 'कार्यक्रम की तारीख',
      locationLabel: 'कार्यक्रम का स्थान',
      locationPlaceholder: 'जैसे: हरदा, मध्य प्रदेश',
      messageLabel: 'संदेश और कार्यक्रम विवरण',
      messagePlaceholder:
        'कार्यक्रम का समय, हरदा या आस-पास का स्थान और अन्य ज़रूरी जानकारी लिखें...',
      submitBtn: 'बुकिंग अनुरोध भेजें',
      submittingBtn: 'सुरक्षित किया जा रहा है...',
      successTitle: 'बुकिंग अनुरोध सफलतापूर्वक प्राप्त हुआ',
      successDesc:
        'धन्यवाद! आपकी जानकारी सुरक्षित रूप से दर्ज कर ली गई है। हमारी हरदा टीम जल्द ही आपसे संपर्क करेगी।',
      referencePrefix: 'बुकिंग संदर्भ संख्या',
      sendOnWhatsapp: 'व्हाट्सएप पर भी भेजें',
      bookAnother: 'एक और बुकिंग करें',
      validationError:
        'कृपया अपना नाम, कम से कम 10 अंकों का मोबाइल नंबर, सेवा, तारीख और स्थान दर्ज करें।',
      sideHelpTitle: 'सीधी हरदा स्टूडियो सहायता',
      sideHelpSub:
        'पहले व्हाट्सएप पर बात करना चाहते हैं? हमारे किसी भी आधिकारिक नंबर पर तुरंत संदेश भेजें।',
      sideHelpPoints: [
        'हरदा और आस-पास के वेन्यू के लिए तारीख की तुरंत जानकारी',
        'विवाह, प्री-वेडिंग, जन्मदिन और स्टेज इवेंट के लिए कस्टम पैकेज',
        'हिंदी और अंग्रेज़ी दोनों भाषाओं में आसान सहयोग',
      ],
    },
    contact: {
      heading: 'KHUSHI PHOTO STUDIO से संपर्क करें',
      sub: 'हरदा, मध्य प्रदेश, भारत में हर शुभ अवसर की सेवा में।',
      locationCardTitle: 'आधिकारिक स्टूडियो स्थान',
      whatsappCardTitle: 'ऑनलाइन बुकिंग और व्हाट्सएप सहायता',
      hoursNote:
        'तारीख की पुष्टि के लिए ऑनलाइन बुकिंग फ़ॉर्म भरें। आधिकारिक व्हाट्सएप नंबर बुकिंग पेज पर एक बार उपलब्ध हैं।',
      bookOnlineBtn: 'ऑनलाइन बुकिंग फ़ॉर्म खोलें',
    },
    about: {
      heading: 'हरदा में हमारी कला और परंपरा',
      sub: 'स्वाभाविक रोशनी, सच्ची भावनाओं और ब्लैक-एंड-गोल्ड विज़ुअल सौंदर्य के प्रति समर्पित।',
      founderTitle: 'स्टूडियो कला और अनुभव',
      founderCaption: 'हर तस्वीर को भावना, स्पष्टता और वर्षों तक संजोए रखने के लिए तैयार किया जाता है।',
      commitmentHeading: 'हरदा के परिवार हमें क्यों चुनते हैं',
      commitments: [
        {
          title: '01. स्वाभाविक और सच्ची कहानी',
          body: 'बिना बनावटी पोज़ के परिवार की मुस्कान, आशीर्वाद और हर रस्म को सहजता से कैद करना।',
        },
        {
          title: '02. प्रीमियम कलर ग्रेडिंग',
          body: 'हर फ़ोटो में सुनहरी रौनक, प्राकृतिक रंग और लो-लाइट में भी बेहतरीन स्पष्टता।',
        },
        {
          title: '03. हिंदी और अंग्रेज़ी सहयोग',
          body: 'पहली बातचीत से लेकर अंतिम एल्बम डिलीवरी तक आपकी पसंदीदा भाषा में आसान संवाद।',
        },
      ],
    },
    footer: {
      pagesTitle: 'वेबसाइट पेज',
      specialtiesTitle: 'फ़ोटोग्राफ़ी सेवाएं',
      connectTitle: 'हरदा स्टूडियो और व्हाट्सएप',
      rights: 'सर्वाधिकार सुरक्षित।',
      adminPortal: 'एडमिन डैशबोर्ड',
    },
    admin: {
      title: 'स्टूडियो एडमिन डैशबोर्ड',
      subtitle:
        'ग्राहक बुकिंग, गैलरी फ़ोटो, सेवाएं, पैकेज और हरदा स्टूडियो सामग्री का प्रबंधन करें।',
      signInHeading: 'सुरक्षित एडमिन लॉगिन',
      signInDesc:
        'ग्राहक बुकिंग और वेबसाइट प्रबंधन देखने के लिए अपने अधिकृत Google खाते से साइन इन करें।',
      signInBtn: 'Google से साइन इन करें',
      signOutBtn: 'साइन आउट',
      switchAccountBtn: 'दूसरा Google खाता चुनें',
      retryBtn: 'पुनः प्रयास करें',
      signedInAs: 'वर्तमान खाता',
      verifyingAccess: 'स्टूडियो स्वामी अनुमति की जांच हो रही है...',
      verifyErrorTitle: 'एडमिन सत्र की जांच नहीं हो सकी',
      verifyErrorDesc:
        'अस्थायी सर्वर या प्रमाणीकरण त्रुटि के कारण जांच पूरी नहीं हो सकी। कृपया पुनः प्रयास करें या दोबारा साइन इन करें।',
      accessDeniedTitle: 'एडमिन अनुमति आवश्यक है',
      accessDeniedDesc:
        'वर्तमान खाते को स्टूडियो एडमिन की अनुमति नहीं है। कृपया अधिकृत स्टूडियो स्वामी खाते से साइन इन करें।',
      tabs: {
        bookings: 'ग्राहक बुकिंग',
        feedback: 'फ़ीडबैक',
        gallery: 'गैलरी फ़ोटो',
        services: 'सेवाएं',
        packages: 'पैकेज',
        content: 'वेबसाइट सामग्री',
      },
    },
  },
};

export const PAGE_TITLES: Record<PageRoute, { en: string; hi: string }> = {
  home: { en: 'Home', hi: 'होम' },
  about: { en: 'About Us', hi: 'हमारे बारे में' },
  services: { en: 'Services', hi: 'सेवाएं' },
  wedding: { en: 'Wedding Photography', hi: 'विवाह फ़ोटोग्राफ़ी' },
  'pre-wedding': { en: 'Pre-Wedding Photography', hi: 'प्री-वेडिंग फ़ोटोग्राफ़ी' },
  birthday: { en: 'Birthday Photography', hi: 'जन्मदिन फ़ोटोग्राफ़ी' },
  events: { en: 'Event Photography', hi: 'इवेंट फ़ोटोग्राफ़ी' },
  'album-designing': { en: 'Album Designing', hi: 'एल्बम डिज़ाइनिंग' },
  'video-mixing': { en: 'Video Mixing', hi: 'वीडियो मिक्सिंग' },
  gallery: { en: 'Gallery', hi: 'गैलरी' },
  packages: { en: 'Packages & Pricing', hi: 'पैकेज और मूल्य' },
  booking: { en: 'Online Booking', hi: 'ऑनलाइन बुकिंग' },
  contact: { en: 'Contact Us', hi: 'संपर्क करें' },
  admin: { en: 'Admin Dashboard', hi: 'एडमिन डैशबोर्ड' },
};

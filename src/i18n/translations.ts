import { Language } from '../types';

export interface TranslationDictionary {
  brandName: string;
  tagline: string;
  clinicFullName: string;
  location: string;
  navHome: string;
  navAbout: string;
  navDoctors: string;
  navServices: string;
  navFaq: string;
  navContact: string;
  navStaffLogin: string;
  navStaffDashboard: string;
  bookAppointmentBtn: string;
  callClinicBtn: string;
  chatWhatsAppBtn: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPill: string;
  heroNoticeTitle: string;
  heroNoticeDesc: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutP1: string;
  aboutP2: string;
  hygienePillar: string;
  hygieneDesc: string;
  comfortPillar: string;
  comfortDesc: string;
  transparentPillar: string;
  transparentDesc: string;
  doctorsTitle: string;
  doctorsSubtitle: string;
  doctorPendingDisclaimer: string;
  servicesTitle: string;
  servicesSubtitle: string;
  serviceProcedureNote: string;
  faqTitle: string;
  faqSubtitle: string;
  contactTitle: string;
  contactSubtitle: string;
  addressLabel: string;
  timingsLabel: string;
  phonesLabel: string;
  feesNoticeLabel: string;
  emergencyLabel: string;
  formTitle: string;
  formSubtitle: string;
  formDisclaimer: string;
  patientNameLabel: string;
  patientNamePlaceholder: string;
  contactNumberLabel: string;
  contactNumberPlaceholder: string;
  preferredDateLabel: string;
  preferredSlotLabel: string;
  slotMorning: string;
  slotAfternoon: string;
  slotEvening: string;
  slotAny: string;
  doctorPreferenceLabel: string;
  treatmentPreferenceLabel: string;
  notesLabel: string;
  notesPlaceholder: string;
  consentCheckboxText: string;
  submitRequestBtn: string;
  submittingBtn: string;
  requestSuccessTitle: string;
  requestSuccessDesc: string;
  requestRefIdLabel: string;
  whatsappConfirmationAction: string;
  closeBtn: string;
  privacyPolicyTitle: string;
  privacyPolicyDesc: string;
  footerRights: string;
  disclaimerFootnote: string;
}

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    brandName: 'DentalDesk',
    tagline: 'Apple Multi Speciality Dental Clinic',
    clinicFullName: 'Apple Multi Speciality Dental Clinic',
    location: 'MVP Colony, Visakhapatnam',
    navHome: 'Home',
    navAbout: 'About Clinic',
    navDoctors: 'Doctors',
    navServices: 'Treatments',
    navFaq: 'Patient FAQs',
    navContact: 'Contact & Location',
    navStaffLogin: 'Staff Access',
    navStaffDashboard: 'Clinic Portal',
    bookAppointmentBtn: 'Request Appointment',
    callClinicBtn: 'Call Reception',
    chatWhatsAppBtn: 'WhatsApp Desk',
    heroHeadline: 'Gentle, Specialized Dental Care in MVP Colony',
    heroSubheadline: 'Advanced dental procedures, compassionate care, and transparent consultation protocols right in the heart of Visakhapatnam.',
    heroPill: 'Official Digital Desk • MVP Colony',
    heroNoticeTitle: 'Routine Inquiries & Consultation Protocol',
    heroNoticeDesc: 'Please note: Online submissions are appointment requests. Our front desk reviews slot availability and contacts you to confirm the time.',
    aboutTitle: 'About Apple Multi Speciality Dental Clinic',
    aboutSubtitle: 'Modern clinical technology paired with patient-centered oral health care.',
    aboutP1: 'Apple Multi Speciality Dental Clinic is dedicated to delivering high-standard oral healthcare for families and individuals in MVP Colony and Greater Visakhapatnam. Our focus is preserving natural teeth, alleviating pain safely, and delivering aesthetic smile restorations with modern precision.',
    aboutP2: 'We recognize that visiting the dentist can feel daunting. That is why our treatment environment emphasizes unhurried consultations, digital diagnostics, strict autoclave sterilization, and honest guidance tailored to each patient.',
    hygienePillar: 'Sterilization & Hygiene',
    hygieneDesc: 'Multi-stage autoclaving and strict biomedical disposable protocols for patient safety.',
    comfortPillar: 'Comfort-First Care',
    comfortDesc: 'Gentle local anesthesia techniques and calm communication to alleviate dental anxiety.',
    transparentPillar: 'Clear Explanations',
    transparentDesc: 'Clear discussion of diagnosis, steps, and post-care before starting any procedure.',
    doctorsTitle: 'Approved Dental Specialists',
    doctorsSubtitle: 'Experienced practitioners adhering to state dental council guidelines.',
    doctorPendingDisclaimer: 'Note: Doctor profiles and registration details are displayed subject to formal clinic verification and approval.',
    servicesTitle: 'Specialized Treatments & Procedures',
    servicesSubtitle: 'Comprehensive treatments from preventive teeth cleaning to complex restorations.',
    serviceProcedureNote: 'Subject to clinical diagnosis during chairside examination. Custom treatment plans are formulated after in-person evaluation.',
    faqTitle: 'Frequently Asked Questions',
    faqSubtitle: 'Quick, transparent answers to save your time before calling.',
    contactTitle: 'Visit Our MVP Colony Clinic',
    contactSubtitle: 'Centrally located in Visakhapatnam with parking and accessible access.',
    addressLabel: 'Clinic Address',
    timingsLabel: 'Consultation Timings',
    phonesLabel: 'Phone & WhatsApp',
    feesNoticeLabel: 'Consultation Fee Guidance',
    emergencyLabel: 'Toothache & Urgent Care',
    formTitle: 'Request an Appointment',
    formSubtitle: 'Submit your preferred date and time. Our team will verify chair availability and contact you.',
    formDisclaimer: 'Important: This form submits an appointment request, not an instant confirmed slot. Front desk confirmation is required.',
    patientNameLabel: 'Patient Full Name',
    patientNamePlaceholder: 'e.g. Ramesh Varma',
    contactNumberLabel: 'Mobile Contact Number (10 digits)',
    contactNumberPlaceholder: 'e.g. 98480 12345',
    preferredDateLabel: 'Preferred Consultation Date',
    preferredSlotLabel: 'Preferred Time Window',
    slotMorning: 'Morning (10:00 AM – 1:00 PM)',
    slotAfternoon: 'Afternoon (1:00 PM – 4:00 PM)',
    slotEvening: 'Evening (5:00 PM – 9:00 PM)',
    slotAny: 'Any Available Slot',
    doctorPreferenceLabel: 'Doctor / Department (Optional)',
    treatmentPreferenceLabel: 'Reason / Treatment Concern',
    notesLabel: 'Additional Notes or Symptoms (Optional)',
    notesPlaceholder: 'e.g. Toothache on lower left side since 2 days...',
    consentCheckboxText: 'I consent to Apple Multi Speciality Dental Clinic processing my contact details to schedule this consultation. I understand this is an appointment request subject to clinic confirmation.',
    submitRequestBtn: 'Submit Appointment Request',
    submittingBtn: 'Submitting Request...',
    requestSuccessTitle: 'Appointment Request Received!',
    requestSuccessDesc: 'Your appointment request has been recorded. Our front-desk coordinator will review current doctor availability and contact your phone number to confirm your exact appointment timing.',
    requestRefIdLabel: 'Request Reference ID',
    whatsappConfirmationAction: 'Send Reference via WhatsApp',
    closeBtn: 'Close',
    privacyPolicyTitle: 'Privacy Notice & Data Handling',
    privacyPolicyDesc: 'We collect only your name, phone number, and scheduling preferences exclusively to process your appointment request. No medical histories or diagnostic scans are collected online.',
    footerRights: 'All rights reserved.',
    disclaimerFootnote: 'Disclaimer: The clinical information provided here is for informational guidance and does not substitute professional chairside examination. All doctor credentials, fee structures, and treatment offerings are subject to final clinic verification.'
  },
  te: {
    brandName: 'డెంటల్ డెస్క్',
    tagline: 'యాపిల్ మల్టీ స్పెషాలిటీ డెంటల్ క్లినిక్',
    clinicFullName: 'యాపిల్ మల్టీ స్పెషాలిటీ డెంటల్ క్లినిక్',
    location: 'ఎం.వి.పి కాలనీ, విశాఖపట్నం',
    navHome: 'హోమ్',
    navAbout: 'క్లినిక్ గురించి',
    navDoctors: 'వైద్యులు',
    navServices: 'చికిత్సలు',
    navFaq: 'తరచూ అడిగే ప్రశ్నలు',
    navContact: 'చిరునామా & ఫోన్',
    navStaffLogin: 'స్టాఫ్ లాగిన్',
    navStaffDashboard: 'స్టాఫ్ డ్యాష్‌బోర్డ్',
    bookAppointmentBtn: 'అపాయింట్‌మెంట్ అభ్యర్థించండి',
    callClinicBtn: 'ఫోన్ చేయండి',
    chatWhatsAppBtn: 'వాట్సాప్ సందేశం',
    heroHeadline: 'విశాఖ ఎం.వి.పి కాలనీలో నమ్మకమైన దంత వైద్యం',
    heroSubheadline: 'అనుభవజ్ఞులైన నిపుణులు, సురక్షితమైన పరికరాలు మరియు నొప్పిలేని ఆధునిక దంత చికిత్సలు.',
    heroPill: 'అధికారిక డిజిటల్ డెస్క్ • విశాఖపట్నం',
    heroNoticeTitle: 'ముఖ్య గమనిక',
    heroNoticeDesc: 'ఇక్కడ నమోదు చేసిన వివరాలు అపాయింట్‌మెంట్ అభ్యర్థన మాత్రమే. క్లినిక్ సిబ్బంది సమయం పరిశీలించి మీకు ఫోన్ చేసి ఖరారు చేస్తారు.',
    aboutTitle: 'యాపిల్ మల్టీ స్పెషాలిటీ డెంటల్ క్లినిక్ గురించి',
    aboutSubtitle: 'విశాఖపట్నం ఎం.వి.పి కాలనీలో మీ కుటుంబానికి ఆరోగ్యకరమైన దంత సంరక్షణ.',
    aboutP1: 'మా క్లినిక్ ఎం.వి.పి కాలనీ మరియు పరిసర ప్రాంతాల ప్రజలకు నాణ్యమైన, ఆధునిక దంత చికిత్సలను అందిస్తుంది. సహజ దంతాలను కాపాడడం, నొప్పిని తగ్గించడం మరియు అందమైన చిరునవ్వును అందించడం మా లక్ష్యం.',
    aboutP2: 'క్లీన్ వాతావరణం, ఆటోక్లేవ్ స్టెరిలైజేషన్ మరియు రోగికి పూర్తి వివరాలు వివరించిన తర్వాతే చికిత్స ప్రారంభించే విధానాన్ని మేము పాటిస్తాము.',
    hygienePillar: 'పరిశుభ్రత & స్టెరిలైజేషన్',
    hygieneDesc: 'అంతర్జాతీయ ప్రమాణాలతో కూడిన ఆటోక్లేవ్ ద్వారా పరికరాల శుద్ధీకరణ.',
    comfortPillar: 'సౌకర్యవంతమైన చికిత్స',
    comfortDesc: 'భయం లేకుండా, సున్నితమైన పద్ధతులతో నొప్పిలేని దంత చికిత్స.',
    transparentPillar: 'స్పష్టమైన సమాచారం',
    transparentDesc: 'చికిత్స విధానం మరియు ఖర్చుల గురించి ముందే రోగికి వివరించడం.',
    doctorsTitle: 'మా నిపుణులైన దంత వైద్యులు',
    doctorsSubtitle: 'ఆమోదించబడిన అర్హతలు కలిగిన ప్రత్యేక వైద్య నిపుణులు.',
    doctorPendingDisclaimer: 'గమనిక: వైద్యుల వివరాలు క్లినిక్ అనుమతికి లోబడి ప్రదర్శించబడుతున్నాయి.',
    servicesTitle: 'దంత చికిత్సలు మరియు సేవలు',
    servicesSubtitle: 'సాధారణ పంటి శుభ్రత నుండి రూట్ కెనాల్ మరియు డెంటల్ ఇంప్లాంట్స్ వరకు.',
    serviceProcedureNote: 'దంత పరీక్ష అనంతరం వైద్యుల సిఫార్సు మేరకు ఖచ్చితమైన చికిత్స నిర్ణయించబడుతుంది.',
    faqTitle: 'తరచూ అడిగే ప్రశ్నలు (FAQs)',
    faqSubtitle: 'మీ సందేహాలు నివృత్తి చేసుకోవడానికి సమాధానాలు.',
    contactTitle: 'క్లినిక్ చిరునామా & సంప్రదింపులు',
    contactSubtitle: 'ఎం.వి.పి కాలనీ, విశాఖపట్నం.',
    addressLabel: 'క్లినిక్ చిరునామా',
    timingsLabel: 'పనివేళలు',
    phonesLabel: 'ఫోన్ & వాట్సాప్',
    feesNoticeLabel: 'కన్సల్టేషన్ ఫీజు వివరాలు',
    emergencyLabel: 'అత్యవసర దంత సమస్యలు',
    formTitle: 'అపాయింట్‌మెంట్ కోసం నమోదు చేసుకోండి',
    formSubtitle: 'మీ పేరు మరియు అనుకూలమైన సమయం నమోదు చేయండి. క్లినిక్ సిబ్బంది మిమ్మల్ని సంప్రదిస్తారు.',
    formDisclaimer: 'గమనిక: ఇది అపాయింట్‌మెంట్ అభ్యర్థన మాత్రమే. క్లినిక్ నుండి ఫోన్ ద్వారా సమయం ఖరారు చేయబడుతుంది.',
    patientNameLabel: 'రోగి పూర్తి పేరు',
    patientNamePlaceholder: 'ఉదాహరణ: రమేష్ వర్మ',
    contactNumberLabel: 'మొబైల్ నంబర్ (10 అంకెలు)',
    contactNumberPlaceholder: 'ఉదాహరణ: 98480 12345',
    preferredDateLabel: 'కావలసిన తేదీ',
    preferredSlotLabel: 'అనుకూల సమయం',
    slotMorning: 'ఉదయం (10:00 AM – 1:00 PM)',
    slotAfternoon: 'మధ్యాహ్నం (1:00 PM – 4:00 PM)',
    slotEvening: 'సాయంత్రం (5:00 PM – 9:00 PM)',
    slotAny: 'ఏ సమయమైనా పర్వాలేదు',
    doctorPreferenceLabel: 'వైద్యుల ప్రాధాన్యత (ఐచ్ఛికం)',
    treatmentPreferenceLabel: 'చికిత్స రకం / సమస్య',
    notesLabel: 'ఇతర వివరాలు లేదా లక్షణాలు (ఐచ్ఛికం)',
    notesPlaceholder: 'ఉదాహరణ: 2 రోజుల నుండి పంటి నొప్పి...',
    consentCheckboxText: 'అపాయింట్‌మెంట్ సంప్రదింపుల కోసం నా వివరాలు నమోదు చేయడానికి అంగీకరిస్తున్నాను. ఇది క్లినిక్ ఖరారుకు లోబడి ఉంటుందని అర్థం చేసుకున్నాను.',
    submitRequestBtn: 'అభ్యర్థనను పంపండి',
    submittingBtn: 'నమోదు అవుతోంది...',
    requestSuccessTitle: 'అపాయింట్‌మెంట్ అభ్యర్థన నమోదైంది!',
    requestSuccessDesc: 'మీ అభ్యర్థన నమోదైంది. మా క్లినిక్ రిసెప్షన్ సిబ్బంది డాక్టర్ లభ్యతను బట్టి మీ ఫోన్ నంబర్‌కు కాల్ చేసి ఖచ్చితమైన సమయాన్ని తెలియజేస్తారు.',
    requestRefIdLabel: 'రిఫరెన్స్ సంఖ్య (Request ID)',
    whatsappConfirmationAction: 'వాట్సాప్‌లో వివరాలు పంపండి',
    closeBtn: 'మూసివేయి',
    privacyPolicyTitle: 'గోప్యతా విధానం & డేటా భద్రత',
    privacyPolicyDesc: 'మేము మీ పేరు, ఫోన్ నంబర్ మరియు అపాయింట్‌మెంట్ సమయాన్ని మాత్రమే సేకరిస్తాము. ఎటువంటి వైద్య రికార్డులను ఆన్‌లైన్‌లో భద్రపరచము.',
    footerRights: 'సర్వ హక్కులు ప్రత్యేకించబడ్డాయి.',
    disclaimerFootnote: 'గమనిక: ఈ వెబ్‌సైట్‌లోని సమాచారం అవగాహన కొరకు మాత్రమే. ప్రత్యక్ష దంత పరీక్షకు ఇది ప్రత్యామ్నాయం కాదు.'
  }
};

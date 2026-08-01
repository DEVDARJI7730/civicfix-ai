// CivicFix AI - AI Simulation Engine
// Simulates YOLOv11 for Computer Vision, Gemini/OpenAI for LLM Analysis, and Routing heuristics.

export interface DetectionResult {
  category: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  confidence: number;
  estimatedCost: number; // in INR
  estimatedTime: string; // duration representation
  suggestedDepartment: string;
  autoTitle: string;
  autoDescription: string;
  translations: {
    [key: string]: {
      title: string;
      description: string;
    };
  };
  sentiment: string;
}

// Sample preloaded assets to simulate instant photo scanning
export const SAMPLE_SCANS: (DetectionResult & { id: string; name: string; imageUrl: string })[] = [
  {
    id: 'pothole-1',
    name: 'Severe Pothole',
    imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400',
    category: 'Pothole',
    severity: 'High',
    confidence: 0.94,
    estimatedCost: 12500,
    estimatedTime: '48 Hours',
    suggestedDepartment: 'Public Works Department (PWD)',
    autoTitle: 'Large active pothole blocking traffic on main road',
    autoDescription: 'A deep pothole has formed in the middle of the road. Vehicles are swerving to avoid it, creating a severe hazard for two-wheelers. Immediate repair required.',
    sentiment: 'Frustrated / Urgent',
    translations: {
      en: { title: 'Large active pothole blocking traffic', description: 'A deep pothole has formed in the middle of the road. Vehicles are swerving to avoid it.' },
      hi: { title: 'यातायात बाधित करने वाला बड़ा गड्ढा', description: 'सड़क के बीच में एक गहरा गड्ढा बन गया है। दुर्घटना से बचने के लिए वाहन मुड़ रहे हैं।' },
      mr: { title: 'वाहतुकीस अडथळा ठरणारा मोठा खड्डा', description: 'रस्त्याच्या मध्यभागी खोल खड्डा पडला आहे. अपघात टाळण्यासाठी वाहने वळण घेत आहेत.' },
      gu: { title: 'ટ્રાફિકને અવરોધતો મોટો ખાડો', description: 'રસ્તાની વચ્ચે એક ઊંડો ખાડો પડી ગયો છે. વાહનો અકસ્માत ટાળવા માટે વળાંક લઈ રહ્યા છે.' },
      ta: { title: 'போக்குவரத்தை பாதிக்கும் பெரிய பள்ளம்', description: 'சாலையின் நடுவில் ஆழமான பள்ளம் ஏற்பட்டுள்ளது. விபத்துகளைத் தவிர்க்க வாகனங்கள் திசைமாறிச் செல்கின்றன.' },
      bn: { title: 'যানবাহন চলাচলে বাধাদানকারী বড় গর্ত', description: 'রাস্তার মাঝখানে একটি গভীর গর্ত তৈরি হয়েছে। দুর্ঘটনা এড়াতে যানবাহন ঘুরিয়ে নেওয়া হচ্ছে।' }
    }
  },
  {
    id: 'garbage-1',
    name: 'Overflowing Waste Dump',
    imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=400',
    category: 'Garbage Collection',
    severity: 'Medium',
    confidence: 0.91,
    estimatedCost: 4500,
    estimatedTime: '24 Hours',
    suggestedDepartment: 'Solid Waste Management',
    autoTitle: 'Uncontrolled solid waste dumping on pedestrian pavement',
    autoDescription: 'An official garbage collection point has overflowed onto the footpath. Stray dogs are scattering waste, generating foul odor and health risks for residents.',
    sentiment: 'Annoyed / Health Concern',
    translations: {
      en: { title: 'Uncontrolled solid waste dump on pavement', description: 'An official garbage collection point has overflowed onto the footpath.' },
      hi: { title: 'फुटपाथ पर अनियंत्रित ठोस कचरे का ढेर', description: 'कचरा संग्रह बिंदु फुटपाथ पर बह गया है। आवारा पशु कचरा फैला रहे हैं।' },
      mr: { title: 'फुटपाथवर साचलेला कचऱ्याचा ढीग', description: 'कचरा संकलन केंद्र फुटपाथवर पसरले आहे. मोकाट कुत्रे कचरा पसरवत आहेत.' },
      gu: { title: 'ફૂટપાથ પર અનિયંત્રિત કચરાનો ઢગલો', description: 'કચરો એકત્ર કરવાનો પોઇન્ટ ફૂટપાથ પર ફેલાઈ ગયો છે. રખડતા પ્રાણીઓ કચરો ફેલાવી રહ્યા છે.' },
      ta: { title: 'நடைபாதையில் கொட்டப்பட்டுள்ள குப்பைக் குவியல்', description: 'குப்பை சேகரிக்கும் தொட்டி நடைபாதையில் வழிந்து ஓடுகிறது. விலங்குகள் குப்பைகளைக் கிளறுகின்றன.' },
      bn: { title: 'ফুটপাথে অনিয়ন্ত্রিত আবর্জনার স্তূপ', description: 'কচরা সংগ্রহের নির্দিষ্ট স্থান উপচে ফুটপাথে ছড়িয়ে পড়েছে। পশুরা নোংরা ছড়াচ্ছে।' }
    }
  },
  {
    id: 'light-1',
    name: 'Broken Streetlight Row',
    imageUrl: 'https://images.unsplash.com/photo-1508849789987-4e5333c12b78?auto=format&fit=crop&q=80&w=400',
    category: 'Broken Streetlight',
    severity: 'High',
    confidence: 0.96,
    estimatedCost: 8000,
    estimatedTime: '72 Hours',
    suggestedDepartment: 'Power & Electricity Board',
    autoTitle: 'Entire lane streetlight sector blackout',
    autoDescription: 'Three consecutive streetlights are inactive. The stretch is pitch dark after 7 PM, creating safety concerns for women and elderly walking home.',
    sentiment: 'Anxious / Safety Concern',
    translations: {
      en: { title: 'Streetlight sector blackout', description: 'Three consecutive streetlights are inactive, causing dark lanes.' },
      hi: { title: 'स्ट्रीटलाइट क्षेत्र में ब्लैकआउट', description: 'लगातार तीन स्ट्रीटलाइट बंद हैं, जिससे सड़क पर अंधेरा पसरा हुआ है।' },
      mr: { title: 'स्ट्रीटलाईट बंद असल्यामुळे अंधार', description: 'सलग तीन स्ट्रीटलाईट निकामी झाल्यामुळे गल्लीत अंधार पसरला आहे.' },
      gu: { title: 'સ્ટ્રીટલાઈટ બંધ હોવાથી અંધારપટ', description: 'સળંગ ત્રણ સ્ટ્રીટલાઈટ બંધ છે, જેથી રસ્તા પર અંધારું છવાઈ ગયું છે.' },
      ta: { title: 'மின்விளக்குகள் எரியாததால் இருள் சூழ்ந்த பகுதி', description: 'தொடர்ச்சியாக மூன்று தெருவிளக்குகள் எரியவில்லை, இதனால் பகுதி இருண்டு கிடக்கிறது.' },
      bn: { title: 'স্ট্রিটলাইট বিকল থাকায় অন্ধকার রাস্তা', description: 'পরপর তিনটি ল্যাম্পপোস্ট অকেজো হয়ে পড়ে আছে, ফলে পুরো রাস্তা অন্ধকারে ঢাকা।' }
    }
  },
  {
    id: 'leak-1',
    name: 'Water Pipeline Burst',
    imageUrl: 'https://images.unsplash.com/photo-1542013936693-8848e5742383?auto=format&fit=crop&q=80&w=400',
    category: 'Water Leakage',
    severity: 'Critical',
    confidence: 0.95,
    estimatedCost: 35000,
    estimatedTime: '12 Hours',
    suggestedDepartment: 'Water Supply & Sewerage Board',
    autoTitle: 'Drinking water pipe burst flooding road',
    autoDescription: 'Main supply pipe has ruptured, shooting potable water 2 feet high. Thousands of liters are being wasted and the street has minor waterlogging.',
    sentiment: 'Alarmed / Water Waste',
    translations: {
      en: { title: 'Drinking water pipe burst flooding road', description: 'Main supply pipe has ruptured, wasting potable water and flooding the street.' },
      hi: { title: 'पीने के पानी का पाइप फटने से सड़क पर बाढ़', description: 'मुख्य जल आपूर्ति पाइप फट गया है, जिससे पीने का पानी सड़क पर बह रहा है।' },
      mr: { title: 'पिण्याच्या पाण्याची पाईपलाईन फुटून रस्त्यावर पाणी', description: 'मुख्य जलवाहिनी फुटल्यामुळे हजारो लिटर पाणी वाया जाऊन रस्ता जलमय झाला आहे.' },
      gu: { title: 'પીવાના પાણીની પાઈપલાઈન ફાટતાં રસ્તા પર પાણી', description: 'मुख्य સપ્લાય પાઈપ ફાટી ગઈ છે, જેનાથી પીવાનું પાણી વેડફાઈ રહ્યું છે.' },
      ta: { title: 'குடிநீர் குழாய் உடைந்து சாலை வெள்ளக்காடு', description: 'முக்கிய குடிநீர் குழாய் உடைந்து தண்ணீர் வீணாகி சாலையில் தேங்கியுள்ளது.' },
      bn: { title: 'খাবার জলের পাইপ ফেটে রাস্তায় জলমগ্নতা', description: 'মূল জল সরবরাহ লাইনটি ফেটে গেছে, যার ফলে পানীয় জলের চরম অপচয় হচ্ছে।' }
    }
  }
];

// Fallback dynamic generator when a custom image is uploaded
export function runAiDetection(imageName: string = 'custom_report.jpg'): DetectionResult {
  const categories = [
    'Pothole',
    'Garbage Collection',
    'Broken Streetlight',
    'Water Leakage',
    'Illegal Construction',
    'Sewage Overflow',
    'Damaged Roads',
    'Traffic Signal Failure',
    'Open Manhole',
    'Fallen Tree',
    'Stray Animal Danger',
    'Waterlogging'
  ];

  const severities: ('Critical' | 'High' | 'Medium' | 'Low')[] = ['Low', 'Medium', 'High', 'Critical'];
  const depts: Record<string, string> = {
    'Pothole': 'Public Works Department (PWD)',
    'Garbage Collection': 'Solid Waste Management',
    'Broken Streetlight': 'Power & Electricity Board',
    'Water Leakage': 'Water Supply & Sewerage Board',
    'Illegal Construction': 'Municipal Planning Authority',
    'Sewage Overflow': 'Water Supply & Sewerage Board',
    'Damaged Roads': 'Public Works Department (PWD)',
    'Traffic Signal Failure': 'Traffic Police Division',
    'Open Manhole': 'Water Supply & Sewerage Board',
    'Fallen Tree': 'Forest & Parks Department',
    'Stray Animal Danger': 'Animal Husbandry & Veterinary',
    'Waterlogging': 'Storm Water Drains Division'
  };

  // Pseudo-random selection based on string hashes so same input returns same result
  let hash = 0;
  for (let i = 0; i < imageName.length; i++) {
    hash = imageName.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  // Smart keyword-matching based on filename to simulate real CV classifications
  const nameLower = imageName.toLowerCase();
  let category = '';
  let severity: 'Critical' | 'High' | 'Medium' | 'Low' = 'Medium';

  if (nameLower.includes('pothole') || nameLower.includes('pot') || nameLower.includes('pit')) {
    category = 'Pothole';
    severity = 'High';
  } else if (nameLower.includes('garbage') || nameLower.includes('trash') || nameLower.includes('waste') || nameLower.includes('dump') || nameLower.includes('clean')) {
    category = 'Garbage Collection';
    severity = 'Medium';
  } else if (nameLower.includes('light') || nameLower.includes('bulb') || nameLower.includes('dark')) {
    category = 'Broken Streetlight';
    severity = 'Medium';
  } else if (nameLower.includes('leak') || nameLower.includes('pipe') || nameLower.includes('burst')) {
    category = 'Water Leakage';
    severity = 'Critical';
  } else if (nameLower.includes('sewage') || nameLower.includes('drain') || nameLower.includes('gutter')) {
    category = 'Sewage Overflow';
    severity = 'Critical';
  } else if (nameLower.includes('flood') || nameLower.includes('waterlog') || nameLower.includes('water-log') || nameLower.includes('water') || nameLower.includes('rain') || nameLower.includes('puddle')) {
    category = 'Waterlogging';
    severity = 'Critical';
  } else if (nameLower.includes('construction') || nameLower.includes('encroach') || nameLower.includes('build')) {
    category = 'Illegal Construction';
    severity = 'Medium';
  } else if (nameLower.includes('road') || nameLower.includes('crack') || nameLower.includes('street')) {
    category = 'Damaged Roads';
    severity = 'High';
  } else if (nameLower.includes('signal') || nameLower.includes('traffic')) {
    category = 'Traffic Signal Failure';
    severity = 'High';
  } else if (nameLower.includes('manhole')) {
    category = 'Open Manhole';
    severity = 'Critical';
  } else if (nameLower.includes('tree') || nameLower.includes('branch') || nameLower.includes('fall')) {
    category = 'Fallen Tree';
    severity = 'Medium';
  } else if (nameLower.includes('animal') || nameLower.includes('dog') || nameLower.includes('cow') || nameLower.includes('stray')) {
    category = 'Stray Animal Danger';
    severity = 'Medium';
  }

  // Fallback to hashing if no keywords are matched
  if (!category) {
    if (nameLower.includes('capture') || nameLower.includes('image') || nameLower.includes('photo') || nameLower.includes('custom_report')) {
      category = 'Pothole';
      severity = 'High';
    } else {
      category = categories[hash % categories.length];
      severity = severities[hash % severities.length];
    }
  }

  const confidence = 0.85 + (hash % 15) / 100;
  const estimatedCost = 2000 + (hash % 45) * 1000;
  const suggestedDepartment = depts[category] || 'Municipal Corporation Administration';

  const timeMap: Record<string, string> = {
    'Low': '5 Days',
    'Medium': '72 Hours',
    'High': '48 Hours',
    'Critical': '12 Hours'
  };
  const estimatedTime = timeMap[severity];

  const title = `Simulated detection of ${category.toLowerCase()} problem`;
  const desc = `The AI model detected a civic issue of category "${category}" with a severity grade of ${severity}. The confidence score is ${(confidence * 100).toFixed(1)}%. Suggested routing is to the ${suggestedDepartment} for resolution.`;

  return {
    category,
    severity,
    confidence,
    estimatedCost,
    estimatedTime,
    suggestedDepartment,
    autoTitle: title,
    autoDescription: desc,
    sentiment: severity === 'Critical' ? 'Critical / Highly Aggressive' : 'Neutral / Informational',
    translations: {
      en: { title, description: desc },
      hi: { title: `अनुमानित समस्या: ${category}`, description: `एआई द्वारा ${category} की पहचान की गई है। गंभीरता: ${severity}।` },
      mr: { title: `संभावित समस्या: ${category}`, description: `एआय मॉडेलने रस्त्यावर ${category} ओळखले आहे. तीव्रता: ${severity}।` },
      gu: { title: `સંભવિત સમસ્યા: ${category}`, description: `AI એ ${category} સમસ્યા શોધી કાઢી છે. તીવ્રતા: ${severity}।` },
      ta: { title: `கண்டறியப்பட்ட சிக்கல்: ${category}`, description: `AI மூலம் ${category} கண்டறியப்பட்டுள்ளது. தீவிரம்: ${severity}।` },
      bn: { title: `শনাক্ত সমস্যা: ${category}`, description: `AI দ্বারা ${category} সনাক্ত হয়েছে। গুরুত্ব: ${severity}।` }
    }
  };
}

// Simulated Voice Commands in regional languages
export const VOICE_COMMAND_SAMPLES = [
  {
    language: 'English',
    audioText: 'There is a huge pothole in front of my gate. It caused a bike accident this morning.',
    transcription: 'There is a huge pothole in front of my gate. It caused a bike accident this morning.',
    detectedCategory: 'Pothole',
    severity: 'High',
    translations: {
      en: { title: 'Huge active pothole in front of gate', description: 'There is a huge pothole in front of my gate. It caused a bike accident this morning.' },
      hi: { title: 'गेट के सामने बड़ा गड्ढा', description: 'मेरे गेट के सामने एक बड़ा गड्ढा है। आज सुबह इससे एक बाइक दुर्घटना हो गई।' },
      mr: { title: 'गेटनेसमोरील मोठा खड्डा', description: 'माझ्या गेटसमोर एक मोठा खड्डा पडला आहे. आज सकाळी यामुळे एका बाईकचा अपघात झाला।' },
      gu: { title: 'ગેટ સામે મોટો ખાડો', description: 'મારા ગેટની સામે એક મોટો ખાડો છે. આજે સવારે તેને લીધે બાઇક અકસ્માત થયો હતો।' },
      ta: { title: 'கேட் முன் பெரிய பள்ளம்', description: 'என் கேட்டின் முன் ஒரு பெரிய பள்ளம் உள்ளது. இன்று காலை இதனால் ஒரு பைக் விபத்து ஏற்பட்டது।' },
      bn: { title: 'গেটের সামনে বড় গর্ত', description: 'আমার গেটের সামনে একটি বড় গর্ত তৈরি হয়েছে। আজ সকালে এর কারণে একটি বাইক দুর্ঘটনা ঘটেছে।' }
    }
  },
  {
    language: 'Hindi',
    audioText: 'यहाँ नाली का पानी बह रहा है और पूरी गली में बदबू आ रही है, बच्चे बीमार पड़ रहे हैं।',
    transcription: 'यहाँ नाली का पानी बह रहा है और पूरी गली में बदबू आ रही है, बच्चे बीमार पड़ रहे हैं।',
    detectedCategory: 'Sewage Overflow',
    severity: 'Critical',
    translations: {
      en: { title: 'Sewage water flowing on street', description: 'Sewage water is flowing here and the entire street smells bad, children are falling sick.' },
      hi: { title: 'सड़क पर बह रहा नाली का पानी', description: 'यहाँ नाली का पानी बह रहा है और पूरी गली में बदबू आ रही है, बच्चे बीमार पड़ रहे हैं।' },
      mr: { title: 'रस्त्यावर वाहत असलेले सांडपाणी', description: 'इथे गटाराचे पाणी वाहत आहे आणि संपूर्ण गल्लीत दुर्गंधी पसरली आहे, मुले आजारी पडत आहेत।' },
      gu: { title: 'રસ્તા પર વહેતું ગટરનું પાણી', description: 'અહીં ગટરનું પાણી વહી રહ્યું છે અને આખી શેરીમાં દુર્ગંધ આવી રહી છે, બાળકો બીમાર પડી રહ્યા છે।' },
      ta: { title: 'தெருவில் ஓடும் கழிவுநீர்', description: 'இங்கு கழிவுநீர் தேங்கி ஓடுகிறது மற்றும் தெரு முழுவதும் துர்நாற்றம் வீசுகிறது, குழந்தைகள் நோய்வாய்ப்படுகிறார்கள்।' },
      bn: { title: 'রাস্তায় ড্রেনের নোংরা জল উপচে পড়া', description: 'এখানে ড্রেনের নোংরা জল প্রবাহিত হচ্ছে এবং পুরো রাস্তায় দুর্গন্ধ ছড়াচ্ছে, শিশুরা অসুস্থ হয়ে পড়ছে।' }
    }
  },
  {
    language: 'Marathi',
    audioText: 'आमच्या गल्लीतील स्ट्रीटलाईट गेल्या आठवड्यापासून बंद आहे, रात्री खूप अंधार असतो.',
    transcription: 'आमच्या गल्लीतील स्ट्रीटलाईट गेल्या आठवड्यापासून बंद आहे, रात्री खूप अंधार असतो.',
    detectedCategory: 'Broken Streetlight',
    severity: 'Medium',
    translations: {
      en: { title: 'Streetlight row out of order', description: 'The streetlight in our lane has been broken since last week, it is very dark at night.' },
      hi: { title: 'गली की स्ट्रीटलाइट खराब', description: 'हमारी गली की स्ट्रीटलाइट पिछले हफ्ते से बंद है, रात में बहुत अंधेरा रहता है।' },
      mr: { title: 'आमच्या गल्लीतील स्ट्रीटलाईट बंद', description: 'आमच्या गल्लीतील स्ट्रीटलाईट गेल्या आठवड्यापासून बंद आहे, रात्री खूप अंधार असतो।' },
      gu: { title: 'શેરીની સ્ટ્રીટલાઈટ બંધ', description: 'અમારી શેરીની સ્ટ્રીટલાઈટ ગયા અઠવાડિયાથી બંધ છે, રાત્રે ખૂબ જ અંધારું રહે છે।' },
      ta: { title: 'தெருவிளக்கு எரியவில்லை', description: 'எங்கள் தெருவில் உள்ள தெருவிளக்கு கடந்த வாரத்தில் இருந்து எரியவில்லை, இரவில் மிகவும் இருட்டாக இருக்கிறது।' },
      bn: { title: 'গলির ল্যাম্পপোস্ট বিকল', description: 'আমাদের গলির ল্যাম্পপোস্টটি গত সপ্তাহ থেকে বন্ধ হয়ে রয়েছে, রাতে খুব অন্ধকার থাকে।' }
    }
  },
  {
    language: 'Tamil',
    audioText: 'குப்பைத் தொटी நிரம்பி வழிவதால் தெரு முழுவதும் பிளாஸ்டிக் கழிவுகள் பரவிக் கிடக்கின்றன.',
    transcription: 'குப்பைத் தொட்டி நிரம்பி வழிவதால் தெரு முழுவதும் பிளாஸ்டிக் கழிவுகள் பரவிக் கிடக்கின்றன.',
    detectedCategory: 'Garbage Collection',
    severity: 'Medium',
    translations: {
      en: { title: 'Garbage overflow scattered on street', description: 'Garbage bin is overflowing and plastic waste is scattered all over the street.' },
      hi: { title: 'सड़क पर बिखरा कचरा', description: 'कचरा पेटी ओवरफ्लो हो रही है और पूरी सड़क पर प्लास्टिक कचरा फैला हुआ है।' },
      mr: { title: 'रस्त्यावर विखुरलेला कचरा', description: 'कचऱ्याची कुंडी भरून वाहत आहे आणि संपूर्ण रस्त्यावर प्लास्टिकचा कचरा पसरला आहे।' },
      gu: { title: 'રસ્તા પર વેરાયેલો કચરો', description: 'કચરાપેટી ઓવરફ્લો થઈ ગઈ છે અને આખા રસ્તા પર પ્લાસ્ટિકનો કચરો ફેલાઈ ગયો છે।' },
      ta: { title: 'தெருவில் கொட்டப்பட்டுள்ள குப்பைக் குவியல்', description: 'குப்பைத் தொட்டி நிரம்பி வழிவதால் தெரு முழுவதும் பிளாஸ்டிக் கழிவுகள் பரவிக் கிடக்கின்றன।' },
      bn: { title: 'রাস্তায় ছড়ানো আবর্জনার স্তূপ', description: 'আবর্জনার কন্টেইনার উপচে প্লাস্টিক বর্জ্য পুরো রাস্তায় ছড়িয়ে পড়েছে।' }
    }
  }
];

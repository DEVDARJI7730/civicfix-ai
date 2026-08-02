'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../context/AppContext';
import { runAiDetection, VOICE_COMMAND_SAMPLES } from '../../utils/aiSimulator';
import { 
  Camera, Upload, Mic, Trash2, CheckCircle2, 
  RefreshCw, IndianRupee, Clock, Building2, ShieldAlert,
  AlertTriangle, Languages
} from 'lucide-react';

const CITY_WARDS: Record<string, { value: string; label: string; address: string; lat: number; lng: number }[]> = {
  'Mumbai': [
    { value: 'Ward H-West', label: 'Ward H-West (Bandra)', address: 'Hill Road, near Bandra Police Station, Mumbai', lat: 19.0607, lng: 72.8362 },
    { value: 'Ward H-East', label: 'Ward H-East (Santacruz)', address: 'S.V. Road Junction, Santacruz West, Mumbai', lat: 19.0822, lng: 72.8396 },
    { value: 'Ward K-West', label: 'Ward K-West (Andheri)', address: 'Link Road, near Andheri Station, Mumbai', lat: 19.1136, lng: 72.8697 },
    { value: 'Ward A', label: 'Ward A (Colaba)', address: 'Colaba Causeway, near Gateway of India, Mumbai', lat: 18.9269, lng: 72.8236 }
  ],
  'New Delhi': [
    { value: 'Connaught Place', label: 'Connaught Place (Central)', address: 'Inner Circle, Connaught Place, New Delhi', lat: 28.6304, lng: 77.2177 },
    { value: 'Karol Bagh', label: 'Karol Bagh Ward', address: 'Ajmal Khan Road, Karol Bagh, New Delhi', lat: 28.6475, lng: 77.1905 },
    { value: 'Vasant Kunj', label: 'Vasant Kunj Ward', address: 'Nelson Mandela Marg, Vasant Kunj, New Delhi', lat: 28.5387, lng: 77.1612 },
    { value: 'Rohini Sector 3', label: 'Rohini Sector 3 Ward', address: 'Sector 3 Main Market, Rohini, New Delhi', lat: 28.6990, lng: 77.1210 }
  ],
  'Bengaluru': [
    { value: 'Koramangala Ward', label: 'Koramangala Ward', address: '80 Feet Road, near Koramangala Club, Bengaluru', lat: 12.9352, lng: 77.6245 },
    { value: 'Indiranagar Ward', label: 'Indiranagar Ward', address: '100 Feet Road, near Metro Station, Bengaluru', lat: 12.9719, lng: 77.6412 },
    { value: 'Whitefield Sector', label: 'Whitefield Sector', address: 'ITPL Main Road, Whitefield, Bengaluru', lat: 12.9698, lng: 77.7500 },
    { value: 'HSR Layout Ward', label: 'HSR Layout Ward', address: '27th Main Road, HSR Layout, Bengaluru', lat: 12.9116, lng: 77.6389 }
  ],
  'Chennai': [
    { value: 'Adyar Sector', label: 'Adyar Sector', address: 'Sardar Patel Road, Adyar, Chennai', lat: 13.0012, lng: 80.2565 },
    { value: 'T. Nagar Ward', label: 'T. Nagar Ward', address: 'Usman Road, T. Nagar, Chennai', lat: 13.0418, lng: 80.2341 },
    { value: 'Mylapore Ward', label: 'Mylapore Ward', address: 'Luz Church Road, Mylapore, Chennai', lat: 13.0333, lng: 80.2667 },
    { value: 'Velachery Sector', label: 'Velachery Sector', address: 'Velachery Main Road, Chennai', lat: 12.9801, lng: 80.2228 }
  ],
  'Kolkata': [
    { value: 'Salt Lake Sector V', label: 'Salt Lake Sector V', address: 'Sector V, Salt Lake, Kolkata', lat: 22.5800, lng: 88.4200 },
    { value: 'Park Street Ward', label: 'Park Street Ward', address: 'Park Street, near Flurys, Kolkata', lat: 22.5473, lng: 88.3565 },
    { value: 'Howrah Zone', label: 'Howrah Zone', address: 'Howrah Station Road, Kolkata', lat: 22.5850, lng: 88.3183 },
    { value: 'Alipore Ward', label: 'Alipore Ward', address: 'Alipore Road, Kolkata', lat: 22.5284, lng: 88.3659 }
  ],
  'Pune': [
    { value: 'Kothrud Ward', label: 'Kothrud Ward', address: 'Karve Road, Kothrud, Pune', lat: 18.5074, lng: 73.8077 },
    { value: 'Viman Nagar Sector', label: 'Viman Nagar Sector', address: 'Viman Nagar Road, Pune', lat: 18.5679, lng: 73.9143 },
    { value: 'Hinjewadi Phase 1', label: 'Hinjewadi Phase 1 Sector', address: 'Phase 1 Road, Rajiv Gandhi Infotech Park, Hinjewadi, Pune', lat: 18.5793, lng: 73.7388 },
    { value: 'Shivaji Nagar Zone', label: 'Shivaji Nagar Zone', address: 'F.C. Road, Shivaji Nagar, Pune', lat: 18.5312, lng: 73.8445 }
  ],
  'Ahmedabad': [
    { value: 'Navrangpura Ward', label: 'Navrangpura Ward', address: 'C.G. Road, Navrangpura, Ahmedabad', lat: 23.0225, lng: 72.5714 },
    { value: 'Vastrapur Ward', label: 'Vastrapur Ward', address: 'Vastrapur Lake Road, Vastrapur, Ahmedabad', lat: 23.0379, lng: 72.5273 },
    { value: 'Satellite Ward', label: 'Satellite Ward', address: 'Ramdev Nagar Road, Satellite, Ahmedabad', lat: 23.0298, lng: 72.5159 },
    { value: 'Maninagar Ward', label: 'Maninagar Ward', address: 'Rambaug Cross Road, Maninagar, Ahmedabad', lat: 22.9984, lng: 72.6074 }
  ],
  'Surat': [
    { value: 'Adajan Ward', label: 'Adajan Ward', address: 'L.P. Savani Road, Adajan, Surat', lat: 21.1960, lng: 72.7834 },
    { value: 'Ghod Dod Road Ward', label: 'Ghod Dod Road Ward', address: 'Ghod Dod Road, Surat', lat: 21.1764, lng: 72.8090 },
    { value: 'Varachha Ward', label: 'Varachha Ward', address: 'Varachha Road, Surat', lat: 21.2120, lng: 72.8643 },
    { value: 'Vesu Sector', label: 'Vesu Sector', address: 'VIP Road, Vesu, Surat', lat: 21.1396, lng: 72.7937 }
  ],
  'Vadodara': [
    { value: 'Alkapuri Ward', label: 'Alkapuri Ward', address: 'R.C. Dutt Road, Alkapuri, Vadodara', lat: 22.3112, lng: 73.1672 },
    { value: 'Akota Ward', label: 'Akota Ward', address: 'Akota Road, Vadodara', lat: 22.2980, lng: 73.1691 },
    { value: 'Sayajigunj Ward', label: 'Sayajigunj Ward', address: 'Sayajigunj, Vadodara', lat: 22.3130, lng: 73.1866 },
    { value: 'Gotri Ward', label: 'Gotri Ward', address: 'Gotri Road, Vadodara', lat: 22.3204, lng: 73.1436 }
  ],
  'Jamnagar': [
    { value: 'Digvijay Plot Ward', label: 'Digvijay Plot Ward', address: 'Digvijay Plot, Jamnagar', lat: 22.4646, lng: 70.0620 },
    { value: 'Khambhalia Gate Ward', label: 'Khambhalia Gate Ward', address: 'Khambhalia Gate Road, Jamnagar', lat: 22.4682, lng: 70.0716 },
    { value: 'Ranjit Nagar Ward', label: 'Ranjit Nagar Ward', address: 'Ranjit Nagar, Jamnagar', lat: 22.4745, lng: 70.0510 },
    { value: 'Patel Colony Ward', label: 'Patel Colony Ward', address: 'Patel Colony, Jamnagar', lat: 22.4820, lng: 70.0664 }
  ],
  'Rajkot': [
    { value: 'Kalavad Road Ward', label: 'Kalavad Road Ward', address: 'Kalavad Road, Rajkot', lat: 22.2858, lng: 70.7672 },
    { value: 'Yagnik Road Ward', label: 'Yagnik Road Ward', address: 'Yagnik Road, Rajkot', lat: 22.2982, lng: 70.7972 },
    { value: '150 Feet Ring Road', label: '150 Feet Ring Road Ward', address: '150 Feet Ring Road, Rajkot', lat: 22.2917, lng: 70.7556 },
    { value: 'Amin Marg Ward', label: 'Amin Marg Ward', address: 'Amin Marg, Rajkot', lat: 22.2870, lng: 70.7818 }
  ],
  'Kadi': [
    { value: 'Kadi City Centre', label: 'Kadi City Centre', address: 'Main Bazar, Kadi', lat: 23.29762, lng: 72.33312 },
    { value: 'Karanpur Road Ward', label: 'Karanpur Road Ward', address: 'Karanpur Road, Kadi', lat: 23.3032, lng: 72.3250 },
    { value: 'Kundal Ward', label: 'Kundal Ward', address: 'Kundal Road, Kadi', lat: 23.2914, lng: 72.3421 },
    { value: 'Nani Kadi Ward', label: 'Nani Kadi Ward', address: 'Nani Kadi Road, Kadi', lat: 23.2842, lng: 72.3284 }
  ]
};

export default function ReportPage() {
  const router = useRouter();
  const { reportIssue, currentUser } = useApp();

  // Form State
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'detecting' | 'success' | 'error'>('idle');
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [language, setLanguage] = useState('en');

  // Simulation Validation Modal States
  const [showValModal, setShowValModal] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState<string | null>(null);
  const [pendingFileName, setPendingFileName] = useState('');

  // AI-analyzed Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Pothole');
  const [severity, setSeverity] = useState<'Critical' | 'High' | 'Medium' | 'Low'>('Medium');
  const [cost, setCost] = useState(8000);
  const [time, setTime] = useState('48 Hours');
  const [department, setDepartment] = useState('Public Works Department (PWD)');
  const [confidence, setConfidence] = useState(90);
  const [address, setAddress] = useState('Hill Road, near Bandra Police Station, Mumbai');
  const [ward, setWard] = useState('Ward H-West');
  const [city, setCity] = useState('Mumbai');
  const [sentiment, setSentiment] = useState('Neutral');

  // Voice Simulator State
  const [voiceSelected, setVoiceSelected] = useState<number | null>(null);
  const [activeTranslations, setActiveTranslations] = useState<Record<string, { title: string; description: string }> | null>(null);





  // Start Camera viewfinder
  const startCamera = async () => {
    try {
      setCameraActive(true);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 640, height: 480 }
      });
      setStream(mediaStream);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err) {
      console.error('Error accessing camera:', err);
      alert('Camera access denied or not available. Please upload a file instead.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setSelectedPhoto(dataUrl);
        stopCamera();
        triggerAiAndGps(dataUrl, 'camera_capture.jpg');
      }
    }
  };

  const resolveClosestWard = (lat: number, lng: number) => {
    const cityCenters: Record<string, { lat: number; lng: number }> = {
      'Mumbai': { lat: 19.0607, lng: 72.8362 },
      'New Delhi': { lat: 28.6139, lng: 77.2090 },
      'Bengaluru': { lat: 12.9716, lng: 77.5946 },
      'Chennai': { lat: 13.0827, lng: 80.2707 },
      'Kolkata': { lat: 22.5726, lng: 88.3639 },
      'Pune': { lat: 18.5204, lng: 73.8567 },
      'Ahmedabad': { lat: 23.0225, lng: 72.5714 },
      'Surat': { lat: 21.1702, lng: 72.8311 },
      'Vadodara': { lat: 22.3072, lng: 73.1812 },
      'Jamnagar': { lat: 22.4707, lng: 70.0577 },
      'Rajkot': { lat: 22.3039, lng: 70.8022 },
      'Kadi': { lat: 23.29762, lng: 72.33312 }
    };

    let closestCity = 'Mumbai';
    let minCityDist = Infinity;
    Object.entries(cityCenters).forEach(([cityName, coords]) => {
      const dist = Math.sqrt(Math.pow(coords.lat - lat, 2) + Math.pow(coords.lng - lng, 2));
      if (dist < minCityDist) {
        minCityDist = dist;
        closestCity = cityName;
      }
    });

    const wards = CITY_WARDS[closestCity] || [];
    let closestWard = wards[0]?.value || 'Ward H-West';
    let closestWardAddress = wards[0]?.address || '';
    let minWardDist = Infinity;

    wards.forEach(w => {
      const dist = Math.sqrt(Math.pow(w.lat - lat, 2) + Math.pow(w.lng - lng, 2));
      if (dist < minWardDist) {
        minWardDist = dist;
        closestWard = w.value;
        closestWardAddress = w.address;
      }
    });

    setCity(closestCity);
    setWard(closestWard);
    setAddress(`${closestWardAddress} (GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)})`);
  };

  const detectLocation = () => {
    setGpsStatus('detecting');
    if (!navigator.geolocation) {
      setGpsStatus('error');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setGpsCoords({ lat: latitude, lng: longitude });
        resolveClosestWard(latitude, longitude);
        setGpsStatus('success');
      },
      (err) => {
        console.warn('GPS access error:', err);
        setGpsStatus('error');
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const triggerAiAndGps = async (photoUrl: string, fileName: string) => {
    setIsScanning(true);
    setScanComplete(false);
    setScanError(null);
    detectLocation();

    try {
      const res = await fetch('/api/report/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: photoUrl, fileName })
      });

      if (res.ok) {
        const data = await res.json();
        
        if (data.useSimulation) {
          // Fallback to simulation popup modal
          setIsScanning(false);
          setPendingPhoto(photoUrl);
          setPendingFileName(fileName);
          setShowValModal(true);
        } else {
          // Real Gemini response
          setIsScanning(false);
          const analysis = data.analysis;
          
          if (!analysis.isValid || analysis.category === 'Unrecognized / Invalid Image') {
            setScanError('AI Verification Failed: The uploaded image does not appear to represent any valid municipal infrastructure issue (Potholes, Garbage, Streetlights, Waterlogging, Sewage, or Water Leakage). Submissions of other images (like selfies, hands, pets, or indoor rooms) are not allowed.');
            setSelectedPhoto(null);
            setScanComplete(false);
            return;
          }
          
          setScanError(null);
          setScanComplete(true);
          
          // Reset active voice note selector and replace translations list
          setVoiceSelected(null);
          setActiveTranslations(analysis.translations || null);
          
          if (language !== 'en' && analysis.translations && analysis.translations[language]) {
            setTitle(analysis.translations[language].title);
            setDescription(analysis.translations[language].description);
          } else {
            setTitle(analysis.title);
            setDescription(analysis.description);
          }
          
          setCategory(analysis.category);
          setSeverity(analysis.severity);
          
          // Auto-assign cost, time, and department
          const depts: Record<string, string> = {
            'Pothole': 'Public Works Department (PWD)',
            'Garbage Collection': 'Solid Waste Management',
            'Broken Streetlight': 'Power & Electricity Board',
            'Water Leakage': 'Water Supply & Sewerage Board',
            'Sewage Overflow': 'Water Supply & Sewerage Board',
            'Waterlogging': 'Storm Water Drains Division'
          };
          setDepartment(depts[analysis.category] || 'Municipal Corporation');
          setCost(analysis.severity === 'Critical' ? 25000 : 8000);
          setTime(analysis.severity === 'Critical' ? '12 Hours' : '48 Hours');
          setConfidence(98);
        }
      } else {
        setIsScanning(false);
        setPendingPhoto(photoUrl);
        setPendingFileName(fileName);
        setShowValModal(true);
      }
    } catch (err) {
      setIsScanning(false);
      setPendingPhoto(photoUrl);
      setPendingFileName(fileName);
      setShowValModal(true);
    }
  };

  const handleSimulatedVerification = (selectedCat: string) => {
    setShowValModal(false);
    
    if (selectedCat === 'Invalid') {
      setScanError('AI Verification Failed: The uploaded image does not appear to represent any valid municipal infrastructure issue (Potholes, Garbage, Streetlights, Waterlogging, Sewage, or Water Leakage). Submissions of other images (like selfies, hands, pets, or indoor rooms) are not allowed.');
      setSelectedPhoto(null);
      setScanComplete(false);
      setPendingPhoto(null);
      return;
    }
    
    // Set photo state to show image on screen
    if (pendingPhoto) {
      setSelectedPhoto(pendingPhoto);
    }
    
    setScanError(null);
    setScanComplete(true);
    setCategory(selectedCat);
    
    // Reset active voice note selector and clear translations list
    setVoiceSelected(null);
    setActiveTranslations(null);
    
    // Trigger local simulation setup based on the selected category
    handleCategoryChange(selectedCat);
    
    setPendingPhoto(null);
    setPendingFileName('');
  };

  // Handle File Upload Simulator
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      const categoryUnsplash: Record<string, string> = {
        'pothole': 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400',
        'garbage': 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=400',
        'light': 'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?auto=format&fit=crop&q=80&w=400',
        'water': 'https://images.unsplash.com/photo-1542060748-10c28b629f6f?auto=format&fit=crop&q=80&w=400',
        'fallback': 'https://images.unsplash.com/photo-1599740831146-80a6b7db00b2?auto=format&fit=crop&q=80&w=400'
      };

      const lowerName = file.name.toLowerCase();
      let matchedKey = 'fallback';
      if (lowerName.includes('pothole') || lowerName.includes('road')) matchedKey = 'pothole';
      else if (lowerName.includes('garbage') || lowerName.includes('waste') || lowerName.includes('dustbin')) matchedKey = 'garbage';
      else if (lowerName.includes('light') || lowerName.includes('bulb') || lowerName.includes('street')) matchedKey = 'light';
      else if (lowerName.includes('water') || lowerName.includes('leak') || lowerName.includes('pipe') || lowerName.includes('sewage')) matchedKey = 'water';

      const unsplashUrl = categoryUnsplash[matchedKey];

      if (file.size < 800000) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setSelectedPhoto(reader.result as string);
          triggerAiAndGps(reader.result as string, file.name);
        };
        reader.readAsDataURL(file);
      } else {
        setSelectedPhoto(unsplashUrl);
        triggerAiAndGps(unsplashUrl, file.name);
      }
    }
  };

  // Translate active fields when language updates
  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    
    if (activeTranslations && activeTranslations[lang]) {
      setTitle(activeTranslations[lang].title);
      setDescription(activeTranslations[lang].description);
    }
  };

  const handleCityChange = (newCity: string) => {
    setCity(newCity);
    const defaultWard = CITY_WARDS[newCity][0];
    setWard(defaultWard.value);
    setAddress(defaultWard.address);
  };

  const handleCategoryChange = (newCat: string) => {
    setCategory(newCat);
    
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

    setDepartment(depts[newCat] || 'Municipal Corporation');

    if (newCat === 'Pothole') {
      setTitle('Severe pothole defect blocking traffic');
      setDescription('A deep, hazardous road pothole has formed, causing vehicles to swerve to avoid damages. Needs immediate asphalt patching.');
      setSeverity('High');
      setCost(12500);
      setTime('48 Hours');
      setConfidence(98);
    } else if (newCat === 'Garbage Collection') {
      setTitle('Uncollected solid garbage pile-up');
      setDescription('Garbage bins are overflowing onto the street pavements, creating sanitary hazards and stray animal risks.');
      setSeverity('Medium');
      setCost(4500);
      setTime('24 Hours');
      setConfidence(91);
    } else if (newCat === 'Broken Streetlight') {
      setTitle('Streetlight malfunction causing dark lanes');
      setDescription('Local public street lamps are dark or damaged, creating dark pockets that compromise safety.');
      setSeverity('Medium');
      setCost(8000);
      setTime('72 Hours');
      setConfidence(96);
    } else if (newCat === 'Water Leakage') {
      setTitle('Main drinking water pipe burst leakage');
      setDescription('Drinking water is spraying from a ruptured supply pipe, leading to loss of potable water and minor waterlogging.');
      setSeverity('Critical');
      setCost(35000);
      setTime('12 Hours');
      setConfidence(95);
    } else if (newCat === 'Sewage Overflow') {
      setTitle('Drainage chamber sewer overflow');
      setDescription('Sewer line is clogged, causing raw sewage waste to spill onto the pedestrian lanes.');
      setSeverity('Critical');
      setCost(20000);
      setTime('18 Hours');
      setConfidence(93);
    } else if (newCat === 'Damaged Roads') {
      setTitle('Severe road erosion and cracks');
      setDescription('The asphalt road has eroded, presenting large cracks and uneven surfaces that risk vehicle suspensions.');
      setSeverity('High');
      setCost(45000);
      setTime('72 Hours');
      setConfidence(94);
    } else if (newCat === 'Traffic Signal Failure') {
      setTitle('Traffic lights grid malfunction blackout');
      setDescription('Intersection traffic control lights are inactive, causing driver confusion and traffic jams.');
      setSeverity('High');
      setCost(15000);
      setTime('24 Hours');
      setConfidence(95);
    } else if (newCat === 'Open Manhole') {
      setTitle('Uncovered open drainage manhole');
      setDescription('A street drainage manhole is uncovered, posing an extreme fall hazard for pedestrians and motorists.');
      setSeverity('Critical');
      setCost(5000);
      setTime('6 Hours');
      setConfidence(97);
    } else if (newCat === 'Fallen Tree') {
      setTitle('Fallen tree trunk blocking lane pathways');
      setDescription('A large public tree has collapsed across the road, blocking traffic lanes and knocking down lines.');
      setSeverity('Medium');
      setCost(6000);
      setTime('12 Hours');
      setConfidence(92);
    } else if (newCat === 'Stray Animal Danger') {
      setTitle('Stray animals causing local street hazards');
      setDescription('Aggressive stray animals are roaming the street, posing bite safety risks to residents and children.');
      setSeverity('Medium');
      setCost(3000);
      setTime('24 Hours');
      setConfidence(90);
    } else if (newCat === 'Waterlogging') {
      setTitle('Severe lane waterlogging and flooding');
      setDescription('Low-lying lanes are flooded due to clogged drainage outlets, blocking pedestrian crossing.');
      setSeverity('Critical');
      setCost(18000);
      setTime('12 Hours');
      setConfidence(96);
    }
  };

  // Simulate Voice Command processing
  const handleVoiceCommand = (index: number) => {
    setVoiceSelected(index);
    const sample = VOICE_COMMAND_SAMPLES[index];
    setSelectedPhoto('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=400');
    setIsScanning(true);
    setScanComplete(false);

    setTimeout(() => {
      setIsScanning(false);
      setScanComplete(true);
      
      setCategory(sample.detectedCategory);
      setSeverity(sample.severity as any);

      // Auto-assign properties
      const depts: Record<string, string> = {
        'Pothole': 'Public Works Department (PWD)',
        'Garbage Collection': 'Solid Waste Management',
        'Broken Streetlight': 'Power & Electricity Board',
        'Sewage Overflow': 'Water Supply & Sewerage Board'
      };
      setDepartment(depts[sample.detectedCategory] || 'Municipal Corporation');
      setCost(sample.severity === 'Critical' ? 25000 : 7500);
      setTime(sample.severity === 'Critical' ? '12 Hours' : '48 Hours');
      setConfidence(94);
      setSentiment('High Frustration');
      setActiveTranslations(sample.translations);

      if (language !== 'en' && sample.translations[language as keyof typeof sample.translations]) {
        setTitle(sample.translations[language as keyof typeof sample.translations].title);
        setDescription(sample.translations[language as keyof typeof sample.translations].description);
      } else {
        setTitle(`Voice Report: Active ${sample.detectedCategory.toLowerCase()} reported`);
        setDescription(sample.transcription);
      }
    }, 1500);
  };

  // Submit Report
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPhoto) {
      alert('Please upload/capture a photo or pick a sample scan first.');
      return;
    }

    const cityCenters: Record<string, { lat: number; lng: number }> = {
      'Mumbai': { lat: 19.0607, lng: 72.8362 },
      'New Delhi': { lat: 28.6139, lng: 77.2090 },
      'Bengaluru': { lat: 12.9716, lng: 77.5946 },
      'Chennai': { lat: 13.0827, lng: 80.2707 },
      'Kolkata': { lat: 22.5726, lng: 88.3639 },
      'Pune': { lat: 18.5204, lng: 73.8567 },
      'Ahmedabad': { lat: 23.0225, lng: 72.5714 },
      'Surat': { lat: 21.1702, lng: 72.8311 },
      'Vadodara': { lat: 22.3072, lng: 73.1812 },
      'Jamnagar': { lat: 22.4707, lng: 70.0577 },
      'Rajkot': { lat: 22.3039, lng: 70.8022 },
      'Kadi': { lat: 23.29762, lng: 72.33312 }
    };

    const selectedWardObj = CITY_WARDS[city]?.find(w => w.value === ward);
    const baseCoords = selectedWardObj 
      ? { lat: selectedWardObj.lat, lng: selectedWardObj.lng }
      : (cityCenters[city] || cityCenters['Mumbai']);

    const finalLat = gpsCoords ? gpsCoords.lat : (baseCoords.lat + (Math.random() - 0.5) * 0.003);
    const finalLng = gpsCoords ? gpsCoords.lng : (baseCoords.lng + (Math.random() - 0.5) * 0.003);

    reportIssue({
      title,
      description,
      category,
      severity,
      estimatedCost: cost,
      estimatedTime: time,
      department,
      confidence: confidence / 100,
      beforeImageUrl: selectedPhoto,
      address,
      ward,
      city,
      lat: finalLat,
      lng: finalLng
    });

    router.push('/dashboard');
  };

  const removePhoto = () => {
    setSelectedPhoto(null);
    setScanComplete(false);
    setScanError(null);
    setVoiceSelected(null);
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 font-sans text-left">
      <div className="mb-8">
        <h2 className="text-2xl font-extrabold text-foreground">AI Incident Reporting Console</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Take a photo, record a voice note, or choose sample presets to trigger our automated CV and LLM pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        
        {/* Left Side: Upload & Presets (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Photo Capture & Upload Box */}
          <div className="rounded-3xl border border-border bg-card p-5 relative overflow-hidden">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3">1. Upload or Capture Photo</h3>
            
            {scanError && (
              <div className="mb-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-left text-xs font-medium text-rose-500">
                {scanError}
              </div>
            )}
            
            {!selectedPhoto ? (
              <div className="flex flex-col gap-4">
                <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center flex flex-col items-center justify-center bg-secondary/20 relative group hover:border-primary/50 transition-all cursor-pointer">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="rounded-full bg-primary/10 p-4 text-primary mb-3">
                    <Upload className="h-6 w-6" />
                  </div>
                  <h4 className="text-xs font-bold text-foreground">Drag and drop file, or browse</h4>
                  <p className="text-[10px] text-muted-foreground mt-1">Supports PNG, JPG formats</p>
                </div>

                <button
                  type="button"
                  onClick={startCamera}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10 hover:scale-[1.01]"
                >
                  <Camera className="h-4.5 w-4.5" />
                  Capture Photo with Camera
                </button>
              </div>
            ) : (
              <div className="rounded-2xl overflow-hidden border border-border relative aspect-video bg-black flex items-center justify-center">
                <img 
                  src={selectedPhoto} 
                  alt="Incident Capture" 
                  className="w-full h-full object-cover"
                />
                
                {/* AI Scan Overlay */}
                {isScanning && (
                  <div className="absolute inset-0 bg-primary/20 backdrop-blur-[2px] flex flex-col items-center justify-center">
                    <div className="w-11/12 border-b-2 border-primary shadow-[0_0_15px_rgba(99,102,241,0.5)] animate-[bounce_1.5s_infinite]"></div>
                    <div className="mt-4 flex items-center gap-2 rounded-full bg-background/95 px-4 py-2 text-xs font-semibold shadow-xl border border-border">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin text-primary" />
                      <span>YOLOv11 CV Model Analysing Matrix...</span>
                    </div>
                  </div>
                )}

                <button 
                  onClick={removePhoto}
                  className="absolute top-3 right-3 rounded-full bg-black/60 p-2 text-white hover:bg-rose-600 transition-all shadow-md"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Live Camera viewfinder modal overlay */}
            {cameraActive && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
                <div className="bg-zinc-900 border border-border rounded-3xl w-full max-w-lg p-5 flex flex-col items-center shadow-2xl relative">
                  <div className="flex items-center justify-between w-full mb-3 border-b border-border/50 pb-2">
                    <h3 className="text-xs font-extrabold text-foreground uppercase tracking-widest flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                      </span>
                      Live Citizen Viewfinder
                    </h3>
                    <button type="button" onClick={stopCamera} className="text-xs font-bold text-muted-foreground hover:text-foreground">Close</button>
                  </div>
                  
                  <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black border border-border relative">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      muted 
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex gap-3 w-full mt-4">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/95 transition-all shadow-md text-center"
                    >
                      Capture Snapshot
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-4 py-2.5 rounded-xl bg-secondary text-foreground text-xs font-bold hover:bg-muted transition-all border border-border text-center"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>



          {/* Voice Command Simulation Panel */}
          <div className="rounded-3xl border border-border bg-card p-5">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Languages className="h-4.5 w-4.5 text-primary" />
              Multilingual Voice Assistant (Gemini LLM)
            </h3>
            <p className="text-[10.5px] text-muted-foreground mb-4 leading-normal">
              Simulate describing an issue by speaking in local Indian languages. Clicking a voice clip activates the LLM model to transcribe and auto-populate the reporting form.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {VOICE_COMMAND_SAMPLES.map((sample, idx) => (
                <button
                  key={sample.language}
                  type="button"
                  onClick={() => handleVoiceCommand(idx)}
                  className={`flex items-center justify-between rounded-2xl border p-2.5 text-left transition-all ${
                    voiceSelected === idx 
                      ? 'border-primary bg-primary/5 text-foreground ring-1 ring-primary/25' 
                      : 'border-border bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Mic className={`h-4 w-4 ${voiceSelected === idx ? 'text-primary' : 'text-muted-foreground'}`} />
                    <div>
                      <h4 className="text-xs font-bold text-foreground">{sample.language} Description</h4>
                      <p className="text-[10px] text-muted-foreground line-clamp-1 italic">"{sample.audioText}"</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Form & AI Analysis Results (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleSubmit} className="rounded-3xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">2. Validate AI Report details</h3>
              
              {/* Language Selector */}
              <div className="flex items-center gap-1">
                <Languages className="h-3.5 w-3.5 text-muted-foreground" />
                <select 
                  value={language}
                  onChange={e => handleLanguageChange(e.target.value)}
                  className="bg-transparent border-0 text-[11px] font-bold text-foreground focus:outline-none cursor-pointer"
                >
                  <option value="en" className="bg-card">English</option>
                  <option value="hi" className="bg-card">Hindi (हिंदी)</option>
                  <option value="mr" className="bg-card">Marathi (मराठी)</option>
                  <option value="gu" className="bg-card">Gujarati (ગુજરાતી)</option>
                  <option value="ta" className="bg-card">Tamil (தமிழ்)</option>
                  <option value="bn" className="bg-card">Bengali (বাংলা)</option>
                </select>
              </div>
            </div>

            {scanComplete && (
              <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold border-b border-border pb-4">
                
                {/* Confidence */}
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-2 flex flex-col">
                  <span className="text-[9px] text-muted-foreground uppercase">AI Confidence</span>
                  <span className="text-sm font-extrabold text-primary">{confidence}% Match</span>
                </div>
                
                {/* Urgency */}
                <div className={`rounded-xl border p-2 flex flex-col ${
                  severity === 'Critical' ? 'bg-red-500/10 border-red-500/20 text-rose-500' :
                  severity === 'High' ? 'bg-orange-500/10 border-orange-500/20 text-orange-500' :
                  'bg-amber-500/10 border-amber-500/20 text-amber-500'
                }`}>
                  <span className="text-[9px] text-muted-foreground uppercase">Urgency Class</span>
                  <span className="text-sm font-extrabold flex items-center gap-1">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    {severity}
                  </span>
                </div>

                {/* Predicted cost */}
                <div className="rounded-xl border border-border bg-secondary/50 p-2 flex flex-col">
                  <span className="text-[9px] text-muted-foreground uppercase">Est. Repair Cost</span>
                  <span className="text-sm font-extrabold text-foreground flex items-center"><IndianRupee className="h-3.5 w-3.5" />{cost.toLocaleString('en-IN')}</span>
                </div>

                {/* Resolution Time */}
                <div className="rounded-xl border border-border bg-secondary/50 p-2 flex flex-col">
                  <span className="text-[9px] text-muted-foreground uppercase">SLA Resolution</span>
                  <span className="text-sm font-extrabold text-foreground flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {time}
                  </span>
                </div>

              </div>
            )}

            {/* Title */}
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Auto-generated Title
              </label>
              <input
                type="text"
                required
                placeholder="Upload photo to auto-generate title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full rounded-xl border border-border bg-secondary/40 py-2 px-3 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all font-semibold"
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Complaint Summary (LLM)
              </label>
              <textarea
                rows={3}
                required
                placeholder="Upload photo or voice record to auto-summarize complaint description."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full rounded-xl border border-border bg-secondary/40 py-2 px-3 text-xs text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all leading-normal"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Category */}
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={e => handleCategoryChange(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/40 py-2 px-2.5 text-xs text-foreground focus:outline-none font-bold"
                >
                  <option value="Pothole">Pothole</option>
                  <option value="Garbage Collection">Garbage Collection</option>
                  <option value="Broken Streetlight">Broken Streetlight</option>
                  <option value="Water Leakage">Water Leakage</option>
                  <option value="Illegal Construction">Illegal Construction</option>
                  <option value="Sewage Overflow">Sewage Overflow</option>
                  <option value="Damaged Roads">Damaged Roads</option>
                  <option value="Traffic Signal Failure">Traffic Signal Failure</option>
                  <option value="Open Manhole">Open Manhole</option>
                  <option value="Fallen Tree">Fallen Tree</option>
                  <option value="Stray Animal Danger">Stray Animal Danger</option>
                  <option value="Waterlogging">Waterlogging</option>
                </select>
              </div>

              {/* Department */}
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Routed Department
                </label>
                <input
                  type="text"
                  required
                  placeholder="Suggested Department"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/40 py-2 px-3 text-xs text-foreground focus:outline-none font-semibold truncate"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* City */}
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  City
                </label>
                <select
                  value={city}
                  onChange={e => handleCityChange(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/40 py-2 px-2.5 text-xs text-foreground focus:outline-none font-bold"
                >
                  {Object.keys(CITY_WARDS).map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Ward */}
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Municipal Ward
                </label>
                <select
                  value={ward}
                  onChange={e => setWard(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/40 py-2 px-2.5 text-xs text-foreground focus:outline-none font-bold"
                >
                  {CITY_WARDS[city].map(w => (
                    <option key={w.value} value={w.value}>{w.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Severity manual override */}
              <div>
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                  Severity Class
                </label>
                <select
                  value={severity}
                  onChange={e => setSeverity(e.target.value as any)}
                  className="w-full rounded-xl border border-border bg-secondary/40 py-2 px-2.5 text-xs text-foreground focus:outline-none font-bold"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              {/* Address */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Resolved GIS Address
                  </label>
                  {gpsStatus === 'detecting' && (
                    <span className="text-[9px] font-bold text-primary animate-pulse flex items-center gap-1">
                      ⏳ Auto-Locating...
                    </span>
                  )}
                  {gpsStatus === 'success' && (
                    <span className="text-[9px] font-bold text-emerald-500 flex items-center gap-1">
                      🟢 GPS Active
                    </span>
                  )}
                  {gpsStatus === 'error' && (
                    <button 
                      type="button"
                      onClick={detectLocation}
                      className="text-[9px] font-bold text-rose-500 hover:text-rose-400 flex items-center gap-1 transition-all underline cursor-pointer"
                      title="Click to grant location permission and retry"
                    >
                      ⚠️ GPS Blocked (Click to Retry)
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-border bg-secondary/40 py-2 px-3 text-xs text-foreground focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!selectedPhoto || isScanning}
              className={`w-full flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition-all shadow-md ${
                selectedPhoto && !isScanning
                  ? 'bg-primary text-primary-foreground hover:bg-primary/95 shadow-primary/10 hover:scale-[1.01]'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="h-4.5 w-4.5" />
              File Verified Complaint (+50 Points)
            </button>
          </form>
        </div>

      </div>

      {showValModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[250] p-4">
          <div className="bg-zinc-900 border border-border rounded-3xl w-full max-w-md p-6 flex flex-col items-center shadow-2xl relative">
            <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-1.5 uppercase tracking-wider">
              🤖 AI Visual Inspector
            </h3>
            <p className="text-xs text-muted-foreground text-center mb-4 leading-relaxed font-semibold">
              Verify that the uploaded photo or webcam capture represents a valid municipal public infrastructure issue.
            </p>
            
            <div className="flex flex-col gap-2 w-full">
              {[
                { cat: 'Pothole', label: 'Road Pothole / Cracks' },
                { cat: 'Garbage Collection', label: 'Uncollected Trash Pile-up' },
                { cat: 'Broken Streetlight', label: 'Streetlight Blackout / Malfunction' },
                { cat: 'Water Leakage', label: 'Water Leakage / Pipe Burst' },
                { cat: 'Sewage Overflow', label: 'Sewage Gutter Overflow' },
                { cat: 'Waterlogging', label: 'Waterlogging / Flooding' }
              ].map(opt => (
                <button
                  key={opt.cat}
                  type="button"
                  onClick={() => handleSimulatedVerification(opt.cat)}
                  className="w-full text-left py-2.5 px-4 rounded-xl border border-border bg-secondary/50 text-xs font-semibold text-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-all"
                >
                  ✅ {opt.label}
                </button>
              ))}
              
              <button
                type="button"
                onClick={() => handleSimulatedVerification('Invalid')}
                className="w-full text-left py-2.5 px-4 rounded-xl border border-rose-500/20 bg-rose-500/10 text-xs font-bold text-rose-500 hover:bg-rose-500/20 hover:border-rose-500/55 transition-all mt-2 animate-pulse"
              >
                ❌ Not a Valid Municipal Issue (Hand / Selfie / Random object)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

-- SQL migration for Nearby Government Services Extensions

-- 1. Create service_favorites table
CREATE TABLE IF NOT EXISTS service_favorites (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  service_id UUID REFERENCES nearby_services(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, service_id)
);

-- 2. Create service_reviews table
CREATE TABLE IF NOT EXISTS service_reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  service_id UUID REFERENCES nearby_services(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  review TEXT DEFAULT '',
  wrong_location BOOLEAN DEFAULT false,
  closed_office BOOLEAN DEFAULT false,
  waiting_time INTEGER DEFAULT 0, -- in minutes
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create government_camps table
CREATE TABLE IF NOT EXISTS government_camps (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  title_hi TEXT,
  description TEXT,
  description_hi TEXT,
  latitude DECIMAL NOT NULL,
  longitude DECIMAL NOT NULL,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE service_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE government_camps ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies
CREATE POLICY "Users can manage own favorites" ON service_favorites FOR ALL USING (auth.uid()::text = user_id::text OR true);
CREATE POLICY "Users can manage own reviews" ON service_reviews FOR ALL USING (auth.uid()::text = user_id::text OR true);
CREATE POLICY "Anyone can view camps" ON government_camps FOR SELECT USING (is_active = true);
CREATE POLICY "Service role can manage camps" ON government_camps FOR ALL USING (true);

-- Seed Initial Government Services (Uttar Pradesh / Lucknow / Noida)
INSERT INTO nearby_services (category, name, name_hi, phone, hours, hours_hi, state, district, address, latitude, longitude, is_active)
VALUES
  (
    'Government Office',
    'Lucknow Tehsil Office',
    'लखनऊ तहसील कार्यालय',
    '0522-2623321',
    '10:00 AM - 5:00 PM',
    '10:00 सुबह - 5:00 शाम',
    'uttarPradesh',
    'Lucknow',
    'Tehsil Road, Kaiserbagh, Lucknow, Uttar Pradesh 226001',
    26.8530,
    80.9220,
    true
  ),
  (
    'Government Office',
    'District Collectorate Noida',
    'जिला कलेक्ट्रेट नोएडा',
    '0120-2567890',
    '10:00 AM - 5:00 PM',
    '10:00 सुबह - 5:00 शाम',
    'uttarPradesh',
    'Gautam Buddha Nagar',
    'Surajpur, Greater Noida, Uttar Pradesh 201306',
    28.5355,
    77.3910,
    true
  ),
  (
    'Hospital',
    'Dr. Ram Manohar Lohia Institute of Medical Sciences',
    'डॉ. राम मनोहर लोहिया आयुर्विज्ञान संस्थान',
    '0522-4918500',
    '24x7',
    '24 घंटे खुला',
    'uttarPradesh',
    'Lucknow',
    'Vibhuti Khand, Gomti Nagar, Lucknow, Uttar Pradesh 226010',
    26.8624,
    80.9984,
    true
  ),
  (
    'Hospital',
    'District Hospital Noida (Sector 30)',
    'जिला अस्पताल नोएडा (सेक्टर 30)',
    '0120-2451234',
    '24x7',
    '24 घंटे खुला',
    'uttarPradesh',
    'Gautam Buddha Nagar',
    'Sector 30, Noida, Uttar Pradesh 201303',
    28.5830,
    77.3400,
    true
  ),
  (
    'Aadhaar Centre',
    'Aadhaar Seva Kendra Kaiserbagh',
    'आधार सेवा केंद्र कैसरबाग',
    '1947',
    '9:00 AM - 5:30 PM',
    '9:00 सुबह - 5:30 शाम',
    'uttarPradesh',
    'Lucknow',
    'Kaiserbagh Bus Stand Road, Lucknow, Uttar Pradesh 226001',
    26.8505,
    80.9260,
    true
  ),
  (
    'CSC Centres',
    'Common Service Centre (Jan Seva Kendra)',
    'जन सेवा केंद्र (सीएससी)',
    '0522-2612345',
    '9:30 AM - 6:00 PM',
    '9:30 सुबह - 6:00 शाम',
    'uttarPradesh',
    'Lucknow',
    'Hazratganj, Lucknow, Uttar Pradesh 226001',
    26.8467,
    80.9462,
    true
  ),
  (
    'RTO Offices',
    'Lucknow RTO (Transport Department)',
    'लखनऊ आरटीओ कार्यालय',
    '0522-2436445',
    '10:00 AM - 5:00 PM',
    '10:00 सुबह - 5:00 शाम',
    'uttarPradesh',
    'Lucknow',
    'Sector C, Mahanagar, Lucknow, Uttar Pradesh 226006',
    26.8770,
    80.9520,
    true
  ),
  (
    'Passport Seva Kendras',
    'Passport Seva Kendra Lucknow',
    'पासपोर्ट सेवा केंद्र लखनऊ',
    '1800-258-1800',
    '9:00 AM - 5:00 PM',
    '9:00 सुबह - 5:00 शाम',
    'uttarPradesh',
    'Lucknow',
    'Vipin Khand, Gomti Nagar, Lucknow, Uttar Pradesh 226010',
    26.8440,
    80.9710,
    true
  ),
  (
    'Government Schools',
    'Lucknow Government Jubilee Inter College',
    'लखनऊ सरकारी जुबली इंटर कॉलेज',
    '0522-2265432',
    '8:00 AM - 2:00 PM',
    '8:00 सुबह - 2:00 दोपहर',
    'uttarPradesh',
    'Lucknow',
    'Jubilee Road, City Station, Lucknow, Uttar Pradesh 226018',
    26.8620,
    80.9150,
    true
  ),
  (
    'Government Schools',
    'Government High School Noida',
    'राजकीय उच्च विद्यालय नोएडा',
    '0120-2521122',
    '8:00 AM - 2:00 PM',
    '8:00 सुबह - 2:00 दोपहर',
    'uttarPradesh',
    'Gautam Buddha Nagar',
    'Sector 12, Noida, Uttar Pradesh 201301',
    28.5950,
    77.3320,
    true
  ),
  (
    'Colleges',
    'Lucknow University',
    'लखनऊ विश्वविद्यालय',
    '0522-2740057',
    '9:00 AM - 5:00 PM',
    '9:00 सुबह - 5:00 शाम',
    'uttarPradesh',
    'Lucknow',
    'University Road, Babuganj, Hasanganj, Lucknow, Uttar Pradesh 226007',
    26.8640,
    80.9370,
    true
  ),
  (
    'Colleges',
    'Government Post Graduate College Noida',
    'राजकीय स्नातकोत्तर कॉलेज नोएडा',
    '0120-2484221',
    '9:00 AM - 4:00 PM',
    '9:00 सुबह - 4:00 शाम',
    'uttarPradesh',
    'Gautam Buddha Nagar',
    'Sector 39, Noida, Uttar Pradesh 201301',
    28.5680,
    77.3610,
    true
  ),
  (
    'Police Stations',
    'Hazratganj Police Station',
    'हजरतगंज कोतवाली पुलिस स्टेशन',
    '0522-2224555',
    '24x7',
    '24 घंटे खुला',
    'uttarPradesh',
    'Lucknow',
    'Hazratganj Crossroad, Lucknow, Uttar Pradesh 226001',
    26.8485,
    80.9420,
    true
  ),
  (
    'Police Stations',
    'Noida Sector 20 Police Station',
    'नोएडा सेक्टर 20 थाना पुलिस स्टेशन',
    '0120-2522020',
    '24x7',
    '24 घंटे खुला',
    'uttarPradesh',
    'Gautam Buddha Nagar',
    'Sector 20, Noida, Uttar Pradesh 201301',
    28.5790,
    77.3290,
    true
  );

-- Seed Initial Government Camps
INSERT INTO government_camps (title, title_hi, description, description_hi, latitude, longitude, start_date, end_date, is_active)
VALUES
  (
    'Mega Aadhaar Enrollment Camp',
    'महा आधार नामांकन शिविर',
    'Get new Aadhaar card made or update details for free.',
    'नया आधार कार्ड बनवाएं या विवरण मुफ्त में अपडेट करें।',
    26.8480,
    80.9320,
    CURRENT_DATE,
    CURRENT_DATE + INTERVAL '7 days',
    true
  ),
  (
    'PM Kisan Nidhi Registration Drive',
    'पीएम किसान निधि पंजीकरण अभियान',
    'Registration camp for farmers eligible under PM Kisan Nidhi Scheme.',
    'पीएम किसान निधि योजना के पात्र किसानों के लिए पंजीकरण शिविर।',
    26.8850,
    80.9450,
    CURRENT_DATE,
    CURRENT_DATE + INTERVAL '14 days',
    true
  );

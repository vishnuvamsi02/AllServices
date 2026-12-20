-- ==============================================================================
-- A to Z Services — Idempotent Production Seed Data
-- ==============================================================================

-- 1. Hubs / Villages
INSERT INTO public.villages (id, name, telugu_name, code, mandal, district, pincode, population, admin_name, admin_phone, status, customers_count, providers_count, businesses_count, properties_count, enquiries_count)
VALUES
  ('v_kaza', 'Kaza', 'కాజా', 'AP-GN-KZ01', 'Mangalagiri', 'Guntur', '522503', 14200, 'Chalasani Venkateswara Rao', '9848022331', 'active', 248, 38, 22, 16, 412),
  ('v_chinchinaada', 'Chinchinaada', 'చించినాడ', 'AP-WG-CH01', 'Yelamanchili', 'West Godavari', '534260', 11800, 'V. Rambabu Naidu', '9848011223', 'active', 194, 42, 18, 12, 340),
  ('v_palakollu_rural', 'Palakollu Rural', 'పాలకొల్లు రూరల్', 'AP-WG-PK02', 'Palakollu', 'West Godavari', '534260', 22500, 'K. Satyanarayana', '9848033445', 'active', 310, 56, 35, 24, 520),
  ('v_bhimavaram_rural', 'Bhimavaram Rural', 'భీమవరం రూరల్', 'AP-WG-BV03', 'Bhimavaram', 'West Godavari', '534201', 28000, 'P. Seshagiri Rao', '9848044556', 'active', 412, 68, 44, 31, 685),
  ('v_pedakakani', 'Pedakakani', 'పెదకాకాని', 'AP-GN-PD02', 'Pedakakani', 'Guntur', '522509', 16400, 'M. Srinivasulu', '9848055667', 'active', 276, 44, 29, 19, 445)
ON CONFLICT (id) DO NOTHING;

-- 2. System Reward Configuration & Reward Options
INSERT INTO public.reward_system_config (id, required_completed_services, reset_day_of_month, enabled, eligibility_period, allowed_reward_ids, approval_required, auto_notify_users)
VALUES ('SYSTEM_CONFIG', 10, 1, true, 'calendar_month', '["rwd_wash","rwd_oil","rwd_ac"]'::jsonb, true, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.reward_definitions (id, name, telugu_name, description, telugu_description, retail_value, icon, badge, active, inventory_count)
VALUES
  ('rwd_wash', 'Free Bike Water Wash & Polish', 'ఉచిత బైక్ వాటర్ వాష్ & పాలిష్', 'Complete high-pressure snow foam wash, underbody rinse, chain lubrication, and wax polish.', 'పూర్తి ఫోమ్ వాటర్ వాష్, చైన్ లూబ్రికేషన్ మరియు పాలిష్ పూర్తిగా ఉచితం.', 250, 'Droplets', 'Most Popular', true, 120),
  ('rwd_oil', '1-Litre Genuine Engine Oil Packet', '1-లీటర్ ఒరిజినల్ ఇంజిన్ ఆయిల్ ప్యాకెట్', 'Authentic 4T 10W-30 / 20W-40 sealed 1L engine oil pouch for motorcycles or scooters.', 'అధికారిక బ్రాండెడ్ 4T 1-లీటర్ సీల్డ్ ఇంజిన్ ఆయిల్ ప్యాకెట్.', 450, 'Fuel', 'Best Value', true, 85),
  ('rwd_ac', 'Free Home AC Jet Foam Cleaning', 'ఉచిత హోమ్ AC జెట్ ఫోమ్ క్లీనింగ్', 'Complete split/window indoor unit coil foam wash, filter sterilization, and drain check.', 'స్ప్లిట్ లేదా విండో ఏసీ కాయిల్ జెట్ వాష్ మరియు ఫిల్టర్ శానిటైజేషన్ ఉచితం.', 599, 'Snowflake', 'Premium Pick', true, 60)
ON CONFLICT (id) DO NOTHING;

-- 3. Service Categories (24)
INSERT INTO public.service_categories (id, slug, name, telugu_name, icon, description, telugu_description, group_name, popular_services)
VALUES
  ('cat_cleaning', 'house-cleaning', 'House Cleaning', 'ఇంటి శుభ్రత', 'Sparkles', 'Deep home cleaning, bathroom sanitization, sofa & tank wash', 'ఇంటి డీప్ క్లీనింగ్, బాత్రూమ్ శానిటైజేషన్ & వాటర్ ట్యాంక్ క్లీన్', 'home_service', '["Full Home Deep Clean", "Overhead Tank Wash", "Bathroom Sanitize"]'::jsonb),
  ('cat_electrician', 'electrician', 'Electricians', 'ఎలక్ట్రీషియన్', 'Zap', 'House wiring, MCB boards, inverter setup & fan/light repair', 'హౌస్ వైరింగ్, MCB బోర్డులు, ఇన్వర్టర్ మరియు ఫ్యాన్ రిపేర్', 'home_repairs', '["House Wiring & MCB", "Inverter Setup", "Short Circuit Repair"]'::jsonb),
  ('cat_plumber', 'plumber', 'Plumbers', 'ప్లంబర్', 'Droplets', 'Pipe leakage, tap fitting, borewell motor & bathroom sanitary work', 'పైపు లీకేజీలు, ట్యాప్ ఫిట్టింగ్, మోటార్ & శానిటరీ వర్క్', 'home_repairs', '["Tap & Pipe Leak Fix", "Motor Pump Install", "Blockage Clear"]'::jsonb),
  ('cat_ac_repair', 'ac-repair', 'AC Repair', 'ఏసీ రిపేర్ & సర్వీస్', 'Snowflake', 'Split/Window AC gas refill, jet foam service & PCB installation', 'స్ప్లిట్ & విండో ఏసీ గ్యాస్ రీఫిల్, జెట్ క్లీన్ మరియు రిపేర్', 'home_repairs', '["AC Jet Foam Clean", "AC Gas Refill", "AC Installation"]'::jsonb),
  ('cat_fridge', 'fridge-repair', 'Fridge Repair', 'ఫ్రిడ్జ్ రిపేర్', 'Thermometer', 'Single/Double door fridge compressor, cooling & thermostat fix', 'ఫ్రిడ్జ్ కూలింగ్, కంప్రెసర్ & గ్యాస్ రీఫిల్లింగ్ సేవలు', 'home_repairs', '["No Cooling Fix", "Compressor Repair", "Door Seal Change"]'::jsonb),
  ('cat_washing_machine', 'washing-machine', 'Washing Machine', 'వాషింగ్ మెషిన్ రిపేర్', 'Disc', 'Top load & front load drum, motor & water inlet valve repair', 'టాప్ లోడ్ & ఫ్రంట్ లోడ్ వాషింగ్ మెషిన్ డ్రమ్, మోటార్ రిపేర్', 'home_repairs', '["Drum Spin Repair", "PCB Board Fix", "Drain Pipe Clear"]'::jsonb),
  ('cat_tv_repair', 'tv-repair', 'TV Repair', 'టీవీ రిపేర్', 'Tv', 'LED, Smart & Android TV display backlight & audio board fix', 'LED & స్మార్ట్ టీవీ డిస్ప్లే, బ్యాక్‌లైట్ మరియు సౌండ్ రిపేర్', 'home_repairs', '["Backlight Replace", "Display Panel Check", "Wall Mount"]'::jsonb),
  ('cat_ro_purifier', 'water-purifier', 'Water Purifier RO', 'వాటర్ ప్యూరిఫయర్ (RO)', 'GlassWater', 'RO membrane replacement, TDS check & UV filter service', 'RO ఫిల్టర్ మార్పిడి, TDS టెస్టింగ్ మరియు UV సర్వీస్', 'home_repairs', '["RO Filter Kit Change", "Pump Pressure Fix", "TDS Checkup"]'::jsonb),
  ('cat_painter', 'painters', 'Painters', 'పెయింటింగ్ నిపుణులు', 'Paintbrush', 'Interior/Exterior wall putty, Asian Paints emulsion & waterproofing', 'ఇంటి లోపల & బయట పెయింటింగ్, పుట్టీ మరియు వాటర్‌ప్రూఫింగ్', 'builders', '["Wall Putty & Paint", "Waterproofing", "Texture Wall"]'::jsonb),
  ('cat_carpenter', 'carpenters', 'Carpenters', 'వడ్రంగి (కార్పెంటర్)', 'Hammer', 'Teak doors, modular cupboards, bed frame & lock fitting', 'టేకు తలుపులు, కిచెన్ క్యాబినెట్లు & ఫర్నిచర్ రిపేర్', 'home_repairs', '["Door & Lock Fix", "Modular Cupboards", "Wood Polish"]'::jsonb),
  ('cat_pest_control', 'pest-control', 'Pest Control', 'పెస్ట్ కంట్రోల్', 'Bug', 'Cockroach gel, termite soil barrier & mosquito herbal spray', 'బొద్దింకలు, చెదలు & దోమల శాశ్వత నివారణ ట్రీట్మెంట్', 'home_service', '["Termite Treatment", "Cockroach Control", "Bedbug Spray"]'::jsonb),
  ('cat_beauty', 'beauty-salon', 'Beauty & Salon', 'బ్యూటీ & సలోన్', 'Scissors', 'Bridal makeup, men haircut, facial & grooming at home', 'వధువు మేకప్, హెయిర్ కట్ మరియు ఫేషియల్ హోమ్ సర్వీస్', 'personal', '["Bridal Makeup", "Facial & Grooming", "Haircut Home Visit"]'::jsonb),
  ('cat_mason', 'civil-builders', 'Masons & Builders', 'మేస్త్రీలు & నిర్మాణం', 'HardHat', 'Home renovation, slab concreting, tile laying & boundary walls', 'ఇంటి నిర్మాణం, టైల్స్ వేయడం, ప్లాస్టరింగ్ & రిపేర్', 'builders', '["Tile & Granite Work", "Plastering & Brick", "Home Renovation"]'::jsonb),
  ('cat_purohith', 'purohith', 'Vedic Purohith', 'పురోహితులు & పూజలు', 'Flame', 'Griha Pravesham, Satyanarayana Vratam, weddings & homam', 'గృహ ప్రవేశం, సత్యనారాయణ వ్రతం, శుభకార్య పూజలు', 'events', '["Griha Pravesham", "Satyanarayana Vratam", "Homam & Muhurtham"]'::jsonb),
  ('cat_catering', 'catering', 'Catering & Cooks', 'కేటరింగ్ & వంట నిపుణులు', 'Utensils', 'Traditional Andhra veg/non-veg feast cooking & event buffet', 'వివాహాలు & శుభకార్యాలకు ఆంధ్ర భోజనం కేటరింగ్', 'events', '["Wedding Feast", "Function Cooks", "Tiffin & Sweets"]'::jsonb),
  ('cat_photography', 'photography', 'Photography', 'ఫోటోగ్రఫీ & వీడియో', 'Camera', 'Wedding candid photography, 4K drone video & birthday shoots', 'పెళ్లి ఫోటోషూట్, డ్రోన్ వీడియో & ఆల్బమ్ ప్రింటింగ్', 'events', '["Wedding Shoot", "4K Drone Video", "Event Albums"]'::jsonb),
  ('cat_packers', 'packers-movers', 'Packers & Movers', 'ప్యాకర్స్ & మూవర్స్', 'Truck', 'Safe household shifting, tempo goods carrier & office moving', 'సురక్షిత గృహ సామాను షిఫ్టింగ్ & లోకల్ ట్రాన్స్‌పోర్ట్', 'vehicles', '["House Shifting", "Furniture Packing", "Tempo Rental"]'::jsonb),
  ('cat_cook_maid', 'cooks-maids', 'Cooks & Maids', 'వంట & ఇంటి పనివారు', 'HeartHandshake', 'Verified daily home cooks, elder care attendants & maids', 'ఇంటి వంట, శుభ్రత & వృద్ధుల సంరక్షణ సహాయకులు', 'personal', '["Daily Home Cook", "Elder Care Helper", "Housekeeping Maid"]'::jsonb),
  ('cat_cctv', 'cctv-security', 'CCTV Security', 'సీసీటీవీ & సెక్యూరిటీ', 'Cctv', 'HD night-vision camera installation, DVR setup & mobile view', 'HD సీసీటీవీ కెమెరా ఫిట్టింగ్ & మొబైల్ వ్యూ సెటప్', 'builders', '["4-Camera CCTV Kit", "Night Vision Setup", "Intercom Wiring"]'::jsonb),
  ('cat_solar', 'solar-inverter', 'Solar & Inverter', 'సోలార్ & బ్యాటరీ', 'Sun', 'Rooftop solar panels, lithium battery & tubular backup setup', 'ఇంటి పైకప్పు సోలార్ ప్యానెల్స్ & బ్యాటరీ బ్యాకప్', 'builders', '["Rooftop Solar Setup", "Battery Replacement", "Solar Water Heater"]'::jsonb),
  ('cat_cab_driver', 'cabs-drivers', 'Cabs & Drivers', 'క్యాబ్ & డ్రైవర్ సేవలు', 'Car', 'Outstation taxis, Innova/Swift rentals & verified acting drivers', 'అవుట్‌స్టేషన్ క్యాబ్‌లు, అద్దె కార్లు & అనుభవజ్ఞులైన డ్రైవర్లు', 'vehicles', '["Outstation Cab", "Acting Driver", "Airport Pickup"]'::jsonb),
  ('cat_bike_mechanic', 'bike-mechanic', 'Bike Mechanic', 'బైక్ మెకానిక్', 'Bike', 'Periodic servicing, engine tuning, oil flush & puncture repair', 'బైక్ సర్వీసింగ్, ఇంజిన్ ట్యూనింగ్ & పంక్చర్ రిపేర్', 'vehicles', '["Periodic Service", "Engine Oil Change", "Brake Tuning"]'::jsonb),
  ('cat_car_mechanic', 'car-mechanic', 'Car Care & Wash', 'కార్ మెకానిక్ & వాష్', 'Wrench', 'Car AC service, oil change, wheel alignment & pressure foam wash', 'కార్ సర్వీస్, ఏసీ రిపేర్, ఫోమ్ వాష్ & టైర్ కేర్', 'vehicles', '["Car General Service", "Snow Foam Wash", "40-Point Check"]'::jsonb),
  ('cat_laundry', 'laundry-ironing', 'Laundry & Ironing', 'లాండ్రీ & ఐరనింగ్', 'Shirt', 'Steam ironing, saree dry cleaning & curtain washing pickup', 'స్టీమ్ ఐరనింగ్, పట్టు చీరల డ్రై క్లీనింగ్ & పిక్‌అప్', 'home_service', '["Steam Ironing", "Silk Saree Dry Clean", "Home Pickup"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- 4. Verified Providers + Priced Services
INSERT INTO public.providers (id, name, telugu_name, village_id, village_name, village_telugu, category, category_telugu, phone, whatsapp, experience_years, rating, review_count, is_verified, avatar, about, about_telugu, working_hours, working_hours_telugu, featured_service_ids, status)
VALUES
  ('p_1', 'Babu Rao Multi-Service & Bike Care Hub 👑', 'బాబు రావు మల్టీ-సర్వీస్ & బైక్ కేర్ హబ్ 👑', 'v_kaza', 'Kaza', 'కాజా', 'Bike Mechanic', 'బైక్ మెకానిక్', '9849123456', '9849123456', 14, 4.9, 68, true, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300', 'Certified two-wheeler technician specializing in Hero, Honda, Bajaj, TVS, Yamaha, and Royal Enfield. Genuine parts, engine tune-ups, and doorstep puncture care.', 'హీరో, హోండా, బజాజ్, టీవీఎస్ బైక్‌ల జనరల్ సర్వీసింగ్, ఇంజిన్ ట్యూనింగ్ మరియు డోర్‌స్టెప్ పంక్చర్ రిపేర్లు.', '7:30 AM - 8:30 PM (Mon - Sat)', 'ఉదయం 7:30 నుండి రాత్రి 8:30 వరకు (సోమ - శని)', '["bs1","bs2","bs3"]'::jsonb, 'active'),
  ('p_lakshmi_cleaning', 'Lakshmi Home Deep Cleaning & Tank Care ✨', 'లక్ష్మి హోమ్ డీప్ క్లీనింగ్ & వాటర్ ట్యాంక్ కేర్ ✨', 'v_kaza', 'Kaza', 'కాజా', 'House Cleaning', 'ఇంటి శుభ్రత', '9849112233', '9849112233', 9, 4.9, 74, true, 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=300', 'Eco-safe mechanized full-home deep cleaning, bathroom descaling, overhead tank UV sanitization, kitchen oil grease removal, and sofa vacuuming.', 'పూర్తి ఇంటి డీప్ క్లీనింగ్, బాత్రూమ్ శానిటైజేషన్, వాటర్ ట్యాంక్ UV క్లీనింగ్ మరియు కిచెన్ గ్రీజ్ రిమూవల్.', '7:00 AM - 7:30 PM (Daily)', 'ఉదయం 7:00 నుండి రాత్రి 7:30 వరకు (రోజూ)', '["hc1","hc2","hc3"]'::jsonb, 'active'),
  ('p_subbu_electrician', 'Subba Rao Certified Electrical & Inverter Tech ⚡', 'సుబ్బారావు ఎలక్ట్రికల్ & ఇన్వర్టర్ టెక్నీషియన్ ⚡', 'v_chinchinaada', 'Chinchinaada', 'చించినాడ', 'Electricians', 'ఎలక్ట్రీషియన్', '9849334455', '9849334455', 12, 4.8, 91, true, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300', 'Licensed wireman for house concealed wiring, MCB distribution boards, inverter & solar battery setup, earthing, and emergency fault resolution.', 'ఇంటి కన్సీల్డ్ వైరింగ్, MCB బోర్డులు, ఇన్వర్టర్ & సోలార్ బ్యాటరీ సెటప్ మరియు ఎమర్జెన్సీ షార్ట్ సర్క్యూట్ రిపేర్లు.', '7:00 AM - 9:00 PM', 'ఉదయం 7:00 నుండి రాత్రి 9:00 వరకు', '["el1","el2","el3"]'::jsonb, 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.provider_services (id, provider_id, name, telugu_name, description, starting_price, price_display, unit, is_featured)
VALUES
  ('bs1', 'p_1', 'Standard Bike Periodic Service', 'స్టాండర్డ్ బైక్ జనరల్ సర్వీస్', 'Complete engine checkup, air filter clean, clutch & chain slack tuning.', 450, '₹450', 'per service', true),
  ('bs2', 'p_1', 'Engine Oil Flush & Castrol 4T Refill', 'ఇంజిన్ ఆయిల్ ఫ్లష్ & కాస్ట్రాల్ ఆయిల్', 'Genuine Castrol 4T refill with oil strainer inspection.', 550, '₹550', 'per service', true),
  ('bs3', 'p_1', 'Chain & Sprocket Kit Replacement', 'చైన్ & స్ప్రాకెట్ కిట్ మార్పిడి', 'Heavy-duty chain alignment, lubrication, and sprocket kit installation.', 650, '₹650', 'per service', true),
  ('bs4', 'p_1', 'Front & Rear Brake Overhaul', 'బ్రేక్ సర్వీసింగ్ & ప్యాడ్స్', 'Brake shoe/pad inspection, drum cleaning, and lever cable tuning.', 320, '₹320', 'per service', false),
  ('hc1', 'p_lakshmi_cleaning', 'Full Home 2BHK Deep Cleaning', 'పూర్తి ఇంటి 2BHK డీప్ క్లీనింగ్', 'Mechanized floor scrubbing, cobweb removal, window tracks & kitchen surfaces.', 1499, '₹1,499', 'per home', true),
  ('hc2', 'p_lakshmi_cleaning', 'Overhead Water Tank Sanitization', 'ఓవర్‌హెడ్ వాటర్ ట్యాంక్ క్లీనింగ్', 'Anti-bacterial pressure wash & UV sanitization up to 2000L.', 599, '₹599', 'per tank', true),
  ('hc3', 'p_lakshmi_cleaning', 'Bathroom & Tile Descaling Wash', 'బాత్రూమ్ & టైల్స్ క్లీనింగ్', 'Hard-water stain removal, grout scrubbing & sanitization.', 399, '₹399', 'per bathroom', true),
  ('el1', 'p_subbu_electrician', 'Home Inverter & Battery Setup', 'ఇన్వర్టర్ & బ్యాటరీ ఇన్‌స్టాలేషన్', 'Safe inverter wiring with MCB isolation check.', 450, '₹450', 'per visit', true),
  ('el2', 'p_subbu_electrician', 'MCB Fault & Short Circuit Fix', 'MCB ఫాల్ట్ & షార్ట్ సర్క్యూట్ రిపేర్', 'Diagnostic isolation & faulty breaker replacement.', 250, '₹250', 'per visit', true),
  ('el3', 'p_subbu_electrician', 'Ceiling Fan & Motor Servicing', 'సీలింగ్ ఫ్యాన్ & మోటార్ రిపేర్', 'Capacitor, bearing & regulator inspection.', 199, '₹199', 'per unit', true)
ON CONFLICT (id) DO NOTHING;

-- 5. Seed Promo Ads (Offers & Posters)
INSERT INTO public.promo_ads (id, village_id, ad_type, tag_en, tag_te, title_en, title_te, subtitle_en, subtitle_te, location_en, location_te, rating, phone, poster_image_url, gradient, badge_bg, border_accent, is_active)
VALUES
  ('ad_poster_festival', 'v_kaza', 'poster', 'Promo Poster • Summer Home Care', 'ప్రచార పోస్టర్ • హోమ్ కేర్ ఆఫర్', 'Full Home Deep Clean & AC Foam Jet Pack', 'ఇంటి డీప్ క్లీనింగ్ & AC జెట్ వాష్ కాంబో', 'Flat 25% off on full home cleaning + Split AC sanitization across Kaza, Chinchinaada & Palakollu.', 'కాజా, చించినాడ & పాలకొల్లులో పూర్తి ఇంటి శుభ్రత మరియు ఏసీ జెట్ సర్వీసుపై 25% రాయితీ.', 'Kaza & Nearby Towns', 'కాజా & సమీప పట్టణాలు', '4.9 ★ (510+ Booked)', '9849123456', 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=900', 'from-[#0B1D39] via-[#173A6B] to-[#0D5C63]', 'bg-amber-400 text-slate-950', 'border-sky-400/35', true),
  ('ad_1', 'v_chinchinaada', 'offer', 'Sponsored Spotlight • Bike & Car Care', 'స్పాన్సర్డ్ ఆఫర్ • వాహన సేవలు', 'Express Foam Wash + Oil Checkup Combo', 'ఎక్స్‌ప్రెస్ ఫోమ్ వాష్ + ఆయిల్ చెకప్ ప్యాకేజీ', 'Trusted local garage specialists for Hero, Honda, Royal Enfield & Swift periodic maintenance.', 'హీరో, హోండా, రాయల్ ఎన్‌ఫీల్డ్ & కార్లకు వేగవంతమైన వాహన సర్వీసింగ్.', 'Chinchinaada Center', 'చించినాడ సెంటర్', '4.9 ★ (680+ Booked)', '9849567890', NULL, 'from-[#0F172A] via-[#1E3A8A] to-[#0F766E]', 'bg-amber-400 text-slate-950', 'border-blue-400/30', true)
ON CONFLICT (id) DO NOTHING;

-- 6. Seed Sample Enquiries & Notifications for Seamless Out-of-the-Box Testing
INSERT INTO public.enquiries (id, customer_id, customer_name, customer_phone, target_type, target_id, target_name, village_id, village_name, service_requested, booking_date, preferred_time, location, message, urgent, status, work_description, amount_charged, amount_display, completion_confirmed_by_provider, eligible_for_reward, review_submitted, rating, review_comment)
VALUES
  ('BK-101', 'cust_101', 'K. Srinivasa Rao (Ravi Teja)', '9848111222', 'provider', 'p_1', 'Babu Rao Multi-Service & Bike Care Hub 👑', 'v_kaza', 'Kaza', 'Standard Bike Periodic Service', 'Nov 1, 2026', '10:00 AM', 'Door 2-45, Main Road, Kaza', 'Bike missing at high speed and gear shifting is stiff.', false, 'completed', 'Cleaned carburettor, replaced spark plug, adjusted clutch free play, lubricated drive chain.', 450, '₹450', true, true, true, 5, 'Babu Rao fixed the missing issue within 2 hours. Honest billing and polite behavior!'),
  ('BK-105', 'cust_101', 'K. Srinivasa Rao (Ravi Teja)', '9848111222', 'provider', 'p_1', 'Babu Rao Multi-Service & Bike Care Hub 👑', 'v_kaza', 'Kaza', 'Chain & Sprocket Kit Replacement', 'Nov 14, 2026', '3:00 PM', 'Door 2-45, Main Road, Kaza', 'Chain making rattling noise on speed breakers.', true, 'new', NULL, NULL, NULL, false, false, false, NULL, NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.notifications (id, user_id, user_role, title, message, type, read, action_url)
VALUES
  ('notif_01', 'cust_101', 'customer', '🏆 Reward Milestone: 7 / 10 Completed!', 'You have completed 7 services this month. Only 3 more to unlock your free reward!', 'reward', false, '/rewards'),
  ('notif_03', 'p_1', 'provider', '📩 New Service Request (#BK-105)', 'K. Srinivasa Rao requested Chain & Sprocket Kit Replacement in Kaza. Tap to accept or manage.', 'booking', false, '/dashboard/provider?tab=requests'),
  ('notif_04', 'v_admin_kaza', 'village_admin', '🎁 New Reward Claim Requires Approval', 'Mahesh Kumar submitted a claim for 1-Litre Genuine Engine Oil Packet (10 verified services).', 'reward', false, '/dashboard/village-admin?tab=rewards')
ON CONFLICT (id) DO NOTHING;

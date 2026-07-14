import React, { useState, useContext, useCallback, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  Dimensions,
  RefreshControl,
  ActivityIndicator,
  FlatList,
  Linking,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";
import { LanguageContext } from "../context/LanguageContext";
import { AuthContext } from "../context/AuthContext";
import { getSchemes } from "../api/client";

const { width } = Dimensions.get("window");

const ALL_STATES = [
  { nameHi: "आंध्र प्रदेश", nameEn: "Andhra Pradesh", capital: "Amaravati", region: "South", color: "#1565C0", icon: "location", cm: "N. Chandrababu Naidu" },
  { nameHi: "अरुणाचल प्रदेश", nameEn: "Arunachal Pradesh", capital: "Itanagar", region: "Northeast", color: "#2E7D32", icon: "location", cm: "Pema Khandu" },
  { nameHi: "असम", nameEn: "Assam", capital: "Dispur", region: "Northeast", color: "#00897B", icon: "location", cm: "Himanta Biswa Sarma" },
  { nameHi: "बिहार", nameEn: "Bihar", capital: "Patna", region: "East", color: "#138808", icon: "location", cm: "Nitish Kumar" },
  { nameHi: "छत्तीसगढ़", nameEn: "Chhattisgarh", capital: "Raipur", region: "Central", color: "#FF6F00", icon: "location", cm: "Vishnu Deo Sai" },
  { nameHi: "गोवा", nameEn: "Goa", capital: "Panaji", region: "West", color: "#FFA000", icon: "location", cm: "Pramod Sawant" },
  { nameHi: "गुजरात", nameEn: "Gujarat", capital: "Gandhinagar", region: "West", color: "#FF5722", icon: "location", cm: "Bhupendra Patel" },
  { nameHi: "हरियाणा", nameEn: "Haryana", capital: "Chandigarh", region: "North", color: "#F44336", icon: "location", cm: "Nayab Singh Saini" },
  { nameHi: "हिमाचल प्रदेश", nameEn: "Himachal Pradesh", capital: "Shimla", region: "North", color: "#7B1FA2", icon: "location", cm: "Sukhvinder Singh Sukhu" },
  { nameHi: "झारखंड", nameEn: "Jharkhand", capital: "Ranchi", region: "East", color: "#00796B", icon: "location", cm: "Hemant Soren" },
  { nameHi: "कर्नाटक", nameEn: "Karnataka", capital: "Bengaluru", region: "South", color: "#4CAF50", icon: "location", cm: "Siddaramaiah" },
  { nameHi: "केरल", nameEn: "Kerala", capital: "Thiruvananthapuram", region: "South", color: "#0097A7", icon: "location", cm: "Pinarayi Vijayan" },
  { nameHi: "मध्य प्रदेश", nameEn: "Madhya Pradesh", capital: "Bhopal", region: "Central", color: "#3F51B5", icon: "location", cm: "Mohan Yadav" },
  { nameHi: "महाराष्ट्र", nameEn: "Maharashtra", capital: "Mumbai", region: "West", color: "#FF9933", icon: "location", cm: "Devendra Fadnavis" },
  { nameHi: "मणिपुर", nameEn: "Manipur", capital: "Imphal", region: "Northeast", color: "#4527A0", icon: "location", cm: "N. Biren Singh" },
  { nameHi: "मेघालय", nameEn: "Meghalaya", capital: "Shillong", region: "Northeast", color: "#0277BD", icon: "location", cm: "Conrad K. Sangma" },
  { nameHi: "मिज़ोरम", nameEn: "Mizoram", capital: "Aizawl", region: "Northeast", color: "#558B2F", icon: "location", cm: "Lalduhoma" },
  { nameHi: "नागालैंड", nameEn: "Nagaland", capital: "Kohima", region: "Northeast", color: "#AD1457", icon: "location", cm: "Neiphiu Rio" },
  { nameHi: "ओडिशा", nameEn: "Odisha", capital: "Bhubaneswar", region: "East", color: "#E65100", icon: "location", cm: "Mohan Charan Majhi" },
  { nameHi: "पंजाब", nameEn: "Punjab", capital: "Chandigarh", region: "North", color: "#D32F2F", icon: "location", cm: "Bhagwant Mann" },
  { nameHi: "राजस्थान", nameEn: "Rajasthan", capital: "Jaipur", region: "West", color: "#9C27B0", icon: "location", cm: "Bhajan Lal Sharma" },
  { nameHi: "सिक्किम", nameEn: "Sikkim", capital: "Gangtok", region: "Northeast", color: "#1B5E20", icon: "location", cm: "Prem Singh Tamang" },
  { nameHi: "तमिल नाडु", nameEn: "Tamil Nadu", capital: "Chennai", region: "South", color: "#00BCD4", icon: "location", cm: "M.K. Stalin" },
  { nameHi: "तेलंगाना", nameEn: "Telangana", capital: "Hyderabad", region: "South", color: "#283593", icon: "location", cm: "Revanth Reddy" },
  { nameHi: "त्रिपुरा", nameEn: "Tripura", capital: "Agartala", region: "Northeast", color: "#6A1B9A", icon: "location", cm: "Manik Saha" },
  { nameHi: "उत्तर प्रदेश", nameEn: "Uttar Pradesh", capital: "Lucknow", region: "North", color: "#000080", icon: "location", cm: "Yogi Adityanath" },
  { nameHi: "उत्तराखंड", nameEn: "Uttarakhand", capital: "Dehradun", region: "North", color: "#4E342E", icon: "location", cm: "Pushkar Singh Dhami" },
  { nameHi: "पश्चिम बंगाल", nameEn: "West Bengal", capital: "Kolkata", region: "East", color: "#607D8B", icon: "location", cm: "Mamata Banerjee" },
];

const UNION_TERRITORIES = [
  { nameHi: "अंडमान और निकोबार", nameEn: "Andaman & Nicobar", capital: "Port Blair", region: "Islands", color: "#00838F", icon: "location", admin: "Lieutenant Governor" },
  { nameHi: "चंडीगढ़", nameEn: "Chandigarh", capital: "Chandigarh", region: "North", color: "#C62828", icon: "location", admin: "Administrator" },
  { nameHi: "दादरा और नागर हवेली", nameEn: "Dadra & Nagar Haveli", capital: "Silvassa", region: "West", color: "#00695C", icon: "location", admin: "Administrator" },
  { nameHi: "दमन और दीव", nameEn: "Daman & Diu", capital: "Daman", region: "West", color: "#4527A0", icon: "location", admin: "Administrator" },
  { nameHi: "दिल्ली", nameEn: "Delhi", capital: "New Delhi", region: "North", color: "#E91E63", icon: "location", cm: "Arvind Kejriwal" },
  { nameHi: "जम्मू और कश्मीर", nameEn: "Jammu & Kashmir", capital: "Srinagar", region: "North", color: "#2E7D32", icon: "location", cm: "Omar Abdullah" },
  { nameHi: "लद्दाख", nameEn: "Ladakh", capital: "Leh", region: "North", color: "#795548", icon: "location", admin: "Lieutenant Governor" },
  { nameHi: "लक्षद्वीप", nameEn: "Lakshadweep", capital: "Kavaratti", region: "Islands", color: "#0097A7", icon: "location", admin: "Administrator" },
  { nameHi: "पुडुचेरी", nameEn: "Puducherry", capital: "Puducherry", region: "South", color: "#FF6F00", icon: "location", cm: "N. Rangasamy" },
];

const REGIONS = [
  { key: "All", labelHi: "सभी", labelEn: "All", color: "#000080" },
  { key: "North", labelHi: "उत्तर", labelEn: "North", color: "#E91E63" },
  { key: "South", labelHi: "दक्षिण", labelEn: "South", color: "#4CAF50" },
  { key: "East", labelHi: "पूर्व", labelEn: "East", color: "#FF9800" },
  { key: "West", labelHi: "पश्चिम", labelEn: "West", color: "#9C27B0" },
  { key: "Central", labelHi: "मध्य", labelEn: "Central", color: "#3F51B5" },
  { key: "Northeast", labelHi: "पूर्वोत्तर", labelEn: "Northeast", color: "#00BCD4" },
];

const STATE_SCHEMES_DB = {
  "Andhra Pradesh": [
    { nameHi: "जगनन्ना विद्या दीवेना", nameEn: "Jagananna Vidya Deevena", benefit: "Full fee reimbursement", category: "Education", link: "https://jnanabhumi.ap.gov.in" },
    { nameHi: "जगनन्ना गर्भ दीवेना", nameEn: "Jagananna Garbha Deevena", benefit: "₹20,000 to pregnant women", category: "Health", link: "https://jnanabhumi.ap.gov.in" },
    { nameHi: "आंध्र प्रदेश रायतु भरोसा", nameEn: "AP Rythu Bharosa", benefit: "₹13,500/year to farmers", category: "Agriculture", link: "https://jnanabhumi.ap.gov.in" },
    { nameHi: "चेयुता - एम्मा विद्या", nameEn: "Cheyutha - Amma Vidya", benefit: "₹20,000/year for SC/ST/BC girls", category: "Women", link: "https://jnanabhumi.ap.gov.in" },
  ],
  "Arunachal Pradesh": [
    { nameHi: "मुख्यमंत्री शिक्षा छात्रवृत्ति", nameEn: "CM Education Scholarship", benefit: "₹20,000/year", category: "Education", link: "https://arunachal.gov.in" },
    { nameHi: "प्रधानमंत्री आवास योजना", nameEn: "PM Awas Yojana", benefit: "Housing for all", category: "Housing", link: "https://arunachal.gov.in" },
  ],
  "Assam": [
    { nameHi: "ओरोनोड़ोय योजना", nameEn: "Orunodoi Scheme", benefit: "₹1,000/month to 23 lakh families", category: "Women", link: "https://assam.gov.in" },
    { nameHi: "असम राज्य रोजगार योजना", nameEn: "Assam Employment Scheme", benefit: "2 lakh jobs", category: "Employment", link: "https://assam.gov.in" },
    { nameHi: "मुख्यमंत्री किसान सम्मान निधि", nameEn: "CM Kisan Samman", benefit: "₹5,000/year to farmers", category: "Agriculture", link: "https://assam.gov.in" },
  ],
  "Bihar": [
    { nameHi: "मुख्यमंत्री निश्चय स्वयं सहायता भत्ता योजना", nameEn: "CM Nischay Self Help Allowance", benefit: "₹1,000/month for graduates", category: "Employment", link: "https://state.bihar.gov.in" },
    { nameHi: "बिहार किसान समृद्धि योजना", nameEn: "Bihar Kisan Samriddhi", benefit: "₹6,000/year to farmers", category: "Agriculture", link: "https://state.bihar.gov.in" },
    { nameHi: "मुख्यमंत्री बालिका प्रोत्साहन योजना", nameEn: "CM Girl Child Incentive", benefit: "₹5,000 on passing 10th", category: "Women", link: "https://state.bihar.gov.in" },
    { nameHi: "बिहार राज्य आवास योजना", nameEn: "Bihar Housing Scheme", benefit: "₹1.2 lakh for BPL families", category: "Housing", link: "https://state.bihar.gov.in" },
    { nameHi: "जल-जीवन-हरियाली योजना", nameEn: "Jal-Jeevan-Hariyali", benefit: "Water conservation", category: "Environment", link: "https://state.bihar.gov.in" },
  ],
  "Chhattisgarh": [
    { nameHi: "राजीव गांधी किसान न्याय योजना", nameEn: "RG Kisan Nyay", benefit: "₹10,000 to farmers", category: "Agriculture", link: "https://cgstate.gov.in" },
    { nameHi: "गोधन न्याय योजना", nameEn: "Godhan Nyay", benefit: "₹2/kg cow dung procurement", category: "Agriculture", link: "https://cgstate.gov.in" },
    { nameHi: "मुख्यमंत्री स्वास्थ्य बीमा योजना", nameEn: "CM Health Insurance", benefit: "₹5 lakh health cover", category: "Health", link: "https://cgstate.gov.in" },
  ],
  "Delhi": [
    { nameHi: "मुफ्त बिजली योजना", nameEn: "Free Electricity Scheme", benefit: "200 units free monthly", category: "Utilities", link: "https://delhi.gov.in" },
    { nameHi: "मुफ्त पानी योजना", nameEn: "Free Water Scheme", benefit: "20KL free water monthly", category: "Utilities", link: "https://delhi.gov.in" },
    { nameHi: "दिल्ली विद्यालय छात्रवृत्ति", nameEn: "Delhi School Scholarship", benefit: "₹5,000-₹25,000", category: "Education", link: "https://delhi.gov.in" },
    { nameHi: "दिल्ली मुख्यमंत्री तीर्थ यात्रा योजना", nameEn: "CM Teerth Yatra", benefit: "Free pilgrimage for seniors", category: "Social", link: "https://delhi.gov.in" },
  ],
  "Goa": [
    { nameHi: "गोवा गृह निर्माण योजना", nameEn: "Goa Housing Scheme", benefit: "Subsidized housing", category: "Housing", link: "https://goa.gov.in" },
    { nameHi: "गोवा छात्रवृत्ति योजना", nameEn: "Goa Scholarship", benefit: "Full tuition fees", category: "Education", link: "https://goa.gov.in" },
  ],
  "Gujarat": [
    { nameHi: "गुजरात सौर ऊर्जा नीति", nameEn: "Gujarat Solar Energy Policy", benefit: "40% subsidy on solar", category: "Energy", link: "https://gujarat.gov.in" },
    { nameHi: "गुजरात विद्या लक्ष्मी बॉन्ड", nameEn: "Gujarat Vidya Laxmi Bond", benefit: "Education loan at 4%", category: "Education", link: "https://gujarat.gov.in" },
    { nameHi: "मुख्यमंत्री युवा स्वावलंबन योजना", nameEn: "CM Youth Self-Reliance", benefit: "₹8 lakh loan at 2%", category: "Employment", link: "https://gujarat.gov.in" },
    { nameHi: "गुजरात किसान सौर ऊर्जा योजना", nameEn: "Gujarat Kisan Solar", benefit: "Solar pump subsidy 60%", category: "Agriculture", link: "https://gujarat.gov.in" },
  ],
  "Haryana": [
    { nameHi: "मुख्यमंत्री विवाह शगुन योजना", nameEn: "CM Vivah Shagun", benefit: "₹51,000 for BPL brides", category: "Social", link: "https://haryana.gov.in" },
    { nameHi: "हरियाणा कृषि विकास योजना", nameEn: "Haryana Agriculture Dev", benefit: "₹10,000 to farmers", category: "Agriculture", link: "https://haryana.gov.in" },
    { nameHi: "बेटी बचाओ बेटी पढ़ाओ", nameEn: "Beti Bachao Beti Padhao", benefit: "₹21,000 on birth of girl", category: "Women", link: "https://haryana.gov.in" },
  ],
  "Himachal Pradesh": [
    { nameHi: "हिमाचल गृह निर्माण योजना", nameEn: "HP Housing Scheme", benefit: "Subsidized loans", category: "Housing", link: "https://himachal.gov.in" },
    { nameHi: "मुख्यमंत्री स्वास्थ्य सेवा योजना", nameEn: "CM Health Service", benefit: "Free treatment up to ₹5 lakh", category: "Health", link: "https://himachal.gov.in" },
  ],
  "Jharkhand": [
    { nameHi: "मुख्यमंत्री पेंशन योजना", nameEn: "CM Pension Scheme", benefit: "₹1,000/month to elderly", category: "Pension", link: "https://jharkhand.gov.in" },
    { nameHi: "झारखंड किसान कर्ज माफी योजना", nameEn: "Jharkhand Loan Waiver", benefit: "Crop loan waiver", category: "Agriculture", link: "https://jharkhand.gov.in" },
    { nameHi: "बिरसा मुंडा स्मृति विद्या निधि", nameEn: "Birsa Munda Scholarship", benefit: "₹10,000/year for tribal students", category: "Education", link: "https://jharkhand.gov.in" },
  ],
  "Karnataka": [
    { nameHi: "अन्न भाग्य योजना", nameEn: "Anna Bhagya Scheme", benefit: "10kg rice free/month", category: "Food", link: "https://karnataka.gov.in" },
    { nameHi: "कर्नाटक भव्य योजना", nameEn: "Karnataka Bhavya", benefit: "₹5,000 grant to youth", category: "Employment", link: "https://karnataka.gov.in" },
    { nameHi: "गृह लक्ष्मी योजना", nameEn: "Gruha Lakshmi", benefit: "₹2,000/month to women heads", category: "Women", link: "https://karnataka.gov.in" },
    { nameHi: "युव निधि योजना", nameEn: "Yuva Nidhi", benefit: "₹3,000/month for graduates", category: "Employment", link: "https://karnataka.gov.in" },
  ],
  "Kerala": [
    { nameHi: "केरल सामाजिक सुरक्षा पेंशन", nameEn: "Kerala Social Security", benefit: "₹1,500/month pension", category: "Pension", link: "https://kerala.gov.in" },
    { nameHi: "हरित केरल मिशन", nameEn: "Haritha Keralam", benefit: "Waste management & farming", category: "Environment", link: "https://kerala.gov.in" },
    { nameHi: "कर्मभूमि योजना", nameEn: "Karmabhoomi", benefit: "Employment for returnee workers", category: "Employment", link: "https://kerala.gov.in" },
  ],
  "Madhya Pradesh": [
    { nameHi: "लाडली लक्ष्मी योजना", nameEn: "Ladli Laxmi", benefit: "₹1,18,000 in 5 installments", category: "Women", link: "https://mp.gov.in" },
    { nameHi: "मुख्यमंत्री किसान कल्याण योजना", nameEn: "CM Farmer Welfare", benefit: "₹4,000/year to farmers", category: "Agriculture", link: "https://mp.gov.in" },
    { nameHi: "संबल योजना", nameEn: "Sambal Scheme", benefit: "₹4,000/year to laborers", category: "Employment", link: "https://mp.gov.in" },
    { nameHi: "मुख्यमंत्री जन सेवा मित्र योजना", nameEn: "CM Jan Seva Mitra", benefit: "Self-employment assistance", category: "Employment", link: "https://mp.gov.in" },
  ],
  "Maharashtra": [
    { nameHi: "महाराष्ट्र किसान योजना", nameEn: "Maharashtra Farmer Scheme", benefit: "₹10,000 subsidy", category: "Agriculture", link: "https://maharashtra.gov.in" },
    { nameHi: "महाराष्ट्र छात्रवृत्ति योजना", nameEn: "Maharashtra Scholarship", benefit: "Full tuition waiver", category: "Education", link: "https://maharashtra.gov.in" },
    { nameHi: "आयुष्मान भारत महाराष्ट्र", nameEn: "Ayushman Bharat MH", benefit: "₹5 lakh health cover", category: "Health", link: "https://maharashtra.gov.in" },
    { nameHi: "नमो शेतकरी महासंप योजना", nameEn: "Namo Shetkari", benefit: "₹6,000/year to farmers", category: "Agriculture", link: "https://maharashtra.gov.in" },
  ],
  "Manipur": [
    { nameHi: "मणिपुर राज्य स्वास्थ्य योजना", nameEn: "Manipur Health Scheme", benefit: "Free treatment", category: "Health", link: "https://manipur.gov.in" },
    { nameHi: "मणिपुर किसान सम्मान योजना", nameEn: "Manipur Kisan Samman", benefit: "₹6,000/year", category: "Agriculture", link: "https://manipur.gov.in" },
  ],
  "Meghalaya": [
    { nameHi: "मेघालय छात्रवृत्ति योजना", nameEn: "Meghalaya Scholarship", benefit: "Full tuition fees", category: "Education", link: "https://meghalaya.gov.in" },
    { nameHi: "प्रधानमंत्री आवास योजना", nameEn: "PM Awas Yojana", benefit: "Housing for all", category: "Housing", link: "https://meghalaya.gov.in" },
  ],
  "Mizoram": [
    { nameHi: "मिज़ोरम छात्रवृत्ति", nameEn: "Mizoram Scholarship", benefit: "₹15,000/year", category: "Education", link: "https://mizoram.gov.in" },
    { nameHi: "प्रधानमंत्री आवास योजना", nameEn: "PM Awas Yojana", benefit: "Housing for all", category: "Housing", link: "https://mizoram.gov.in" },
  ],
  "Nagaland": [
    { nameHi: "नागालैंड रोजगार योजना", nameEn: "Nagaland Employment", benefit: "Job placement assistance", category: "Employment", link: "https://nagaland.gov.in" },
    { nameHi: "प्रधानमंत्री आवास योजना", nameEn: "PM Awas Yojana", benefit: "Housing for all", category: "Housing", link: "https://nagaland.gov.in" },
  ],
  "Odisha": [
    { nameHi: "कालिया योजना", nameEn: "KALIA Scheme", benefit: "₹10,000 to farmers", category: "Agriculture", link: "https://odisha.gov.in" },
    { nameHi: "मुख्यमंत्री छात्रवृत्ति योजना", nameEn: "CM Scholarship", benefit: "Full tuition fees", category: "Education", link: "https://odisha.gov.in" },
    { nameHi: "बीजू स्वास्थ्य कल्याण योजना", nameEn: "Biju Health Welfare", benefit: "₹5 lakh health cover", category: "Health", link: "https://odisha.gov.in" },
  ],
  "Punjab": [
    { nameHi: "बेटी बचाओ बेटी पढ़ाओ पंजाब", nameEn: "Beti Bachao Punjab", benefit: "₹21,000 on birth of girl", category: "Women", link: "https://punjab.gov.in" },
    { nameHi: "मुख्यमंत्री किसान भूमि सुरक्षा योजना", nameEn: "CM Land Security", benefit: "Land records digitization", category: "Agriculture", link: "https://punjab.gov.in" },
    { nameHi: "स्मार्ट राशन कार्ड योजना", nameEn: "Smart Ration Card", benefit: "Subsidized food grains", category: "Food", link: "https://punjab.gov.in" },
  ],
  "Rajasthan": [
    { nameHi: "राजस्थान बेरोजगारी भत्ता", nameEn: "Rajasthan Unemployment Allowance", benefit: "₹3,000/month for graduates", category: "Employment", link: "https://rajasthan.gov.in" },
    { nameHi: "मुख्यमंत्री शिक्षा योजना", nameEn: "CM Education Scheme", benefit: "₹25,000 grant", category: "Education", link: "https://rajasthan.gov.in" },
    { nameHi: "चिरंजीवी स्वास्थ्य बीमा योजना", nameEn: "Chiranjeevi Health Insurance", benefit: "₹25 lakh health cover", category: "Health", link: "https://rajasthan.gov.in" },
    { nameHi: "इंदिरा गांधी शहरी रोजगार गारंटी", nameEn: "IG Urban Employment", benefit: "100 days employment", category: "Employment", link: "https://rajasthan.gov.in" },
  ],
  "Sikkim": [
    { nameHi: "सिक्किम छात्रवृत्ति योजना", nameEn: "Sikkim Scholarship", benefit: "Full tuition fees", category: "Education", link: "https://sikkim.gov.in" },
    { nameHi: "सिक्किम किसान सम्मान", nameEn: "Sikkim Kisan Samman", benefit: "₹10,000/year", category: "Agriculture", link: "https://sikkim.gov.in" },
  ],
  "Tamil Nadu": [
    { nameHi: "अम्मा चावल योजना", nameEn: "Amma Rice Scheme", benefit: "₹1/kg rice", category: "Food", link: "https://tn.gov.in" },
    { nameHi: "तमिल नाडु छात्रवृत्ति", nameEn: "TN Scholarship", benefit: "₹20,000/year", category: "Education", link: "https://tn.gov.in" },
    { nameHi: "कलैग्नर कल्याण योजना", nameEn: "Kalaignar Welfare", benefit: "₹1,000/month to poor families", category: "Social", link: "https://tn.gov.in" },
    { nameHi: "मुख्यमंत्री विवाह मुक्त कल्याण", nameEn: "CM Marriage Welfare", benefit: "₹50,000 for inter-caste marriage", category: "Social", link: "https://tn.gov.in" },
  ],
  "Telangana": [
    { nameHi: "रायथु बंधु योजना", nameEn: "Rythu Bandhu", benefit: "₹10,000/year to farmers", category: "Agriculture", link: "https://telangana.gov.in" },
    { nameHi: "कल्याण लक्ष्मी योजना", nameEn: "Kalyana Lakshmi", benefit: "₹1,01,116 for SC/ST/BC brides", category: "Women", link: "https://telangana.gov.in" },
    { nameHi: "तेलंगाना छात्रवृत्ति", nameEn: "Telangana Scholarship", benefit: "Full tuition fees", category: "Education", link: "https://telangana.gov.in" },
  ],
  "Tripura": [
    { nameHi: "त्रिपुरा छात्रवृत्ति", nameEn: "Tripura Scholarship", benefit: "₹10,000/year", category: "Education", link: "https://tripura.gov.in" },
    { nameHi: "प्रधानमंत्री आवास योजना", nameEn: "PM Awas Yojana", benefit: "Housing for all", category: "Housing", link: "https://tripura.gov.in" },
  ],
  "Uttar Pradesh": [
    { nameHi: "कन्या सुमंगला योजना", nameEn: "Kanya Sumangala Yojana", benefit: "₹15,000 in 5 installments", category: "Women", link: "https://up.gov.in" },
    { nameHi: "उज्ज्वला योजना", nameEn: "Ujjwala Yojana", benefit: "Free LPG connection", category: "Utilities", link: "https://up.gov.in" },
    { nameHi: "उत्तर प्रदेश मुख्यमंत्री कृशि सम्मान निधि", nameEn: "UP Kisan Samman", benefit: "₹6,000/year to farmers", category: "Agriculture", link: "https://up.gov.in" },
    { nameHi: "यूपी रोजगार मेला", nameEn: "UP Employment Fair", benefit: "Job placement drives", category: "Employment", link: "https://up.gov.in" },
  ],
  "Uttarakhand": [
    { nameHi: "उत्तराखंड कृशि सम्मान योजना", nameEn: "UK Agriculture Samman", benefit: "₹6,000/year to farmers", category: "Agriculture", link: "https://uk.gov.in" },
    { nameHi: "मुख्यमंत्री स्वास्थ्य सेवा योजना", nameEn: "CM Health Service", benefit: "Free treatment up to ₹5 lakh", category: "Health", link: "https://uk.gov.in" },
  ],
  "West Bengal": [
    { nameHi: "लक्ष्मीभंडार योजना", nameEn: "Lakshmi Bhandar", benefit: "₹1,000/month to women heads", category: "Women", link: "https://wb.gov.in" },
    { nameHi: "किसान बंधु योजना", nameEn: "Kisan Bandhu", benefit: "₹5,000/year to farmers", category: "Agriculture", link: "https://wb.gov.in" },
    { nameHi: "दुर्गा पूजा सामग्री वितरण", nameEn: "Durga Puja Distribution", benefit: "Festival benefits", category: "Social", link: "https://wb.gov.in" },
    { nameHi: "ছাত্রবृত্তि যোজনা", nameEn: "Student Scholarship", benefit: "₹5,000-₹30,000", category: "Education", link: "https://wb.gov.in" },
  ],
};

const CATEGORY_ICONS = {
  Agriculture: "leaf",
  Education: "school",
  Health: "medical",
  Employment: "briefcase",
  Women: "woman",
  Housing: "home",
  Social: "people",
  Utilities: "flash",
  Food: "restaurant",
  Energy: "sunny",
  Environment: "earth",
  Pension: "cash",
};

const CATEGORY_COLORS = {
  Agriculture: "#4CAF50",
  Education: "#2196F3",
  Health: "#F44336",
  Employment: "#FF9800",
  Women: "#E91E63",
  Housing: "#795548",
  Social: "#9C27B0",
  Utilities: "#00BCD4",
  Food: "#FF5722",
  Energy: "#FFC107",
  Environment: "#8BC34A",
  Pension: "#607D8B",
};

export default function StateDashboardScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const { lang } = useContext(LanguageContext);
  const { token } = useContext(AuthContext);

  const [selectedState, setSelectedState] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [apiSchemes, setApiSchemes] = useState([]);
  const [loadingApi, setLoadingApi] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showUTs, setShowUTs] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState(null);

  const allEntities = [...ALL_STATES, ...UNION_TERRITORIES];

  const filteredByRegion = selectedRegion === "All"
    ? allEntities
    : allEntities.filter((s) => s.region === selectedRegion);

  const filteredStates = filteredByRegion.filter((s) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      s.nameEn.toLowerCase().includes(query) ||
      s.nameHi.includes(searchQuery) ||
      s.capital.toLowerCase().includes(query)
    );
  });

  const statesList = filteredStates.filter((s) => !UNION_TERRITORIES.some((ut) => ut.nameEn === s.nameEn));
  const utsList = filteredStates.filter((s) => UNION_TERRITORIES.some((ut) => ut.nameEn === s.nameEn));

  const selectedStateData = allEntities.find((s) => s.nameEn === selectedState);

  const schemesForState = selectedState
    ? (STATE_SCHEMES_DB[selectedState] || []).filter((s) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
          s.nameEn.toLowerCase().includes(query) ||
          s.nameHi.includes(searchQuery) ||
          s.benefit.toLowerCase().includes(query) ||
          s.category.toLowerCase().includes(query)
        );
      })
    : [];

  const groupedByCategory = {};
  schemesForState.forEach((scheme) => {
    if (!groupedByCategory[scheme.category]) {
      groupedByCategory[scheme.category] = [];
    }
    groupedByCategory[scheme.category].push(scheme);
  });

  const fetchApiSchemes = useCallback(async () => {
    if (!selectedState) return;
    setLoadingApi(true);
    try {
      const data = await getSchemes({ state: selectedState }, token);
      setApiSchemes(Array.isArray(data) ? data : data?.schemes || []);
    } catch (e) {
      setApiSchemes([]);
    } finally {
      setLoadingApi(false);
    }
  }, [selectedState, token]);

  useFocusEffect(
    useCallback(() => {
      fetchApiSchemes();
    }, [fetchApiSchemes])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchApiSchemes();
    setRefreshing(false);
  }, [fetchApiSchemes]);

  const handleStateSelect = (stateName) => {
    setSelectedState(stateName);
    setSearchQuery("");
    setExpandedCategory(null);
  };

  const openLink = async (url) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch (e) {}
  };

  const getStats = () => {
    const totalSchemes = schemesForState.length;
    const categories = Object.keys(groupedByCategory).length;
    const totalApi = apiSchemes.length;
    return { totalSchemes, categories, totalApi };
  };

  const stats = getStats();

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.navyBlue} />

      <View style={styles.tricolorStrip}>
        <View style={[styles.stripPart, { backgroundColor: colors.saffron }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.white }]} />
        <View style={[styles.stripPart, { backgroundColor: colors.green }]} />
      </View>

      <LinearGradient colors={[colors.headerGradientStart, colors.headerGradientEnd]} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            {lang === "hi" ? "राज्य डैशबोर्ड" : "State Dashboard"}
          </Text>
          <Text style={styles.headerSubtitle}>
            {lang === "hi" ? `${ALL_STATES.length} राज्य + ${UNION_TERRITORIES.length} केंद्र शासित प्रदेश` : `${ALL_STATES.length} States + ${UNION_TERRITORIES.length} UTs`}
          </Text>
        </View>
        <View style={styles.headerStats}>
          <View style={styles.headerStatItem}>
            <Text style={styles.headerStatNum}>{ALL_STATES.length + UNION_TERRITORIES.length}</Text>
            <Text style={styles.headerStatLabel}>{lang === "hi" ? "कुल" : "Total"}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.navyBlue]} />}
      >
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder={lang === "hi" ? "राज्य खोजें..." : "Search states..."}
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== "" && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.regionScroll}
        >
          {REGIONS.map((region) => (
            <TouchableOpacity
              key={region.key}
              style={[
                styles.regionChip,
                {
                  backgroundColor: selectedRegion === region.key ? region.color : colors.card,
                  borderColor: selectedRegion === region.key ? region.color : colors.border,
                },
              ]}
              activeOpacity={0.7}
              onPress={() => setSelectedRegion(region.key)}
            >
              <Text
                style={[
                  styles.regionChipText,
                  { color: selectedRegion === region.key ? "#FFF" : colors.text },
                ]}
              >
                {lang === "hi" ? region.labelHi : region.labelEn}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, { backgroundColor: !showUTs ? colors.navyBlue : colors.card, borderColor: !showUTs ? colors.navyBlue : colors.border }]}
            onPress={() => setShowUTs(false)}
            activeOpacity={0.7}
          >
            <Ionicons name="location" size={14} color={!showUTs ? "#FFF" : colors.text} />
            <Text style={[styles.toggleText, { color: !showUTs ? "#FFF" : colors.text }]}>
              {lang === "hi" ? "राज्य" : "States"} ({statesList.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, { backgroundColor: showUTs ? colors.navyBlue : colors.card, borderColor: showUTs ? colors.navyBlue : colors.border }]}
            onPress={() => setShowUTs(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="flag" size={14} color={showUTs ? "#FFF" : colors.text} />
            <Text style={[styles.toggleText, { color: showUTs ? "#FFF" : colors.text }]}>
              {lang === "hi" ? "केंद्र शासित" : "UTs"} ({utsList.length})
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statesGrid}>
          {(showUTs ? utsList : statesList).map((state) => {
            const isSelected = selectedState === state.nameEn;
            return (
              <TouchableOpacity
                key={state.nameEn}
                style={[
                  styles.stateCard,
                  {
                    backgroundColor: isSelected ? state.color : colors.card,
                    borderColor: isSelected ? state.color : colors.border,
                  },
                ]}
                activeOpacity={0.7}
                onPress={() => handleStateSelect(state.nameEn)}
              >
                <View style={[styles.stateCardIcon, { backgroundColor: isSelected ? "rgba(255,255,255,0.2)" : state.color + "15" }]}>
                  <Ionicons name={state.icon || "location"} size={18} color={isSelected ? "#FFF" : state.color} />
                </View>
                <Text style={[styles.stateCardName, { color: isSelected ? "#FFF" : colors.text }]} numberOfLines={1}>
                  {lang === "hi" ? state.nameHi : state.nameEn}
                </Text>
                <Text style={[styles.stateCardCapital, { color: isSelected ? "rgba(255,255,255,0.7)" : colors.textMuted }]} numberOfLines={1}>
                  {state.capital}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {(showUTs ? utsList : statesList).length === 0 && (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={40} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
              {lang === "hi" ? "कोई राज्य नहीं मिला" : "No states found"}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              {lang === "hi" ? "अलग फ़िल्टर आज़माएं" : "Try a different filter"}
            </Text>
          </View>
        )}

        {selectedState && selectedStateData && (
          <>
            <LinearGradient
              colors={[selectedStateData.color + "25", selectedStateData.color + "08"]}
              style={styles.stateDetailHeader}
            >
              <View style={[styles.stateDetailIcon, { backgroundColor: selectedStateData.color }]}>
                <Ionicons name={selectedStateData.icon || "location"} size={28} color="#FFF" />
              </View>
              <View style={styles.stateDetailInfo}>
                <Text style={[styles.stateDetailName, { color: colors.text }]}>
                  {lang === "hi" ? selectedStateData.nameHi : selectedStateData.nameEn}
                </Text>
                <Text style={[styles.stateDetailCapital, { color: colors.textSecondary }]}>
                  {lang === "hi" ? "राजधानी" : "Capital"}: {selectedStateData.capital}
                </Text>
                {selectedStateData.cm && (
                  <Text style={[styles.stateDetailCM, { color: colors.textSecondary }]}>
                    {lang === "hi" ? "मुख्यमंत्री" : "CM"}: {selectedStateData.cm}
                  </Text>
                )}
                {selectedStateData.admin && (
                  <Text style={[styles.stateDetailCM, { color: colors.textSecondary }]}>
                    {lang === "hi" ? "प्रशासक" : "Admin"}: {selectedStateData.admin}
                  </Text>
                )}
              </View>
              <View style={[styles.regionBadge, { backgroundColor: selectedStateData.color + "20" }]}>
                <Text style={[styles.regionBadgeText, { color: selectedStateData.color }]}>
                  {selectedStateData.region}
                </Text>
              </View>
            </LinearGradient>

            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: colors.navyBlue + "12", borderColor: colors.navyBlue + "25" }]}>
                <Ionicons name="folder-open" size={20} color={colors.navyBlue} />
                <Text style={[styles.statValue, { color: colors.navyBlue }]}>{stats.totalSchemes}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{lang === "hi" ? "योजनाएं" : "Schemes"}</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.green + "12", borderColor: colors.green + "25" }]}>
                <Ionicons name="pricetags" size={20} color={colors.green} />
                <Text style={[styles.statValue, { color: colors.green }]}>{stats.categories}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{lang === "hi" ? "श्रेणियां" : "Categories"}</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.saffron + "12", borderColor: colors.saffron + "25" }]}>
                <Ionicons name="globe" size={20} color={colors.saffron} />
                <Text style={[styles.statValue, { color: colors.saffron }]}>{stats.totalApi}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{lang === "hi" ? "ऑनलाइन" : "Online"}</Text>
              </View>
            </View>

            <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="search" size={18} color={colors.textMuted} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder={lang === "hi" ? "योजनाएं खोजें..." : "Search schemes..."}
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery !== "" && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {Object.entries(groupedByCategory).map(([category, schemes]) => {
              const isExpanded = expandedCategory === category;
              const catIcon = CATEGORY_ICONS[category] || "folder";
              const catColor = CATEGORY_COLORS[category] || colors.navyBlue;
              return (
                <View key={category} style={[styles.categorySection, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <TouchableOpacity
                    style={styles.categoryHeader}
                    onPress={() => setExpandedCategory(isExpanded ? null : category)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.categoryIconWrap, { backgroundColor: catColor + "15" }]}>
                      <Ionicons name={catIcon} size={18} color={catColor} />
                    </View>
                    <View style={styles.categoryInfo}>
                      <Text style={[styles.categoryName, { color: colors.text }]}>{category}</Text>
                      <Text style={[styles.categoryCount, { color: colors.textMuted }]}>{schemes.length} {lang === "hi" ? "योजनाएं" : "schemes"}</Text>
                    </View>
                    <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={18} color={colors.textMuted} />
                  </TouchableOpacity>
                  {isExpanded && (
                    <View style={[styles.categoryItems, { borderTopColor: colors.border }]}>
                      {schemes.map((scheme, idx) => (
                        <TouchableOpacity
                          key={idx}
                          style={[styles.schemeCard, { borderBottomColor: colors.border }]}
                          activeOpacity={0.7}
                          onPress={() => scheme.link && openLink(scheme.link)}
                        >
                          <View style={[styles.schemeIconWrap, { backgroundColor: catColor + "12" }]}>
                            <Ionicons name="document-text" size={18} color={catColor} />
                          </View>
                          <View style={styles.schemeInfo}>
                            <Text style={[styles.schemeName, { color: colors.text }]} numberOfLines={2}>
                              {lang === "hi" ? scheme.nameHi : scheme.nameEn}
                            </Text>
                            <View style={styles.benefitRow}>
                              <Ionicons name="gift-outline" size={12} color={colors.green} />
                              <Text style={[styles.schemeBenefit, { color: colors.green }]}>{scheme.benefit}</Text>
                            </View>
                          </View>
                          <Ionicons name="open-outline" size={14} color={colors.textMuted} />
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}

            {schemesForState.length === 0 && (
              <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="search-outline" size={40} color={colors.textMuted} />
                <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
                  {lang === "hi" ? "कोई योजना नहीं मिली" : "No schemes found"}
                </Text>
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                  {lang === "hi" ? "अलग शब्द से खोजें" : "Try a different search term"}
                </Text>
              </View>
            )}

            {loadingApi && (
              <View style={[styles.loadingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <ActivityIndicator size="small" color={colors.navyBlue} />
                <Text style={[styles.loadingText, { color: colors.textMuted }]}>
                  {lang === "hi" ? "ऑनलाइन योजनाएं लोड हो रही हैं..." : "Loading online schemes..."}
                </Text>
              </View>
            )}

            {!loadingApi && apiSchemes.length > 0 && (
              <View style={[styles.apiSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.apiSectionHeader}>
                  <Ionicons name="globe" size={18} color={colors.navyBlue} />
                  <Text style={[styles.apiSectionTitle, { color: colors.text }]}>
                    {lang === "hi" ? "ऑनलाइन उपलब्ध" : "Available Online"}
                  </Text>
                  <View style={[styles.apiBadge, { backgroundColor: colors.navyBlue + "15" }]}>
                    <Text style={[styles.apiBadgeText, { color: colors.navyBlue }]}>{apiSchemes.length}</Text>
                  </View>
                </View>
                {apiSchemes.slice(0, 5).map((scheme, idx) => (
                  <TouchableOpacity
                    key={scheme.id || idx}
                    style={[styles.apiSchemeCard, { borderBottomColor: colors.border }]}
                    activeOpacity={0.7}
                    onPress={() => navigation.navigate("SchemeDetail", { scheme })}
                  >
                    <View style={[styles.apiSchemeDot, { backgroundColor: colors.green }]} />
                    <View style={styles.apiSchemeInfo}>
                      <Text style={[styles.apiSchemeName, { color: colors.text }]} numberOfLines={1}>
                        {scheme.title || scheme.name_en || scheme.name}
                      </Text>
                      <Text style={[styles.apiSchemeCategory, { color: colors.textMuted }]} numberOfLines={1}>
                        {scheme.category || scheme.scheme_level || "Government Scheme"}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                  </TouchableOpacity>
                ))}
                {apiSchemes.length > 5 && (
                  <TouchableOpacity
                    style={[styles.viewMoreBtn, { backgroundColor: colors.navyBlue + "10" }]}
                    onPress={() => navigation.navigate("SchemeList", { state: selectedState })}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.viewMoreText, { color: colors.navyBlue }]}>
                      {lang === "hi" ? `${apiSchemes.length - 5} और देखें` : `View ${apiSchemes.length - 5} more`}
                    </Text>
                    <Ionicons name="chevron-forward" size={14} color={colors.navyBlue} />
                  </TouchableOpacity>
                )}
              </View>
            )}

            <TouchableOpacity
              style={[styles.viewAllBtn, { backgroundColor: selectedStateData.color }]}
              activeOpacity={0.8}
              onPress={() => navigation.navigate("SchemeList", { state: selectedState })}
            >
              <Ionicons name="list" size={18} color="#FFF" />
              <Text style={styles.viewAllBtnText}>
                {lang === "hi" ? "सभी योजनाएं देखें" : "View All Schemes"}
              </Text>
            </TouchableOpacity>

            <View style={[styles.quickLinks, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.quickLinksTitle, { color: colors.text }]}>
                {lang === "hi" ? "त्वरित लिंक" : "Quick Links"}
              </Text>
              <View style={styles.quickLinksRow}>
                <TouchableOpacity
                  style={[styles.quickLinkItem, { backgroundColor: colors.saffron + "10" }]}
                  onPress={() => navigation.navigate("Calendar")}
                  activeOpacity={0.7}
                >
                  <Ionicons name="calendar" size={18} color={colors.saffron} />
                  <Text style={[styles.quickLinkText, { color: colors.text }]}>{lang === "hi" ? "कैलेंडर" : "Calendar"}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.quickLinkItem, { backgroundColor: colors.green + "10" }]}
                  onPress={() => navigation.navigate("ExamPreparation")}
                  activeOpacity={0.7}
                >
                  <Ionicons name="school" size={18} color={colors.green} />
                  <Text style={[styles.quickLinkText, { color: colors.text }]}>{lang === "hi" ? "परीक्षा" : "Exams"}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.quickLinkItem, { backgroundColor: colors.navyBlue + "10" }]}
                  onPress={() => navigation.navigate("CertificateGuide")}
                  activeOpacity={0.7}
                >
                  <Ionicons name="document-lock" size={18} color={colors.navyBlue} />
                  <Text style={[styles.quickLinkText, { color: colors.text }]}>{lang === "hi" ? "प्रमाणपत्र" : "Certificates"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        )}

        {!selectedState && (
          <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="map-outline" size={60} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
              {lang === "hi" ? "राज्य चुनें" : "Select a State"}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              {lang === "hi" ? "ऊपर दिए गए विकल्पों में से एक राज्य चुनें" : "Choose a state from the options above"}
            </Text>
          </View>
        )}

        <View style={[styles.footerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="shield-checkmark" size={16} color={colors.green} />
          <Text style={[styles.footerText, { color: colors.textMuted }]}>
            {lang === "hi" ? "भारत सरकार की योजनाएं - विश्वसनीय स्रोत" : "Government of India Schemes - Trusted Source"}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tricolorStrip: { flexDirection: "row", height: 24 },
  stripPart: { flex: 1 },
  header: { paddingTop: 0, paddingBottom: 16, paddingHorizontal: 16, flexDirection: "row", alignItems: "flex-start" },
  backButton: {
    width: 40, height: 40, borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
    marginTop: 8,
  },
  headerContent: { flex: 1, gap: 4, paddingHorizontal: 12, marginTop: 4 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: "#FFFFFF" },
  headerSubtitle: { fontSize: 11, color: "rgba(255,255,255,0.7)" },
  headerStats: { marginTop: 8 },
  headerStatItem: { alignItems: "center" },
  headerStatNum: { fontSize: 18, fontWeight: "bold", color: "#FFF" },
  headerStatLabel: { fontSize: 10, color: "rgba(255,255,255,0.7)" },

  scrollContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 },

  searchBar: {
    flexDirection: "row", alignItems: "center", borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, gap: 10, marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14 },

  regionScroll: { gap: 8, paddingBottom: 12 },
  regionChip: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, borderWidth: 1,
  },
  regionChipText: { fontSize: 12, fontWeight: "600" },

  toggleRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  toggleBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 6, paddingVertical: 10, borderRadius: 10, borderWidth: 1,
  },
  toggleText: { fontSize: 12, fontWeight: "600" },

  statesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16, justifyContent: "center" },
  stateCard: {
    width: (width - 52) / 3, paddingVertical: 14, borderRadius: 12,
    borderWidth: 1, alignItems: "center", gap: 6,
  },
  stateCardIcon: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
  stateCardName: { fontSize: 11, fontWeight: "700", textAlign: "center", maxWidth: "100%" },
  stateCardCapital: { fontSize: 9, textAlign: "center" },

  stateDetailHeader: {
    flexDirection: "row", alignItems: "center", borderRadius: 16,
    padding: 16, marginTop: 8, marginBottom: 12, borderWidth: 1, borderColor: "transparent",
  },
  stateDetailIcon: {
    width: 52, height: 52, borderRadius: 16,
    alignItems: "center", justifyContent: "center",
  },
  stateDetailInfo: { flex: 1, marginLeft: 12, gap: 2 },
  stateDetailName: { fontSize: 18, fontWeight: "800" },
  stateDetailCapital: { fontSize: 12 },
  stateDetailCM: { fontSize: 11 },
  regionBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  regionBadgeText: { fontSize: 10, fontWeight: "700" },

  statsRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  statCard: {
    flex: 1, alignItems: "center", paddingVertical: 14,
    borderRadius: 14, borderWidth: 1, gap: 4,
  },
  statValue: { fontSize: 20, fontWeight: "800" },
  statLabel: { fontSize: 11, fontWeight: "600" },

  categorySection: {
    borderRadius: 14, borderWidth: 1, marginBottom: 10, overflow: "hidden",
  },
  categoryHeader: {
    flexDirection: "row", alignItems: "center", padding: 14, gap: 12,
  },
  categoryIconWrap: {
    width: 38, height: 38, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
  categoryInfo: { flex: 1 },
  categoryName: { fontSize: 14, fontWeight: "700" },
  categoryCount: { fontSize: 11 },
  categoryItems: { borderTopWidth: 1, paddingHorizontal: 14 },

  schemeCard: {
    flexDirection: "row", alignItems: "center", paddingVertical: 12,
    borderBottomWidth: 1, gap: 12,
  },
  schemeIconWrap: {
    width: 38, height: 38, borderRadius: 10,
    alignItems: "center", justifyContent: "center",
  },
  schemeInfo: { flex: 1 },
  schemeName: { fontSize: 13, fontWeight: "600", marginBottom: 3 },
  benefitRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  schemeBenefit: { fontSize: 11, fontWeight: "600" },

  loadingCard: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, padding: 16, borderRadius: 14, borderWidth: 1, marginBottom: 12,
  },
  loadingText: { fontSize: 12 },

  apiSection: { borderRadius: 14, borderWidth: 1, marginBottom: 12, overflow: "hidden" },
  apiSectionHeader: {
    flexDirection: "row", alignItems: "center", padding: 14, gap: 8,
  },
  apiSectionTitle: { flex: 1, fontSize: 14, fontWeight: "700" },
  apiBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  apiBadgeText: { fontSize: 11, fontWeight: "700" },
  apiSchemeCard: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 14,
    paddingVertical: 10, borderBottomWidth: 1, gap: 10,
  },
  apiSchemeDot: { width: 6, height: 6, borderRadius: 3 },
  apiSchemeInfo: { flex: 1 },
  apiSchemeName: { fontSize: 13, fontWeight: "600" },
  apiSchemeCategory: { fontSize: 11 },
  viewMoreBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 4, paddingVertical: 12,
  },
  viewMoreText: { fontSize: 12, fontWeight: "600" },

  viewAllBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 14, borderRadius: 14, marginBottom: 12,
  },
  viewAllBtnText: { fontSize: 14, fontWeight: "700", color: "#FFF" },

  quickLinks: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 12 },
  quickLinksTitle: { fontSize: 14, fontWeight: "700", marginBottom: 10 },
  quickLinksRow: { flexDirection: "row", gap: 10 },
  quickLinkItem: {
    flex: 1, alignItems: "center", paddingVertical: 12,
    borderRadius: 12, gap: 6,
  },
  quickLinkText: { fontSize: 11, fontWeight: "600" },

  emptyState: {
    alignItems: "center", justifyContent: "center",
    paddingVertical: 40, borderRadius: 14, borderWidth: 1, marginTop: 20, gap: 10,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700" },
  emptyText: { fontSize: 13 },

  footerCard: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, marginTop: 24, paddingVertical: 14, borderRadius: 14, borderWidth: 1,
  },
  footerText: { fontSize: 11, fontWeight: "500" },
});

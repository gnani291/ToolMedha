// Interface translations for the main toolbox. Tool names and descriptions stay in English.
// The Application Kit (public/ready) reads the same saved choice, so both stay in step.
export const LANGS = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'te', label: 'తెలుగు', short: 'తె' },
  { code: 'hi', label: 'हिन्दी', short: 'हि' },
];
const KEY = 'toolmedha.lang';

const te = {
  'Not affiliated with any exam body or government agency. Always follow the official notification.': 'ఏ పరీక్షా సంస్థతో గానీ ప్రభుత్వ విభాగంతో గానీ మాకు సంబంధం లేదు. ఎప్పుడూ అధికారిక నోటిఫికేషన్\u200cను అనుసరించండి.',
  Animations: 'యానిమేషన్లు', On: 'ఆన్', 'Off (calmer, saves battery)': 'ఆఫ్ (ప్రశాంతంగా, బ్యాటరీ ఆదా)',
  'Free · No ads · No sign-up': 'ఉచితం · ప్రకటనలు లేవు · సైన్-అప్ అవసరం లేదు', 'maker of {app}': '{app} రూపకర్త', Hide: 'దాచండి',
  'Outside India?': 'భారతదేశం బయట ఉన్నారా?', 'Pay by card or PayPal from any country.': 'ఏ దేశం నుండైనా కార్డ్ లేదా PayPal తో చెల్లించండి.', 'Pay with PayPal': 'PayPal తో చెల్లించండి',
  'Find this helpful?': 'ఇది మీకు ఉపయోగపడిందా?', 'Every rupee helps me build bigger and better, and keep it free for everyone.': 'మీరు ఇచ్చే ప్రతి రూపాయి దీన్ని ఇంకా పెద్దగా, మెరుగ్గా తయారు చేయడానికి, అందరికీ ఉచితంగా ఉంచడానికి సహాయపడుతుంది.',
  'Support me': 'నాకు సపోర్ట్ చేయండి', Amount: 'మొత్తం', 'Any amount': 'ఎంతైనా', 'UPI QR code to pay {name}': '{name} కి చెల్లించడానికి UPI QR కోడ్',
  'Scan with any UPI app: PhonePe, Google Pay, Paytm or your bank app.': 'ఏ UPI యాప్‌తోనైనా స్కాన్ చేయండి: PhonePe, Google Pay, Paytm లేదా మీ బ్యాంక్ యాప్.',
  'Open UPI app': 'UPI యాప్ తెరవండి', Copied: 'కాపీ అయింది', 'Paying to': 'చెల్లింపు:', 'If your app shows an error, scan the QR or copy the UPI ID.': 'మీ యాప్ ఎర్రర్ చూపిస్తే, QR స్కాన్ చేయండి లేదా UPI ID కాపీ చేయండి.',
  Dashboard: 'డాష్‌బోర్డ్', 'About this project': 'ఈ ప్రాజెక్ట్ గురించి', 'Page not found': 'పేజీ కనబడలేదు',
  'Search everything': 'అన్నీ వెతకండి', Home: 'హోమ్', Recent: 'ఇటీవలివి', Favorites: 'ఇష్టమైనవి', Tools: 'సాధనాలు',
  Images: 'చిత్రాలు', PDF: 'PDF', Data: 'డేటా', Developer: 'డెవలపర్', Text: 'టెక్స్ట్', Design: 'డిజైన్', Files: 'ఫైల్స్',
  Utilities: 'యుటిలిటీలు', Business: 'వ్యాపారం', Social: 'సోషల్', Security: 'భద్రత', Media: 'మీడియా',
  'Open source': 'ఓపెన్ సోర్స్', Privacy: 'గోప్యత', Settings: 'సెట్టింగ్‌లు', Contact: 'సంప్రదించండి', About: 'గురించి',
  'Buy me a coffee': 'నాకు ఒక కాఫీ కొనివ్వండి', 'Browse all': 'అన్నీ చూడండి', search: 'వెతకండి', 'open a file': 'ఫైల్ తెరవండి',
  paste: 'పేస్ట్', Local: 'లోకల్', Language: 'భాష',
  'What do you need to get done?': 'మీరు ఏ పని చేయాలి?',
  'Pick a task, or drop a file anywhere. Your files stay on this device.': 'ఒక పని ఎంచుకోండి, లేదా ఫైల్‌ను ఎక్కడైనా వదలండి. మీ ఫైల్స్ ఈ పరికరంలోనే ఉంటాయి.',
  'Application Kit': 'అప్లికేషన్ కిట్', 'Get your exam uploads ready': 'మీ పరీక్ష అప్‌లోడ్‌లను సిద్ధం చేసుకోండి',
  'Pick your exam and get every file it asks for: photo, signature, thumb impression and documents, each at the right pixel size and KB limit.':
    'మీ పరీక్షను ఎంచుకోండి. ఫోటో, సంతకం, వేలిముద్ర, డాక్యుమెంట్లు అన్నీ సరైన పిక్సెల్ సైజు, KB పరిమితిలో సిద్ధమవుతాయి.',
  'Resize photo or signature': 'ఫోటో లేదా సంతకం సైజు మార్చండి', 'Make a PDF fit a size limit': 'PDF ను సైజు పరిమితిలోకి తెండి',
  'Join PDFs': 'PDFలను కలపండి', 'Shrink a PDF': 'PDF సైజు తగ్గించండి', 'Image under a KB limit': 'KB పరిమితిలో చిత్రం',
  'PDF to Word': 'PDF నుండి Word', 'Read a scanned PDF': 'స్కాన్ చేసిన PDF చదవండి', 'Photos to PDF': 'ఫోటోల నుండి PDF',
  'Remove blank pages': 'ఖాళీ పేజీలు తీసేయండి', 'Unlock a PDF': 'PDF అన్‌లాక్ చేయండి', 'Resume builder': 'రెజ్యూమే తయారీ',
  'Passport photo sheet': 'పాస్‌పోర్ట్ ఫోటో షీట్', 'CGPA to percentage': 'CGPA నుండి శాతం', 'Age eligibility': 'వయస్సు అర్హత',
  'Drop a file': 'ఫైల్‌ను ఇక్కడ వదలండి', 'Pick a tool after you open it.': 'ఫైల్ తెరిచాక సాధనం ఎంచుకోండి.',
  'Choose file': 'ఫైల్ ఎంచుకోండి', Paste: 'పేస్ట్', 'Processing stays on this device': 'ప్రాసెసింగ్ ఈ పరికరంలోనే జరుగుతుంది',
  Categories: 'వర్గాలు', Uploads: 'అప్‌లోడ్‌లు', 'Featured tools': 'ముఖ్యమైన సాధనాలు', 'Quick actions': 'త్వరిత చర్యలు',
  'Recent files': 'ఇటీవలి ఫైల్స్', 'All →': 'అన్నీ →', 'Your tools': 'మీ సాధనాలు', 'Pin your favorites': 'ఇష్టమైనవి పిన్ చేయండి',
  'Tap the star on any tool to keep it here.': 'ఏ సాధనంపైనైనా నక్షత్రం నొక్కితే అది ఇక్కడ ఉంటుంది.', 'Browse categories': 'వర్గాలు చూడండి',
  '{name} tools': '{name} సాధనాలు', 'Browse {name}': '{name} చూడండి', 'Works locally in your browser.': 'మీ బ్రౌజర్‌లోనే పనిచేస్తుంది.',
  'About {app}': '{app} గురించి', Input: 'ఇన్‌పుట్', Reset: 'రీసెట్', Result: 'ఫలితం', 'Browser-local': 'బ్రౌజర్‌లోనే',
  'Run tool': 'సాధనం నడపండి', Convert: 'మార్చండి', 'Merge PDF': 'PDF కలపండి', 'Split PDF': 'PDF విభజించండి', Compress: 'సైజు తగ్గించండి',
  Generate: 'తయారు చేయండి', 'Working…': 'పని జరుగుతోంది…', 'Processing on this device…': 'ఈ పరికరంలో ప్రాసెస్ అవుతోంది…',
  'Results appear here': 'ఫలితాలు ఇక్కడ కనిపిస్తాయి', 'Enter your input and run the tool.': 'ఇన్‌పుట్ ఇచ్చి సాధనం నడపండి.',
  'Related tools': 'సంబంధిత సాధనాలు', 'Select a local file': 'మీ పరికరం నుండి ఫైల్ ఎంచుకోండి', 'Select one or more files': 'ఒకటి లేదా ఎక్కువ ఫైల్స్ ఎంచుకోండి',
  'Search {label} tools': '{label} సాధనాలు వెతకండి', '{n} tools': '{n} సాధనాలు', 'No matching tools': 'సరిపోయే సాధనాలు లేవు',
  'Try a different search term.': 'వేరే పదంతో వెతకండి.', 'Search by tool, file type or task': 'సాధనం, ఫైల్ రకం లేదా పనితో వెతకండి',
  'This is a shortcut.': 'ఇది ఒక షార్ట్‌కట్.', 'does the same job with more options.': 'ఇదే పనిని మరిన్ని ఎంపికలతో చేస్తుంది.',
  'Free for every student and job seeker.': 'ప్రతి విద్యార్థికి, ఉద్యోగార్థికి ఉచితం.',
  'If ToolMedha saved you a trip to the net centre, you can buy me a coffee.': 'ToolMedha వల్ల మీకు నెట్ సెంటర్‌కి వెళ్ళే పని తప్పితే, నాకు ఒక కాఫీ కొనివ్వండి.',
  'Questions, ideas, or a tool you need? Write to me.': 'ప్రశ్నలు, ఆలోచనలు, లేదా మీకు కావాల్సిన సాధనం ఉందా? నాకు రాయండి.',
  Email: 'ఈమెయిల్', LinkedIn: 'లింక్డ్‌ఇన్', 'Send an email': 'ఈమెయిల్ పంపండి', 'Message me on LinkedIn': 'లింక్డ్‌ఇన్‌లో మెసేజ్ చేయండి',
  'Found a wrong exam size?': 'పరీక్ష సైజు తప్పుగా ఉందా?',
  'Send the exam name and a link to the official notice, and I will update it.': 'పరీక్ష పేరు, అధికారిక నోటీసు లింక్ పంపండి, నేను సరిచేస్తాను.',
  'Please don\'t email documents or photos. ToolMedha never needs them, because everything runs on your device.':
    'దయచేసి డాక్యుమెంట్లు లేదా ఫోటోలు ఈమెయిల్ చేయకండి. అన్నీ మీ పరికరంలోనే జరుగుతాయి కాబట్టి ToolMedha కి అవి ఎప్పుడూ అవసరం లేదు.',
  'Made by': 'తయారు చేసినవారు', Appearance: 'రూపం', Dark: 'డార్క్', Light: 'లైట్', System: 'సిస్టమ్',
  'Edit, convert and optimize images.': 'చిత్రాలను ఎడిట్ చేయండి, మార్చండి, సైజు తగ్గించండి.',
  'Merge, split, organize, sign and convert documents.': 'డాక్యుమెంట్లను కలపండి, విభజించండి, సర్దండి, సంతకం చేయండి, మార్చండి.',
  'Explore, clean and convert CSV and JSON.': 'CSV, JSON ను చూడండి, శుభ్రం చేయండి, మార్చండి.',
  'Formatters, encoders and generators for code.': 'కోడ్ కోసం ఫార్మాటర్లు, ఎన్‌కోడర్లు, జనరేటర్లు.',
  'Write, clean, count and transform text.': 'టెక్స్ట్ రాయండి, శుభ్రం చేయండి, లెక్కించండి, మార్చండి.',
  'Work with color, typography, SVG and CSS.': 'రంగులు, అక్షరాలు, SVG, CSS తో పని చేయండి.',
  'Inspect, rename, compare and archive files.': 'ఫైల్స్‌ను పరిశీలించండి, పేరు మార్చండి, పోల్చండి, ZIP చేయండి.',
  'Convert units, calculate values and generate codes.': 'యూనిట్లు మార్చండి, లెక్కలు చేయండి, కోడ్‌లు తయారు చేయండి.',
  'Create documents and run business calculations.': 'బిల్లులు, డాక్యుమెంట్లు తయారు చేయండి, వ్యాపార లెక్కలు చేయండి.',
  'Format copy and images for social platforms.': 'సోషల్ మీడియా కోసం టెక్స్ట్, చిత్రాలు సిద్ధం చేయండి.',
  'Generate passwords, hash files and encrypt data.': 'పాస్‌వర్డ్‌లు తయారు చేయండి, ఫైల్స్‌ను హాష్ చేయండి, డేటాను ఎన్‌క్రిప్ట్ చేయండి.',
  'Work with audio and video directly in your browser.': 'ఆడియో, వీడియోలతో మీ బ్రౌజర్‌లోనే పని చేయండి.',
}

const hi = {
  'Not affiliated with any exam body or government agency. Always follow the official notification.': 'हमारा किसी भी परीक्षा संस्था या सरकारी विभाग से कोई संबंध नहीं है। हमेशा आधिकारिक अधिसूचना का पालन करें।',
  Animations: 'एनिमेशन', On: 'चालू', 'Off (calmer, saves battery)': 'बंद (शांत, बैटरी बचाए)',
  'Free · No ads · No sign-up': 'मुफ़्त · कोई विज्ञापन नहीं · साइन-अप नहीं', 'maker of {app}': '{app} के निर्माता', Hide: 'छिपाएँ',
  'Outside India?': 'भारत से बाहर हैं?', 'Pay by card or PayPal from any country.': 'किसी भी देश से कार्ड या PayPal से भुगतान करें।', 'Pay with PayPal': 'PayPal से भुगतान करें',
  'Find this helpful?': 'क्या यह आपके काम आया?', 'Every rupee helps me build bigger and better, and keep it free for everyone.': 'आपका हर रुपया इसे और बड़ा और बेहतर बनाने, और सबके लिए मुफ़्त रखने में मदद करता है।',
  'Support me': 'मुझे सपोर्ट करें', Amount: 'राशि', 'Any amount': 'कोई भी राशि', 'UPI QR code to pay {name}': '{name} को भुगतान के लिए UPI QR कोड',
  'Scan with any UPI app: PhonePe, Google Pay, Paytm or your bank app.': 'किसी भी UPI ऐप से स्कैन करें: PhonePe, Google Pay, Paytm या अपना बैंक ऐप।',
  'Open UPI app': 'UPI ऐप खोलें', Copied: 'कॉपी हो गया', 'Paying to': 'भुगतान:', 'If your app shows an error, scan the QR or copy the UPI ID.': 'अगर ऐप में कोई त्रुटि दिखे, तो QR स्कैन करें या UPI ID कॉपी करें।',
  Dashboard: 'डैशबोर्ड', 'About this project': 'इस प्रोजेक्ट के बारे में', 'Page not found': 'पेज नहीं मिला',
  'Search everything': 'सब कुछ खोजें', Home: 'होम', Recent: 'हाल के', Favorites: 'पसंदीदा', Tools: 'टूल्स',
  Images: 'इमेज', PDF: 'PDF', Data: 'डेटा', Developer: 'डेवलपर', Text: 'टेक्स्ट', Design: 'डिज़ाइन', Files: 'फ़ाइलें',
  Utilities: 'यूटिलिटी', Business: 'बिज़नेस', Social: 'सोशल', Security: 'सुरक्षा', Media: 'मीडिया',
  'Open source': 'ओपन सोर्स', Privacy: 'गोपनीयता', Settings: 'सेटिंग्स', Contact: 'संपर्क', About: 'परिचय',
  'Buy me a coffee': 'मुझे एक कॉफ़ी पिलाएँ', 'Browse all': 'सभी देखें', search: 'खोजें', 'open a file': 'फ़ाइल खोलें',
  paste: 'पेस्ट', Local: 'लोकल', Language: 'भाषा',
  'What do you need to get done?': 'आपको क्या काम करना है?',
  'Pick a task, or drop a file anywhere. Your files stay on this device.': 'कोई काम चुनें, या फ़ाइल कहीं भी छोड़ें। आपकी फ़ाइलें इसी डिवाइस पर रहती हैं।',
  'Application Kit': 'एप्लिकेशन किट', 'Get your exam uploads ready': 'अपनी परीक्षा के अपलोड तैयार करें',
  'Pick your exam and get every file it asks for: photo, signature, thumb impression and documents, each at the right pixel size and KB limit.':
    'अपनी परीक्षा चुनें। फ़ोटो, हस्ताक्षर, अंगूठे का निशान और दस्तावेज़, हर फ़ाइल सही पिक्सेल साइज़ और KB सीमा में तैयार होगी।',
  'Resize photo or signature': 'फ़ोटो या हस्ताक्षर का साइज़ बदलें', 'Make a PDF fit a size limit': 'PDF को साइज़ सीमा में लाएँ',
  'Join PDFs': 'PDF जोड़ें', 'Shrink a PDF': 'PDF छोटा करें', 'Image under a KB limit': 'KB सीमा में इमेज',
  'PDF to Word': 'PDF से Word', 'Read a scanned PDF': 'स्कैन PDF पढ़ें', 'Photos to PDF': 'फ़ोटो से PDF',
  'Remove blank pages': 'खाली पेज हटाएँ', 'Unlock a PDF': 'PDF अनलॉक करें', 'Resume builder': 'रिज़्यूमे बनाएँ',
  'Passport photo sheet': 'पासपोर्ट फ़ोटो शीट', 'CGPA to percentage': 'CGPA से प्रतिशत', 'Age eligibility': 'आयु पात्रता',
  'Drop a file': 'फ़ाइल यहाँ छोड़ें', 'Pick a tool after you open it.': 'फ़ाइल खोलने के बाद टूल चुनें।',
  'Choose file': 'फ़ाइल चुनें', Paste: 'पेस्ट', 'Processing stays on this device': 'प्रोसेसिंग इसी डिवाइस पर होती है',
  Categories: 'श्रेणियाँ', Uploads: 'अपलोड', 'Featured tools': 'ख़ास टूल्स', 'Quick actions': 'झटपट काम',
  'Recent files': 'हाल की फ़ाइलें', 'All →': 'सभी →', 'Your tools': 'आपके टूल्स', 'Pin your favorites': 'पसंदीदा पिन करें',
  'Tap the star on any tool to keep it here.': 'किसी भी टूल पर स्टार दबाएँ, वह यहाँ रहेगा।', 'Browse categories': 'श्रेणियाँ देखें',
  '{name} tools': '{name} टूल्स', 'Browse {name}': '{name} देखें', 'Works locally in your browser.': 'आपके ब्राउज़र में ही चलता है।',
  'About {app}': '{app} के बारे में', Input: 'इनपुट', Reset: 'रीसेट', Result: 'परिणाम', 'Browser-local': 'ब्राउज़र में ही',
  'Run tool': 'टूल चलाएँ', Convert: 'बदलें', 'Merge PDF': 'PDF जोड़ें', 'Split PDF': 'PDF बाँटें', Compress: 'छोटा करें',
  Generate: 'बनाएँ', 'Working…': 'काम चल रहा है…', 'Processing on this device…': 'इसी डिवाइस पर प्रोसेस हो रहा है…',
  'Results appear here': 'परिणाम यहाँ दिखेंगे', 'Enter your input and run the tool.': 'इनपुट डालें और टूल चलाएँ।',
  'Related tools': 'मिलते-जुलते टूल्स', 'Select a local file': 'अपने डिवाइस से फ़ाइल चुनें', 'Select one or more files': 'एक या ज़्यादा फ़ाइलें चुनें',
  'Search {label} tools': '{label} टूल्स खोजें', '{n} tools': '{n} टूल्स', 'No matching tools': 'कोई मिलता टूल नहीं',
  'Try a different search term.': 'कोई दूसरा शब्द आज़माएँ।', 'Search by tool, file type or task': 'टूल, फ़ाइल प्रकार या काम से खोजें',
  'This is a shortcut.': 'यह एक शॉर्टकट है।', 'does the same job with more options.': 'यही काम ज़्यादा विकल्पों के साथ करता है।',
  'Free for every student and job seeker.': 'हर छात्र और नौकरी ढूँढने वाले के लिए मुफ़्त।',
  'If ToolMedha saved you a trip to the net centre, you can buy me a coffee.': 'अगर ToolMedha ने आपको साइबर कैफ़े जाने से बचाया, तो मुझे एक कॉफ़ी पिला दीजिए।',
  'Questions, ideas, or a tool you need? Write to me.': 'सवाल, सुझाव, या कोई टूल चाहिए? मुझे लिखें।',
  Email: 'ईमेल', LinkedIn: 'लिंक्डइन', 'Send an email': 'ईमेल भेजें', 'Message me on LinkedIn': 'लिंक्डइन पर मैसेज करें',
  'Found a wrong exam size?': 'परीक्षा का साइज़ ग़लत मिला?',
  'Send the exam name and a link to the official notice, and I will update it.': 'परीक्षा का नाम और आधिकारिक नोटिस का लिंक भेजें, मैं इसे ठीक कर दूँगा।',
  'Please don\'t email documents or photos. ToolMedha never needs them, because everything runs on your device.':
    'कृपया दस्तावेज़ या फ़ोटो ईमेल न करें। सब कुछ आपके डिवाइस पर चलता है, इसलिए ToolMedha को इनकी कभी ज़रूरत नहीं होती।',
  'Made by': 'बनाया', Appearance: 'रूप', Dark: 'डार्क', Light: 'लाइट', System: 'सिस्टम',
  'Edit, convert and optimize images.': 'इमेज एडिट करें, बदलें और छोटी करें।',
  'Merge, split, organize, sign and convert documents.': 'दस्तावेज़ जोड़ें, बाँटें, व्यवस्थित करें, साइन करें और बदलें।',
  'Explore, clean and convert CSV and JSON.': 'CSV और JSON देखें, साफ़ करें और बदलें।',
  'Formatters, encoders and generators for code.': 'कोड के लिए फ़ॉर्मैटर, एनकोडर और जनरेटर।',
  'Write, clean, count and transform text.': 'टेक्स्ट लिखें, साफ़ करें, गिनें और बदलें।',
  'Work with color, typography, SVG and CSS.': 'रंग, टाइपोग्राफ़ी, SVG और CSS के टूल्स।',
  'Inspect, rename, compare and archive files.': 'फ़ाइलें जाँचें, नाम बदलें, तुलना करें और ZIP बनाएँ।',
  'Convert units, calculate values and generate codes.': 'यूनिट बदलें, हिसाब लगाएँ और कोड बनाएँ।',
  'Create documents and run business calculations.': 'दस्तावेज़ बनाएँ और बिज़नेस के हिसाब लगाएँ।',
  'Format copy and images for social platforms.': 'सोशल मीडिया के लिए टेक्स्ट और इमेज तैयार करें।',
  'Generate passwords, hash files and encrypt data.': 'पासवर्ड बनाएँ, फ़ाइलें हैश करें और डेटा एन्क्रिप्ट करें।',
  'Work with audio and video directly in your browser.': 'ऑडियो और वीडियो सीधे अपने ब्राउज़र में।',
}

const dictionaries = { te, hi }
let current = 'en'
try { current = localStorage.getItem(KEY) || (/^te\b/.test(navigator.language) ? 'te' : /^hi\b/.test(navigator.language) ? 'hi' : 'en') } catch { /* storage blocked */ }
if (!LANGS.some(l => l.code === current)) current = 'en'
if (typeof document !== 'undefined') document.documentElement.lang = current

export const getLang = () => current
export function setLang(code) {
  if (!LANGS.some(l => l.code === code)) return
  current = code
  try { localStorage.setItem(KEY, code) } catch { /* storage blocked */ }
  document.documentElement.lang = code
}
// t('Browse {name}', { name: 'PDF' })
export function t(text, vars) {
  let out = dictionaries[current]?.[text] ?? text
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll('{' + k + '}', v)
  return out
}

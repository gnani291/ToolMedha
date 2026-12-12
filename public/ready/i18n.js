// Translations for the Application Kit. Shares the saved language with the main toolbox.
// Static page text is translated by matching it; app.js passes its messages through T().
export const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'hi', label: 'हिन्दी' },
];
const KEY = 'toolmedha.lang';

const te = {
  'Not affiliated with any exam body or government agency. Always follow the official notification.': 'ఏ పరీక్షా సంస్థతో గానీ ప్రభుత్వ విభాగంతో గానీ మాకు సంబంధం లేదు. ఎప్పుడూ అధికారిక నోటిఫికేషన్\u200cను అనుసరించండి.',
  'Find this helpful?': 'ఇది మీకు ఉపయోగపడిందా?', 'Every rupee helps me build bigger and better, and keep it free for everyone.': 'మీరు ఇచ్చే ప్రతి రూపాయి దీన్ని ఇంకా పెద్దగా, మెరుగ్గా తయారు చేయడానికి, అందరికీ ఉచితంగా ఉంచడానికి సహాయపడుతుంది.', 'Support me': 'నాకు సపోర్ట్ చేయండి',
  'Free for every student and job seeker.': 'ప్రతి విద్యార్థికి, ఉద్యోగార్థికి ఉచితం.', 'If ToolMedha saved you a trip to the net centre, you can buy me a coffee.': 'ToolMedha వల్ల మీకు నెట్ సెంటర్‌కి వెళ్ళే పని తప్పితే, నాకు ఒక కాఫీ కొనివ్వండి.', Contact: 'సంప్రదించండి', Privacy: 'గోప్యత',
  'Skip to content': 'కంటెంట్‌కు వెళ్ళండి', 'Application Kit': 'అప్లికేషన్ కిట్', 'Kit sections': 'కిట్ విభాగాలు',
  'Exam kit': 'పరీక్ష కిట్', Documents: 'డాక్యుమెంట్లు', 'Photo & signature': 'ఫోటో & సంతకం',
  'Files stay on this device': 'ఫైల్స్ ఈ పరికరంలోనే ఉంటాయి', 'Install app': 'యాప్ ఇన్‌స్టాల్ చేయండి', 'All tools': 'అన్ని సాధనాలు',
  'Get every upload ready for your application.': 'మీ దరఖాస్తుకు కావాల్సిన ప్రతి అప్‌లోడ్‌ను సిద్ధం చేసుకోండి.',
  "Pick your exam. We'll list each file the form asks for, with the right size, and make each one for you.": 'మీ పరీక్షను ఎంచుకోండి. ఫారం అడిగే ప్రతి ఫైల్‌ను సరైన సైజుతో చూపించి, మీకోసం తయారు చేస్తాం.',
  Exam: 'పరీక్ష', 'Check before you submit.': 'సబ్మిట్ చేసే ముందు చెక్ చేయండి.',
  'These sizes come from the latest notices we checked ({date}). Rules can change each year. Compare them with the official notice on {site}.':
    'ఈ సైజులు మేము చూసిన తాజా నోటీసుల నుండి తీసుకున్నవి ({date}). నియమాలు ప్రతి సంవత్సరం మారవచ్చు. {site} లోని అధికారిక నోటీసుతో పోల్చి చూడండి.',
  'Resize a photo or signature': 'ఫోటో లేదా సంతకం సైజు మార్చండి', 'Any size and KB limit, name and date stamp, clean paper background': 'ఏ సైజు, KB పరిమితి అయినా; పేరు, తేదీ ముద్ర; తెల్లని కాగితం నేపథ్యం',
  'Make a PDF fit a size limit': 'PDF ను సైజు పరిమితిలోకి తెండి', 'Combine PDFs and photos, remove blank pages, shrink to “under 200 KB”': 'PDFలు, ఫోటోలను కలపండి, ఖాళీ పేజీలు తీసేయండి, “200 KB లోపు” కి తగ్గించండి',
  'Scanned page to Word or Excel': 'స్కాన్ చేసిన పేజీ నుండి Word లేదా Excel', 'Reads English, Telugu and Hindi': 'ఇంగ్లీష్, తెలుగు, హిందీ చదువుతుంది',
  Progress: 'పురోగతి', 'Add files': 'ఫైల్స్ జోడించండి', 'Arrange pages': 'పేజీలు సర్దండి', Save: 'సేవ్',
  'Drop PDFs or photos of pages here': 'PDFలు లేదా పేజీల ఫోటోలను ఇక్కడ వదలండి', 'Mix them freely. They become one document, in the order you set.': 'ఏవైనా కలపవచ్చు. మీరు పెట్టిన క్రమంలో అన్నీ ఒకే డాక్యుమెంట్ అవుతాయి.',
  'Choose files': 'ఫైల్స్ ఎంచుకోండి', 'Take a photo': 'ఫోటో తీయండి', '+ Add more': '+ మరిన్ని జోడించండి', 'Start over': 'మళ్ళీ మొదలుపెట్టండి',
  'Remove them': 'వాటిని తీసేయండి', 'Keep them': 'వాటిని ఉంచండి', 'Remove it': 'దాన్ని తీసేయండి', 'Keep it': 'దాన్ని ఉంచండి', Pages: 'పేజీలు',
  'Save options': 'సేవ్ ఎంపికలు', 'Save as': 'ఇలా సేవ్ చేయండి', Text: 'టెక్స్ట్', 'Size limit (KB)': 'సైజు పరిమితి (KB)', 'No limit': 'పరిమితి లేదు',
  'Minimum (KB)': 'కనిష్టం (KB)', None: 'ఏదీ లేదు', 'Common limits': 'సాధారణ పరిమితులు', 'Name this limit, e.g. Bank form': 'ఈ పరిమితికి పేరు, ఉదా. బ్యాంక్ ఫారం',
  'Preset name': 'ప్రీసెట్ పేరు', 'Extra steps': 'అదనపు దశలు', 'Black and white': 'నలుపు తెలుపు', '(smaller file)': '(చిన్న ఫైల్)',
  'Add page numbers': 'పేజీ నంబర్లు జోడించండి', 'Make every page A4': 'ప్రతి పేజీని A4 చేయండి', 'Read scanned pages in': 'స్కాన్ పేజీలను ఈ భాషలో చదవండి',
  English: 'ఇంగ్లీష్', 'Pages with real text are copied exactly. Scans are read by OCR, so check names and numbers.': 'అసలు టెక్స్ట్ ఉన్న పేజీలు యథాతథంగా కాపీ అవుతాయి. స్కాన్‌లను OCR చదువుతుంది, కాబట్టి పేర్లు, నంబర్లు చెక్ చేయండి.',
  'File name': 'ఫైల్ పేరు', 'Make my file': 'నా ఫైల్ తయారు చేయండి', 'Your limit': 'మీ పరిమితి', Download: 'డౌన్‌లోడ్',
  'Check that this is still easy to read.': 'ఇది ఇంకా సులభంగా చదవగలిగేలా ఉందో చూడండి.',
  'Preview. Drag to move, scroll or pinch to zoom.': 'ప్రివ్యూ. జరపడానికి లాగండి, జూమ్ చేయడానికి స్క్రోల్ లేదా పించ్ చేయండి.',
  'Drag to move · scroll or pinch to zoom': 'జరపడానికి లాగండి · జూమ్‌కి స్క్రోల్ లేదా పించ్', 'Rotate 90 degrees': '90 డిగ్రీలు తిప్పండి',
  '⟳ Rotate': '⟳ తిప్పండి', 'Fit whole image': 'మొత్తం చిత్రం చూపించండి', 'Fill the frame': 'ఫ్రేమ్ నింపండి', Reset: 'రీసెట్', 'Change image': 'చిత్రం మార్చండి',
  'Drop a photo, signature or thumb impression': 'ఫోటో, సంతకం లేదా వేలిముద్రను ఇక్కడ వదలండి', 'A clear phone photo of the paper works well.': 'కాగితం యొక్క స్పష్టమైన ఫోన్ ఫోటో సరిపోతుంది.',
  'Choose image': 'చిత్రం ఎంచుకోండి', 'Photo settings': 'ఫోటో సెట్టింగ్‌లు', 'What is it?': 'ఇది ఏమిటి?', 'Width (px)': 'వెడల్పు (px)', 'Height (px)': 'ఎత్తు (px)',
  'Maximum (KB)': 'గరిష్టం (KB)', Zoom: 'జూమ్', 'Fix it up': 'మెరుగుపరచండి', 'Clean paper background': 'కాగితం నేపథ్యాన్ని శుభ్రం చేయండి',
  '(white paper, darker ink)': '(తెల్లని కాగితం, ముదురు సిరా)', 'Brighten a dark photo': 'చీకటి ఫోటోను ప్రకాశవంతం చేయండి',
  'Print name and date at the bottom': 'కింద పేరు, తేదీ ముద్రించండి', Name: 'పేరు', 'Photo date': 'ఫోటో తేదీ', 'Make my image': 'నా చిత్రం తయారు చేయండి',
  'Next upload →': 'తదుపరి అప్‌లోడ్ →', Undo: 'రద్దు చేయండి', Language: 'భాష', Clear: 'తొలగించండి',
  Photo: 'ఫోటో', Signature: 'సంతకం', 'Thumb impression': 'వేలిముద్ర', Declaration: 'డిక్లరేషన్',
  '{done} of {total} ready': '{total} లో {done} సిద్ధం', 'Make it': 'తయారు చేయండి', 'Make again': 'మళ్ళీ చేయండి', 'up to': 'గరిష్టంగా',
  'Removed page {n}': 'పేజీ {n} తీసేశాం', 'Removed {n} blank pages': '{n} ఖాళీ పేజీలు తీసేశాం', 'Removed 1 blank page': '1 ఖాళీ పేజీ తీసేశాం',
  'Cleared all pages': 'అన్ని పేజీలు తీసేశాం', 'Enter a size limit first': 'ముందు సైజు పరిమితి ఇవ్వండి', 'Give the limit a name': 'పరిమితికి పేరు పెట్టండి',
  'Saved “{name}”': '“{name}” సేవ్ అయింది', 'Deleted “{name}”': '“{name}” తొలగించాం', 'Your file is ready': 'మీ ఫైల్ సిద్ధం',
  'Opening {name} ({i} of {n})': '{name} తెరుస్తున్నాం ({n} లో {i})',
  '{name} has a password. Remove it with "Unlock PDF" in All tools, then add it again.': '{name} కి పాస్‌వర్డ్ ఉంది. అన్ని సాధనాల్లోని "Unlock PDF" తో తీసేసి మళ్ళీ జోడించండి.',
  '{name} could not be opened. Use a PDF, JPG or PNG.': '{name} తెరవలేకపోయాం. PDF, JPG లేదా PNG వాడండి.',
  '{n} pages · drag or use arrows to reorder': '{n} పేజీలు · క్రమం మార్చడానికి లాగండి లేదా బాణాలు వాడండి', '1 page · drag or use arrows to reorder': '1 పేజీ · క్రమం మార్చడానికి లాగండి లేదా బాణాలు వాడండి',
  'Page {n} looks blank.': 'పేజీ {n} ఖాళీగా ఉన్నట్టుంది.', 'Pages {list} look blank.': 'పేజీలు {list} ఖాళీగా ఉన్నట్టున్నాయి.', and: 'మరియు',
  'Building your PDF': 'మీ PDF తయారవుతోంది', 'Shrinking: page {i} of {n}, try {k}': 'సైజు తగ్గిస్తున్నాం: {n} లో పేజీ {i}, ప్రయత్నం {k}',
  'Reading page {i} of {n}': '{n} లో పేజీ {i} చదువుతున్నాం', 'Loading the reader (first time only)': 'రీడర్ లోడ్ అవుతోంది (మొదటిసారి మాత్రమే)',
  'Reading scanned page {i} of {n}. This can take a while.': '{n} లో స్కాన్ పేజీ {i} చదువుతున్నాం. కొంత సమయం పట్టవచ్చు.',
  'Pick at least one language to read scanned pages.': 'స్కాన్ పేజీలు చదవడానికి కనీసం ఒక భాష ఎంచుకోండి.',
  'No readable text found. Check the language and that the scan is clear.': 'చదవగలిగే టెక్స్ట్ దొరకలేదు. భాష, స్కాన్ స్పష్టత చెక్ చేయండి.',
  'The minimum is bigger than the limit. Check the numbers.': 'కనిష్టం పరిమితి కంటే ఎక్కువగా ఉంది. నంబర్లు చెక్ చేయండి.',
  'This cannot fit the limit and stay readable. Remove some pages, turn on Black and white, or check the limit.': 'చదవగలిగేలా ఉంటూ ఈ పరిమితిలో పట్టదు. కొన్ని పేజీలు తీసేయండి, నలుపు తెలుపు ఆన్ చేయండి, లేదా పరిమితి చెక్ చేయండి.',
  'Pages were saved as pictures, so text can no longer be selected.': 'పేజీలు చిత్రాలుగా సేవ్ అయ్యాయి, కాబట్టి టెక్స్ట్‌ను సెలెక్ట్ చేయలేరు.',
  'It is smaller than your {min} KB minimum. Turn off Black and white, or add the pages at better quality.': 'ఇది మీ {min} KB కనిష్టం కంటే చిన్నది. నలుపు తెలుపు ఆపేయండి, లేదా మంచి క్వాలిటీ పేజీలు జోడించండి.',
  'Done.': 'పూర్తయింది.', 'Done. Compare it with the original before you use it.': 'పూర్తయింది. వాడే ముందు అసలుతో పోల్చి చూడండి.',
  'Could not make the file. Try fewer pages, or reload the page.': 'ఫైల్ తయారు చేయలేకపోయాం. తక్కువ పేజీలతో ప్రయత్నించండి, లేదా పేజీని రీలోడ్ చేయండి.',
  '✓ Fits': '✓ సరిపోతుంది', '✕ Does not fit': '✕ సరిపోదు', limit: 'పరిమితి',
  'Making your image': 'మీ చిత్రం తయారవుతోంది', 'Too big for that limit even at low quality. Lower the width and height, or check the limit.': 'తక్కువ క్వాలిటీలో కూడా ఈ పరిమితికి పెద్దది. వెడల్పు, ఎత్తు తగ్గించండి, లేదా పరిమితి చెక్ చేయండి.',
  'The picture was small, so extra empty data was added to reach your minimum size. The picture itself is unchanged.': 'చిత్రం చిన్నది కాబట్టి కనిష్ట సైజు చేరడానికి ఖాళీ డేటా జోడించాం. చిత్రం మారలేదు.',
  '✓ Ready to upload': '✓ అప్‌లోడ్‌కు సిద్ధం', '✕ Check the limits': '✕ పరిమితులు చెక్ చేయండి', 'Your limits: {range} KB': 'మీ పరిమితులు: {range} KB', to: 'నుండి',
  'That image could not be opened. Use a JPG or PNG. On iPhone, set Camera → Formats → Most Compatible, or share the photo as JPG.': 'ఆ చిత్రం తెరవలేకపోయాం. JPG లేదా PNG వాడండి. iPhone లో Camera → Formats → Most Compatible సెట్ చేయండి.',
  Photograph: 'ఫోటోగ్రాఫ్', 'Left thumb impression': 'ఎడమ బొటనవేలి ముద్ర', 'Handwritten declaration': 'చేతిరాత డిక్లరేషన్',
  'Passport-size photograph': 'పాస్‌పోర్ట్ సైజు ఫోటో', 'Postcard-size photograph (4 × 6 in)': 'పోస్ట్‌కార్డ్ సైజు ఫోటో (4 × 6 in)', 'Thumb impressions': 'వేలిముద్రలు',
  'Certificates (category, PwBD and others)': 'సర్టిఫికెట్లు (కేటగిరీ, PwBD మొదలైనవి)', 'Class 10 certificate or marksheet': 'పదో తరగతి సర్టిఫికెట్ లేదా మార్కుల జాబితా',
  'Live photograph': 'లైవ్ ఫోటో', 'Signature (three times on one sheet)': 'సంతకం (ఒకే కాగితంపై మూడు సార్లు)',
  'Captured live on the SSC portal with your webcam or phone camera. You do not upload a photo file.': 'SSC పోర్టల్‌లో మీ వెబ్‌క్యామ్ లేదా ఫోన్ కెమెరాతో లైవ్‌గా తీస్తారు. ఫోటో ఫైల్ అప్‌లోడ్ చేయనవసరం లేదు.',
  'Black ink on white paper, about 6.0 × 2.0 cm. Not in capital letters.': 'తెల్ల కాగితంపై నల్ల సిరా, సుమారు 6.0 × 2.0 cm. క్యాపిటల్ అక్షరాల్లో కాదు.',
  'Recent colour photo on a light background.': 'లేత నేపథ్యంపై ఇటీవలి కలర్ ఫోటో.', 'Black ink on white paper. Not in capital letters.': 'తెల్ల కాగితంపై నల్ల సిరా. క్యాపిటల్ అక్షరాల్లో కాదు.',
  'Black or blue ink on white paper.': 'తెల్ల కాగితంపై నల్ల లేదా నీలం సిరా.', 'Black ink, in English, not in capital letters. Text is given in the notice.': 'నల్ల సిరాతో, ఇంగ్లీష్‌లో, క్యాపిటల్ అక్షరాల్లో కాకుండా. రాయాల్సిన టెక్స్ట్ నోటీసులో ఉంటుంది.',
  'White background, face covering about 80% with both ears visible.': 'తెల్ల నేపథ్యం, ముఖం సుమారు 80% ఉండాలి, రెండు చెవులు కనిపించాలి.', 'Same photo as the passport-size one, on a white background.': 'పాస్‌పోర్ట్ సైజు ఫోటో లాంటిదే, తెల్ల నేపథ్యంపై.',
  'Blue ink on white paper. Check the notice for which fingers to include.': 'తెల్ల కాగితంపై నీలం సిరా. ఏ వేళ్ళ ముద్రలు కావాలో నోటీసులో చూడండి.', 'PDF. Only the certificates that apply to you.': 'PDF. మీకు వర్తించే సర్టిఫికెట్లు మాత్రమే.',
  'Also captured live during the application.': 'దరఖాస్తు సమయంలో లైవ్‌గా కూడా తీస్తారు.', 'Recent colour photo, white background, face about 80% with ears visible.': 'ఇటీవలి కలర్ ఫోటో, తెల్ల నేపథ్యం, ముఖం సుమారు 80%, చెవులు కనిపించాలి.',
  'Clear signature on white paper.': 'తెల్ల కాగితంపై స్పష్టమైన సంతకం.', 'PDF.': 'PDF.', 'A live photo is also captured during the application.': 'దరఖాస్తు సమయంలో లైవ్ ఫోటో కూడా తీస్తారు.',
  'Your name and the date the photo was taken must be printed at the bottom. Face about 3/4 of the photo.': 'ఫోటో కింద మీ పేరు, ఫోటో తీసిన తేదీ ముద్రించి ఉండాలి. ముఖం ఫోటోలో సుమారు 3/4 ఉండాలి.',
  'Sign three times, one below the other, on one white sheet. Black ink.': 'ఒకే తెల్ల కాగితంపై ఒకదాని కింద ఒకటి మూడు సార్లు సంతకం చేయండి. నల్ల సిరా.',
  'At least 240 × 320 pixels, white or very light background.': 'కనీసం 240 × 320 పిక్సెల్స్, తెల్ల లేదా చాలా లేత నేపథ్యం.', 'Between 280 × 80 and 560 × 160 pixels.': '280 × 80 నుండి 560 × 160 పిక్సెల్స్ మధ్య.',
  'Recent colour photo, no cap or goggles. Name and date under the photo, as in the sample.': 'ఇటీవలి కలర్ ఫోటో, టోపీ లేదా గాగుల్స్ లేకుండా. నమూనాలో లాగా ఫోటో కింద పేరు, తేదీ.',
  '3.5 × 1.5 cm.': '3.5 × 1.5 cm.', 'Your name and the date the photo was taken must be printed on the photo. No cap or goggles.': 'ఫోటోపై మీ పేరు, ఫోటో తీసిన తేదీ ముద్రించి ఉండాలి. టోపీ లేదా గాగుల్స్ ఉండకూడదు.',
  'Black ink on white paper, 3.5 × 1.5 cm.': 'తెల్ల కాగితంపై నల్ల సిరా, 3.5 × 1.5 cm.',
}

const hi = {
  'Not affiliated with any exam body or government agency. Always follow the official notification.': 'हमारा किसी भी परीक्षा संस्था या सरकारी विभाग से कोई संबंध नहीं है। हमेशा आधिकारिक अधिसूचना का पालन करें।',
  'Find this helpful?': 'क्या यह आपके काम आया?', 'Every rupee helps me build bigger and better, and keep it free for everyone.': 'आपका हर रुपया इसे और बड़ा और बेहतर बनाने, और सबके लिए मुफ़्त रखने में मदद करता है।', 'Support me': 'मुझे सपोर्ट करें',
  'Free for every student and job seeker.': 'हर छात्र और नौकरी ढूँढने वाले के लिए मुफ़्त।', 'If ToolMedha saved you a trip to the net centre, you can buy me a coffee.': 'अगर ToolMedha ने आपको साइबर कैफ़े जाने से बचाया, तो मुझे एक कॉफ़ी पिला दीजिए।', Contact: 'संपर्क', Privacy: 'गोपनीयता',
  'Skip to content': 'सामग्री पर जाएँ', 'Application Kit': 'एप्लिकेशन किट', 'Kit sections': 'किट के भाग',
  'Exam kit': 'परीक्षा किट', Documents: 'दस्तावेज़', 'Photo & signature': 'फ़ोटो और हस्ताक्षर',
  'Files stay on this device': 'फ़ाइलें इसी डिवाइस पर रहती हैं', 'Install app': 'ऐप इंस्टॉल करें', 'All tools': 'सभी टूल्स',
  'Get every upload ready for your application.': 'अपने आवेदन के लिए हर अपलोड तैयार करें।',
  "Pick your exam. We'll list each file the form asks for, with the right size, and make each one for you.": 'अपनी परीक्षा चुनें। फ़ॉर्म जो भी फ़ाइल माँगता है, हम सही साइज़ के साथ दिखाएँगे और आपके लिए बनाएँगे।',
  Exam: 'परीक्षा', 'Check before you submit.': 'सबमिट करने से पहले जाँच लें।',
  'These sizes come from the latest notices we checked ({date}). Rules can change each year. Compare them with the official notice on {site}.':
    'ये साइज़ हमारे देखे गए ताज़ा नोटिस से हैं ({date})। नियम हर साल बदल सकते हैं। {site} पर आधिकारिक नोटिस से मिलान करें।',
  'Resize a photo or signature': 'फ़ोटो या हस्ताक्षर का साइज़ बदलें', 'Any size and KB limit, name and date stamp, clean paper background': 'कोई भी साइज़ और KB सीमा, नाम और तारीख़, साफ़ सफ़ेद काग़ज़',
  'Make a PDF fit a size limit': 'PDF को साइज़ सीमा में लाएँ', 'Combine PDFs and photos, remove blank pages, shrink to “under 200 KB”': 'PDF और फ़ोटो जोड़ें, खाली पेज हटाएँ, “200 KB से कम” करें',
  'Scanned page to Word or Excel': 'स्कैन पेज से Word या Excel', 'Reads English, Telugu and Hindi': 'अंग्रेज़ी, तेलुगु और हिंदी पढ़ता है',
  Progress: 'प्रगति', 'Add files': 'फ़ाइलें जोड़ें', 'Arrange pages': 'पेज व्यवस्थित करें', Save: 'सेव करें',
  'Drop PDFs or photos of pages here': 'PDF या पेजों की फ़ोटो यहाँ छोड़ें', 'Mix them freely. They become one document, in the order you set.': 'कुछ भी मिलाएँ। आपके क्रम में सब एक दस्तावेज़ बन जाएगा।',
  'Choose files': 'फ़ाइलें चुनें', 'Take a photo': 'फ़ोटो लें', '+ Add more': '+ और जोड़ें', 'Start over': 'फिर से शुरू करें',
  'Remove them': 'इन्हें हटाएँ', 'Keep them': 'इन्हें रखें', 'Remove it': 'इसे हटाएँ', 'Keep it': 'इसे रखें', Pages: 'पेज',
  'Save options': 'सेव विकल्प', 'Save as': 'इस रूप में सेव करें', Text: 'टेक्स्ट', 'Size limit (KB)': 'साइज़ सीमा (KB)', 'No limit': 'कोई सीमा नहीं',
  'Minimum (KB)': 'न्यूनतम (KB)', None: 'कोई नहीं', 'Common limits': 'आम सीमाएँ', 'Name this limit, e.g. Bank form': 'इस सीमा का नाम, जैसे बैंक फ़ॉर्म',
  'Preset name': 'प्रीसेट का नाम', 'Extra steps': 'अतिरिक्त चरण', 'Black and white': 'ब्लैक एंड व्हाइट', '(smaller file)': '(छोटी फ़ाइल)',
  'Add page numbers': 'पेज नंबर जोड़ें', 'Make every page A4': 'हर पेज A4 करें', 'Read scanned pages in': 'स्कैन पेज इस भाषा में पढ़ें',
  English: 'अंग्रेज़ी', 'Pages with real text are copied exactly. Scans are read by OCR, so check names and numbers.': 'असली टेक्स्ट वाले पेज जैसे के तैसे कॉपी होते हैं। स्कैन OCR से पढ़े जाते हैं, इसलिए नाम और नंबर जाँचें।',
  'File name': 'फ़ाइल का नाम', 'Make my file': 'मेरी फ़ाइल बनाएँ', 'Your limit': 'आपकी सीमा', Download: 'डाउनलोड',
  'Check that this is still easy to read.': 'जाँच लें कि यह अब भी आसानी से पढ़ा जा सकता है।',
  'Preview. Drag to move, scroll or pinch to zoom.': 'प्रीव्यू। खिसकाने के लिए खींचें, ज़ूम के लिए स्क्रॉल या पिंच करें।',
  'Drag to move · scroll or pinch to zoom': 'खिसकाने के लिए खींचें · ज़ूम के लिए स्क्रॉल या पिंच', 'Rotate 90 degrees': '90 डिग्री घुमाएँ',
  '⟳ Rotate': '⟳ घुमाएँ', 'Fit whole image': 'पूरी इमेज दिखाएँ', 'Fill the frame': 'फ़्रेम भरें', Reset: 'रीसेट', 'Change image': 'इमेज बदलें',
  'Drop a photo, signature or thumb impression': 'फ़ोटो, हस्ताक्षर या अंगूठे का निशान यहाँ छोड़ें', 'A clear phone photo of the paper works well.': 'काग़ज़ की साफ़ फ़ोन फ़ोटो काफ़ी है।',
  'Choose image': 'इमेज चुनें', 'Photo settings': 'फ़ोटो सेटिंग्स', 'What is it?': 'यह क्या है?', 'Width (px)': 'चौड़ाई (px)', 'Height (px)': 'ऊँचाई (px)',
  'Maximum (KB)': 'अधिकतम (KB)', Zoom: 'ज़ूम', 'Fix it up': 'सुधारें', 'Clean paper background': 'काग़ज़ का बैकग्राउंड साफ़ करें',
  '(white paper, darker ink)': '(सफ़ेद काग़ज़, गहरी स्याही)', 'Brighten a dark photo': 'अँधेरी फ़ोटो को रोशन करें',
  'Print name and date at the bottom': 'नीचे नाम और तारीख़ छापें', Name: 'नाम', 'Photo date': 'फ़ोटो की तारीख़', 'Make my image': 'मेरी इमेज बनाएँ',
  'Next upload →': 'अगला अपलोड →', Undo: 'वापस लें', Language: 'भाषा', Clear: 'हटाएँ',
  Photo: 'फ़ोटो', Signature: 'हस्ताक्षर', 'Thumb impression': 'अंगूठे का निशान', Declaration: 'घोषणा',
  '{done} of {total} ready': '{total} में से {done} तैयार', 'Make it': 'बनाएँ', 'Make again': 'फिर से बनाएँ', 'up to': 'अधिकतम',
  'Removed page {n}': 'पेज {n} हटाया', 'Removed {n} blank pages': '{n} खाली पेज हटाए', 'Removed 1 blank page': '1 खाली पेज हटाया',
  'Cleared all pages': 'सभी पेज हटाए', 'Enter a size limit first': 'पहले साइज़ सीमा डालें', 'Give the limit a name': 'सीमा को नाम दें',
  'Saved “{name}”': '“{name}” सेव हुआ', 'Deleted “{name}”': '“{name}” हटाया', 'Your file is ready': 'आपकी फ़ाइल तैयार है',
  'Opening {name} ({i} of {n})': '{name} खुल रही है ({n} में से {i})',
  '{name} has a password. Remove it with "Unlock PDF" in All tools, then add it again.': '{name} पर पासवर्ड है। सभी टूल्स में "Unlock PDF" से हटाएँ, फिर दोबारा जोड़ें।',
  '{name} could not be opened. Use a PDF, JPG or PNG.': '{name} नहीं खुल सकी। PDF, JPG या PNG इस्तेमाल करें।',
  '{n} pages · drag or use arrows to reorder': '{n} पेज · क्रम बदलने के लिए खींचें या तीर दबाएँ', '1 page · drag or use arrows to reorder': '1 पेज · क्रम बदलने के लिए खींचें या तीर दबाएँ',
  'Page {n} looks blank.': 'पेज {n} खाली लगता है।', 'Pages {list} look blank.': 'पेज {list} खाली लगते हैं।', and: 'और',
  'Building your PDF': 'आपका PDF बन रहा है', 'Shrinking: page {i} of {n}, try {k}': 'छोटा कर रहे हैं: {n} में से पेज {i}, प्रयास {k}',
  'Reading page {i} of {n}': '{n} में से पेज {i} पढ़ रहे हैं', 'Loading the reader (first time only)': 'रीडर लोड हो रहा है (सिर्फ़ पहली बार)',
  'Reading scanned page {i} of {n}. This can take a while.': '{n} में से स्कैन पेज {i} पढ़ रहे हैं। थोड़ा समय लग सकता है।',
  'Pick at least one language to read scanned pages.': 'स्कैन पेज पढ़ने के लिए कम से कम एक भाषा चुनें।',
  'No readable text found. Check the language and that the scan is clear.': 'पढ़ने लायक टेक्स्ट नहीं मिला। भाषा और स्कैन की साफ़ी जाँचें।',
  'The minimum is bigger than the limit. Check the numbers.': 'न्यूनतम सीमा से बड़ा है। नंबर जाँचें।',
  'This cannot fit the limit and stay readable. Remove some pages, turn on Black and white, or check the limit.': 'पढ़ने लायक रहते हुए यह इस सीमा में नहीं आ सकता। कुछ पेज हटाएँ, ब्लैक एंड व्हाइट चालू करें, या सीमा जाँचें।',
  'Pages were saved as pictures, so text can no longer be selected.': 'पेज तस्वीरों के रूप में सेव हुए, इसलिए टेक्स्ट अब सेलेक्ट नहीं होगा।',
  'It is smaller than your {min} KB minimum. Turn off Black and white, or add the pages at better quality.': 'यह आपके {min} KB न्यूनतम से छोटा है। ब्लैक एंड व्हाइट बंद करें, या बेहतर क्वालिटी के पेज जोड़ें।',
  'Done.': 'हो गया।', 'Done. Compare it with the original before you use it.': 'हो गया। इस्तेमाल से पहले असली से मिलान करें।',
  'Could not make the file. Try fewer pages, or reload the page.': 'फ़ाइल नहीं बन सकी। कम पेज आज़माएँ, या पेज रीलोड करें।',
  '✓ Fits': '✓ फ़िट है', '✕ Does not fit': '✕ फ़िट नहीं', limit: 'सीमा',
  'Making your image': 'आपकी इमेज बन रही है', 'Too big for that limit even at low quality. Lower the width and height, or check the limit.': 'कम क्वालिटी पर भी इस सीमा से बड़ी है। चौड़ाई और ऊँचाई घटाएँ, या सीमा जाँचें।',
  'The picture was small, so extra empty data was added to reach your minimum size. The picture itself is unchanged.': 'तस्वीर छोटी थी, इसलिए न्यूनतम साइज़ के लिए खाली डेटा जोड़ा गया। तस्वीर वैसी ही है।',
  '✓ Ready to upload': '✓ अपलोड के लिए तैयार', '✕ Check the limits': '✕ सीमाएँ जाँचें', 'Your limits: {range} KB': 'आपकी सीमाएँ: {range} KB', to: 'से',
  'That image could not be opened. Use a JPG or PNG. On iPhone, set Camera → Formats → Most Compatible, or share the photo as JPG.': 'वह इमेज नहीं खुल सकी। JPG या PNG इस्तेमाल करें। iPhone पर Camera → Formats → Most Compatible चुनें।',
  Photograph: 'फ़ोटोग्राफ़', 'Left thumb impression': 'बाएँ अंगूठे का निशान', 'Handwritten declaration': 'हस्तलिखित घोषणा',
  'Passport-size photograph': 'पासपोर्ट साइज़ फ़ोटो', 'Postcard-size photograph (4 × 6 in)': 'पोस्टकार्ड साइज़ फ़ोटो (4 × 6 in)', 'Thumb impressions': 'अंगूठे के निशान',
  'Certificates (category, PwBD and others)': 'प्रमाणपत्र (श्रेणी, PwBD आदि)', 'Class 10 certificate or marksheet': 'कक्षा 10 का प्रमाणपत्र या अंकपत्र',
  'Live photograph': 'लाइव फ़ोटो', 'Signature (three times on one sheet)': 'हस्ताक्षर (एक काग़ज़ पर तीन बार)',
  'Captured live on the SSC portal with your webcam or phone camera. You do not upload a photo file.': 'SSC पोर्टल पर वेबकैम या फ़ोन कैमरे से लाइव ली जाती है। फ़ोटो फ़ाइल अपलोड नहीं करनी होती।',
  'Black ink on white paper, about 6.0 × 2.0 cm. Not in capital letters.': 'सफ़ेद काग़ज़ पर काली स्याही, लगभग 6.0 × 2.0 cm। कैपिटल अक्षरों में नहीं।',
  'Recent colour photo on a light background.': 'हल्के बैकग्राउंड पर हाल की रंगीन फ़ोटो।', 'Black ink on white paper. Not in capital letters.': 'सफ़ेद काग़ज़ पर काली स्याही। कैपिटल अक्षरों में नहीं।',
  'Black or blue ink on white paper.': 'सफ़ेद काग़ज़ पर काली या नीली स्याही।', 'Black ink, in English, not in capital letters. Text is given in the notice.': 'काली स्याही से, अंग्रेज़ी में, कैपिटल अक्षरों में नहीं। लिखने का टेक्स्ट नोटिस में दिया है।',
  'White background, face covering about 80% with both ears visible.': 'सफ़ेद बैकग्राउंड, चेहरा लगभग 80%, दोनों कान दिखें।', 'Same photo as the passport-size one, on a white background.': 'पासपोर्ट साइज़ वाली ही फ़ोटो, सफ़ेद बैकग्राउंड पर।',
  'Blue ink on white paper. Check the notice for which fingers to include.': 'सफ़ेद काग़ज़ पर नीली स्याही। किन उँगलियों के निशान चाहिए, नोटिस में देखें।', 'PDF. Only the certificates that apply to you.': 'PDF। सिर्फ़ वही प्रमाणपत्र जो आप पर लागू हों।',
  'Also captured live during the application.': 'आवेदन के दौरान लाइव भी ली जाती है।', 'Recent colour photo, white background, face about 80% with ears visible.': 'हाल की रंगीन फ़ोटो, सफ़ेद बैकग्राउंड, चेहरा लगभग 80%, कान दिखें।',
  'Clear signature on white paper.': 'सफ़ेद काग़ज़ पर साफ़ हस्ताक्षर।', 'PDF.': 'PDF।', 'A live photo is also captured during the application.': 'आवेदन के दौरान लाइव फ़ोटो भी ली जाती है।',
  'Your name and the date the photo was taken must be printed at the bottom. Face about 3/4 of the photo.': 'फ़ोटो के नीचे आपका नाम और फ़ोटो की तारीख़ छपी होनी चाहिए। चेहरा फ़ोटो का लगभग 3/4 हो।',
  'Sign three times, one below the other, on one white sheet. Black ink.': 'एक सफ़ेद काग़ज़ पर एक के नीचे एक, तीन बार हस्ताक्षर करें। काली स्याही।',
  'At least 240 × 320 pixels, white or very light background.': 'कम से कम 240 × 320 पिक्सेल, सफ़ेद या बहुत हल्का बैकग्राउंड।', 'Between 280 × 80 and 560 × 160 pixels.': '280 × 80 से 560 × 160 पिक्सेल के बीच।',
  'Recent colour photo, no cap or goggles. Name and date under the photo, as in the sample.': 'हाल की रंगीन फ़ोटो, टोपी या चश्मा (गॉगल्स) नहीं। नमूने की तरह फ़ोटो के नीचे नाम और तारीख़।',
  '3.5 × 1.5 cm.': '3.5 × 1.5 cm।', 'Your name and the date the photo was taken must be printed on the photo. No cap or goggles.': 'फ़ोटो पर आपका नाम और फ़ोटो की तारीख़ छपी होनी चाहिए। टोपी या गॉगल्स नहीं।',
  'Black ink on white paper, 3.5 × 1.5 cm.': 'सफ़ेद काग़ज़ पर काली स्याही, 3.5 × 1.5 cm।',
}

const dictionaries = { te, hi }
let lang = 'en'
try { lang = localStorage.getItem(KEY) || 'en' } catch { /* storage blocked */ }
if (!LANGS.some((l) => l.code === lang)) lang = 'en'

export const getLang = () => lang
export function T(text, vars) {
  let out = dictionaries[lang]?.[text] ?? text
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll('{' + k + '}', v)
  return out
}
// Translate the page's static text. Remembers the English so switching back works.
const ATTRS = ['placeholder', 'aria-label', 'title']
export function translatePage(root = document.body) {
  document.documentElement.lang = lang
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => n.parentElement?.closest('script,style,[data-no-i18n]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  })
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const original = n.__en ?? n.nodeValue, key = original.trim()
    if (!key || !(key in te)) continue
    n.__en = original
    n.nodeValue = original.replace(key, T(key))
  }
  for (const el of root.querySelectorAll('[placeholder],[aria-label],[title]')) for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue
    el.__en ??= {}
    const original = el.__en[a] ?? el.getAttribute(a)
    if (!(original in te)) continue
    el.__en[a] = original
    el.setAttribute(a, T(original))
  }
}
export function setLang(code) {
  if (!LANGS.some((l) => l.code === code)) return
  lang = code
  try { localStorage.setItem(KEY, code) } catch { /* storage blocked */ }
}

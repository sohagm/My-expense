export interface DesignationItem {
  id: string;
  nameBn: string;
  nameEn: string;
  code?: string;
}

export interface DesignationCategory {
  categoryId: string;
  categoryTitleBn: string;
  categoryTitleEn: string;
  badgeBn: string;
  badgeEn: string;
  badgeColor: string;
  grades: {
    gradeId: string;
    gradeTitleBn: string;
    gradeTitleEn: string;
    items: DesignationItem[];
  }[];
}

export const BANGLADESH_DESIGNATIONS_DATA: DesignationCategory[] = [
  {
    categoryId: 'schedule-ka',
    categoryTitleBn: 'তফসিল ‘ক’ : কারখানা ও উৎপাদন শাখা (গার্মেন্টস / শিল্প শ্রমিক ও অপারেটর)',
    categoryTitleEn: "Schedule 'A': Factory & Production (Workers & Operators)",
    badgeBn: 'তফসিল ‘ক’ (উৎপাদন)',
    badgeEn: 'Schedule A (Production)',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    grades: [
      {
        gradeId: 'ka-grade-1',
        gradeTitleBn: 'গ্রেড-১ (প্রধান কারিগরি ও মাস্টার পর্যায়)',
        gradeTitleEn: 'Grade 1 (Chief Technical & Master Level)',
        items: [
          { id: 'pattern-master', nameBn: 'প্যাটার্ন মাস্টার (Pattern Master)', nameEn: 'Pattern Master' },
          { id: 'chief-mechanic', nameBn: 'চিফ মেকানিক / চিফ টেকনিশিয়ান (Chief Mechanic / Technician)', nameEn: 'Chief Mechanic / Technician' },
          { id: 'chief-qc', nameBn: 'চিফ কোয়ালিটি কন্ট্রোলার (Chief Quality Controller)', nameEn: 'Chief Quality Controller' },
          { id: 'sample-master', nameBn: 'স্যাম্পল মাস্টার (Sample Master)', nameEn: 'Sample Master' },
          { id: 'senior-supervisor', nameBn: 'সিনিয়র সুপারভাইজার (Senior Production Supervisor)', nameEn: 'Senior Production Supervisor' },
          { id: 'chief-electrician', nameBn: 'চিফ ইলেকট্রিশিয়ান / প্ল্যান্ট ইঞ্জিনিয়ার', nameEn: 'Chief Electrician / Plant Technician' },
        ],
      },
      {
        gradeId: 'ka-grade-2',
        gradeTitleBn: 'গ্রেড-২ (দক্ষ টেকনিশিয়ান, কাটিং মাস্টার ও সুপারভাইজার)',
        gradeTitleEn: 'Grade 2 (Skilled Technician, Cutting Master & Supervisor)',
        items: [
          { id: 'line-supervisor', nameBn: 'লাইন সুপারভাইজার (Line Supervisor / Floor In-Charge)', nameEn: 'Line Supervisor' },
          { id: 'cutting-master', nameBn: 'কাটিং মাস্টার (Cutting Master)', nameEn: 'Cutting Master' },
          { id: 'mechanic', nameBn: 'মেকানিক / ইলেকট্রিশিয়ান (Mechanic / Electrician)', nameEn: 'Mechanic / Electrician' },
          { id: 'sample-maker', nameBn: 'স্যাম্পল মেকার (Sample Maker / Tailor)', nameEn: 'Sample Maker' },
          { id: 'senior-qc-inspector', nameBn: 'সিনিয়র কোয়ালিটি ইন্সপেক্টর (Senior QC Inspector)', nameEn: 'Senior QC Inspector' },
          { id: 'dyeing-master', nameBn: 'ডাইং মাস্টার / কালার ম্যাচিং স্পেশালিস্ট', nameEn: 'Dyeing Master / Color Matcher' },
          { id: 'knitting-master', nameBn: 'নিটিং মাস্টার / সার্কুলার অপারেটর মাস্টার', nameEn: 'Knitting Master' },
          { id: 'boiler-operator', nameBn: 'বয়লার অপারেটর (সার্টিফাইড)', nameEn: 'Certified Boiler Operator' },
        ],
      },
      {
        gradeId: 'ka-grade-3',
        gradeTitleBn: 'গ্রেড-৩ (সিনিয়র ও দক্ষ অপারেটর)',
        gradeTitleEn: 'Grade 3 (Senior & Skilled Operator)',
        items: [
          { id: 'sr-sewing-operator', nameBn: 'সিনিয়র সুইং অপারেটর (Senior Sewing Machine Operator)', nameEn: 'Senior Sewing Machine Operator' },
          { id: 'sr-iron-man', nameBn: 'সিনিয়র আয়রনম্যান (Senior Iron Man / Presser)', nameEn: 'Senior Iron Man' },
          { id: 'sr-cutter-spreader', nameBn: 'সিনিয়র কাটার ও স্প্রেডার (Senior Fabric Cutter & Spreader)', nameEn: 'Senior Fabric Cutter & Spreader' },
          { id: 'sr-finishing-operator', nameBn: 'সিনিয়র ফিনিশিং অপারেটর (Senior Finishing Operator)', nameEn: 'Senior Finishing Operator' },
          { id: 'sr-qc-checker', nameBn: 'সিনিয়র কোয়ালিটি চেকার (Senior Quality Checker)', nameEn: 'Senior Quality Checker' },
          { id: 'sr-printing-operator', nameBn: 'সিনিয়র স্ক্রিন/ডিজিটাল প্রিন্টিং অপারেটর', nameEn: 'Senior Printing Operator' },
          { id: 'sr-embroidery-operator', nameBn: 'সিনিয়র এমব্রয়ডারি মেশিন অপারেটর', nameEn: 'Senior Embroidery Operator' },
          { id: 'sr-packer', nameBn: 'সিনিয়র প্যাকার (Senior Packer / Carton In-Charge)', nameEn: 'Senior Packer' },
        ],
      },
      {
        gradeId: 'ka-grade-4',
        gradeTitleBn: 'গ্রেড-৪ (সাধারণ অপারেটর ও সহকারী কারিগর)',
        gradeTitleEn: 'Grade 4 (General Operator & Assistant Craftsman)',
        items: [
          { id: 'gen-sewing-operator', nameBn: 'জেনারেল সুইং মেশিন অপারেটর (Sewing Operator - Plain/Overlock)', nameEn: 'General Sewing Machine Operator' },
          { id: 'special-machine-op', nameBn: 'স্পেশাল মেশিন অপারেটর (Kansai / Flatlock / Button Hole / Feed off Arm)', nameEn: 'Special Machine Operator' },
          { id: 'gen-ironman', nameBn: 'সাধারণ আয়রনম্যান (General Iron Man)', nameEn: 'General Iron Man' },
          { id: 'gen-finishing-op', nameBn: 'ফিনিশিং অপারেটর (General Finishing Operator)', nameEn: 'General Finishing Operator' },
          { id: 'cutting-operator', nameBn: 'কাটিং অপারেটর / মার্কারম্যান (Cutting Operator / Marker Man)', nameEn: 'Cutting Operator' },
          { id: 'quality-checker', nameBn: 'কোয়ালিটি চেকার / অডিটর (Quality Checker / Line QC)', nameEn: 'Quality Checker' },
          { id: 'tagging-folder-op', nameBn: 'ট্যাগিং, বারকোড ও ফোল্ডিং অপারেটর', nameEn: 'Tagging & Folding Operator' },
          { id: 'sr-helper', nameBn: 'সিনিয়র হেল্পার (Senior Assistant / Line Feeder)', nameEn: 'Senior Production Helper' },
        ],
      },
      {
        gradeId: 'ka-grade-5',
        gradeTitleBn: 'গ্রেড-৫ (সাধারণ সহকারী ও হেল্পার)',
        gradeTitleEn: 'Grade 5 (General Helper & Assistant)',
        items: [
          { id: 'sewing-helper', nameBn: 'সুইং হেল্পার (Sewing Line Helper)', nameEn: 'Sewing Line Helper' },
          { id: 'cutting-helper', nameBn: 'কাটিং সেকশন হেল্পার (Cutting Helper)', nameEn: 'Cutting Helper' },
          { id: 'finishing-helper', nameBn: 'ফিনিশিং সেকশন হেল্পার (Finishing Helper)', nameEn: 'Finishing Helper' },
          { id: 'packing-helper', nameBn: 'প্যাকিং ও কার্টনিং হেল্পার (Packing Helper)', nameEn: 'Packing Helper' },
          { id: 'loading-labor', nameBn: 'লোডিং ও আনলোডিং সহকারী / লেবার', nameEn: 'Loading / Unloading Worker' },
          { id: 'thread-cutter', nameBn: 'থ্রেড কাটার / সুতা কাটাই শ্রমিক', nameEn: 'Thread Trimmer / Cutter' },
        ],
      },
      {
        gradeId: 'ka-apprentice',
        gradeTitleBn: 'শিক্ষানবিস পর্যায় (Apprentice / Trainee)',
        gradeTitleEn: 'Apprentice / Trainee Level',
        items: [
          { id: 'trainee-operator', nameBn: 'শিক্ষানবিস সুইং অপারেটর (Trainee Sewing Operator)', nameEn: 'Trainee Sewing Operator' },
          { id: 'trainee-qc', nameBn: 'শিক্ষানবিস কোয়ালিটি চেকার (Trainee QC)', nameEn: 'Trainee QC' },
          { id: 'apprentice-worker', nameBn: 'শিক্ষানবিস সাধারণ শ্রমিক (Apprentice Worker)', nameEn: 'Apprentice Worker' },
        ],
      },
    ],
  },
  {
    categoryId: 'schedule-kha',
    categoryTitleBn: 'তফসিল ‘খ’ : কর্মকর্তা, কর্মচারী, অ্যাডমিন ও বাণিজ্যিক শাখা',
    categoryTitleEn: "Schedule 'B': Staff, Officers, Commercial, Admin & Management",
    badgeBn: 'তফসিল ‘খ’ (কর্মকর্তা/কর্মচারী)',
    badgeEn: 'Schedule B (Staff & Officers)',
    badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
    grades: [
      {
        gradeId: 'kha-grade-1',
        gradeTitleBn: 'গ্রেড-১ ও ২ (ম্যানেজমেন্ট ও বিভাগীয় প্রধান)',
        gradeTitleEn: 'Grade 1 & 2 (Management & Department Heads)',
        items: [
          { id: 'factory-manager', nameBn: 'ফ্যাক্টরি ম্যানেজার (Factory Manager / AGM)', nameEn: 'Factory Manager' },
          { id: 'production-manager', nameBn: 'প্রোডাকশন ম্যানেজার (Production Manager - PM)', nameEn: 'Production Manager' },
          { id: 'qa-manager', nameBn: 'কোয়ালিটি অ্যাসিওরেন্স ম্যানেজার (Quality Assurance / QA Manager)', nameEn: 'QA Manager' },
          { id: 'hr-admin-manager', nameBn: 'এইচআর ও অ্যাডমিন ম্যানেজার (HR & Admin Manager)', nameEn: 'HR & Admin Manager' },
          { id: 'merchandising-manager', nameBn: 'মার্চেন্ডাইজিং ম্যানেজার (Merchandising Manager)', nameEn: 'Merchandising Manager' },
          { id: 'commercial-manager', nameBn: 'কমার্শিয়াল ম্যানেজার (Commercial Manager)', nameEn: 'Commercial Manager' },
          { id: 'chief-accountant', nameBn: 'চিফ অ্যাকাউন্ট্যান্ট / অর্থ কর্মকর্তা (Chief Accountant / Finance Head)', nameEn: 'Chief Accountant' },
          { id: 'compliance-manager', nameBn: 'কমপ্লায়েন্স ও অডিট ম্যানেজার (Compliance Manager)', nameEn: 'Compliance Manager' },
          { id: 'ie-planning-manager', nameBn: 'আইই ও প্ল্যানিং ম্যানেজার (Industrial Engineering / IE Manager)', nameEn: 'IE & Planning Manager' },
        ],
      },
      {
        gradeId: 'kha-grade-3',
        gradeTitleBn: 'গ্রেড-৩ (অফিসার, এক্সিকিউটিভ ও ইন-চার্জ পর্যায়)',
        gradeTitleEn: 'Grade 3 (Officers, Executives & In-Charge)',
        items: [
          { id: 'computer-operator-gr3', nameBn: 'কম্পিউটার অপারেটর (Computer Operator)', nameEn: 'Computer Operator' },
          { id: 'jr-computer-operator-gr3', nameBn: 'জুনিয়র কম্পিউটার অপারেটর (Junior Computer Operator)', nameEn: 'Junior Computer Operator' },
          { id: 'sr-merchandiser', nameBn: 'সিনিয়র মার্চেন্ডাইজার (Senior Merchandiser)', nameEn: 'Senior Merchandiser' },
          { id: 'merchandiser', nameBn: 'মার্চেন্ডাইজার (Merchandiser / Asst. Merchandiser)', nameEn: 'Merchandiser' },
          { id: 'hr-officer', nameBn: 'এইচআর অফিসার / এক্সিকিউটিভ (HR Officer / Executive)', nameEn: 'HR Officer' },
          { id: 'compliance-officer', nameBn: 'কমপ্লায়েন্স অফিসার (Social & Safety Compliance Officer)', nameEn: 'Compliance Officer' },
          { id: 'accounts-officer', nameBn: 'অ্যাকাউন্টস অফিসার (Accounts & Payroll Officer)', nameEn: 'Accounts Officer' },
          { id: 'commercial-officer', nameBn: 'কমার্শিয়াল অফিসার (Commercial / Export-Import Officer)', nameEn: 'Commercial Officer' },
          { id: 'store-incharge', nameBn: 'স্টোর ইন-চার্জ / অফিসার (Fabric / Accessories Store In-Charge)', nameEn: 'Store In-Charge' },
          { id: 'timekeeper-officer', nameBn: 'টাইম কিপার / পিএমআইএস অফিসার (Time Keeper / Attendance Officer)', nameEn: 'Time Keeper Officer' },
          { id: 'ie-officer', nameBn: 'আইই অফিসার / স্টাডি এক্সিকিউটিভ (IE Officer / Work Study)', nameEn: 'IE Officer' },
          { id: 'shift-incharge', nameBn: 'শিফট ইন-চার্জ (Shift In-Charge / Floor In-Charge)', nameEn: 'Shift In-Charge' },
          { id: 'it-officer', nameBn: 'আইটি ও নেটওয়ার্ক অফিসার (IT & Network Officer)', nameEn: 'IT Officer' },
          { id: 'security-incharge', nameBn: 'সিকিউরিটি ইন-চার্জ / চিফ সিকিউরিটি অফিসার', nameEn: 'Chief Security Officer' },
        ],
      },
      {
        gradeId: 'kha-grade-4',
        gradeTitleBn: 'গ্রেড-৪ (সহকারী অফিসার, ক্লার্ক ও সাপোর্ট স্টাফ)',
        gradeTitleEn: 'Grade 4 (Assistant Officers, Clerks & Support Staff)',
        items: [
          { id: 'office-assistant', nameBn: 'অফিস সহকারী / ক্লার্ক (Office Assistant / General Clerk)', nameEn: 'Office Assistant' },
          { id: 'computer-data-entry-op', nameBn: 'কম্পিউটার ডাটা এন্ট্রি অপারেটর (Data Entry Operator)', nameEn: 'Data Entry Operator' },
          { id: 'store-keeper', nameBn: 'জুনিয়র স্টোর কিপার (Junior Store Keeper)', nameEn: 'Junior Store Keeper' },
          { id: 'dispatch-clerk', nameBn: 'ডিসপ্যাচ ও চালান ক্লার্ক (Dispatch Clerk)', nameEn: 'Dispatch Clerk' },
          { id: 'receptionist', nameBn: 'টেলিফোন / রিসিপশনিস্ট / ফ্রন্ট ডেস্ক এক্সিকিউটিভ', nameEn: 'Receptionist / Front Desk' },
          { id: 'medical-assistant', nameBn: 'মেডিকেল অ্যাসিস্ট্যান্ট / নার্স (Factory Nurse / Paramedic)', nameEn: 'Medical Assistant / Nurse' },
          { id: 'welfare-officer', nameBn: 'ওয়েলফেয়ার অফিসার (Worker Welfare Officer)', nameEn: 'Worker Welfare Officer' },
        ],
      },
      {
        gradeId: 'kha-grade-5',
        gradeTitleBn: 'গ্রেড-৫ (সহায়ক কর্মচারী, নিরাপত্তা ও সার্ভিস স্টাফ)',
        gradeTitleEn: 'Grade 5 (Security, Driver & Service Staff)',
        items: [
          { id: 'driver', nameBn: 'হেভি / লাইট ড্রাইভার (Company Driver)', nameEn: 'Company Driver' },
          { id: 'security-guard', nameBn: 'সিকিউরিটি গার্ড (Security Guard)', nameEn: 'Security Guard' },
          { id: 'gate-keeper', nameBn: 'গেট কিপার / দারোয়ান (Gate Keeper)', nameEn: 'Gate Keeper' },
          { id: 'peon-office-boy', nameBn: 'অফিস বয় / পিওন / মেসেঞ্জার (Office Boy / Peon)', nameEn: 'Office Boy / Peon' },
          { id: 'cleaner-sweeper', nameBn: 'ক্লিনার / সুইপার (Cleaning & Sanitation Staff)', nameEn: 'Cleaner / Sweeper' },
          { id: 'cook-mess-boy', nameBn: 'বাবুর্চি / মেস বয় / কিচেন স্টাফ (Cook / Kitchen Staff)', nameEn: 'Cook / Mess Boy' },
          { id: 'gardener', nameBn: 'মালি / গার্ডেনার (Gardener)', nameEn: 'Gardener' },
        ],
      },
    ],
  },
  {
    categoryId: 'general-industrial',
    categoryTitleBn: 'অন্যান্য শিল্প, টেক্সটাইল ও কর্পোরেট প্রতিষ্ঠান',
    categoryTitleEn: 'Other Industrial, Textile & Corporate Establishments',
    badgeBn: 'অন্যান্য শিল্প',
    badgeEn: 'Other Industrial',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    grades: [
      {
        gradeId: 'gen-engineering',
        gradeTitleBn: 'প্রকৌশল ও কারিগরি পদবী',
        gradeTitleEn: 'Engineering & Technical Designations',
        items: [
          { id: 'textile-engineer', nameBn: 'টেক্সটাইল ইঞ্জিনিয়ার (Textile Engineer)', nameEn: 'Textile Engineer' },
          { id: 'mechanical-engineer', nameBn: 'মেকানিক্যাল ইঞ্জিনিয়ার (Mechanical Engineer)', nameEn: 'Mechanical Engineer' },
          { id: 'electrical-engineer', nameBn: 'ইলেকট্রিক্যাল ইঞ্জিনিয়ার (Electrical Engineer)', nameEn: 'Electrical Engineer' },
          { id: 'graphics-fashion-designer', nameBn: 'গ্রাফিক্স ও ফ্যাশন ডিজাইনার (Fashion / Graphic Designer)', nameEn: 'Fashion / Graphic Designer' },
          { id: 'cad-cam-operator', nameBn: 'ক্যাড/ক্যাম অপারেটর (CAD / CAM Pattern Specialist)', nameEn: 'CAD / CAM Specialist' },
        ],
      },
      {
        gradeId: 'gen-corporate',
        gradeTitleBn: 'সেলস, মার্কেটিং ও সাপ্লাই চেইন',
        gradeTitleEn: 'Sales, Marketing & Supply Chain',
        items: [
          { id: 'sales-marketing-exec', nameBn: 'সেলস ও মার্কেটিং এক্সিকিউটিভ (Sales & Marketing)', nameEn: 'Sales & Marketing Executive' },
          { id: 'supply-chain-exec', nameBn: 'সাপ্লাই চেইন ও প্রকিউরমেন্ট অফিসার (Supply Chain / Procurement)', nameEn: 'Supply Chain Officer' },
          { id: 'audit-officer', nameBn: 'ইন্টারনাল অডিট অফিসার (Internal Audit Officer)', nameEn: 'Internal Audit Officer' },
        ],
      },
    ],
  },
];

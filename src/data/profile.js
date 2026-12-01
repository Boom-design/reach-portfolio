// Edit everything about you here. All sections and the 3D ID card read from this file.
// Photo: put a square-ish image at public/photo.jpg. If it is missing, the card shows your initials.

// Numbered captions for a run of screenshots of the same page: "Admin 1", "Admin 2", ...
const seq = (label, count) => Array.from({ length: count }, (_, i) => (count > 1 ? `${label} ${i + 1}` : label))

export const profile = {
  name: 'Reach Santizo',
  initials: 'RS',
  role: 'Information Technology Student',
  // Hero line "I am a ..." types out each of these in turn.
  typing: ['UI Designer', 'Vibe Coder', 'Future Prompt Engineer'],
  location: 'Cagayan de Oro City, Philippines',
  photo: '/photo.jpg',

  // School shown on the 3D ID card and the lanyard strap.
  school: {
    // The strap prints these words; the first letter of each is gold.
    strapText: 'Southern Philippines College',
    // Lines at the top of the ID card.
    nameLines: ['SOUTHERN DE ORO', 'PHILIPPINES', 'COLLEGE'],
    address: 'JULIO PACANA STREET, LICUAN, CAGAYAN DE ORO CITY',
    logo: '/spc-logo.png',
    maroon: '#7b1b1f',
    gold: '#d4a72c',
  },

  // Text printed on the ID card itself. Remove idNo (set it to '') to hide it.
  idCard: {
    nameLines: ['SANTIZO,', 'REACH SELWYN B.'],
    idNo: '2300985',
    course: 'BSIT-4',
    academicYear: 'AY: 2026-2027',
  },

  // About section photo. On hover (tap on mobile) it reveals aboutHoverPhoto inside the polaroid.
  // If aboutHoverPhoto is missing, the hover effect is turned off.
  aboutPhoto: '/magic.jpg',
  aboutHoverPhoto: '/deadpool.png',

  // "A little about me" section
  about: {
    whoAmI:
      'I am Reach Santizo, an Information Technology student with a strong passion for transforming ideas into elegant, functional, and user-centric digital experiences. My journey in tech is driven by curiosity and a relentless pursuit of excellence.',
    education: {
      degree: 'Bachelor of Science in Information Technology',
      detail: 'Current Student - Focusing on Web Development & Networking',
    },
    careerGoal:
      'To become a Prompt Engineer — the person who knows how to ask. My strength is not memorising syntax; it is breaking a problem down clearly enough that an AI can build it, then judging what comes back and pushing until it is right.',
    favoriteMovie: {
      title: 'Deadpool',
      text: 'The Merc with a Mouth. Loud, funny, and never afraid to break the rules — or the fourth wall.',
      hint: 'Psst… hover over my photo. 👀',
    },
    passions: [
      { label: 'UI/UX Design', emoji: '🎨' },
      { label: 'Web Development', emoji: '💻' },
      { label: 'Cybersecurity', emoji: '🔐' },
      { label: 'PC Building', emoji: '🖥️' },
      { label: 'Gaming', emoji: '🎮' },
      { label: 'Cinematography', emoji: '🎬' },
    ],
  },

  email: 'reachselwynsantizo@gmail.com',
  links: {
    facebook: 'https://www.facebook.com/reach.sant.zo',
    github: 'https://github.com/Boom-design',
    instagram: 'https://www.instagram.com/__winwen/',
  },

  // "My Skills" section
  skills: {
    howICode: {
      title: 'How I Code',
      heading: 'I am a Vibe Coder',
      text: "I don't memorize syntax — I feel the vibe, I prompt, I build. The code works and that's what matters. 😎",
    },
    technical: [
      { icon: '💻', title: 'Front-End Developer', text: 'Building responsive, modern, and visually stunning web interfaces.' },
      { icon: '🎨', title: 'UI Designer', text: 'Designing clean, intuitive, and aesthetic user interfaces.' },
      { icon: '🌐', title: 'Networking', text: 'Understanding network infrastructure, protocols, and configurations.' },
      { icon: '🧩', title: 'Problem Solving', text: 'Breaking down complex problems and finding creative solutions.' },
    ],
    // `proof` is the achievement shown under each soft skill.
    soft: [
      {
        icon: '🤝',
        title: 'Teamwork',
        text: 'Working with a group toward one result, on court and on set.',
        proofIcon: '🏆',
        proof: 'Champion, Badminton Mix — SPC IT Days 2026',
      },
      {
        icon: '💬',
        title: 'Communication',
        text: 'Explaining technical work clearly to people who do not write code.',
        proofIcon: '🎬',
        proof: 'Film pitching and crew direction, SineMulat Film Fest 2026',
      },
      {
        icon: '💡',
        title: 'Creativity',
        text: 'Finding the angle nobody expected, then making it land.',
        proofIcon: '🏆',
        proof: 'Most Original Story and Best Plot Twist — SineMulat Film Fest 2026',
      },
      {
        icon: '🔍',
        title: 'Attention to Detail',
        text: 'Caring about the frame, the cut, and the pixel nobody else noticed.',
        proofIcon: '🏆',
        proof: 'Best Cinematography and Best Film Editing — SineMulat Film Fest 2026',
      },
      {
        icon: '🔄',
        title: 'Adaptability',
        text: 'Picking up an unfamiliar tool and shipping with it anyway.',
        proofIcon: '⚡',
        proof: 'Vibe coding — prompt, build, adjust, ship',
      },
      {
        icon: '📚',
        title: 'Continuous Learning',
        text: 'Showing up for the seminar even when attendance is not required.',
        proofIcon: '📜',
        proof: 'Four IT Assembly Seminar certificates — SPC College of Computer Studies',
      },
    ],
  },

  // "Academic Journey" timeline, oldest first. Finished years get a check mark as you scroll;
  // the one marked `current` shows as in progress.
  journey: [
    {
      period: '2023 – 2024',
      title: 'First Year',
      text: 'Introduction to computing, basic programming concepts, and the fundamentals of IT infrastructure and logic formulation.',
      tags: ['Computing Fundamentals', 'Programming Basics', 'IT Infrastructure', 'Logic Formulation'],
    },
    {
      period: '2024 – 2025',
      title: 'Second Year',
      text: 'Deep dive into object-oriented programming, database management systems (MySQL), and fundamental web development (HTML, CSS, JS, PHP).',
      tags: ['OOP', 'MySQL', 'HTML', 'CSS', 'JavaScript', 'PHP'],
    },
    {
      period: '2025 – 2026',
      title: 'Third Year',
      text: 'Focused on advanced technologies: full-stack development with the Laravel framework, event-driven programming through a Python game, the Internet of Things (IoT), Multimedia, and Information Assurance and Security 2.',
      tags: ['Laravel', 'Python', 'Event-Driven Programming', 'IoT', 'Multimedia', 'Info Assurance 2'],
    },
    {
      period: '2026 – 2027',
      title: 'Fourth Year',
      text: 'Currently in the first semester, building our Capstone Project alongside App Development, Technopreneurship, and Artificial Intelligence. On-the-Job Training (OJT) comes next in the second semester.',
      tags: ['Capstone', 'App Development', 'Technopreneurship', 'Artificial Intelligence'],
      next: 'Up next: OJT — 2nd Semester',
      current: true,
    },
  ],

  // "Systems I've Built". Screenshots live in public/systems/<folder>/NN.jpg with small copies in
  // public/systems/<folder>/thumbs/. The first screenshot is the card cover; "View more" opens them all.
  // `link` (optional) adds a "Visit live site" button. `team` lists who built it (`role` optional,
  // `me: true` marks you); a team of one shows as a solo project.
  systems: [
    {
      title: 'PESO CDO Job Management System',
      subject: 'Capstone Project · 4th Year',
      text: 'A web-based job management system for the Public Employment Service Office of Cagayan de Oro. Jobseekers register and apply for vacancies, companies post job requests and schedule interviews, and PESO staff run job fairs, job vacancies, and local and overseas registrations from their own portals, with an admin overseeing everything.',
      tags: ['Capstone', 'Deployed', 'Role-Based Portals', 'Job Fairs', 'NSRP Registration'],
      link: 'https://pesocdo.online',
      folder: 'peso',
      team: [
        { name: 'Reach Selwyn Santizo', role: 'Programmer', me: true },
        { name: 'Renier Je Rivas', role: 'System Analyst' },
        { name: 'Kesey Deceirdo', role: 'Project Manager' },
        { name: 'Laira Tagarao', role: 'Technical Writer' },
      ],
      captions: [
        ...seq('Landing page', 3),
        'Login',
        'Jobseeker registration',
        ...seq('Company registration', 4),
        ...seq('Jobseeker portal', 5),
        ...seq('Employer portal', 7),
        ...seq('Job Vacancy staff portal', 7),
        ...seq('Job Fair staff portal', 8),
        ...seq('LRA staff portal (local registrations)', 10),
        ...seq('SRA staff portal (overseas registrations)', 11),
        ...seq('Admin portal', 11),
      ],
    },
    {
      title: 'FarmVest',
      subject: 'App Development · 4th Year',
      text: 'A farm investment and equipment rental platform. Farmers post livestock projects to raise funds, rent equipment from the FarmVest fleet by the day, post progress updates and check weather advisories. Investors browse projects and monitor their investments, while admins manage users, the fleet, rentals, transactions and reports.',
      tags: ['Investments', 'Equipment Rental', 'Admin Dashboard', 'Chatbot', 'Weather Advisory'],
      folder: 'farmvest',
      team: [{ name: 'Reach Selwyn Santizo', me: true }],
      captions: [
        'Landing page',
        'Login',
        'Registration',
        'Customer dashboard',
        'Browse projects',
        'My investments',
        'My projects',
        'Rent equipment',
        'My rentals',
        'Progress monitoring',
        'Progress updates',
        'Weather advisory',
        'Chatbot',
        'Customer reports',
        'Customer account',
        'Admin dashboard',
        'User management',
        'Livestock projects',
        'Investment transactions',
        'Equipment fleet',
        'Rental bookings',
        'Admin reports',
        'Admin account',
      ],
    },
    {
      title: 'ParcelPadala',
      subject: 'Internet of Things (IoT) · 3rd Year',
      text: 'A parcel delivery service website: door-to-door pickup and delivery, local and cargo rates by weight, cash on delivery, real-time tracking and 24/7 support.',
      tags: ['IoT', 'Delivery', 'Real-Time Tracking', 'Rates'],
      folder: 'parcel',
      team: [{ name: 'Reach Selwyn Santizo', me: true }, { name: 'Renier Je Rivas' }],
      captions: ['Home', 'Delivery rates', 'Our services', 'Our work'],
    },
    {
      title: 'Grand Affairs',
      subject: 'Laravel 2 · 3rd Year',
      text: 'A premium event management system for weddings, christenings, corporate events and more. Customers browse event packages, venues and food menus and track their bookings; staff handle assigned events, and the secretary panel manages bookings, payments, remittances and reports.',
      tags: ['Laravel', 'PHP', 'MySQL', 'Bookings', 'Role-Based Panels'],
      folder: 'events',
      team: [{ name: 'Reach Selwyn Santizo', me: true }],
      captions: ['Home', 'Event packages', 'Staff — assigned events', 'Customer bookings', 'Secretary — remittances', 'Remittance payment'],
    },
  ],

  // "My Projects". Each one shows an image, a description and a row of facts.
  // `badge` shows above the description, `points` adds a bullet list, `imageBg: 'light'` puts the image on white.
  // Fact icons: film, calendar, trophy, clapper, pen, star, play.
  projects: [
    {
      title: 'Replaying You',
      badge: 'Champion',
      text: 'A psychological drama about a grieving boy trapped in his own delusions. Unable to accept the loss of his girlfriend, he constantly replays his memories of her, blurring the fragile line between the past and reality.',
      image: '/projects/replaying-you.jpg',
      thumb: '/projects/replaying-you-thumb.jpg',
      imageAlt: 'Replaying You movie poster',
      team: [
        { name: 'Reach Selwyn Santizo', me: true },
        { name: 'Neca Subasos' },
        { name: 'Luther Malolot' },
        { name: 'Daniel Garcia' },
        { name: 'Kevin Agbo' },
        { name: 'Rafael Balaquiao' },
      ],
      facts: [
        { icon: 'film', label: 'Short Film' },
        { icon: 'calendar', label: '2026' },
        { icon: 'trophy', label: 'Champion' },
        { icon: 'clapper', label: 'Multimedia' },
      ],
      // Optional screening block below the project cards, linked from this card.
      screening: {
        id: 'replaying-you',
        tagline: 'In reality, he’s alone. In his mind she never left.',
        videos: [
          {
            title: 'Official Trailer',
            duration: '0:58',
            src: '/projects/replaying-you-trailer.mp4',
            poster: '/projects/replaying-you-trailer.jpg',
          },
        ],
      },
    },
    {
      title: 'Sa Likod ng Ngiti',
      text: 'A powerful trailer that reveals the hidden story behind a smile. This film preview captures emotion, tension, and the true meaning of what lies sa likod ng ngiti.',
      image: '/projects/sa-likod-ng-ngiti.jpg',
      thumb: '/projects/sa-likod-ng-ngiti-thumb.jpg',
      imageAlt: 'Sa Likod ng Ngiti trailer still',
      team: [
        { name: 'Reach Selwyn Santizo', me: true },
        { name: 'Neca Subasos' },
        { name: 'Daniel Garcia' },
        { name: 'Lourdey Fe Garcia' },
        { name: 'Annaliza Bolo' },
        { name: 'Kenmark Melecio' },
        { name: 'Rafael Balaquiao' },
      ],
      facts: [
        { icon: 'play', label: 'Trailer' },
        { icon: 'calendar', label: '2026' },
        { icon: 'clapper', label: 'Multimedia' },
      ],
      screening: {
        id: 'sa-likod-ng-ngiti',
        tagline:
          'A powerful trailer that reveals the hidden story behind a smile. This film preview captures emotion, tension, and the true meaning of what lies sa likod ng ngiti.',
        videos: [
          {
            title: 'Official Trailer',
            duration: '1:01',
            src: '/projects/sa-likod-ng-ngiti-trailer.mp4',
            poster: '/projects/sa-likod-ng-ngiti.jpg',
          },
        ],
      },
    },
    {
      title: 'Personal Logo',
      heading: 'The Meaning Behind the Mark',
      text: 'My name is Reach, so the logo is built around exactly that: reaching. The word runs through the body of a horse in full stride, an animal that only moves forward.',
      points: [
        { emoji: '🐎', text: 'The horse is drive and endurance, the long work of getting somewhere.' },
        { emoji: '🪽', text: 'The wings are for going further than where I started.' },
        { emoji: '✨', text: 'The stars are the things I want out of life, the goals I keep running toward.' },
      ],
      image: '/projects/reach-logo.jpg',
      thumb: '/projects/reach-logo-thumb.jpg',
      imageAlt: 'Reach personal logo: a winged horse with the word REACH in its body',
      imageBg: 'light',
      facts: [
        { icon: 'pen', label: 'Logo Design' },
        { icon: 'star', label: 'Personal Branding' },
      ],
    },
  ],

  // "Certificates" block at the end of Projects. Images live in public/certificates/<id>.jpg
  // (small copies in thumbs/). `featured` lists the three shown first; "View more" opens all, by tab.
  // `date` and `venue` are as printed on each certificate.
  certificates: {
    featured: ['best-film', 'most-original-story', 'best-cinematography'],
    tabs: ['Multimedia', 'Seminar', 'Sports'],
    items: [
      // Multimedia — SineMulat Film Fest 2026
      {
        id: 'best-film',
        category: 'Multimedia',
        title: 'Best Film (Grand Winner)',
        event: 'SineMulat Film Fest 2026',
        date: 'May 8, 2026',
        venue: 'SPC New AVR',
        text: 'The festival’s top prize, won by our short film Replaying You for outstanding excellence in storytelling, direction, acting and overall film production.',
      },
      {
        id: 'most-original-story',
        category: 'Multimedia',
        title: 'Most Original Story',
        event: 'SineMulat Film Fest 2026',
        date: 'May 8, 2026',
        venue: 'SPC New AVR',
        text: 'In recognition of exceptional creativity, freshness of concept and originality in storytelling.',
      },
      {
        id: 'best-cinematography',
        category: 'Multimedia',
        title: 'Best Cinematography',
        event: 'SineMulat Film Fest 2026',
        date: 'May 8, 2026',
        venue: 'SPC New AVR',
        text: 'In recognition of outstanding camera work, framing, composition and visual storytelling.',
      },
      {
        id: 'best-film-editing',
        category: 'Multimedia',
        title: 'Best Film Editing',
        event: 'SineMulat Film Fest 2026',
        date: 'May 8, 2026',
        venue: 'SPC New AVR',
        text: 'In recognition of excellent pacing, seamless transitions and effective scene construction.',
      },
      {
        id: 'best-plot-twist',
        category: 'Multimedia',
        title: 'Best Plot Twist',
        event: 'SineMulat Film Fest 2026',
        date: 'May 8, 2026',
        venue: 'SPC New AVR',
        text: 'In recognition of a surprising and well-executed story turn that added impact and excitement.',
      },
      {
        id: 'most-emotional-film',
        category: 'Multimedia',
        title: 'Most Emotional Film',
        event: 'SineMulat Film Fest 2026',
        date: 'May 8, 2026',
        venue: 'SPC New AVR',
        text: 'In recognition of its powerful emotional impact and meaningful connection with the audience.',
      },
      {
        id: 'most-inspiring-film',
        category: 'Multimedia',
        title: 'Most Inspiring Film',
        event: 'SineMulat Film Fest 2026',
        date: 'May 8, 2026',
        venue: 'SPC New AVR',
        text: 'In recognition of its uplifting message and meaningful inspiration to the audience.',
      },
      {
        id: 'best-movie-poster-design',
        category: 'Multimedia',
        title: 'Best Movie Poster Design',
        event: 'SineMulat Film Fest 2026',
        date: 'May 8, 2026',
        venue: 'SPC New AVR',
        text: 'In recognition of exceptional creativity, visual appeal and effective representation of the film through poster design.',
      },
      {
        id: 'best-theme-song',
        category: 'Multimedia',
        title: 'Best Theme Song',
        event: 'SineMulat Film Fest 2026',
        date: 'May 8, 2026',
        venue: 'SPC New AVR',
        text: 'In recognition of outstanding musical creativity and its contribution to the mood, emotion and spirit of the film.',
      },

      // Seminar — IT Assembly Seminars, SPC College of Computer Studies
      {
        id: 'code-your-finances',
        category: 'Seminar',
        title: 'Code Your Finances',
        event: 'IT Assembly Seminar',
        date: 'February 14, 2026',
        venue: 'Demiren Hotel, Cagayan de Oro City',
        text: 'Certificate of Attendance for “Code Your Finances: Building Financial Health for Future IT Professionals.”',
      },
      {
        id: 'fit-to-code',
        category: 'Seminar',
        title: 'Fit to Code',
        event: 'IT Assembly Seminar',
        date: 'February 14, 2026',
        venue: 'Demiren Hotel, Cagayan de Oro City',
        text: 'Certificate of Attendance for “Fit to Code: The Role of Physical Health in IT Productivity and Career Longevity.”',
      },
      {
        id: 'cybersecurity',
        category: 'Seminar',
        title: 'Cybersecurity Awareness',
        event: 'IT Assembly Seminar',
        date: 'August 20, 2026',
        venue: 'Iñigo Private Resort, Cagayan de Oro City',
        text: 'Certificate of Attendance for “Future: Cybersecurity Awareness, Data Privacy, and Digital Responsibility for Future IT Professionals.”',
      },
      {
        id: 'it-career-ai',
        category: 'Seminar',
        title: 'IT Career in the Age of AI',
        event: 'IT Assembly Seminar',
        date: 'August 20, 2026',
        venue: 'Iñigo Private Resort, Cagayan de Oro City',
        text: 'Certificate of Attendance for “Building an IT Career in the Age of Artificial Intelligence.”',
      },

      // Sports
      {
        id: 'badminton-mix',
        category: 'Sports',
        title: 'Champion — Badminton Mix',
        event: 'SPC IT Days 2026',
        date: 'February 14, 2026',
        venue: 'Demiren Hotel, Cagayan de Oro City',
        text: 'Certificate of Recognition from the SPC College of Computer Studies for winning the Badminton Mix event during the IT Days 2026 celebration, held February 11–12, 2026 at the SPC Campus.',
      },
      {
        id: 'badminton-assembly',
        category: 'Sports',
        title: 'Champions for Badminton (1st Place)',
        event: 'BSIT Assembly',
        date: 'February 14, 2026',
        venue: 'Demiren Hotel, Cagayan de Oro City',
        text: 'Awarded at the BSIT Assembly “Tech-Athlon 2026: Connected by Code, Driven by IT Spirit.”',
      },
    ],
  },

  // Curriculum vitae: shown from "View more" in the About section and saved as public/cv/Reach-Santizo-CV.pdf.
  // After editing this, run `npm run cv` to rebuild the downloadable PDF.
  cv: {
    name: 'Reach Selwyn B. Santizo',
    title: 'BS Information Technology Student',
    photo: '/cv/reach-photo.jpg',
    pdf: '/cv/Reach-Santizo-CV.pdf',
    contact: {
      address: 'Zone 8 Brgy. Cugman, Cagayan de Oro City',
      phone: '09936835143',
      email: 'reachselwynsantizo@gmail.com',
    },
    objective:
      "As a graduating BSIT student, I aim to obtain an entry-level IT position in a dynamic organization where I can utilize my skills in web development, systems analysis, and troubleshooting. I am committed to delivering quality work, adapting quickly to new technologies, and working effectively with a team to help achieve the organization's objectives.",
    personal: [
      ['Date of Birth', 'July 26, 2005'],
      ['Place of Birth', 'Cagayan de Oro City'],
      ['Civil Status', 'Single'],
      ['Sex', 'Male'],
      ['Religion', 'Roman Catholic'],
      ['Weight', '60 kg'],
      ['Height', '5\'5"'],
    ],
    technicalSkills: [
      'Database Management: MySQL',
      'Systems Analysis and Design (flowcharts, ERD, UML diagrams)',
      'Frameworks/Tools: Bootstrap, Laravel, Visual Studio Code, Git/GitHub',
      'Basic Networking (LAN setup, IP configuration)',
    ],
    personalSkills: [
      'Strong problem-solving and analytical thinking',
      'Good communication skills (oral and written)',
      'Quick learner and adaptable to new technologies',
      'Responsible, hardworking, and willing to learn',
    ],
    workExperience: 'None',
    education: [
      {
        level: 'Tertiary',
        school: 'Southern de Oro Philippines College',
        address: 'Julio Pacana Street, Licuan, Cagayan de Oro City',
        years: 'School Year 2023 – 2027 (Undergraduate)',
      },
      {
        level: 'Senior High School',
        school: 'Cugman National High School',
        address: 'Talidhay, Zone 2, Cugman, Cagayan de Oro City, 9000',
        years: 'School Year 2022 – 2023',
      },
      {
        level: 'Secondary',
        school: 'Cugman National High School',
        address: 'Talidhay, Zone 2, Cugman, Cagayan de Oro City, 9000',
        years: 'School Year 2019 – 2020',
      },
      {
        level: 'Elementary',
        school: 'Gusa Elementary School',
        address: 'Purok 2, Gusa, Cagayan de Oro City',
        years: 'School Year 2016 – 2017',
      },
    ],
  },
}

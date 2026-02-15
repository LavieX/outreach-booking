import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.emailLog.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.educator.deleteMany();
  await prisma.emailTemplate.deleteMany();

  // --- Educators ---
  const educators = await Promise.all([
    prisma.educator.create({
      data: { name: "Sarah Martinez", email: "smartinez@denverwater.org" },
    }),
    prisma.educator.create({
      data: { name: "James Chen", email: "jchen@denverwater.org" },
    }),
    prisma.educator.create({
      data: { name: "Maria Rodriguez", email: "mrodriguez@denverwater.org" },
    }),
    prisma.educator.create({
      data: { name: "David Thompson", email: "dthompson@denverwater.org" },
    }),
  ]);

  const [sarah, james, maria, david] = educators;

  // --- Email Templates ---
  const programTemplates = [
    {
      programType: "Get Out the Yuck",
      templateName: "Get Out the Yuck Confirmation",
      subject:
        "Denver Water Educational Program Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a Denver Water educational program! We are excited to visit {{schoolName}} and present "Get Out the Yuck" to your students.

PROGRAM RESOURCES:
- Program Guide: https://denverwater.org/education/get-out-the-yuck
- Student Worksheets will be provided by the educator
- Please ensure access to a sink or water source in the classroom

BOOKING DETAILS:
- Program: Get Out the Yuck
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

WHAT TO EXPECT:
Students will learn about the water treatment process through hands-on activities. They will explore how Denver Water cleans water to make it safe to drink.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least one week before your scheduled program date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
    {
      programType: "Platte River Express",
      templateName: "Platte River Express Confirmation",
      subject:
        "Denver Water Educational Program Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a Denver Water educational program! We are excited to visit {{schoolName}} and present "Platte River Express" to your students.

PROGRAM RESOURCES:
- Program Guide: https://denverwater.org/education/platte-river-express
- Pre-visit materials will be emailed one week prior to the program
- Please have a projector or smartboard available

BOOKING DETAILS:
- Program: Platte River Express
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

WHAT TO EXPECT:
Students will follow the journey of water from the mountains to their tap, learning about Denver Water's collection system and the South Platte River watershed.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least one week before your scheduled program date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
    {
      programType: "Making Water Clean",
      templateName: "Making Water Clean Confirmation",
      subject:
        "Denver Water Educational Program Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a Denver Water educational program! We are excited to visit {{schoolName}} and present "Making Water Clean" to your students.

PROGRAM RESOURCES:
- Program Guide: https://denverwater.org/education/making-water-clean
- Please ensure access to a sink or water source in the classroom
- Lab supplies will be provided by the educator

BOOKING DETAILS:
- Program: Making Water Clean
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

WHAT TO EXPECT:
Students will conduct hands-on experiments to learn about the water treatment process, including filtration, sedimentation, and disinfection.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least one week before your scheduled program date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
    {
      programType: "Tour of Marston Treatment Plant",
      templateName: "Marston Treatment Plant Tour Confirmation",
      subject:
        "Denver Water Tour Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a tour of the Marston Water Treatment Plant! We look forward to welcoming {{schoolName}} students to our facility.

IMPORTANT - LIABILITY WAIVER REQUIRED:
A signed liability waiver is REQUIRED for each student and chaperone attending the tour. Please download, print, and distribute the waiver form:
- Waiver Form: https://denverwater.org/education/tour-waiver
- All signed waivers must be collected and brought to the tour
- Students without a signed waiver will NOT be permitted to participate

PREPARING FOR YOUR VISIT:
- Address: 8101 W Quincy Ave, Littleton, CO 80123
- Arrive 10 minutes early for check-in at the main gate
- All visitors must wear closed-toe shoes (no sandals or flip-flops)
- The tour involves walking approximately 1 mile on paved and gravel surfaces
- Dress appropriately for weather; portions of the tour are outdoors
- Photography is permitted in designated areas only
- No food or drinks allowed inside the treatment facility
- Restrooms are available at the visitor center

BOOKING DETAILS:
- Program: Tour of Marston Treatment Plant
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

WHAT TO EXPECT:
The tour is approximately 90 minutes and covers the full water treatment process from raw water intake to finished water distribution. Students will see coagulation, sedimentation, filtration, and disinfection in action.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least two weeks before your scheduled tour date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
    {
      programType: "Tour of Recycling Plant at Denver Water",
      templateName: "Recycling Plant Tour Confirmation",
      subject:
        "Denver Water Tour Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a tour of the Recycling Plant at Denver Water! We look forward to welcoming {{schoolName}} students to our facility.

IMPORTANT - LIABILITY WAIVER REQUIRED:
A signed liability waiver is REQUIRED for each student and chaperone attending the tour. Please download, print, and distribute the waiver form:
- Waiver Form: https://denverwater.org/education/tour-waiver
- All signed waivers must be collected and brought to the tour
- Students without a signed waiver will NOT be permitted to participate

PREPARING FOR YOUR VISIT:
- Address: 3068 W 1st Ave, Denver, CO 80219
- Arrive 10 minutes early for check-in at the visitor entrance
- All visitors must wear closed-toe shoes (no sandals or flip-flops)
- Hard hats and safety glasses will be provided
- The tour involves walking and climbing stairs
- Dress appropriately for weather; portions of the tour are outdoors
- No food or drinks allowed inside the recycling facility
- Restrooms are available at the visitor center

BOOKING DETAILS:
- Program: Tour of Recycling Plant at Denver Water
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

WHAT TO EXPECT:
The tour is approximately 60 minutes and covers Denver Water's recycled water program. Students will learn how wastewater is treated and recycled for non-potable uses including irrigation and industrial purposes.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least two weeks before your scheduled tour date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
    {
      programType: "Make a Water Filter",
      templateName: "Make a Water Filter Confirmation",
      subject:
        "Denver Water Educational Program Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a Denver Water educational program! We are excited to visit {{schoolName}} and present "Make a Water Filter" to your students.

PROGRAM RESOURCES:
- Program Guide: https://denverwater.org/education/make-a-water-filter
- All materials will be provided by the educator
- Please ensure access to a sink and have paper towels available
- Each student will need a clean workspace (desk or table)

BOOKING DETAILS:
- Program: Make a Water Filter
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

WHAT TO EXPECT:
Students will build their own water filters using everyday materials and test them by filtering dirty water. This hands-on activity teaches about the filtration step in water treatment.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least one week before your scheduled program date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
    {
      programType: "Build-a-Watershed",
      templateName: "Build-a-Watershed Confirmation",
      subject:
        "Denver Water Educational Program Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a Denver Water educational program! We are excited to visit {{schoolName}} and present "Build-a-Watershed" to your students.

PROGRAM RESOURCES:
- Program Guide: https://denverwater.org/education/build-a-watershed
- All materials will be provided by the educator
- Please have newspaper or plastic covering available for desks/tables

BOOKING DETAILS:
- Program: Build-a-Watershed
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

WHAT TO EXPECT:
Students will create their own 3D watershed models and explore how water flows through a watershed, learning about pollution, runoff, and water conservation.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least one week before your scheduled program date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
    {
      programType: "Water Taste Test",
      templateName: "Water Taste Test Confirmation",
      subject:
        "Denver Water Educational Program Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a Denver Water educational program! We are excited to visit {{schoolName}} and present the "Water Taste Test" to your students.

PROGRAM RESOURCES:
- Program Guide: https://denverwater.org/education/water-taste-test
- Small cups will be provided by the educator
- Please ensure access to a water fountain or tap water source

BOOKING DETAILS:
- Program: Water Taste Test
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

WHAT TO EXPECT:
Students will conduct a blind taste test comparing different types of water (tap, filtered, bottled) and learn about water quality, treatment, and why Denver Water is one of the best tasting tap waters in the country.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least one week before your scheduled program date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
    {
      programType: "Cloud in a Bottle",
      templateName: "Cloud in a Bottle Confirmation",
      subject:
        "Denver Water Educational Program Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a Denver Water educational program! We are excited to visit {{schoolName}} and present "Cloud in a Bottle" to your students.

PROGRAM RESOURCES:
- Program Guide: https://denverwater.org/education/cloud-in-a-bottle
- All materials will be provided by the educator
- A darkened room is helpful but not required for the demonstration

BOOKING DETAILS:
- Program: Cloud in a Bottle
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

WHAT TO EXPECT:
Students will learn about the water cycle by creating clouds in bottles and exploring concepts of evaporation, condensation, and precipitation. This engaging demonstration brings weather science to life.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least one week before your scheduled program date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
    {
      programType: "Bug Safari",
      templateName: "Bug Safari Confirmation",
      subject:
        "Denver Water Educational Program Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a Denver Water educational program! We are excited to visit {{schoolName}} and present "Bug Safari" to your students.

PROGRAM RESOURCES:
- Program Guide: https://denverwater.org/education/bug-safari
- All materials including magnifying lenses will be provided
- Please ensure access to an outdoor area with a stream or pond nearby, if possible

BOOKING DETAILS:
- Program: Bug Safari
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

WHAT TO EXPECT:
Students will learn about aquatic macroinvertebrates and how they are used as indicators of water quality. Hands-on sorting and identification activities make this a memorable science experience.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least one week before your scheduled program date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
    {
      programType: "Other",
      templateName: "General Program Confirmation",
      subject:
        "Denver Water Educational Program Confirmation - {{schoolName}} - {{programDate}}",
      body: `Dear {{contactName}},

Thank you for booking a Denver Water educational program! We are excited to work with {{schoolName}}.

BOOKING DETAILS:
- Program: {{programType}}
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Grade Level: {{gradeLevel}}
- Number of Students: {{totalStudents}}
- Number of Adults: {{totalAdults}}
- Educator: {{educatorName}}

Our educator will reach out to discuss program details and any specific requirements for your session.

Please confirm this information is correct by replying to this email. If you need to make any changes, please let us know at least one week before your scheduled program date.

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    },
  ];

  const followUpTemplate = {
    programType: "Follow-Up",
    templateName: "Follow-Up Confirmation",
    subject:
      "Confirming Your Upcoming Denver Water Program - {{schoolName}} - {{programDate}}",
    body: `Dear {{contactName}},

This is a friendly follow-up to confirm that we are still on for your upcoming Denver Water educational program.

BOOKING DETAILS:
- Program: {{programType}}
- School: {{schoolName}}
- Date: {{programDate}}
- Time: {{sessionTimes}}
- Educator: {{educatorName}}

Please reply to confirm, or let us know if anything has changed. We look forward to working with your students!

Thank you,
Denver Water Youth Education Team
education@denverwater.org`,
    isFollowUp: true,
  };

  for (const tmpl of programTemplates) {
    await prisma.emailTemplate.create({ data: tmpl });
  }
  await prisma.emailTemplate.create({ data: followUpTemplate });

  // --- Bookings ---
  const bookings = [
    // === NEW (unprocessed) ===
    {
      status: "New",
      programType: "Get Out the Yuck",
      gradeLevel: "3rd Grade",
      schoolName: "Colfax Elementary",
      schoolPhone: "303-555-0101",
      schoolAddress: "1526 E Colfax Ave",
      city: "Denver",
      zipCode: "80218",
      district: "Denver Public Schools",
      contactName: "Jennifer Walsh",
      contactCell: "303-555-0102",
      contactEmail: "jwalsh@dpsk12.org",
      programDateOption1: new Date("2026-03-15T09:00:00"),
      programDateOption2: new Date("2026-03-22T09:00:00"),
      totalSessions: 2,
      session1Start: "9:00 AM",
      session1End: "10:00 AM",
      session2Start: "10:15 AM",
      session2End: "11:15 AM",
      totalStudents: 48,
      totalAdults: 4,
      createdAt: new Date("2026-02-10T14:30:00"),
    },
    {
      status: "New",
      programType: "Cloud in a Bottle",
      gradeLevel: "2nd Grade",
      schoolName: "Slavens K-8",
      schoolPhone: "303-555-0201",
      schoolAddress: "3000 S Clayton St",
      city: "Denver",
      zipCode: "80210",
      district: "Denver Public Schools",
      contactName: "Robert Kim",
      contactCell: "303-555-0202",
      contactEmail: "rkim@dpsk12.org",
      programDateOption1: new Date("2026-04-01T10:00:00"),
      totalSessions: 1,
      session1Start: "10:00 AM",
      session1End: "11:00 AM",
      totalStudents: 25,
      totalAdults: 2,
      createdAt: new Date("2026-02-12T09:15:00"),
    },
    {
      status: "New",
      programType: "Build-a-Watershed",
      gradeLevel: "4th Grade",
      schoolName: "Stedman Elementary",
      schoolPhone: "303-555-0301",
      schoolAddress: "2940 Dexter St",
      city: "Denver",
      zipCode: "80207",
      district: "Denver Public Schools",
      contactName: "Amanda Torres",
      contactCell: "303-555-0302",
      contactEmail: "atorres@dpsk12.org",
      programDateOption1: new Date("2026-03-25T13:00:00"),
      programDateOption2: new Date("2026-04-08T13:00:00"),
      totalSessions: 3,
      session1Start: "1:00 PM",
      session1End: "2:00 PM",
      session2Start: "2:15 PM",
      session2End: "3:15 PM",
      session3Start: "3:30 PM",
      session3End: "4:30 PM",
      totalStudents: 72,
      totalAdults: 6,
      createdAt: new Date("2026-02-14T11:00:00"),
    },
    {
      status: "New",
      programType: "Water Taste Test",
      gradeLevel: "5th Grade",
      schoolName: "Eagleton Elementary",
      schoolPhone: "303-555-0401",
      schoolAddress: "880 Hooker St",
      city: "Denver",
      zipCode: "80204",
      district: "Denver Public Schools",
      contactName: "Lisa Hernandez",
      contactCell: "303-555-0402",
      contactEmail: "lhernandez@dpsk12.org",
      programDateOption1: new Date("2026-04-15T09:30:00"),
      totalSessions: 1,
      session1Start: "9:30 AM",
      session1End: "10:30 AM",
      totalStudents: 28,
      totalAdults: 2,
      createdAt: new Date("2026-02-15T08:45:00"),
    },

    // === PENDING ===
    {
      status: "Pending",
      programType: "Platte River Express",
      gradeLevel: "4th Grade",
      schoolName: "Teller Elementary",
      schoolPhone: "303-555-0501",
      schoolAddress: "1150 Garfield St",
      city: "Denver",
      zipCode: "80206",
      district: "Denver Public Schools",
      contactName: "Michael Brown",
      contactCell: "303-555-0502",
      contactEmail: "mbrown@dpsk12.org",
      programDateOption1: new Date("2026-03-10T10:00:00"),
      programDateOption2: new Date("2026-03-17T10:00:00"),
      totalSessions: 2,
      session1Start: "10:00 AM",
      session1End: "11:00 AM",
      session2Start: "11:15 AM",
      session2End: "12:15 PM",
      totalStudents: 50,
      totalAdults: 4,
      educatorId: sarah.id,
      adminNotes: "Waiting for teacher to confirm preferred date",
      createdAt: new Date("2026-02-05T10:00:00"),
    },
    {
      status: "Pending",
      programType: "Make a Water Filter",
      gradeLevel: "5th Grade",
      schoolName: "Bromwell Elementary",
      schoolPhone: "303-555-0601",
      schoolAddress: "2500 E 4th Ave",
      city: "Denver",
      zipCode: "80206",
      district: "Denver Public Schools",
      contactName: "Patricia Davis",
      contactCell: "303-555-0602",
      contactEmail: "pdavis@dpsk12.org",
      programDateOption1: new Date("2026-03-20T09:00:00"),
      totalSessions: 1,
      session1Start: "9:00 AM",
      session1End: "10:00 AM",
      totalStudents: 24,
      totalAdults: 2,
      educatorId: james.id,
      adminNotes: "Need to confirm classroom has sink access",
      createdAt: new Date("2026-02-07T13:45:00"),
    },

    // === CONFIRMED ===
    {
      status: "Confirmed",
      programType: "Get Out the Yuck",
      gradeLevel: "3rd Grade",
      schoolName: "Lowry Elementary",
      schoolPhone: "303-555-0701",
      schoolAddress: "8001 E Cedar Ave",
      city: "Denver",
      zipCode: "80230",
      district: "Denver Public Schools",
      contactName: "Susan Miller",
      contactCell: "303-555-0702",
      contactEmail: "smiller@dpsk12.org",
      programDateOption1: new Date("2026-02-28T09:00:00"),
      confirmedDate: new Date("2026-02-28T09:00:00"),
      orderNumber: "DW-2026-001",
      totalSessions: 2,
      session1Start: "9:00 AM",
      session1End: "10:00 AM",
      session2Start: "10:30 AM",
      session2End: "11:30 AM",
      totalStudents: 52,
      totalAdults: 4,
      educatorId: sarah.id,
      confirmationSentAt: new Date("2026-02-08T15:30:00"),
      calendarEventId: "cal_abc123",
      createdAt: new Date("2026-01-28T09:00:00"),
    },
    {
      status: "Confirmed",
      programType: "Tour of Marston Treatment Plant",
      gradeLevel: "6th Grade",
      schoolName: "Grant Beacon Middle School",
      schoolPhone: "303-555-0801",
      schoolAddress: "1751 S Washington St",
      city: "Denver",
      zipCode: "80210",
      district: "Denver Public Schools",
      contactName: "Thomas Anderson",
      contactCell: "303-555-0802",
      contactEmail: "tanderson@dpsk12.org",
      format: "Tour",
      programDateOption1: new Date("2026-03-05T10:00:00"),
      confirmedDate: new Date("2026-03-05T10:00:00"),
      orderNumber: "DW-2026-002",
      totalSessions: 1,
      session1Start: "10:00 AM",
      session1End: "11:30 AM",
      totalStudents: 30,
      totalAdults: 5,
      educatorId: maria.id,
      confirmationSentAt: new Date("2026-02-10T11:00:00"),
      calendarEventId: "cal_def456",
      createdAt: new Date("2026-01-30T14:00:00"),
    },
    {
      status: "Confirmed",
      programType: "Bug Safari",
      gradeLevel: "2nd Grade",
      schoolName: "Holm Elementary",
      schoolPhone: "303-555-0901",
      schoolAddress: "7920 E Bails Pl",
      city: "Denver",
      zipCode: "80230",
      district: "Denver Public Schools",
      contactName: "Karen White",
      contactCell: "303-555-0902",
      contactEmail: "kwhite@dpsk12.org",
      programDateOption1: new Date("2026-04-20T09:30:00"),
      confirmedDate: new Date("2026-04-20T09:30:00"),
      orderNumber: "DW-2026-003",
      totalSessions: 2,
      session1Start: "9:30 AM",
      session1End: "10:30 AM",
      session2Start: "10:45 AM",
      session2End: "11:45 AM",
      totalStudents: 45,
      totalAdults: 4,
      educatorId: david.id,
      confirmationSentAt: new Date("2026-02-12T09:00:00"),
      calendarEventId: "cal_ghi789",
      createdAt: new Date("2026-02-01T10:30:00"),
    },
    {
      status: "Confirmed",
      programType: "Making Water Clean",
      gradeLevel: "4th Grade",
      schoolName: "Bradley International",
      schoolPhone: "303-555-1001",
      schoolAddress: "3051 S Elm St",
      city: "Denver",
      zipCode: "80222",
      district: "Denver Public Schools",
      contactName: "Daniel Garcia",
      contactCell: "303-555-1002",
      contactEmail: "dgarcia@dpsk12.org",
      programDateOption1: new Date("2026-03-18T13:00:00"),
      confirmedDate: new Date("2026-03-18T13:00:00"),
      orderNumber: "DW-2026-004",
      totalSessions: 1,
      session1Start: "1:00 PM",
      session1End: "2:00 PM",
      totalStudents: 26,
      totalAdults: 2,
      educatorId: james.id,
      confirmationSentAt: new Date("2026-02-11T16:00:00"),
      calendarEventId: "cal_jkl012",
      createdAt: new Date("2026-02-03T08:15:00"),
    },
    {
      status: "Confirmed",
      programType: "Tour of Recycling Plant at Denver Water",
      gradeLevel: "7th Grade",
      schoolName: "Kepner Beacon Middle School",
      schoolPhone: "303-555-1101",
      schoolAddress: "911 S Hazel Ct",
      city: "Denver",
      zipCode: "80219",
      district: "Denver Public Schools",
      contactName: "Rachel Thompson",
      contactCell: "303-555-1102",
      contactEmail: "rthompson@dpsk12.org",
      format: "Tour",
      programDateOption1: new Date("2026-05-01T09:00:00"),
      confirmedDate: new Date("2026-05-01T09:00:00"),
      orderNumber: "DW-2026-005",
      totalSessions: 1,
      session1Start: "9:00 AM",
      session1End: "10:00 AM",
      totalStudents: 28,
      totalAdults: 4,
      educatorId: maria.id,
      confirmationSentAt: new Date("2026-02-14T10:30:00"),
      calendarEventId: "cal_mno345",
      createdAt: new Date("2026-02-06T11:45:00"),
    },

    // === FOLLOW-UP SENT ===
    {
      status: "Follow-Up Sent",
      programType: "Platte River Express",
      gradeLevel: "3rd Grade",
      schoolName: "Asbury Elementary",
      schoolPhone: "303-555-1201",
      schoolAddress: "1320 E Asbury Ave",
      city: "Denver",
      zipCode: "80210",
      district: "Denver Public Schools",
      contactName: "Chris Evans",
      contactCell: "303-555-1202",
      contactEmail: "cevans@dpsk12.org",
      programDateOption1: new Date("2026-02-25T10:00:00"),
      confirmedDate: new Date("2026-02-25T10:00:00"),
      orderNumber: "DW-2026-006",
      totalSessions: 1,
      session1Start: "10:00 AM",
      session1End: "11:00 AM",
      totalStudents: 22,
      totalAdults: 2,
      educatorId: sarah.id,
      confirmationSentAt: new Date("2026-02-05T14:00:00"),
      followUpSentAt: new Date("2026-02-13T09:00:00"),
      calendarEventId: "cal_pqr678",
      createdAt: new Date("2026-01-25T16:30:00"),
    },

    // === COMPLETED ===
    {
      status: "Completed",
      programType: "Cloud in a Bottle",
      gradeLevel: "2nd Grade",
      schoolName: "University Park Elementary",
      schoolPhone: "303-555-1301",
      schoolAddress: "2300 S St Paul St",
      city: "Denver",
      zipCode: "80210",
      district: "Denver Public Schools",
      contactName: "Emily Johnson",
      contactCell: "303-555-1302",
      contactEmail: "ejohnson@dpsk12.org",
      programDateOption1: new Date("2026-02-05T09:00:00"),
      confirmedDate: new Date("2026-02-05T09:00:00"),
      orderNumber: "DW-2026-007",
      totalSessions: 1,
      session1Start: "9:00 AM",
      session1End: "10:00 AM",
      totalStudents: 24,
      totalAdults: 2,
      educatorId: david.id,
      confirmationSentAt: new Date("2026-01-20T10:00:00"),
      followUpSentAt: new Date("2026-02-03T09:00:00"),
      calendarEventId: "cal_stu901",
      createdAt: new Date("2026-01-15T11:00:00"),
    },
    {
      status: "Completed",
      programType: "Get Out the Yuck",
      gradeLevel: "3rd Grade",
      schoolName: "Steck Elementary",
      schoolPhone: "303-555-1401",
      schoolAddress: "450 Albion St",
      city: "Denver",
      zipCode: "80220",
      district: "Denver Public Schools",
      contactName: "Mark Wilson",
      contactCell: "303-555-1402",
      contactEmail: "mwilson@dpsk12.org",
      programDateOption1: new Date("2026-02-10T13:00:00"),
      confirmedDate: new Date("2026-02-10T13:00:00"),
      orderNumber: "DW-2026-008",
      totalSessions: 2,
      session1Start: "1:00 PM",
      session1End: "2:00 PM",
      session2Start: "2:15 PM",
      session2End: "3:15 PM",
      totalStudents: 50,
      totalAdults: 4,
      educatorId: james.id,
      confirmationSentAt: new Date("2026-01-25T15:00:00"),
      followUpSentAt: new Date("2026-02-07T09:00:00"),
      calendarEventId: "cal_vwx234",
      createdAt: new Date("2026-01-18T09:30:00"),
    },

    // === CANCELLED ===
    {
      status: "Cancelled",
      programType: "Make a Water Filter",
      gradeLevel: "5th Grade",
      schoolName: "Carson Elementary",
      schoolPhone: "303-555-1501",
      schoolAddress: "5420 W 1st Ave",
      city: "Denver",
      zipCode: "80219",
      district: "Denver Public Schools",
      contactName: "Angela Martinez",
      contactCell: "303-555-1502",
      contactEmail: "amartinez@dpsk12.org",
      programDateOption1: new Date("2026-03-12T10:00:00"),
      totalSessions: 1,
      session1Start: "10:00 AM",
      session1End: "11:00 AM",
      totalStudents: 28,
      totalAdults: 2,
      adminNotes: "Teacher cancelled due to schedule conflict with state testing",
      createdAt: new Date("2026-02-01T13:00:00"),
    },

    // === ABANDONED ===
    {
      status: "Abandoned",
      programType: "Bug Safari",
      gradeLevel: "1st Grade",
      schoolName: "Goldrick Elementary",
      schoolPhone: "303-555-1601",
      schoolAddress: "1050 S Zuni St",
      city: "Denver",
      zipCode: "80223",
      district: "Denver Public Schools",
      contactName: "Kevin Lee",
      contactCell: "303-555-1602",
      contactEmail: "klee@dpsk12.org",
      programDateOption1: new Date("2026-03-01T09:00:00"),
      totalSessions: 1,
      session1Start: "9:00 AM",
      session1End: "10:00 AM",
      totalStudents: 20,
      totalAdults: 2,
      adminNotes: "No response after multiple contact attempts",
      createdAt: new Date("2026-01-20T10:00:00"),
    },

    // === OUTSIDE AREA ===
    {
      status: "Outside Area",
      programType: "Platte River Express",
      gradeLevel: "4th Grade",
      schoolName: "Centennial Elementary",
      schoolPhone: "719-555-1701",
      schoolAddress: "1592 S Parker Rd",
      city: "Colorado Springs",
      zipCode: "80905",
      district: "Colorado Springs District 11",
      contactName: "Nancy Clark",
      contactCell: "719-555-1702",
      contactEmail: "nclark@d11.org",
      programDateOption1: new Date("2026-04-10T10:00:00"),
      totalSessions: 1,
      session1Start: "10:00 AM",
      session1End: "11:00 AM",
      totalStudents: 30,
      totalAdults: 3,
      bookingIssue: "School is outside Denver Water service area",
      createdAt: new Date("2026-02-08T14:20:00"),
    },

    // === INTERNAL ===
    {
      status: "Confirmed",
      programType: "Water Taste Test",
      isInternal: true,
      gradeLevel: "Staff",
      schoolName: "Denver Water HQ",
      schoolPhone: "303-555-1800",
      schoolAddress: "1600 W 12th Ave",
      city: "Denver",
      zipCode: "80204",
      district: "N/A",
      contactName: "Laura Bennett",
      contactCell: "303-555-1802",
      contactEmail: "lbennett@denverwater.org",
      format: "In-person",
      programDateOption1: new Date("2026-03-01T12:00:00"),
      confirmedDate: new Date("2026-03-01T12:00:00"),
      orderNumber: "DW-2026-INT-001",
      totalSessions: 1,
      session1Start: "12:00 PM",
      session1End: "1:00 PM",
      totalStudents: 15,
      totalAdults: 15,
      educatorId: david.id,
      confirmationSentAt: new Date("2026-02-13T10:00:00"),
      calendarEventId: "cal_int001",
      adminNotes: "Internal staff engagement event for Water Conservation Week",
      createdAt: new Date("2026-02-09T09:00:00"),
    },
  ];

  for (const booking of bookings) {
    await prisma.booking.create({ data: booking });
  }

  // --- Email Logs for confirmed/completed bookings ---
  const allBookings = await prisma.booking.findMany({
    where: {
      confirmationSentAt: { not: null },
    },
  });

  for (const booking of allBookings) {
    await prisma.emailLog.create({
      data: {
        bookingId: booking.id,
        type: "confirmation",
        sentAt: booking.confirmationSentAt!,
        recipient: booking.contactEmail,
        subject: `Denver Water Educational Program Confirmation - ${booking.schoolName}`,
      },
    });

    if (booking.followUpSentAt) {
      await prisma.emailLog.create({
        data: {
          bookingId: booking.id,
          type: "follow_up",
          sentAt: booking.followUpSentAt,
          recipient: booking.contactEmail,
          subject: `Confirming Your Upcoming Denver Water Program - ${booking.schoolName}`,
        },
      });
    }
  }

  console.log("Seed data created successfully!");
  console.log(`  - ${educators.length} Educators`);
  console.log(`  - ${programTemplates.length + 1} Email Templates`);
  console.log(`  - ${bookings.length} Bookings`);
  console.log(`  - ${allBookings.length} Email Logs (confirmation)`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
